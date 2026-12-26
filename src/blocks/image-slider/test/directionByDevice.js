/**
 * External dependencies
 */
import { readFileSync } from 'fs';

/**
 * Internal dependencies
 */
import { followDirection, withDirections } from '../directionByDevice';

// The file that a page loads. It only sets a global.
const loadSwiper = () =>
	// eslint-disable-next-line no-new-func
	new Function(
		`${ readFileSync( 'assets/js/swiper-bundle.min.js' ) }\nreturn Swiper;`
	)();

const wrapperWith = ( classes ) => {
	document.body.innerHTML = `<div class="gslider-image-slider-wrapper ${ classes }"><div class="swiper"></div><div class="swiper-pagination-progressbar"></div></div>`;
	return document.body.firstElementChild;
};

const settings = {
	direction: 'vertical',
	touchReleaseOnEdges: true,
	mousewheel: { releaseOnEdges: true },
	pagination: { type: 'progressbar', progressbarOpposite: true },
	breakpoints: {
		0: { slidesPerView: 1, pagination: { enabled: true } },
		768: { slidesPerView: 2, pagination: { enabled: true } },
		1025: { slidesPerView: 3, pagination: { enabled: false } },
	},
};

const { innerWidth, matchMedia } = window;

afterEach( () => {
	window.innerWidth = innerWidth;
	window.matchMedia = matchMedia;
} );

it( 'changes nothing for a slider with one direction', () => {
	const wrapper = wrapperWith( 'is-direction-vertical' );
	expect( withDirections( settings, wrapper ) ).toBe( settings );
} );

it.each( [
	[ 390, 'horizontal' ],
	[ 820, 'vertical' ],
	[ 1280, 'vertical' ],
] )( 'starts at %i px with the direction %s', ( width, direction ) => {
	window.innerWidth = width;
	const vertical = direction === 'vertical';
	const result = withDirections(
		settings,
		wrapperWith(
			'is-direction-vertical is-direction-by-device is-vertical-desktop is-vertical-tablet'
		)
	);
	expect( result ).toMatchObject( {
		direction,
		touchReleaseOnEdges: vertical,
		pagination: { type: 'progressbar', progressbarOpposite: vertical },
	} );
	expect( result.breakpoints[ 0 ] ).toEqual( {
		slidesPerView: 1,
		direction: 'horizontal',
		touchReleaseOnEdges: false,
		mousewheel: { releaseOnEdges: false },
		pagination: { enabled: true, progressbarOpposite: false },
	} );
	expect( result.breakpoints[ 1025 ] ).toEqual( {
		slidesPerView: 3,
		direction: 'vertical',
		touchReleaseOnEdges: true,
		mousewheel: { releaseOnEdges: true },
		pagination: { enabled: false, progressbarOpposite: true },
	} );
} );

it( 'leaves the mouse wheel off', () => {
	const { breakpoints } = withDirections(
		{ ...settings, mousewheel: false },
		wrapperWith( 'is-direction-by-device is-vertical-desktop' )
	);
	expect( breakpoints[ 1025 ] ).not.toHaveProperty( 'mousewheel' );
} );

it( 'follows Swiper from one direction to the other', () => {
	const wrapper = wrapperWith( '' );
	const el = wrapper.querySelector( '.swiper' );
	const bar = wrapper.querySelector( '.swiper-pagination-progressbar' );
	let horizontal = false;
	let change;
	followDirection( {
		el,
		isHorizontal: () => horizontal,
		on: ( event, listener ) => {
			change = listener;
		},
		wrapperEl: document.createElement( 'div' ),
	} );

	change();
	expect( el.style.touchAction ).toBe( 'auto' );
	expect( bar.className ).toContain( 'progressbar-opposite' );

	horizontal = true;
	change();
	expect( el.style.touchAction ).toBe( '' );
	expect( bar.className ).not.toContain( 'progressbar-opposite' );
} );

it( 'is as wide as the slider after a turn from rows to a vertical phone', () => {
	const wrapper = wrapperWith(
		'is-direction-vertical is-direction-by-device is-vertical-mobile'
	);
	const el = wrapper.querySelector( '.swiper' );
	el.innerHTML = `<div class="swiper-wrapper">${ '<div class="swiper-slide"></div>'.repeat(
		8
	) }</div>`;
	const track = el.firstElementChild;
	Object.defineProperties( el, {
		clientWidth: { get: () => Math.min( window.innerWidth, 600 ) },
		offsetWidth: { get: () => Math.min( window.innerWidth, 600 ) },
		clientHeight: { get: () => 400 },
	} );
	window.matchMedia = ( query ) => ( {
		matches: window.innerWidth >= parseFloat( query.match( /[\d.]+/ ) ),
	} );
	const turnTo = ( width ) => {
		window.innerWidth = width;
		window.dispatchEvent( new Event( 'resize' ) );
	};
	const twoRows = { slidesPerView: 2, grid: { rows: 2 } };

	window.innerWidth = 844;
	const Swiper = loadSwiper();
	const swiper = new Swiper( el, {
		...withDirections(
			{
				direction: 'vertical',
				breakpoints: {
					0: { slidesPerView: 1, grid: { rows: 1 } },
					768: twoRows,
					1025: twoRows,
				},
			},
			wrapper
		),
		resizeObserver: false,
	} );
	followDirection( swiper );
	expect( track.style.width ).toBe( '1200px' );

	turnTo( 390 );
	expect( swiper.params.direction ).toBe( 'vertical' );
	expect( track.style.width ).toBe( '' );
	expect( track.style.height ).toBe( '' );

	turnTo( 1280 );
	expect( swiper.params.direction ).toBe( 'horizontal' );
	expect( track.style.width ).toBe( '1200px' );
	swiper.destroy();
} );
