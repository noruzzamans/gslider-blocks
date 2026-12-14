import initCarousels from '@Carousel/view';
import bindEntrance from '@Carousel/entrance';

const WRAPPER_SELECTOR = '.gslider-post-carousel-wrapper';

document.addEventListener( 'DOMContentLoaded', () => {
	initCarousels( WRAPPER_SELECTOR );
	document
		.querySelectorAll( WRAPPER_SELECTOR )
		.forEach( ( wrapper ) =>
			bindEntrance( wrapper, '.gslider-post-carousel-card' )
		);
} );
