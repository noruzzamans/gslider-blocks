/**
 * The math of the divider.
 */
import { directionOfTravel, pointToValue } from '../position';

/** A frame that starts 100px from the left and is 400px wide. */
const FRAME = { left: 100, right: 500 };

describe( 'pointToValue', () => {
	it.each( [
		[ 100, 0 ],
		[ 200, 25 ],
		[ 300, 50 ],
		[ 500, 100 ],
		// Outside the frame, on a drag that left it.
		[ 20, 0 ],
		[ 900, 100 ],
	] )( 'counts %ipx from the left edge: %i', ( x, value ) => {
		expect( pointToValue( x, FRAME, 'ltr' ) ).toBe( value );
	} );

	it.each( [
		[ 500, 0 ],
		[ 400, 25 ],
		[ 300, 50 ],
		[ 100, 100 ],
		[ 900, 0 ],
		[ 20, 100 ],
	] )(
		'counts %ipx from the right edge in a right-to-left frame: %i',
		( x, value ) => {
			expect( pointToValue( x, FRAME, 'rtl' ) ).toBe( value );
		}
	);

	it( 'keeps the fraction, so that a wide picture moves smoothly', () => {
		expect( pointToValue( 101, FRAME, 'ltr' ) ).toBe( 0.25 );
	} );
} );

describe( 'directionOfTravel', () => {
	it.each( [
		[ 0, 0, null ],
		[ 7, 0, null ],
		[ 0, -7, null ],
		[ 5, 5, null ],
		[ 8, 0, 'along' ],
		[ -8, 3, 'along' ],
		[ 30, 29, 'along' ],
		[ 0, 8, 'across' ],
		[ 3, -8, 'across' ],
		// As much across as along is no drag.
		[ 20, 20, 'across' ],
	] )( 'after %ipx sideways and %ipx down: %s', ( x, y, direction ) => {
		expect( directionOfTravel( x, y ) ).toBe( direction );
	} );
} );
