<?php
/**
 * Checks SVG files already in the media library.
 *
 * SVG uploads have been validated more strictly since 1.2.3. Files uploaded
 * before that were checked by the older rules, so this lets administrators
 * run the current check on them from the Media Library screen. It only
 * reads files and lists the ones that fail; it never changes or deletes them.
 *
 * @package GSlider\Admin
 * @since   1.2.3
 */

namespace GSlider\Admin;

use GSlider\Classes\SupportSVG;
use GSlider\Interfaces\Registrable;
use GSlider\Traits\SingletonTrait;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

if ( ! class_exists( SvgUploadScanner::class, false ) ) {

	/**
	 * Runs the SVG upload check on existing attachments and reports the result.
	 *
	 * @since 1.2.3
	 */
	class SvgUploadScanner implements Registrable {

		use SingletonTrait;

		/**
		 * Option that stores the last check result. Not autoloaded.
		 *
		 * @since 1.2.3
		 *
		 * @var string
		 */
		public const OPTION = 'gslider_svg_upload_check';

		/**
		 * admin-post action and nonce action for running the check.
		 *
		 * @since 1.2.3
		 *
		 * @var string
		 */
		public const ACTION = 'gslider_check_svg_uploads';

		/**
		 * Attachments read per query.
		 *
		 * @since 1.2.3
		 *
		 * @var int
		 */
		private const BATCH_SIZE = 200;

		/**
		 * Most files listed in the notice.
		 *
		 * @since 1.2.3
		 *
		 * @var int
		 */
		private const LIST_LIMIT = 20;

		/**
		 * Registers the Media Library notice and the check handler.
		 *
		 * @since 1.2.3
		 *
		 * @return void
		 */
		public function register(): void {
			add_action( 'admin_notices', [ $this, 'render_notice' ] );
			add_action( 'admin_post_' . self::ACTION, [ $this, 'handle_check' ] );
		}

		/**
		 * Checks the given attachments with the current SVG upload rules.
		 *
		 * @since 1.2.3
		 *
		 * @param int[] $attachment_ids SVG attachment IDs.
		 * @return array{checked: int, unsafe: int[], unreadable: int[]} Check result.
		 */
		public function check_attachments( array $attachment_ids ): array {
			$result = [
				'checked'    => 0,
				'unsafe'     => [],
				'unreadable' => [],
			];

			$filesystem = $this->get_filesystem();
			$validator  = SupportSVG::getInstance();

			foreach ( $attachment_ids as $attachment_id ) {
				$attachment_id = (int) $attachment_id;
				$path          = get_attached_file( $attachment_id );
				$content       = ( $filesystem && is_string( $path ) && '' !== $path && $filesystem->exists( $path ) )
					? $filesystem->get_contents( $path )
					: false;

				if ( ! is_string( $content ) ) {
					$result['unreadable'][] = $attachment_id;
					continue;
				}

				++$result['checked'];
				if ( ! $validator->isSafeSvgContent( $content ) ) {
					$result['unsafe'][] = $attachment_id;
				}
			}

			return $result;
		}

		/**
		 * Checks every SVG attachment and stores the result.
		 *
		 * @since 1.2.3
		 *
		 * @return array{time: int, checked: int, unsafe: int[], unreadable: int[]} Stored result.
		 */
		public function run_check(): array {
			$result = [
				'time'       => time(),
				'checked'    => 0,
				'unsafe'     => [],
				'unreadable' => [],
			];

			for ( $page = 1; ; $page++ ) {
				$ids = get_posts(
					[
						'post_type'      => 'attachment',
						'post_mime_type' => 'image/svg+xml',
						'post_status'    => 'inherit',
						'fields'         => 'ids',
						'posts_per_page' => self::BATCH_SIZE,
						'paged'          => $page,
						'orderby'        => 'ID',
						'order'          => 'ASC',
						'no_found_rows'  => true,
					]
				);

				if ( empty( $ids ) ) {
					break;
				}

				$batch                 = $this->check_attachments( $ids );
				$result['checked']    += $batch['checked'];
				$result['unsafe']      = array_merge( $result['unsafe'], $batch['unsafe'] );
				$result['unreadable']  = array_merge( $result['unreadable'], $batch['unreadable'] );

				if ( count( $ids ) < self::BATCH_SIZE ) {
					break;
				}
			}

			update_option( self::OPTION, $result, false );
			return $result;
		}

		/**
		 * Handles the "Check SVG files" form on the Media Library screen.
		 *
		 * @since 1.2.3
		 *
		 * @return void
		 */
		public function handle_check(): void {
			if ( ! current_user_can( Dashboard::CAPABILITY ) ) {
				wp_die( esc_html__( 'Sorry, you are not allowed to check SVG files.', 'gslider-blocks' ), '', [ 'response' => 403 ] );
			}

			check_admin_referer( self::ACTION );
			$this->run_check();

			wp_safe_redirect( add_query_arg( 'gslider-svg-checked', '1', admin_url( 'upload.php' ) ) );
			exit;
		}

		/**
		 * Shows the check prompt or its result on the Media Library screen.
		 *
		 * @since 1.2.3
		 *
		 * @return void
		 */
		public function render_notice(): void {
			if ( ! current_user_can( Dashboard::CAPABILITY ) || ! $this->is_media_library_screen() ) {
				return;
			}

			$result = get_option( self::OPTION, null );

			if ( ! is_array( $result ) ) {
				if ( $this->has_svg_attachments() ) {
					$this->print_prompt();
				}
				return;
			}

			// Files deleted since the check drop out of the list.
			$unsafe = array_values(
				array_filter(
					array_map( 'intval', (array) ( $result['unsafe'] ?? [] ) ),
					static function ( int $attachment_id ): bool {
						return 'image/svg+xml' === get_post_mime_type( $attachment_id );
					}
				)
			);

			if ( ! empty( $unsafe ) ) {
				$this->print_unsafe_list( $unsafe );
				return;
			}

			// phpcs:ignore WordPress.Security.NonceVerification.Recommended -- Read-only flag set by our own redirect after a nonce-checked request.
			if ( isset( $_GET['gslider-svg-checked'] ) ) {
				$checked = (int) ( $result['checked'] ?? 0 );
				printf(
					'<div class="notice notice-success is-dismissible"><p>%s</p></div>',
					esc_html(
						sprintf(
							/* translators: %d: Number of SVG files checked. */
							_n(
								'GSlider Blocks checked %d SVG file. It passes the current upload check.',
								'GSlider Blocks checked %d SVG files. All of them pass the current upload check.',
								$checked,
								'gslider-blocks'
							),
							$checked
						)
					)
				);
			}
		}

		/**
		 * Whether the current screen is the Media Library.
		 *
		 * @since 1.2.3
		 *
		 * @return bool
		 */
		private function is_media_library_screen(): bool {
			if ( ! function_exists( 'get_current_screen' ) ) {
				return false;
			}
			$screen = get_current_screen();
			return is_object( $screen ) && isset( $screen->id ) && 'upload' === $screen->id;
		}

		/**
		 * Whether the media library has at least one SVG attachment.
		 *
		 * @since 1.2.3
		 *
		 * @return bool
		 */
		private function has_svg_attachments(): bool {
			$ids = get_posts(
				[
					'post_type'      => 'attachment',
					'post_mime_type' => 'image/svg+xml',
					'post_status'    => 'inherit',
					'fields'         => 'ids',
					'posts_per_page' => 1,
					'no_found_rows'  => true,
				]
			);
			return ! empty( $ids );
		}

		/**
		 * Prints the form that runs the check.
		 *
		 * @since 1.2.3
		 *
		 * @param string $label Button label.
		 * @return void
		 */
		private function print_check_form( string $label ): void {
			echo '<form method="post" action="' . esc_url( admin_url( 'admin-post.php' ) ) . '" style="margin:0 0 8px;">';
			echo '<input type="hidden" name="action" value="' . esc_attr( self::ACTION ) . '" />';
			wp_nonce_field( self::ACTION );
			echo '<button type="submit" class="button">' . esc_html( $label ) . '</button>';
			echo '</form>';
		}

		/**
		 * Prints the notice that offers to check existing SVG files.
		 *
		 * @since 1.2.3
		 *
		 * @return void
		 */
		private function print_prompt(): void {
			echo '<div class="notice notice-info"><p>';
			echo esc_html__( 'GSlider Blocks now checks SVG uploads more strictly. Check the SVG files already in your Media Library with the same rules. Nothing is changed or deleted.', 'gslider-blocks' );
			echo '</p>';
			$this->print_check_form( __( 'Check SVG files', 'gslider-blocks' ) );
			echo '</div>';
		}

		/**
		 * Prints the list of SVG files that fail the current check.
		 *
		 * @since 1.2.3
		 *
		 * @param int[] $unsafe Attachment IDs that fail the check.
		 * @return void
		 */
		private function print_unsafe_list( array $unsafe ): void {
			$count = count( $unsafe );

			echo '<div class="notice notice-warning"><p><strong>';
			echo esc_html(
				sprintf(
					/* translators: %d: Number of SVG files that fail the upload check. */
					_n(
						'%d SVG file in your Media Library would be rejected by the current upload check.',
						'%d SVG files in your Media Library would be rejected by the current upload check.',
						$count,
						'gslider-blocks'
					),
					$count
				)
			);
			echo '</strong></p><p>';
			echo esc_html__( 'They were uploaded before the stricter check and may contain script. Open each file, check where it is used, and delete any you do not trust. GSlider Blocks does not change or delete them.', 'gslider-blocks' );
			echo '</p><ul style="list-style:disc;margin-left:2em;">';

			foreach ( array_slice( $unsafe, 0, self::LIST_LIMIT ) as $attachment_id ) {
				$path = get_attached_file( $attachment_id );
				$name = is_string( $path ) && '' !== $path ? wp_basename( $path ) : '#' . $attachment_id;
				$link = get_edit_post_link( $attachment_id, 'raw' );
				echo '<li>';
				if ( is_string( $link ) && '' !== $link ) {
					echo '<a href="' . esc_url( $link ) . '">' . esc_html( $name ) . '</a>';
				} else {
					echo esc_html( $name );
				}
				echo '</li>';
			}

			echo '</ul>';
			if ( $count > self::LIST_LIMIT ) {
				echo '<p>' . esc_html(
					sprintf(
						/* translators: %d: Number of further files not listed. */
						_n( 'And %d more.', 'And %d more.', $count - self::LIST_LIMIT, 'gslider-blocks' ),
						$count - self::LIST_LIMIT
					)
				) . '</p>';
			}
			$this->print_check_form( __( 'Check again', 'gslider-blocks' ) );
			echo '</div>';
		}

		/**
		 * Loads the WordPress filesystem.
		 *
		 * @since 1.2.3
		 *
		 * @global \WP_Filesystem_Base $wp_filesystem WordPress filesystem abstraction.
		 *
		 * @return object|null Filesystem, or null when it cannot be loaded.
		 */
		private function get_filesystem() {
			if ( ! function_exists( 'WP_Filesystem' ) ) {
				require_once ABSPATH . 'wp-admin/includes/file.php';
			}
			WP_Filesystem();
			global $wp_filesystem;
			return is_object( $wp_filesystem ) ? $wp_filesystem : null;
		}
	}
}
