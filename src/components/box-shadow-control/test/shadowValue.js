/**
 * Internal dependencies
 */
import { buildShadowStyle, fillShadowValues } from '../shadowValue';

/**
 * The value the control built before the fix, to prove complete arrays are
 * unchanged.
 *
 * @param {Array} values Stored values.
 * @return {string} CSS value.
 */
const previousStyle = ( values ) =>
	values
		.map( ( value, index ) =>
			index === 4 || index === 5 ? value : `${ value }px`
		)
		.join( ' ' );

describe( 'Box shadow control: shadow value', () => {
	it( 'keeps an untouched shadow empty', () => {
		expect( buildShadowStyle( [] ) ).toBe( '' );
		expect( buildShadowStyle( undefined ) ).toBe( '' );
		expect( buildShadowStyle( null ) ).toBe( '' );
	} );

	it( 'builds the same value as before for complete arrays', () => {
		[
			[ 0, 0, 0, 0, '', '#00000000' ],
			[ 2, 8, 20, 0, '', '#000000' ],
			[ -4, 6, 12, 2, 'inset', 'rgba(0,0,0,0.3)' ],
			[ 1.5, 2, 3, 4, '', '' ],
			[ 2, 8, 20 ],
			[ '3', '4', '5', '6', '', '#111' ],
		].forEach( ( values ) => {
			expect( buildShadowStyle( values ) ).toBe(
				previousStyle( values )
			);
		} );
	} );

	it( 'treats missing lengths as 0 instead of undefinedpx', () => {
		// eslint-disable-next-line no-sparse-arrays
		expect( buildShadowStyle( [ , 8, 20 ] ) ).toBe( '0px 8px 20px' );
		expect( buildShadowStyle( [ null, 8, 20 ] ) ).toBe( '0px 8px 20px' );
		expect( buildShadowStyle( [ undefined, 8 ] ) ).toBe( '0px 8px' );
		expect( buildShadowStyle( [ NaN, '', 'x', 4 ] ) ).toBe(
			'0px 0px 0px 4px'
		);
		expect(
			// eslint-disable-next-line no-sparse-arrays
			buildShadowStyle( [ , , , , , '#e11d48' ] )
		).toBe( '0px 0px 0px 0px  #e11d48' );
		expect( buildShadowStyle( [ 1, 2, 3, 4, null, null ] ) ).toBe(
			'1px 2px 3px 4px  '
		);
	} );

	it( 'fills the fields before the one being set', () => {
		expect( fillShadowValues( [], 1 ) ).toEqual( [ 0, 0 ] );
		expect( fillShadowValues( undefined, 2 ) ).toEqual( [ 0, 0, 0 ] );
		expect( fillShadowValues( [], 5 ) ).toEqual( [ 0, 0, 0, 0, '', '' ] );
		expect( fillShadowValues( [ null, 8 ], 2 ) ).toEqual( [ 0, 8, 0 ] );
		expect(
			fillShadowValues( [ 2, 8, 20, 0, 'inset', '#000' ], 1 )
		).toEqual( [ 2, 8, 20, 0, 'inset', '#000' ] );
	} );

	it( 'does not change the array it is given', () => {
		const values = [ null, 8 ];
		fillShadowValues( values, 3 );
		expect( values ).toEqual( [ null, 8 ] );
	} );
} );
