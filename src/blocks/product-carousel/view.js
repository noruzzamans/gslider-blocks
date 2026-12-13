/**
 * Product Carousel Block - Front-end script.
 * Starts every Product Carousel on the page with the shared carousel code.
 */

import initCarousels from '@Carousel/view';

document.addEventListener( 'DOMContentLoaded', () => {
	initCarousels( '.gslider-product-carousel-wrapper' );
} );
