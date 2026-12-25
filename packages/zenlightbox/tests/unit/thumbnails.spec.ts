/**
 * The thumbnail row, without a layout: names, states, the window and what is
 * asked for. tests/browser/thumbnails.spec.ts has the scrolling and the sizes.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createLightbox } from '../../src/index.js';
import type { ZenLightboxItem, ZenLightboxOptions } from '../../src/index.js';
import { thumbnails, thumbnailWindow } from '../../src/modules/thumbnails.js';
import { useDialog } from './helpers/dialog.js';
import { createFakeEngine } from './helpers/fakeEngine.js';
import { watchLeaks } from './helpers/leaks.js';

useDialog();

const scrollTo = vi.fn();

beforeEach( () => {
	Object.assign( Element.prototype, { scrollTo } );
} );

afterEach( () => {
	document.body.replaceChildren();
	Reflect.deleteProperty( Element.prototype, 'scrollTo' );
	vi.clearAllMocks();
} );

const list = ( count: number, name = 'a' ): ZenLightboxItem[] =>
	Array.from( { length: count }, ( _, index ) => ( {
		src: `/${ name }${ index }.jpg`,
		thumb: `/${ name }${ index }-small.jpg`,
	} ) );

function create( options: ZenLightboxOptions = {} ) {
	const engine = createFakeEngine();
	const lightbox = createLightbox( {
		items: list( 3 ),
		engine: engine.factory,
		modules: [ thumbnails ],
		thumbnails: true,
		...options,
	} );
	const log: string[] = [];
	lightbox.on( 'change', ( { detail } ) => {
		log.push(
			`${ detail.previousIndex }>${ detail.index } ${ detail.cause }`
		);
	} );
	return { lightbox, engine, log };
}

const row = () =>
	document.querySelector< HTMLElement >( '.zenlightbox-thumbnails' );
const buttons = () => [
	...document.querySelectorAll< HTMLButtonElement >(
		'.zenlightbox-thumbnails > .zenlightbox-thumbnail'
	),
];
const names = () =>
	buttons().map( ( button ) => button.getAttribute( 'aria-label' ) );
/** The number of the item that each button stands for. */
const numbers = () =>
	names().map( ( name ) => Number( /\d+/.exec( name!.replace( ',', '' ) ) ) );
const image = ( at: number ) => buttons()[ at ]!.querySelector( 'img' );
const click = ( element: Element, options: MouseEventInit = {} ) =>
	element.dispatchEvent(
		new MouseEvent( 'click', { bubbles: true, detail: 1, ...options } )
	);

describe( 'thumbnailWindow', () => {
	it.each( [
		[ 100, 500, 30, 70, 131 ],
		[ 0, 500, 30, 0, 31 ],
		[ 10, 500, 30, 0, 41 ],
		[ 499, 500, 30, 469, 500 ],
		[ 1, 3, 30, 0, 3 ],
		[ 1, 3, 0, 1, 2 ],
	] )( '%d of %d, radius %d', ( current, count, radius, start, end ) => {
		expect( thumbnailWindow( current, count, radius ) ).toEqual( {
			start,
			end,
		} );
	} );

	it.each( [
		[ NaN, 5, 2 ],
		[ 1.5, 5, 2 ],
		[ -1, 5, 2 ],
		[ 5, 5, 2 ],
		[ 0, 0, 2 ],
		[ 0, Infinity, 2 ],
		[ 1, 5, -1 ],
		[ 1, 5, NaN ],
	] )( 'is empty for %d of %d, radius %d', ( ...given ) => {
		expect( thumbnailWindow( ...given ) ).toEqual( { start: 0, end: 0 } );
	} );
} );

it.each( [
	[ 'the option is off', { thumbnails: false } ],
	[ 'it is not in the list', { modules: [] } ],
] )( 'has no row when %s', ( _, options ) => {
	const { lightbox } = create( options );
	lightbox.open();
	expect( row() ).toBeNull();
	expect( document.querySelector( '.has-thumbnails' ) ).toBeNull();
	lightbox.destroy();
} );

it( 'has a named row with a button for each item', () => {
	const { lightbox } = create();
	lightbox.open( 1 );
	expect( row()!.getAttribute( 'role' ) ).toBe( 'group' );
	expect( row()!.getAttribute( 'aria-label' ) ).toBe( 'Thumbnails' );
	expect( row()!.closest( 'dialog' )!.classList ).toContain(
		'has-thumbnails'
	);
	expect( buttons() ).toHaveLength( 3 );
	expect( buttons().every( ( { type } ) => type === 'button' ) ).toBe( true );
	lightbox.destroy();
} );

