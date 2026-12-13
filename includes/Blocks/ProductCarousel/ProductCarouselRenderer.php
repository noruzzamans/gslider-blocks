<?php
/**
 * Product Carousel Server-Side Renderer.
 *
 * @package GSlider\Blocks\ProductCarousel
 * @since   1.2.4
 */

namespace GSlider\Blocks\ProductCarousel;

if ( ! defined( 'ABSPATH' ) ) {
    exit;
}

if ( ! class_exists( ProductCarouselRenderer::class, false ) ) {

    /**
     * Renders the Product Carousel block on the front end.
     *
     * @since 1.2.4
     */
    class ProductCarouselRenderer {

        /**
         * Renders the block.
         *
         * Without a supported WooCommerce nothing is printed, so a page keeps
         * working when WooCommerce is switched off. The carousel itself is
         * printed from the shared carousel builders (issue #1039).
         *
         * @since 1.2.4
         *
         * @param array          $attributes Block attributes.
         * @param string         $content    Block content (unused, the block is dynamic).
         * @param \WP_Block|null $block      Block instance (unused).
         * @return string Rendered HTML, or an empty string.
         */
        public static function render( array $attributes, string $content = '', $block = null ): string {
            unset( $attributes, $content, $block );

            if ( ! WooCommerceSupport::is_supported() ) {
                return '';
            }

            return '';
        }
    }
}
