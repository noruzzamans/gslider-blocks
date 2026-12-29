/**
 * The editor saves the generated CSS in the post, and replaces it when it
 * differs by one character. So the CSS of settings that exist must not change.
 */

/**
 * External dependencies
 */
const path = require( 'path' );

/**
 * Internal dependencies
 */
import generateBeforeAfterStyle from '../styling';
import cases, { defaults } from './fixtures/cases';
import { expectFrozenFile } from '../../../test/helpers/frozenFile';

describe( 'Before/After blockStyle', () => {
	// The helper throws when the text differs.
	// eslint-disable-next-line jest/expect-expect
	it.each( cases )( 'is the frozen one: $name', ( { name, attributes } ) => {
		expectFrozenFile(
			path.join( __dirname, 'fixtures', 'style', `${ name }.txt` ),
			generateBeforeAfterStyle( attributes )
		);
	} );

	it( 'is empty while nothing is set', () => {
		expect( generateBeforeAfterStyle( defaults ) ).toBe( '' );
	} );

	it( 'keeps to the selectors that the page prints', () => {
		for ( const { name, attributes } of cases ) {
			const css = generateBeforeAfterStyle( attributes );
			const selectors = css
				.replace( /@media[^{]+/g, '' )
				.split( /[{}]/ )
				.filter( ( part ) => part.trim() && ! part.includes( ': ' ) );
			for ( const selector of selectors ) {
				expect( [ name, selector.trim() ] ).toEqual( [
					name,
					expect.stringMatching(
						/^\.gslider-before-after-test0001\.gslider-before-after-wrapper(?!.*(:(not|has|is|where)\b|[+~]))/
					),
				] );
			}
		}
	} );
} );
