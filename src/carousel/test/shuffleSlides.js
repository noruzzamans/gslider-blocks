/**
 * Internal dependencies
 */
import { applySlideOrder, loadFirst, shuffleSlides } from '../shuffleSlides';

const itemSelector = '.slide';

const listOf = ( names, extra = '' ) => {
	document.body.innerHTML = `<div id="list">${ names
		.map(
			( name ) =>
				`<div class="slide" id="${ name }"><img alt="${ name }" loading="lazy" fetchpriority="low" /></div>`
		)
		.join( extra ) }</div>`;
	return document.getElementById( 'list' );
};
const idsOf = ( list ) =>
	[ ...list.children ].map( ( child ) => child.id ).join( '' );

/**
 * Gives these numbers one after the other.
 * @param {...any} values
 */
const numbers =
	( ...values ) =>
	() =>
		values.shift();

describe( 'shuffleSlides', () => {
	it( 'gives the order that the random numbers make', () => {
		const list = listOf( [ 'a', 'b', 'c', 'd' ] );
		const slides = [ ...list.children ];
		// d changes with a, then c with b, then b with itself.
		const order = shuffleSlides( list, {
			itemSelector,
			random: numbers( 0, 0.4, 0.99 ),
		} );
		expect( order ).toEqual( [ 3, 2, 1, 0 ] );
		expect( idsOf( list ) ).toBe( 'dcba' );
		// The same elements, moved.
		expect( [ ...list.children ] ).toEqual( slides.reverse() );
		expect( list.childNodes ).toHaveLength( 4 );
	} );

	it( 'keeps every slide once, whatever the numbers are', () => {
		const names = [ 'a', 'b', 'c', 'd', 'e', 'f' ];
		const orders = new Set();
		for ( let i = 0; i < 50; i++ ) {
			const list = listOf( names );
			shuffleSlides( list, { itemSelector } );
			orders.add( idsOf( list ) );
			expect( [ ...idsOf( list ) ].sort() ).toEqual( names );
		}
		expect( orders.size ).toBeGreaterThan( 10 );
	} );

	it.each( [ [ [] ], [ [ 'a' ] ] ] )( 'leaves %j alone', ( names ) => {
		const list = listOf( names );
		const random = jest.fn();
		expect( shuffleSlides( list, { itemSelector, random } ) ).toEqual(
			names.map( () => 0 )
		);
		expect( idsOf( list ) ).toBe( names.join( '' ) );
		expect( random ).not.toHaveBeenCalled();
	} );

	it( 'keeps the place of what is no slide', () => {
		const list = listOf( [ 'a', 'b' ], '<i id="-"></i>' );
		shuffleSlides( list, { itemSelector, random: () => 0 } );
		expect( idsOf( list ) ).toBe( 'b-a' );
	} );
} );

describe( 'applySlideOrder', () => {
	it( 'gives a second list the same order', () => {
		const list = listOf( [ 'a', 'b', 'c' ] );
		const order = shuffleSlides( list, { itemSelector, random: () => 0 } );
		const shuffled = idsOf( list );
		const second = listOf( [ 'a', 'b', 'c' ] );
		applySlideOrder( second, order, itemSelector );
		expect( idsOf( second ) ).toBe( shuffled );
		expect( shuffled ).not.toBe( 'abc' );
	} );

	it( 'leaves a list of another length alone', () => {
		const list = listOf( [ 'a', 'b', 'c' ] );
		applySlideOrder( list, [ 1, 0 ], itemSelector );
		expect( idsOf( list ) ).toBe( 'abc' );
	} );
} );

describe( 'loadFirst', () => {
	it( 'loads the images of the first slides only', () => {
		const list = listOf( [ 'a', 'b', 'c' ] );
		const plain = list.querySelector( '#b img' );
		plain.removeAttribute( 'loading' );
		plain.removeAttribute( 'fetchpriority' );
		loadFirst( list, 2, itemSelector );
		expect(
			[ ...list.querySelectorAll( 'img' ) ].map( ( image ) => [
				image.getAttribute( 'loading' ),
				image.getAttribute( 'fetchpriority' ),
			] )
		).toEqual( [
			[ 'eager', null ],
			[ null, null ],
			[ 'lazy', 'low' ],
		] );
	} );
} );
