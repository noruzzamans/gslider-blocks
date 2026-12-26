/**
 * Internal dependencies
 */
import {
	autoWidthClasses,
	autoWidthOf,
	hasRoomToLoop,
	perViewFor,
} from '../autoWidth';

describe( 'Shared carousel: slides of natural width', () => {
	it.each( [
		undefined,
		null,
		{},
		'Desktop',
		{ Desktop: false, Tablet: false, Mobile: false },
		{ Desktop: 'true', Tablet: 1 },
	] )( 'is off for %j', ( value ) => {
		expect( autoWidthOf( value ) ).toBe( null );
	} );

	it( 'reads a switch per device', () => {
		expect( autoWidthOf( { Desktop: true, Mobile: 'yes' } ) ).toEqual( {
			Desktop: true,
			Tablet: false,
			Mobile: false,
		} );
	} );

	it( 'keeps the columns of a device that is off as they are', () => {
		const autoWidth = autoWidthOf( { Tablet: true } );
		expect( perViewFor( autoWidth, 'Tablet', 2 ) ).toBe( 'auto' );
		expect( perViewFor( autoWidth, 'Desktop', '3' ) ).toBe( '3' );
		expect( perViewFor( autoWidth, 'Mobile', 1.2 ) ).toBe( 1.2 );
		expect( perViewFor( null, 'Desktop', 3 ) ).toBe( 3 );
	} );

	it( 'gives a class for each device that is on', () => {
		expect( autoWidthClasses( null ) ).toBe( '' );
		expect(
			autoWidthClasses( autoWidthOf( { Desktop: true, Mobile: true } ) )
		).toBe( ' is-auto-width-desktop is-auto-width-mobile' );
	} );
} );

describe( 'hasRoomToLoop', () => {
	/**
	 * A slider 1000px wide. jsdom has no layout, so the sizes are set.
	 *
	 * @param {number[]} widths Widths of the slides.
	 * @param {number}   gap    Gap between them.
	 * @param {boolean}  isRtl  Whether the slides start at the right.
	 * @return {HTMLElement} The `.swiper` element.
	 */
	const makeSlider = ( widths, gap = 0, isRtl = false ) => {
		const element = document.createElement( 'div' );
		element.innerHTML = '<div class="swiper-wrapper"></div>';
		Object.defineProperty( element, 'clientWidth', { value: 1000 } );
		let left = 0;
		widths.forEach( ( offsetWidth ) => {
			const slide = document.createElement( 'div' );
			slide.className = 'swiper-slide';
			Object.defineProperties( slide, {
				offsetWidth: { value: offsetWidth },
				offsetLeft: {
					value: isRtl ? 1000 - left - offsetWidth : left,
				},
			} );
			left += offsetWidth + gap;
			element.firstChild.append( slide );
		} );
		return element;
	};

	it.each( [
		[ 'shorter', [ 700, 600, 600 ], 0, false ],
		[ 'as long', [ 700, 600, 700 ], 0, true ],
		[ 'longer', [ 900, 600, 700 ], 0, true ],
		[ 'long enough with its gaps', [ 700, 600, 660 ], 20, true ],
		[ 'too short with its gaps', [ 700, 600, 659 ], 20, false ],
	] )( 'in a row that is %s', ( name, widths, gap, expected ) => {
		expect( hasRoomToLoop( makeSlider( widths, gap ) ) ).toBe( expected );
		expect( hasRoomToLoop( makeSlider( widths, gap, true ) ) ).toBe(
			expected
		);
	} );

	it( 'is false for a centred row of any length', () => {
		const slider = makeSlider( [ 900, 800, 900, 800 ] );
		expect( hasRoomToLoop( slider, { centeredSlides: true } ) ).toBe(
			false
		);
		expect( hasRoomToLoop( slider, { centeredSlides: false } ) ).toBe(
			true
		);
	} );

	it( 'is false without slides', () => {
		expect( hasRoomToLoop( makeSlider( [] ) ) ).toBe( false );
	} );
} );
