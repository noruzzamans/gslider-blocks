<?php
/**
 * Adds srcset and sizes to the slide images of a slider.
 *
 * @package GSlider\Carousel
 * @since   1.2.5
 */

namespace GSlider\Carousel;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

if ( ! class_exists( ResponsiveImages::class, false ) ) {

	/**
	 * Lets the browser pick an image file that fits the slide.
	 *
	 * WordPress adds `srcset` only to images with a `wp-image-{ID}` class, and its
	 * `sizes` does not know the columns of a slider. Here both are written when a
	 * block is rendered, so saved posts stay as they are.
	 *
	 * @since 1.2.5
	 */
	class ResponsiveImages {

		/**
		 * Sizes of an image that may be as wide as the window.
		 *
		 * @since 1.2.5
		 *
		 * @var string
		 */
		private const FULL_WIDTH = '100vw';

		/**
		 * Adds `srcset` and `sizes` to the media library images inside the slides.
		 *
		 * An image that gets no `srcset` stays as it is: an external one, one whose
		 * attachment does not own the file, one with a single file, a full-size GIF
		 * and one that has a `srcset` already.
		 *
		 * @since 1.2.5
		 *
		 * @param string $html Rendered markup.
		 * @param array  $args {
		 *     Optional. What the markup holds.
		 *
		 *     @type array[] $items       Images as `id` and `url`, for those without a `wp-image-{ID}` class.
		 *     @type string  $scope_class Only images inside elements with this class. Default 'swiper-slide'.
		 *     @type string  $skip_class  Images with this class stay as they are: their styles crop them, so
		 *                                they need a file wider than the slide. Default ''.
		 *     @type array[] $breakpoints Columns, see `breakpoints_from_settings()`.
		 *     @type string  $sizes       A `sizes` value to use in place of the computed one.
		 * }
		 * @return string The markup, unchanged when no image gets the attributes.
		 */
		public static function add( string $html, array $args = [] ): string {
			if ( false === stripos( $html, '<img' ) || ! function_exists( 'wp_calculate_image_srcset' ) ) {
				return $html;
			}

			$scope_class = (string) ( $args['scope_class'] ?? 'swiper-slide' );
			$skip_class  = (string) ( $args['skip_class'] ?? '' );
			$ids         = self::ids_by_url( (array) ( $args['items'] ?? [] ) );
			$sizes       = null;

			if ( $ids && function_exists( '_prime_post_caches' ) ) {
				_prime_post_caches( array_values( array_unique( $ids ) ), false, true );
			}

			$processor = new \WP_HTML_Tag_Processor( $html );
			// The processor does not know nesting: tags of the scope element's own name are counted.
			$scope_tag = '';
			$depth     = 0;
			$changed   = false;

			while ( $processor->next_tag( [ 'tag_closers' => 'visit' ] ) ) {
				$tag = $processor->get_tag();

				if ( $processor->is_tag_closer() ) {
					if ( $depth > 0 && $tag === $scope_tag ) {
						--$depth;
					}
					continue;
				}

				if ( $depth > 0 && $tag === $scope_tag ) {
					++$depth;
				} elseif ( 0 === $depth && self::has_class( $processor, $scope_class ) ) {
					$scope_tag = $tag;
					$depth     = 1;
				}

				if (
					'IMG' !== $tag ||
					0 === $depth ||
					null !== $processor->get_attribute( 'srcset' ) ||
					( '' !== $skip_class && self::has_class( $processor, $skip_class ) )
				) {
					continue;
				}

				$src = $processor->get_attribute( 'src' );
				if ( ! is_string( $src ) || '' === $src ) {
					continue;
				}

				$id = self::id_from_class( $processor );
				if ( ! $id ) {
					$id = $ids[ self::url_key( $src ) ] ?? 0;
				}

				$attributes = $id ? self::image_attributes( $id, $src ) : [];
				if ( ! $attributes ) {
					continue;
				}

				if ( null === $sizes ) {
					$sizes = self::filtered_sizes( $args );
				}
				$processor->set_attribute( 'srcset', $attributes['srcset'] );
				$processor->set_attribute( 'sizes', $sizes );
				$changed = true;
			}

			return $changed ? $processor->get_updated_html() : $html;
		}

		/**
		 * Reads the columns of each screen width from saved Swiper settings.
		 *
		 * @since 1.2.5
		 *
		 * @param string $json Settings as the wrapper holds them.
		 * @return array[] Lists of `min_width`, `per_view` and `gap`, the narrowest screen first.
		 */
		public static function breakpoints_from_settings( string $json ): array {
			$settings = json_decode( $json, true );
			$saved    = is_array( $settings ) ? ( $settings['breakpoints'] ?? [] ) : [];
			if ( ! is_array( $saved ) ) {
				return [];
			}

			$breakpoints = [];
			foreach ( $saved as $min_width => $values ) {
				if ( is_numeric( $min_width ) && is_array( $values ) ) {
					$breakpoints[ (int) $min_width ] = [
						'min_width' => (int) $min_width,
						'per_view'  => $values['slidesPerView'] ?? 1,
						'gap'       => $values['spaceBetween'] ?? 0,
					];
				}
			}
			ksort( $breakpoints );

			return array_values( $breakpoints );
		}

		/**
		 * Computes `sizes` from the columns of each screen width.
		 *
		 * Based on the width of the window, which no slider is wider than: the file
		 * the browser picks is never too small for a slide.
		 *
		 * @since 1.2.5
		 *
		 * @param array[] $breakpoints Lists of `min_width`, `per_view` and `gap`.
		 * @return string Value for the attribute.
		 */
		public static function sizes( array $breakpoints ): string {
			$widths = [ 0 => self::FULL_WIDTH ];
			foreach ( $breakpoints as $breakpoint ) {
				$widths[ max( 0, (int) ( $breakpoint['min_width'] ?? 0 ) ) ] = self::slide_width(
					$breakpoint['per_view'] ?? 1,
					$breakpoint['gap'] ?? 0
				);
			}
			ksort( $widths );

			$sizes    = [];
			$previous = '';
			foreach ( $widths as $min_width => $width ) {
				// Nothing to say when the next narrower screen has the same width.
				if ( $width !== $previous ) {
					$sizes[] = $min_width > 0 ? "(min-width: {$min_width}px) {$width}" : $width;
				}
				$previous = $width;
			}

			// The browser takes the first condition that holds.
			return implode( ', ', array_reverse( $sizes ) );
		}

		/**
		 * Returns the `srcset`, `width` and `height` of one attachment.
		 *
		 * @since 1.2.5
		 *
		 * @param int    $attachment_id Attachment ID.
		 * @param string $src           Address of one of its files.
		 * @return array{srcset?: string, width?: int, height?: int} Empty when there is no `srcset` for the file.
		 */
		public static function image_attributes( int $attachment_id, string $src ): array {
			$meta = $attachment_id > 0 ? wp_get_attachment_metadata( $attachment_id ) : false;
			$path = wp_parse_url( $src, PHP_URL_PATH );
			if ( ! is_array( $meta ) || ! is_string( $path ) || '' === $path ) {
				return [];
			}

			$dimensions = wp_image_src_get_dimensions( $path, $meta, $attachment_id );
			if ( ! is_array( $dimensions ) || empty( $dimensions[0] ) || empty( $dimensions[1] ) ) {
				return [];
			}

			$size   = [ (int) $dimensions[0], (int) $dimensions[1] ];
			$srcset = wp_calculate_image_srcset( $size, $src, $meta, $attachment_id );
			if ( ! is_string( $srcset ) || '' === $srcset ) {
				return [];
			}

			return [
				'srcset' => $srcset,
				'width'  => $size[0],
				'height' => $size[1],
			];
		}

		/**
		 * Returns the `sizes` value of a slider, as a site may change it.
		 *
		 * @since 1.2.5
		 *
		 * @param array $args Arguments of `add()`.
		 * @return string
		 */
		private static function filtered_sizes( array $args ): string {
			$sizes = (string) ( $args['sizes'] ?? '' );
			if ( '' === $sizes ) {
				$sizes = self::sizes( (array) ( $args['breakpoints'] ?? [] ) );
			}

			/**
			 * Filters the `sizes` attribute of the slide images of one slider.
			 *
			 * The default counts with a slider as wide as the window. A theme with a
			 * narrower content column can give smaller values.
			 *
			 * @since 1.2.5
			 *
			 * @param string $sizes Value for the attribute.
			 * @param array  $args  What the slider holds: `items`, `scope_class`, `skip_class`, `breakpoints` and `sizes`.
			 */
			$filtered = apply_filters( 'gslider_responsive_images_sizes', $sizes, $args );

			return is_string( $filtered ) && '' !== trim( $filtered ) ? $filtered : $sizes;
		}

		/**
		 * Returns the width of one slide as a CSS length.
		 *
		 * @since 1.2.5
		 *
		 * @param mixed $per_view Slides side by side. Anything but a number above 0 counts as one.
		 * @param mixed $gap      Pixels between two slides. Anything but a number counts as none.
		 * @return string
		 */
		private static function slide_width( $per_view, $gap ): string {
			$per_view = is_numeric( $per_view ) && $per_view > 0 ? (float) $per_view : 1.0;
			$gaps     = is_numeric( $gap ) ? (float) $gap * ( $per_view - 1 ) : 0.0;
			if ( 1.0 === $per_view ) {
				return self::FULL_WIDTH;
			}

			$room = self::FULL_WIDTH;
			if ( 0.0 !== $gaps ) {
				$room = sprintf( '(%s %s %spx)', self::FULL_WIDTH, $gaps > 0 ? '-' : '+', self::number( abs( $gaps ) ) );
			}

			return sprintf( 'calc(%s / %s)', $room, self::number( $per_view ) );
		}

		/**
		 * Writes a number with a point in every locale.
		 *
		 * @since 1.2.5
		 *
		 * @param float $number Number.
		 * @return string
		 */
		private static function number( float $number ): string {
			return rtrim( rtrim( number_format( $number, 4, '.', '' ), '0' ), '.' );
		}

		/**
		 * Maps the address of each item to its attachment ID.
		 *
		 * @since 1.2.5
		 *
		 * @param array $items Images as `id` and `url`.
		 * @return array<string, int>
		 */
		private static function ids_by_url( array $items ): array {
			$ids = [];
			foreach ( $items as $item ) {
				if ( ! is_array( $item ) || ! is_numeric( $item['id'] ?? null ) || (int) $item['id'] <= 0 || ! is_string( $item['url'] ?? null ) ) {
					continue;
				}
				// Saved by a user without `unfiltered_html`, the block holds "&amp;" for "&".
				$key = self::url_key( wp_specialchars_decode( $item['url'], ENT_QUOTES ) );
				if ( '' !== $key && ! isset( $ids[ $key ] ) ) {
					$ids[ $key ] = (int) $item['id'];
				}
			}
			return $ids;
		}

		/**
		 * Reduces an address to host and path, so that scheme and query do not matter.
		 *
		 * @since 1.2.5
		 *
		 * @param string $url Address of an image.
		 * @return string '' when it has no path.
		 */
		private static function url_key( string $url ): string {
			$parts = wp_parse_url( trim( $url ) );
			if ( ! is_array( $parts ) || empty( $parts['path'] ) ) {
				return '';
			}
			return strtolower( $parts['host'] ?? '' ) . '/' . ltrim( $parts['path'], '/' );
		}

		/**
		 * Reads the attachment ID from a `wp-image-{ID}` class.
		 *
		 * @since 1.2.5
		 *
		 * @param \WP_HTML_Tag_Processor $processor Processor on an image.
		 * @return int 0 when there is none.
		 */
		private static function id_from_class( \WP_HTML_Tag_Processor $processor ): int {
			$class = $processor->get_attribute( 'class' );
			return is_string( $class ) && preg_match( '/(?:^|\s)wp-image-(\d+)(?:\s|$)/', $class, $match ) ? (int) $match[1] : 0;
		}

		/**
		 * Whether the current tag has a class.
		 *
		 * WP_HTML_Tag_Processor::has_class() came with WordPress 6.4. The copy in the unit tests is older.
		 *
		 * @since 1.2.5
		 *
		 * @param \WP_HTML_Tag_Processor $processor Processor on an opening tag.
		 * @param string                 $name      Class name.
		 * @return bool
		 */
		private static function has_class( \WP_HTML_Tag_Processor $processor, string $name ): bool {
			$class = $processor->get_attribute( 'class' );
			return is_string( $class ) && in_array( $name, preg_split( '/\s+/', $class ), true );
		}
	}
}