it( 'names a button with the caption, else the alt, else the position', () => {
	const hostile = '<img src=x onerror=alert(1)>';
	const { lightbox } = create( {
		items: [
			{ src: '/a.jpg', caption: 'Harbour', alt: 'Ships' },
			{ src: '/b.jpg', alt: 'Dusk' },
			{ src: '/c.jpg' },
			{ src: '/d.jpg', caption: ' ', alt: 'Dawn' },
			{ src: '/e.mp4' },
			{ src: '/f.jpg', caption: hostile },
		],
	} );
	lightbox.open();
	expect( names() ).toEqual( [
		'Image 1 of 6: Harbour',
		'Image 2 of 6: Dusk',
		'Image 3 of 6',
		'Image 4 of 6: Dawn',
		'Video 5 of 6',
		`Image 6 of 6: ${ hostile }`,
	] );
	expect( buttons()[ 5 ]!.childNodes ).toHaveLength( 0 );
	lightbox.destroy();
} );

it( 'marks the current one, and scrolls the row alone to it', () => {
	const into = vi.fn();
	Object.assign( Element.prototype, { scrollIntoView: into } );
	const { lightbox } = create();
	const current = () =>
		buttons().map( ( button ) => [
			button.getAttribute( 'aria-current' ),
			button.classList.contains( 'is-current' ),
		] );
	const no = [ null, false ];
	const yes = [ 'true', true ];
	lightbox.open( 1 );
	expect( current() ).toEqual( [ no, yes, no ] );
	expect( scrollTo.mock.lastCall![ 0 ].behavior ).toBe( 'instant' );
	lightbox.goTo( 2 );
	expect( current() ).toEqual( [ no, no, yes ] );
	expect( scrollTo.mock.lastCall![ 0 ].behavior ).toBe( 'auto' );
	expect( new Set( scrollTo.mock.contexts ) ).toEqual( new Set( [ row() ] ) );
	expect( into ).not.toHaveBeenCalled();
	Reflect.deleteProperty( Element.prototype, 'scrollIntoView' );
	lightbox.destroy();
} );

it( 'shows the item where a listener went on to', () => {
	const { lightbox } = create();
	lightbox.on( 'change', ( { detail } ) => {
		if ( detail.index === 1 ) {
			lightbox.goTo( 2 );
		}
	} );
	lightbox.open();
	lightbox.goTo( 1 );
	expect( lightbox.index ).toBe( 2 );
	expect( row()!.querySelectorAll( '.is-current' ) ).toHaveLength( 1 );
	expect( buttons()[ 2 ]!.getAttribute( 'aria-current' ) ).toBe( 'true' );
	lightbox.destroy();
} );

it( 'goes to an item at a click, and nowhere on focus', () => {
	const { lightbox, log } = create();
	lightbox.open();
	buttons()[ 2 ]!.focus();
	expect( document.activeElement ).toBe( buttons()[ 2 ] );
	expect( log ).toEqual( [] );
	click( buttons()[ 2 ]! );
	expect( log ).toEqual( [ '0>2 thumbnail' ] );
	// The current one, the space between them, and the menu click of a Mac.
	click( buttons()[ 2 ]! );
	click( row()! );
	click( buttons()[ 0 ]!, { ctrlKey: true } );
	expect( log ).toHaveLength( 1 );
	// A quick second press counts.
	click( buttons()[ 1 ]!, { detail: 2 } );
	expect( log[ 1 ] ).toBe( '2>1 thumbnail' );
	lightbox.destroy();
} );

it( 'leaves out the second half of a double click on the opener', () => {
	const { lightbox, log } = create();
	lightbox.open();
	click( buttons()[ 2 ]!, { detail: 2 } );
	expect( log ).toEqual( [] );
	lightbox.destroy();
} );

it( 'has an empty button without a good thumb, never the large file', () => {
	const { lightbox } = create( {
		items: [
			{ src: '/a.jpg', thumb: '/a-small.jpg' },
			{ src: '/b.jpg' },
			{ src: '/c.jpg', thumb: 'javascript:alert(1)' },
			{ src: '/d.jpg', thumb: 'data:image/png;base64,AAAA' },
		],
	} );
	lightbox.open();
	expect( buttons().map( ( { childNodes } ) => childNodes.length ) ).toEqual(
		[ 1, 0, 0, 0 ]
	);
	image( 0 )!.dispatchEvent( new Event( 'error' ) );
	expect( image( 0 ) ).toBeNull();
	expect( buttons() ).toHaveLength( 4 );
	lightbox.destroy();
} );

it( 'takes a local address when the option allows it', () => {
	const thumb = 'data:image/png;base64,AAAA';
	const { lightbox } = create( {
		items: [ { src: '/a.jpg', thumb }, { src: '/b.jpg' } ],
		allowLocalSources: true,
	} );
	lightbox.open();
	expect( image( 0 )!.src ).toBe( thumb );
	lightbox.destroy();
} );

