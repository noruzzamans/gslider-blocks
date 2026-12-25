import {
	createLightbox,
	isSupported,
	parseVideoUrl,
	version,
} from './index.js';

const library = Object.freeze( {
	createLightbox,
	isSupported,
	parseVideoUrl,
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
