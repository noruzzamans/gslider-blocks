import {
	createLightbox as create,
	isSupported,
	parseVideoUrl,
	version,
	type ZenLightboxOptions,
} from './index.js';
import { swiperEngine } from './engines/swiper.js';

/**
 * Adds what this build has without being asked. A key that the options hold
 * themselves stays, whatever its value. Nothing is read here: a getter runs
 * once, in createLightbox().
 */
function withDefaults( options: unknown ): ZenLightboxOptions {
	const defaults = { engine: swiperEngine() };
	try {
		return typeof options === 'object' && ! Array.isArray( options )
			? Object.defineProperties(
					defaults,
					Object.getOwnPropertyDescriptors( options ?? {} )
			  )
			: defaults;
	} catch {
		// A proxy that throws.
		return defaults;
	}
}

const library = Object.freeze( {
	createLightbox: ( options?: ZenLightboxOptions ) =>
		create( withDefaults( options ) ),
	isSupported,
	parseVideoUrl,
	swiperEngine,
	version,
} );

declare global {
	interface Window {
		ZenLightbox: typeof library;
	}
}

// A server that renders the page has no window. A second copy of the file keeps
// the first object. Only an own property counts: an element with the ID
// "ZenLightbox" is not the library.
if (
	typeof window !== 'undefined' &&
	! Object.hasOwn( window, 'ZenLightbox' )
) {
	window.ZenLightbox = library;
}
