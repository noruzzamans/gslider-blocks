<?php
/**
 * Unit tests for GSlider\Carousel\WrapperAttribute.
 *
 * Verifies that the attribute lands on the wrapper only, and is escaped.
 *
 * @package GSlider\Tests\Carousel
 */

require_once dirname( __DIR__ ) . '/bootstrap.php';
require_once ABSPATH . 'includes/Carousel/WrapperAttribute.php';

use GSlider\Carousel\WrapperAttribute;

$gslider_cases = array(
	'The first element with the class gets it'      => array( '<style>.wrap{}</style><p>a</p><div class="a wrap"></div><div class="wrap"></div>', 'x', '<style>.wrap{}</style><p>a</p><div data-t="x" class="a wrap"></div><div class="wrap"></div>' ),
	'A longer class name is another class'          => array( '<div class="wrap-inner"></div>', 'x', '<div class="wrap-inner"></div>' ),
	'Markup without the class stays the same'       => array( '<div></div>', 'x', '<div></div>' ),
	'Empty markup stays empty'                      => array( '', 'x', '' ),
	'True writes an attribute without a value'      => array( '<div class="wrap"></div>', true, '<div data-t class="wrap"></div>' ),
	'An attribute that is there is written over'    => array( '<div class="wrap" data-t="old"></div>', 'new', '<div class="wrap" data-t="new"></div>' ),
);

foreach ( $gslider_cases as $gslider_message => list( $gslider_html, $gslider_value, $gslider_expected ) ) {
	$gslider_actual = WrapperAttribute::add( $gslider_html, 'wrap', 'data-t', $gslider_value );
	if ( $gslider_expected !== $gslider_actual ) {
		fwrite( STDERR, "FAIL: {$gslider_message}\n  Expected: {$gslider_expected}\n  Actual: {$gslider_actual}\n" );
		exit( 1 );
	}
	echo "OK: {$gslider_message}\n";
}

$gslider_actual = WrapperAttribute::add( '<div class="wrap"></div>', 'wrap', 'data-t', '"><script>' );
if ( false !== strpos( $gslider_actual, '<script>' ) || 1 !== substr_count( $gslider_actual, '>' ) - 1 ) {
	fwrite( STDERR, "FAIL: The value is not escaped: {$gslider_actual}\n" );
	exit( 1 );
}
echo "OK: The value is escaped\n";

echo "\nAll WrapperAttribute unit tests passed successfully!\n";
