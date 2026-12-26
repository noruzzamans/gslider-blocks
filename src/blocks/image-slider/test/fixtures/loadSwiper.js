/**
 * External dependencies
 */
import { readFileSync } from 'fs';

/**
 * Loads the Swiper that a page gets. The file only sets a global.
 *
 * @return {Function} Swiper.
 */
export default () =>
	// eslint-disable-next-line no-new-func
	new Function(
		`${ readFileSync( 'assets/js/swiper-bundle.min.js' ) }\nreturn Swiper;`
	)();
