/**
 * Internal dependencies
 */
import { followDirection, withDirections } from '../directionByDevice';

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

const { innerWidth } = window;

afterEach( () => {
	window.innerWidth = innerWidth;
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
	} );

	change();
	expect( el.style.touchAction ).toBe( 'auto' );
	expect( bar.className ).toContain( 'progressbar-opposite' );

	horizontal = true;
	change();
	expect( el.style.touchAction ).toBe( '' );
	expect( bar.className ).not.toContain( 'progressbar-opposite' );
} );
