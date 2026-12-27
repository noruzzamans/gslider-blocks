<?php
/**
 * Unit tests for GSlider\Carousel\PictureMarkup.
 *
 * @package GSlider\Tests\Carousel
 */

require_once dirname( __DIR__ ) . '/bootstrap.php';

use GSlider\Carousel\PictureMarkup;

/**
 * Stops the test run when two values differ.
 *
 * @param string $message  What is checked.
 * @param mixed  $expected Expected value.
 * @param mixed  $actual   Actual value.
 */
function gslider_picture_same( string $message, $expected, $actual ): void {
	if ( $expected !== $actual ) {
		fwrite( STDERR, "FAIL: {$message}\n  Expected: " . var_export( $expected, true ) . "\n  Actual:   " . var_export( $actual, true ) . "\n" );
		exit( 1 );
	}
	echo "OK: {$message}\n";
}

global $wp_filters;

$service = PictureMarkup::getInstance();
$service->register();
$hooked = $wp_filters['wp_kses_allowed_html'][0] ?? array();
gslider_picture_same( 'It is hooked on the allowed elements', array( $service, 'allow' ), $hooked['callback'] ?? null );
gslider_picture_same( 'It gets the context too', 2, $hooked['accepted_args'] );

$allowed = array( 'img' => array( 'src' => true ) );
$added   = array(
	'picture' => array(),
	'source'  => array(
		'media'  => true,
		'srcset' => true,
	),
);
gslider_picture_same( 'Post content gets the two elements', $allowed + $added, $service->allow( $allowed, 'post' ) );

foreach ( array( 'data', 'strip', 'entities', 'user_description', 'pre_term_description', '', array( 'b' => array() ) ) as $context ) {
	gslider_picture_same( 'Nothing changes for ' . var_export( $context, true ), $allowed, $service->allow( $allowed, $context ) );
}

$own = array(
	'picture' => array( 'class' => true ),
	'source'  => array(
		'type'  => true,
		'media' => array( 'maxlen' => 100 ),
	),
);
gslider_picture_same(
	'What is allowed already stays as it is',
	array(
		'picture' => array( 'class' => true ),
		'source'  => array(
			'type'   => true,
			'media'  => array( 'maxlen' => 100 ),
			'srcset' => true,
		),
	),
	$service->allow( $own, 'post' )
);
gslider_picture_same( 'A list that is none is left alone', null, $service->allow( null, 'post' ) );

add_filter( 'gslider_allow_picture_markup', '__return_false' );
gslider_picture_same( 'The filter switches it off', $allowed, $service->allow( $allowed, 'post' ) );
remove_all_filters( 'gslider_allow_picture_markup' );

echo "\nAll PictureMarkup unit tests passed successfully!\n";
