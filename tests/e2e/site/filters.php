<?php
/**
 * Filters of the test site, loaded as a must-use plugin.
 *
 * @package GSliderBlocks
 */

if ( ! defined( 'ABSPATH' ) ) {
	return;
}

add_filter(
	'gslider_legacy_lightbox',
	static function ( $legacy ) {
		return $legacy || is_page( 'image-lightbox-legacy' );
	}
);
