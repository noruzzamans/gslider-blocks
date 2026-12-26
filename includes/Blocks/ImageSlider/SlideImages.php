<?php
/**
 * Gives the images of the Image Slider several file sizes to choose from.
 *
 * @package GSlider\Blocks\ImageSlider
 * @since   1.2.5
 */

namespace GSlider\Blocks\ImageSlider;

use GSlider\Carousel\RequestContext;
use GSlider\Carousel\ResponsiveImages;
use GSlider\Interfaces\Registrable;
use GSlider\RestApi\BlockParser;
use GSlider\Traits\SingletonTrait;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

if ( ! class_exists( SlideImages::class, false ) ) {

	/**
	 * Adds `srcset` and `sizes` to the slide images when the block is rendered,
	 * and shows the file of the chosen image size.
	 *
	 * The saved markup has the original upload only. Sliders saved before get the
	 * attributes too, with no re-save.
	 *
	 * @since 1.2.5
	 */
	class SlideImages implements Registrable {

		use SingletonTrait;

		/**
		 * Class of the picture of a video. It fills the slide and is cropped, so on a
		 * phone it is drawn wider than the slide.
		 *
		 * @since 1.2.5
		 *
		 * @var string
		 */
		private const POSTER_CLASS = 'gslider-embed-video-poster';

		/**
		 * Class of the strip of thumbnails.
		 *
		 * @since 1.2.5
		 *
		 * @var string
		 */
		private const STRIP_CLASS = 'gslider-post-thumbs';

		/**
		 * Narrowest window of each device, the largest device first.
		 *
		 * @since 1.2.5
		 *
		 * @var array<string, int>
		 */
		private const MIN_WIDTHS = [
			'Desktop' => 1025,
			'Tablet'  => 768,
			'Mobile'  => 0,
		];

		/**
		 * Height of a slide without a setting, from the stylesheet of the block.
		 *
		 * @since 1.2.5
		 *
		 * @var string
		 */
		private const DEFAULT_HEIGHT = 'clamp(250px, 50vh, 500px)';

		/**
		 * Registers the render filter.
		 *
		 * @since 1.2.5
		 *
		 * @return void
		 */
		public function register(): void {
			add_filter( 'render_block_gslider-blocks/image-slider', [ $this, 'add_file_sizes' ], 10, 2 );
		}

		/**
		 * Adds the attributes to the rendered block.
		 *
		 * @since 1.2.5
		 *
		 * @param string|null $block_content Rendered block markup.
		 * @param array       $block         Parsed block.
		 * @return string|null
		 */
		public function add_file_sizes( $block_content, $block = [] ) {
			if ( ! is_string( $block_content ) || '' === $block_content || ! RequestContext::is_frontend_request() ) {
				return $block_content;
			}

			/**
			 * Filters whether slide images get `srcset`, `sizes` and the chosen image size.
			 *
			 * @since 1.2.5
			 *
			 * @param bool   $enabled       Default true.
			 * @param string $block_content Rendered block markup.
			 * @param array  $block         Parsed block.
			 */
			if ( ! apply_filters( 'gslider_responsive_images', true, $block_content, $block ) ) {
				return $block_content;
			}

			$attributes = is_array( $block['attrs'] ?? null ) ? $block['attrs'] : [];
			$images     = is_array( $attributes['images'] ?? null ) ? $attributes['images'] : [];
			$settings   = $this->settings( $block_content );

			// First, because a thumbnail is a `swiper-slide` too, and an image that has a `srcset` is left alone.
			if ( false !== strpos( $block_content, self::STRIP_CLASS ) ) {
				$block_content = ResponsiveImages::add(
					$block_content,
					[
						'items'       => $images,
						'scope_class' => self::STRIP_CLASS,
						'breakpoints' => $this->strip_breakpoints( $attributes ),
					]
				);
			}

			return ResponsiveImages::add(
				$block_content,
				[
					'items'       => $images,
					'skip_class'  => self::POSTER_CLASS,
					'breakpoints' => SlideEffect::settings_show_single_slide( $settings ) ? [] : ResponsiveImages::breakpoints_from_settings( $settings ),
					'covers'      => $this->covered_boxes( $attributes ),
					'size'        => $this->image_size( $attributes['imageSize'] ?? 'full' ),
				]
			);
		}

		/**
		 * Returns how many thumbnails the strip shows on each device, and their gap.
		 *
		 * An entry that is missing or no number gets the default of its device.
		 *
		 * @since 1.2.5
		 *
		 * @param array $attributes Attributes that are not the default.
		 * @return array[] For `ResponsiveImages::add()`.
		 */
		private function strip_breakpoints( array $attributes ): array {
			$block_name  = 'gslider-blocks/image-slider';
			$defaults    = BlockParser::with_attribute_defaults( $block_name, [] );
			$attributes  = BlockParser::with_attribute_defaults( $block_name, $attributes );
			$breakpoints = [];
			foreach ( self::MIN_WIDTHS as $device => $min_width ) {
				$per_view      = $attributes['thumbnailsPerView'][ $device ] ?? null;
				$gap           = $attributes['thumbnailGap'][ $device ] ?? null;
				$breakpoints[] = [
					'min_width' => $min_width,
					'per_view'  => is_numeric( $per_view ) && $per_view > 0 ? $per_view : ( $defaults['thumbnailsPerView'][ $device ] ?? 1 ),
					'gap'       => is_numeric( $gap ) && $gap >= 0 ? $gap : ( $defaults['thumbnailGap'][ $device ] ?? 0 ),
				];
			}
			return $breakpoints;
		}

		/**
		 * Returns the box around the image on each device where the image covers it.
		 *
		 * The same rules as in the styles of the block: a ratio goes before the
		 * height, and an empty entry follows the next larger device.
		 *
		 * @since 1.2.5
		 *
		 * @param array $attributes Attributes that are not the default.
		 * @return array[] For `ResponsiveImages::sizes()`. Empty when no image covers its box.
		 */
		private function covered_boxes( array $attributes ): array {
			$fits = $this->per_device( $attributes['imageFit'] ?? [] );
			if ( ! in_array( 'cover', $fits, true ) ) {
				return [];
			}

			$ratios  = $this->per_device( $attributes['imageAspectRatio'] ?? [] );
			$heights = $this->per_device( $attributes['layoutHeight'] ?? [], $attributes['layoutHeightUnits'] ?? [] );
			$boxes   = [];
			foreach ( self::MIN_WIDTHS as $device => $min_width ) {
				$box = [ 'min_width' => $min_width ];
				if ( 'cover' === $fits[ $device ] ) {
					if ( preg_match( '#^([1-9]\d*)/([1-9]\d*)$#', $ratios[ $device ], $sides ) ) {
						$box['ratio'] = $sides[1] / $sides[2];
					} elseif ( '' === $heights[ $device ] ) {
						$box['height'] = self::DEFAULT_HEIGHT;
					} elseif ( preg_match( '/^\d+(\.\d+)?(px|vh|vw|em|rem)$/', $heights[ $device ] ) ) {
						$box['height'] = $heights[ $device ];
					}
				}
				$boxes[] = $box;
			}
			return $boxes;
		}

		/**
		 * Fills the empty entries of a setting with the value of the next larger device.
		 *
		 * @since 1.2.5
		 *
		 * @param mixed $values One value per device.
		 * @param mixed $units  Unit of each value, `px` when there is none. Default null: no units.
		 * @return array<string, string>
		 */
		private function per_device( $values, $units = null ): array {
			$filled = [];
			$larger = '';
			foreach ( array_keys( self::MIN_WIDTHS ) as $device ) {
				$value = is_array( $values ) ? ( $values[ $device ] ?? '' ) : '';
				if ( is_scalar( $value ) && '' !== (string) $value ) {
					$larger = (string) $value;
					if ( null !== $units ) {
						$unit    = is_array( $units ) ? ( $units[ $device ] ?? '' ) : '';
						$larger .= is_string( $unit ) && '' !== $unit ? $unit : 'px';
					}
				}
				$filled[ $device ] = $larger;
			}
			return $filled;
		}

		/**
		 * Returns a registered image size, or 'full'.
		 *
		 * @since 1.2.5
		 *
		 * @param mixed $size Chosen size.
		 * @return string
		 */
		private function image_size( $size ): string {
			return is_string( $size ) && in_array( $size, get_intermediate_image_sizes(), true ) ? $size : 'full';
		}

		/**
		 * Returns the slider settings the wrapper holds.
		 *
		 * @since 1.2.5
		 *
		 * @param string $html Rendered block markup. A style element may come first.
		 * @return string JSON, or '' when there is none.
		 */
		private function settings( string $html ): string {
			$processor = new \WP_HTML_Tag_Processor( $html );
			while ( $processor->next_tag() ) {
				$settings = $processor->get_attribute( 'data-swiper-settings' );
				if ( is_string( $settings ) ) {
					return $settings;
				}
			}
			return '';
		}
	}
}
