<?php
/**
 * Product Carousel "Recently viewed" source: what the visitor's browser
 * remembers, rendered with the block's own cards after the page loads.
 *
 * @package GSlider
 * @since 1.2.4
 */

namespace GSlider\Blocks\ProductCarousel;

use GSlider\Interfaces\Registrable;
use GSlider\Query\ProductQueryBuilder;
use GSlider\Traits\SingletonTrait;

if ( ! defined( 'ABSPATH' ) ) {
    exit;
}

if ( ! class_exists( '\GSlider\Blocks\ProductCarousel\RecentlyViewed', false ) ) {

    /**
     * Nothing about the visitor reaches the server's page or a cookie:
     *
     * - A product page remembers its product in the browser's local storage
     *   (`gslider_recently_viewed`), once a carousel with this source has
     *   been shown on the site.
     * - The block prints an empty carousel with its card settings, signed,
     *   so a cached page stays the same for everyone.
     * - The block's script sends the remembered IDs with those settings to
     *   `POST gslider/v1/product-cards`, which answers with the same cards
     *   as the server renders, for products anyone may see.
     */
    final class RecentlyViewed implements Registrable {

        use SingletonTrait;

        /** Source slug. */
        public const SOURCE = 'recently_viewed';

        /** Local storage key of the remembered product IDs. */
        public const STORAGE_KEY = 'gslider_recently_viewed';

        /** Most products remembered. */
        public const MAX_REMEMBERED = 30;

        /** Option set once a carousel with this source is shown. */
        public const IN_USE_OPTION = 'gslider_recently_viewed_in_use';

        /** REST route base. */
        public const ROUTE_BASE = 'product-cards';

        /**
         * Registers the route and the product page script.
         *
         * @since 1.2.4
         *
         * @return void
         */
        public function register(): void {
            add_action( 'rest_api_init', array( $this, 'register_routes' ) );
            add_action( 'wp_footer', array( $this, 'print_remember_script' ) );
        }

        /**
         * Registers `POST gslider/v1/product-cards` when WooCommerce runs.
         *
         * @since 1.2.4
         *
         * @return void
         */
        public function register_routes(): void {
            if ( ! function_exists( 'wc_get_product' ) ) {
                return;
            }
            register_rest_route(
                ProductQuickView::ROUTE_NAMESPACE,
                '/' . self::ROUTE_BASE,
                array(
                    'methods'             => 'POST',
                    'callback'            => array( $this, 'get_cards' ),
                    // Only products anyone may see, with settings the server signed; get_cards() checks both.
                    'permission_callback' => '__return_true',
                    'args'                => array(
                        'settings'  => array(
                            'type'     => 'string',
                            'required' => true,
                        ),
                        'signature' => array(
                            'type'     => 'string',
                            'required' => true,
                        ),
                        'ids'       => array(
                            'type'     => 'array',
                            'required' => true,
                            'items'    => array( 'type' => 'integer' ),
                        ),
                    ),
                )
            );
        }

        /**
         * The block's card settings for the page, and their signature.
         *
         * @since 1.2.4
         *
         * @param array  $card_context Card options from ProductCarouselRenderer::build_card_context(), before the badges load.
         * @param string $card_source  `gslider` or `theme`.
         * @param int    $limit        Most products to show.
         * @param bool   $hide_out_of_stock Whether sold-out products are left out.
         * @return array{settings: string, signature: string}
         */
        public static function sign( array $card_context, string $card_source, int $limit, bool $hide_out_of_stock = false ): array {
            $settings = (string) wp_json_encode(
                array(
                    'context'           => $card_context,
                    'card'              => 'theme' === $card_source ? 'theme' : 'gslider',
                    'limit'             => max( 1, min( ProductQueryBuilder::MAX_PRODUCTS, $limit ) ),
                    'hide_out_of_stock' => $hide_out_of_stock,
                )
            );
            return array(
                'settings'  => $settings,
                'signature' => wp_hash( $settings, 'nonce' ),
            );
        }

        /**
         * The cards of the remembered products, in the order given.
         *
         * @since 1.2.4
         *
         * @param \WP_REST_Request $request Request.
         * @return \WP_REST_Response|\WP_Error
         */
        public function get_cards( $request ) {
            $settings  = (string) $request->get_param( 'settings' );
            $signature = (string) $request->get_param( 'signature' );
            if ( '' === $settings || ! hash_equals( wp_hash( $settings, 'nonce' ), $signature ) ) {
                return new \WP_Error( 'gslider_cards_invalid', __( 'These settings were not made by this site.', 'gslider-blocks' ), array( 'status' => 400 ) );
            }
            $data = json_decode( $settings, true );
            if ( ! is_array( $data ) || ! is_array( $data['context'] ?? null ) ) {
                return new \WP_Error( 'gslider_cards_invalid', __( 'These settings were not made by this site.', 'gslider-blocks' ), array( 'status' => 400 ) );
            }

            $context           = $data['context'];
            $context['badges'] = ProductBadges::load( (array) ( $context['badges'] ?? array() ) );
            $limit = max( 1, min( ProductQueryBuilder::MAX_PRODUCTS, (int) ( $data['limit'] ?? 6 ) ) );
            $theme = 'theme' === ( $data['card'] ?? '' );

            $html  = '';
            $count = 0;
            foreach ( self::read_ids( $request->get_param( 'ids' ) ) as $id ) {
                if ( $count >= $limit ) {
                    break;
                }
                $product = wc_get_product( $id );
                if ( ! $product instanceof \WC_Product || ! ProductQuickView::can_show( $product ) ) {
                    continue;
                }
                if ( ! empty( $data['hide_out_of_stock'] ) && ! $product->is_in_stock() ) {
                    continue;
                }
                $card = $theme ? ProductCardBuilder::render_theme_card( $product ) : ProductCardBuilder::render_card( $product, $context );
                if ( '' !== $card ) {
                    $html .= $card;
                    ++$count;
                }
            }

            return rest_ensure_response(
                array(
                    'html'  => $html,
                    'count' => $count,
                )
            );
        }

        /**
         * Positive, unique product IDs, at most the remembered number.
         *
         * @since 1.2.4
         *
         * @param mixed $raw IDs.
         * @return int[]
         */
        public static function read_ids( $raw ): array {
            $ids = array();
            foreach ( is_array( $raw ) ? $raw : array() as $value ) {
                $id = is_int( $value ) || ( is_string( $value ) && ctype_digit( $value ) ) ? (int) $value : 0;
                if ( $id > 0 && ! in_array( $id, $ids, true ) ) {
                    $ids[] = $id;
                }
            }
            return array_slice( $ids, 0, self::MAX_REMEMBERED );
        }

        /**
         * Notes that a carousel with this source is shown, so product pages
         * start remembering what the visitor views. Written once.
         *
         * @since 1.2.4
         *
         * @return void
         */
        public static function mark_in_use(): void {
            if ( ! get_option( self::IN_USE_OPTION ) ) {
                update_option( self::IN_USE_OPTION, 1, true );
            }
        }

        /**
         * On a product page, a few lines that put the product first in the
         * browser's list. No cookie, and nothing is sent anywhere.
         *
         * @since 1.2.4
         *
         * @return void
         */
        public function print_remember_script(): void {
            if ( ! get_option( self::IN_USE_OPTION ) || ! function_exists( 'is_product' ) || ! is_product() ) {
                return;
            }
            $id = (int) get_queried_object_id();
            if ( $id <= 0 ) {
                return;
            }
            $script = '(function(){try{var k=' . wp_json_encode( self::STORAGE_KEY ) . ',id=' . $id . ',s=window.localStorage,l=JSON.parse(s.getItem(k)||"[]");'
                . 'l=Array.isArray(l)?l.filter(function(x){return x!==id&&x>0;}):[];l.unshift(id);s.setItem(k,JSON.stringify(l.slice(0,' . self::MAX_REMEMBERED . ')));}catch(e){}})();';
            wp_print_inline_script_tag( $script, array( 'id' => 'gslider-recently-viewed' ) );
        }
    }
}
