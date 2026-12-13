<?php
/**
 * Product Carousel card builder.
 *
 * Builds one carousel slide for a WooCommerce product: image, sale badge,
 * name and price, linked to the product page.
 *
 * @package GSlider\Blocks\ProductCarousel
 * @since   1.2.4
 */

namespace GSlider\Blocks\ProductCarousel;

if ( ! defined( 'ABSPATH' ) ) {
    exit;
}

if ( ! class_exists( ProductCardBuilder::class, false ) ) {

    /**
     * Renders Product Carousel slide cards.
     *
     * Every commerce element comes from WooCommerce: the image from
     * WC_Product::get_image(), the price from WC_Product::get_price_html()
     * and the badge from the `woocommerce_sale_flash` filter, the link
     * through the `woocommerce_loop_product_link` filter. The block never
     * computes a price, so currency, tax display and plugins that filter
     * prices keep working. That HTML is printed as WooCommerce returns it,
     * after its own filters, as WooCommerce's templates print it; text the
     * block prints itself is escaped.
     *
     * @since 1.2.4
     */
    class ProductCardBuilder {

        /**
         * Tags the product name may use.
         *
         * @since 1.2.4
         *
         * @var string[]
         */
        private const NAME_TAGS = array( 'h2', 'h3', 'h4', 'h5', 'h6', 'p', 'div', 'span' );

        /**
         * Renders a `.swiper-slide` card for a product.
         *
         * Sets the global post and product for the card, as WooCommerce's
         * loop does, so WooCommerce functions and other plugins' filters see
         * the right product, and restores both afterwards.
         *
         * Context keys, each optional:
         * - `name_tag`: tag of the product name, default `h3`.
         * - `show_image`, `show_name`, `show_price`, `show_badge`: whether the
         *   image, the name, the price and the sale badge print, default true.
         * - `image_size`: image size, default `woocommerce_thumbnail`.
         * - `lazy_load`: whether the image loads lazily, default true.
         *
         * @since 1.2.4
         *
         * @param \WC_Product|int $product     Product or product ID.
         * @param array           $context     Rendering context.
         * @param string          $slide_class Class of the outer element.
         * @return string Slide HTML; empty when the product cannot be loaded.
         */
        public static function render_card( $product, array $context = array(), string $slide_class = 'swiper-slide' ): string {
            $product = $product instanceof \WC_Product ? $product : ( function_exists( 'wc_get_product' ) ? wc_get_product( $product ) : false );
            if ( ! $product instanceof \WC_Product ) {
                return '';
            }

            $post = get_post( $product->get_id() );
            if ( ! $post instanceof \WP_Post ) {
                return '';
            }

            $previous_post    = $GLOBALS['post'] ?? null;
            $previous_product = $GLOBALS['product'] ?? null;

            $GLOBALS['post'] = $post; // phpcs:ignore WordPress.WP.GlobalVariablesOverride.Prohibited -- Set like WooCommerce's loop, restored below.
            setup_postdata( $post );
            wc_setup_product_data( $post );

            $html = self::build_card( $product, $post, $context, $slide_class );

            $GLOBALS['post'] = $previous_post; // phpcs:ignore WordPress.WP.GlobalVariablesOverride.Prohibited -- Restores the caller's post.
            if ( $previous_post instanceof \WP_Post ) {
                setup_postdata( $previous_post );
            }
            if ( null === $previous_product ) {
                unset( $GLOBALS['product'] );
            } else {
                $GLOBALS['product'] = $previous_product; // phpcs:ignore WordPress.WP.GlobalVariablesOverride.Prohibited -- Restores the caller's product.
            }

            return $html;
        }

        /**
         * Builds the card markup once the product is set up.
         *
         * @since 1.2.4
         *
         * @param \WC_Product $product     Product.
         * @param \WP_Post    $post        Product post.
         * @param array       $context     Rendering context.
         * @param string      $slide_class Class of the outer element.
         * @return string
         */
        private static function build_card( \WC_Product $product, \WP_Post $post, array $context, string $slide_class ): string {
            $link      = (string) apply_filters( 'woocommerce_loop_product_link', $product->get_permalink(), $product );
            $name      = trim( wp_strip_all_tags( get_the_title( $post ) ) );
            $show_name = self::shows( $context, 'show_name' );

            $name_tag = isset( $context['name_tag'] ) ? strtolower( (string) $context['name_tag'] ) : 'h3';
            if ( ! in_array( $name_tag, self::NAME_TAGS, true ) ) {
                $name_tag = 'h3';
            }

            $image_size = isset( $context['image_size'] ) && '' !== (string) $context['image_size'] ? (string) $context['image_size'] : 'woocommerce_thumbnail';
            $lazy_load  = ! isset( $context['lazy_load'] ) || ! empty( $context['lazy_load'] );
            $image      = self::shows( $context, 'show_image' ) ? $product->get_image( $image_size, array( 'loading' => $lazy_load ? 'lazy' : 'eager' ) ) : '';

            $badge = '';
            if ( self::shows( $context, 'show_badge' ) && $product->is_on_sale() ) {
                $badge = (string) apply_filters( 'woocommerce_sale_flash', '<span class="onsale">' . esc_html__( 'Sale!', 'gslider-blocks' ) . '</span>', $post, $product );
            }

            // One link per card: with the name linked, the image link is a pointer-only duplicate.
            $image_link_attributes = $show_name
                ? ' tabindex="-1" aria-hidden="true"'
                : ' aria-label="' . esc_attr( $name ) . '"';

            // `first` and `last` mark the columns of WooCommerce's shop grid, which a carousel does not have.
            $classes = array_diff( (array) wc_get_product_class( '', $product ), array( 'first', 'last' ) );
            $classes = array_merge( array( 'gslider-product-carousel-card' ), $classes );
            $classes = array_filter( array_map( 'sanitize_html_class', $classes ) );

            $html  = '<div class="' . esc_attr( $slide_class ) . '">' . "\n";
            $html .= '    <article class="' . esc_attr( implode( ' ', array_unique( $classes ) ) ) . '">' . "\n";
            if ( '' !== $image ) {
                $html .= '        <div class="gslider-product-carousel-image">' . "\n";
                $html .= '            <a class="gslider-product-carousel-image-link" href="' . esc_url( $link ) . '"' . $image_link_attributes . '>' . $image . '</a>' . "\n"; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Filtered WooCommerce image HTML.
                if ( '' !== $badge ) {
                    $html .= '            ' . $badge . "\n"; // Filtered WooCommerce badge HTML, printed as WooCommerce prints it.
                }
                $html .= '        </div>' . "\n";
            }
            $html .= '        <div class="gslider-product-carousel-body">' . "\n";
            if ( $show_name ) {
                $html .= '            <' . $name_tag . ' class="gslider-product-carousel-name"><a class="gslider-product-carousel-name-link" href="' . esc_url( $link ) . '">' . esc_html( $name ) . '</a></' . $name_tag . '>' . "\n";
            }
            $price = self::shows( $context, 'show_price' ) ? (string) $product->get_price_html() : '';
            if ( '' !== $price ) {
                $html .= '            <div class="gslider-product-carousel-price"><span class="price">' . $price . '</span></div>' . "\n"; // Filtered WooCommerce price HTML.
            }
            $html .= '        </div>' . "\n";
            $html .= '    </article>' . "\n";
            $html .= '</div>' . "\n";

            return $html;
        }

        /**
         * Whether a card part prints; a missing context key means it does.
         *
         * @since 1.2.4
         *
         * @param array  $context Rendering context.
         * @param string $key     Context key, such as `show_price`.
         * @return bool
         */
        private static function shows( array $context, string $key ): bool {
            return ! isset( $context[ $key ] ) || ! empty( $context[ $key ] );
        }
    }
}
