/**
 * Helpers of the browser tests: a slider on a page, used and read the way a
 * visitor does. Nothing here asks Swiper where it is; a slide counts as shown
 * when it can be seen.
 */
const base = require( '@playwright/test' );

const { expect } = base;

/**
 * Fails a test when its page logs an error or one of its files is missing.
 */
const test = base.test.extend( {
	page: async ( { page, baseURL }, use ) => {
		const errors = [];
		page.on( 'pageerror', ( error ) => errors.push( String( error ) ) );
		page.on( 'response', ( response ) => {
			if (
				response.status() >= 400 &&
				response.url().startsWith( baseURL )
			) {
				errors.push( `${ response.status() } ${ response.url() }` );
			}
		} );
		await use( page );
		expect( errors, 'errors on the page' ).toEqual( [] );
	},
} );

const BLOCKS = [
	'base',
	'flexi-content',
	'image-slider',
	'logo-carousel',
	'news-ticker',
	'post-carousel',
	'product-carousel',
	'testimonial',
];

class Slider {
	/**
	 * @param {Object} page  Playwright page.
	 * @param {string} block Folder name of the block; any block when left out.
	 */
	constructor( page, block ) {
		const blocks = block ? [ block ] : BLOCKS;
		this.page = page;
		this.root = page
			.locator(
				blocks
					.map( ( name ) => `.gslider-${ name }-wrapper` )
					.join( ', ' )
			)
			.first();
		// The first one is the slider itself, a second one its thumbnails.
		this.track = this.root.locator( '.swiper' ).first();
		this.next = this.root.locator( '.swiper-button-next' );
		this.prev = this.root.locator( '.swiper-button-prev' );
		this.dots = this.root.locator( '.swiper-pagination-bullet' );
	}

	async ready() {
		await expect( this.track ).toHaveClass( /swiper-initialized/ );
		await this.track.scrollIntoViewIfNeeded();
		await this.settle();
		return this;
	}

	/**
	 * Waits until the slides stand still.
	 */
	async settle() {
		await this.track.evaluate( async ( track ) => {
			const read = () =>
				[ ...track.querySelectorAll( '.swiper-slide' ) ]
					.map( ( slide ) => {
						const { x, y } = slide.getBoundingClientRect();
						const { opacity, transform } =
							window.getComputedStyle( slide );
						return [ x, y, opacity, transform ].join();
					} )
					.join( ';' );
			let last = '';
			let still = 0;
			for ( let i = 0; i < 100 && still < 3; i++ ) {
				const now = read();
				still = now === last ? still + 1 : 0;
				last = now;
				await new Promise( ( done ) => setTimeout( done, 50 ) );
			}
		} );
	}

	/**
	 * The slides a visitor sees, in reading order, each as its text and image
	 * descriptions. An empty slot is an empty string.
	 *
	 * @return {Promise<string[]>} One entry per slide in view.
	 */
	inView() {
		return this.track.evaluate( ( track ) => {
			const name = ( slide ) =>
				[
					slide.textContent,
					...[ ...slide.querySelectorAll( 'img' ) ].map(
						( image ) => image.alt
					),
				]
					.join( ' ' )
					.replace( /\s+/g, ' ' )
					.trim();
			const frame = track.getBoundingClientRect();
			const slides = [ ...track.querySelectorAll( '.swiper-slide' ) ];

			// These effects stack the slides: the one on top is the one shown.
			if (
				/swiper-(fade|cube|flip|cards|coverflow)/.test(
					track.className
				)
			) {
				const top = document
					.elementsFromPoint(
						frame.x + frame.width / 2,
						Math.min(
							frame.y + frame.height / 2,
							window.innerHeight - 5
						)
					)
					.map( ( element ) => element.closest( '.swiper-slide' ) )
					.find( Boolean );
				return top ? [ name( top ) ] : [];
			}

			const inside = ( slide ) => {
				const box = slide.getBoundingClientRect();
				return (
					box.width > 0 &&
					box.left >= frame.left - 2 &&
					box.right <= frame.right + 2 &&
					box.top >= frame.top - 2 &&
					box.bottom <= frame.bottom + 2
				);
			};
			return slides.filter( inside ).map( name );
		} );
	}

	/**
	 * Every slide of the slider.
	 *
	 * @return {Promise<number>} Slides, empty ones left out.
	 */
	count() {
		return this.track
			.locator( '.swiper-slide:not(.swiper-slide-blank)' )
			.count();
	}

	async press( control ) {
		await control.click();
		await this.settle();
		return this.inView();
	}

	/**
	 * Drags the slider across most of its width, like a long swipe. The drag
	 * keeps away from the arrows in the middle: Swiper reads the mouse on an
	 * arrow as a press.
	 *
	 * @param {boolean} isVertical Whether the slider moves up and down.
	 */
	async swipe( isVertical = false ) {
		const box = await this.track.boundingBox();
		const point = ( along, across = 0.25 ) =>
			isVertical
				? [ box.x + box.width * across, box.y + box.height * along ]
				: [ box.x + box.width * along, box.y + box.height * across ];
		await this.page.mouse.move( ...point( 0.95 ) );
		await this.page.mouse.down();
		await this.page.mouse.move( ...point( 0.5 ), { steps: 6 } );
		await this.page.mouse.move( ...point( 0.05 ), { steps: 6 } );
		await this.page.mouse.up();
		await this.settle();
		return this.inView();
	}

	/**
	 * Moves on until the first page is back, and collects every page.
	 *
	 * @param {Function} move Goes one step and returns the slides in view.
	 * @return {Promise<Array<string[]>>} The slides of each page.
	 */
	async goAround( move ) {
		const start = await this.inView();
		const pages = [ start ];
		for ( let i = 0; i < 12; i++ ) {
			const view = await move();
			if ( view.join() === start.join() ) {
				return pages;
			}
			pages.push( view );
		}
		throw new Error(
			`Not back at the first page after 12 steps: ${ JSON.stringify(
				pages
			) }`
		);
	}
}

module.exports = { test, expect, Slider };
