<?php
/**
 * Allows the picture element in post content.
 *
 * @package GSlider\Carousel
 * @since   1.2.5
 */

namespace GSlider\Carousel;

use GSlider\Interfaces\Registrable;
use GSlider\Traits\SingletonTrait;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

if ( ! class_exists( PictureMarkup::class, false ) ) {

	/**
	 * Lets users without `unfiltered_html` save an image that differs per device.
	 *
	 * WordPress removes elements it does not know from the content these users
	 * save. Without `picture` and `source` the image of the smaller screens would
	 * be lost, and the block would no longer match its saved markup.
	 *
	 * @since 1.2.5
	 */
	class PictureMarkup implements Registrable {

		use SingletonTrait;

		/**
		 * The elements, with the attributes they may have. Neither can run a script.
		 *
		 * @since 1.2.5
		 *
		 * @var array<string, array<string, bool>>
		 */
		private const ELEMENTS = [
			'picture' => [],
			'source'  => [
				'media'  => true,
				'srcset' => true,
			],
		];

		/**
		 * Registers the filter of the allowed elements.
		 *
		 * @since 1.2.5
		 *
		 * @return void
		 */
		public function register(): void {
			add_filter( 'wp_kses_allowed_html', [ $this, 'allow' ], 10, 2 );
		}

		/**
		 * Adds the elements for post content.
		 *
		 * What WordPress or another plugin allows stays allowed.
		 *
		 * @since 1.2.5
		 *
		 * @param array|mixed  $allowed Allowed elements and their attributes.
		 * @param string|mixed $context Name of the content that is filtered.
		 * @return array|mixed
		 */
		public function allow( $allowed, $context = '' ) {
			if ( 'post' !== $context || ! is_array( $allowed ) ) {
				return $allowed;
			}

			/**
			 * Filters whether `<picture>` and `<source>` may be saved in post content.
			 *
			 * @since 1.2.5
			 *
			 * @param bool $enabled Default true.
			 */
			if ( ! apply_filters( 'gslider_allow_picture_markup', true ) ) {
				return $allowed;
			}

			foreach ( self::ELEMENTS as $element => $attributes ) {
				$existing            = $allowed[ $element ] ?? [];
				$allowed[ $element ] = is_array( $existing ) ? $existing + $attributes : $attributes;
			}
			return $allowed;
		}
	}
}