it( 'sets how the image loads before its address', () => {
	const written: string[][] = [];
	const { set } = Object.getOwnPropertyDescriptor(
		HTMLImageElement.prototype,
		'src'
	)!;
	const spy = vi
		.spyOn( HTMLImageElement.prototype, 'src', 'set' )
		.mockImplementation( function ( this: HTMLImageElement, value ) {
			if ( this.className === 'zenlightbox-thumbnail-image' ) {
				written.push(
					[ 'alt', 'loading', 'decoding', 'referrerpolicy' ].map(
						( name ) => this.getAttribute( name )!
					)
				);
			}
			set!.call( this, value );
		} );
	const { lightbox } = create( {
		items: list( 2 ),
		referrerPolicy: 'no-referrer',
	} );
	lightbox.open();
	const wanted = [ '', 'lazy', 'async', 'no-referrer' ];
	expect( written ).toEqual( [ wanted, wanted ] );
	spy.mockRestore();
	lightbox.destroy();
} );

describe( 'a long list', () => {
	const range = ( from: number, to: number ) =>
		Array.from( { length: to - from + 1 }, ( _, step ) => from + step );

	it( 'has buttons near the current item only, and keeps those', () => {
		const { lightbox } = create( { items: list( 500 ) } );
		lightbox.open( 100 );
		expect( numbers() ).toEqual( range( 71, 131 ) );
		const before = buttons();
		lightbox.goTo( 102 );
		expect( numbers() ).toEqual( range( 73, 133 ) );
		expect( buttons().slice( 0, 59 ) ).toEqual( before.slice( 2 ) );
		expect( buttons()[ 0 ] ).toBe( before[ 2 ] );
		lightbox.goTo( 499 );
		expect( numbers() ).toEqual( range( 470, 500 ) );
		lightbox.goTo( 0 );
		expect( numbers() ).toEqual( range( 1, 31 ) );
		lightbox.destroy();
	} );

	it.each( [
		[ 'before', 300, ( kept: number ) => [ kept, ...range( 271, 331 ) ] ],
		[ 'after', 40, ( kept: number ) => [ ...range( 11, 71 ), kept ] ],
	] )( 'keeps the focused one, %s the others', ( _, target, wanted ) => {
		const { lightbox } = create( { items: list( 500 ) } );
		lightbox.open( 150 );
		const focused = buttons()[ 5 ]!;
		focused.focus();
		lightbox.goTo( target );
		expect( document.activeElement ).toBe( focused );
		expect( numbers() ).toEqual( wanted( 126 ) );
		focused.blur();
		expect( focused.isConnected ).toBe( true );
		lightbox.goTo( target + 1 );
		expect( focused.isConnected ).toBe( false );
		expect( buttons() ).toHaveLength( 61 );
		lightbox.destroy();
	} );
} );

it.each( [ 0, 2 ] )( 'follows a new list, from item %d', ( index ) => {
	const { lightbox, log } = create();
	lightbox.open( index );
	buttons()[ index ]!.focus();
	lightbox.setItems( list( 2, 'b' ) );
	expect( names() ).toEqual( [ 'Image 1 of 2', 'Image 2 of 2' ] );
	expect( image( 0 )!.src ).toMatch( /\/b0-small\.jpg$/ );
	const current = buttons()[ Math.min( index, 1 ) ]!;
	expect( current.getAttribute( 'aria-current' ) ).toBe( 'true' );
	expect( document.activeElement ).toBe( current );
	log.length = 0;
	click( buttons()[ 1 - lightbox.index ]! );
	expect( log ).toHaveLength( 1 );
	lightbox.destroy();
} );

it( 'shows no row for one item, also when the list changes', () => {
	const { lightbox } = create( { items: list( 1 ) } );
	const has = () => !! document.querySelector( '.has-thumbnails' );
	lightbox.open();
	expect( [ has(), row()!.childNodes.length ] ).toEqual( [ false, 0 ] );
	lightbox.setItems( list( 2 ) );
	expect( [ has(), buttons().length ] ).toEqual( [ true, 2 ] );
	buttons()[ 1 ]!.focus();
	const focus = vi.spyOn( HTMLElement.prototype, 'focus' );
	lightbox.setItems( list( 1, 'b' ) );
	expect( [ has(), row()!.childNodes.length ] ).toEqual( [ false, 0 ] );
	// jsdom cannot focus a dialog. The browser spec shows that it has it.
	expect( focus.mock.contexts ).toEqual( [ row()!.closest( 'dialog' ) ] );
	focus.mockRestore();
	lightbox.destroy();
} );

it( 'leaves nothing behind, and comes back at the next open', async () => {
	const leaks = watchLeaks();
	const { lightbox } = create();
	for ( let round = 0; round < 2; round++ ) {
		lightbox.open( 1 );
		lightbox.goTo( 2 );
		expect( buttons() ).toHaveLength( 3 );
		lightbox.close();
		await new Promise( ( done ) => setTimeout( done, 5 ) );
		leaks.check();
	}
	leaks.restore();
	lightbox.destroy();
} );
