<?php
/**
 * Unit tests for GSlider\Blocks\ProductCarousel\ProductCarouselRenderer.
 *
 * Verifies that:
 * 1. On a site without WooCommerce the block prints nothing, whatever its attributes.
 *
 * The carousel output is tested with the issue that prints it (#1039).
 *
 * @package GSlider\Tests\Blocks\ProductCarousel
 */

require_once dirname( __DIR__, 2 ) . '/bootstrap.php';
require_once ABSPATH . 'includes/Blocks/ProductCarousel/WooCommerceSupport.php';
require_once ABSPATH . 'includes/Blocks/ProductCarousel/ProductCarouselRenderer.php';

use GSlider\Blocks\ProductCarousel\ProductCarouselRenderer;

/**
 * Test class for GSlider\Blocks\ProductCarousel\ProductCarouselRenderer.
 */
class ProductCarouselRendererTest {

	/**
	 * Assert two values are identical.
	 *
	 * @param mixed  $expected Expected value.
	 * @param mixed  $actual   Actual value.
	 * @param string $message  Message.
	 * @return void
	 */
	private function assert_same( $expected, $actual, string $message ): void {
		if ( $expected !== $actual ) {
			fwrite( STDERR, "FAIL: {$message} (Expected: " . var_export( $expected, true ) . ', Got: ' . var_export( $actual, true ) . ")\n" );
			exit( 1 );
		}
		fwrite( STDOUT, "OK: {$message}\n" );
	}

	/**
	 * Runs every test.
	 *
	 * @return void
	 */
	public function run_all_tests(): void {
		$this->test_renders_nothing_without_woocommerce();
		fwrite( STDOUT, "\nAll ProductCarouselRenderer tests passed.\n" );
	}

	/**
	 * Test 1: without WooCommerce the block prints nothing.
	 *
	 * @return void
	 */
	public function test_renders_nothing_without_woocommerce(): void {
		$this->assert_same( false, class_exists( 'WooCommerce', false ), 'This test runs without WooCommerce' );
		$this->assert_same( '', ProductCarouselRenderer::render( array() ), 'A block with only defaults prints nothing' );
		$this->assert_same(
			'',
			ProductCarouselRenderer::render(
				array(
					'blockId'         => 'gslider-product-carousel-1a2b3c4d',
					'productSource'   => 'featured',
					'productsPerPage' => array( 'Desktop' => 12 ),
				),
				'<p>content</p>'
			),
			'A configured block prints nothing either'
		);
	}
}

( new ProductCarouselRendererTest() )->run_all_tests();
