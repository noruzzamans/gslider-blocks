import { createLightbox, version } from './index.js';

const library = Object.freeze( { createLightbox, version } );

declare global {
	interface Window {
		ZenLightbox: typeof library;
	}
}

// A second copy of the file keeps the first object. Only an own property
// counts: an element with the ID "ZenLightbox" is not the library.
if ( ! Object.hasOwn( window, 'ZenLightbox' ) ) {
	window.ZenLightbox = library;
}
