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
use GSlider\Traits\SingletonTrait;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

if ( ! class_exists( SlideImages::class, false ) ) {

	/**
	 * Adds `srcset` and `sizes` to the slide images when the block is rendered.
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
			 * Filters whether slide images get `srcset` and `sizes`.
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

			$images = $block['attrs']['images'] ?? [];

			return ResponsiveImages::add(
				$block_content,
				[
					'items'       => is_array( $images ) ? $images : [],
					'skip_class'  => self::POSTER_CLASS,
					'breakpoints' => ResponsiveImages::breakpoints_from_settings( $this->settings( $block_content ) ),
				]
			);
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
