/** The module in a real lightbox. jsdom has no layout: the spec gives sizes. */
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { createLightbox } from '../../src/index.js';
import type { ZenLightboxModule, ZenLightboxOptions } from '../../src/index.js';
import { zoom } from '../../src/modules/zoom.js';
import { dialogs, useDialog } from './helpers/dialog.js';
import { createFakeEngine } from './helpers/fakeEngine.js';
import { watchLeaks } from './helpers/leaks.js';

useDialog();

const later = () => new Promise( ( done ) => setTimeout( done, 5 ) );

/** An image is 800 x 600 in a slide of 1000 x 800, unless a test says so. */
const size = { stage: 1000, file: 2400 };
let observers: { targets: Set< Element >; tell: () => void }[] = [];
let leaks: ReturnType< typeof watchLeaks >;

beforeEach( () => {
	Object.assign( size, { stage: 1000, file: 2400 } );
	observers = [];
	vi.stubGlobal(
		'ResizeObserver',
		class {
			targets = new Set< Element >();
			constructor( readonly tell: () => void ) {
				observers.push( this );
			}
			observe = ( target: Element ) => void this.targets.add( target );
			unobserve = ( target: Element ) =>
				void this.targets.delete( target );
			disconnect = () => this.targets.clear();
		}
	);
	vi.spyOn( Element.prototype, 'clientWidth', 'get' ).mockImplementation(
		() => size.stage
	);
	vi.spyOn( Element.prototype, 'clientHeight', 'get' ).mockReturnValue( 800 );
	const image = HTMLImageElement.prototype;
	vi.spyOn( image, 'naturalWidth', 'get' ).mockImplementation(
		() => size.file
	);
	vi.spyOn( image, 'naturalHeight', 'get' ).mockReturnValue( 1800 );
	const style = document.createElement( 'style' );
	style.textContent = '.zenlightbox-media { width: 800px; height: 600px }';
	document.head.append( style );
	leaks = watchLeaks();
} );
afterEach( async () => {
	dialogs().forEach( ( dialog ) => dialog.close() );
	// The stand-in for the dialog sends `close` in a later task, and jsdom has a
	// timer of one frame after a move of focus.
	await new Promise( ( done ) => setTimeout( done, 30 ) );
	leaks.check();
	leaks.restore();
	expect( observers.flatMap( ( { targets } ) => [ ...targets ] ) ).toEqual(
		[]
	);
	vi.unstubAllGlobals();
	vi.restoreAllMocks();
	document.head.replaceChildren();
} );

const list = ( names: string ) =>
	[ ...names ].map( ( name ) => ( { src: `/${ name }.jpg` } ) );

function create( options: ZenLightboxOptions = {} ) {
	const engine = createFakeEngine();
	const zooms: number[][] = [];
	const lightbox = createLightbox( {
		items: list( 'abc' ),
		engine: engine.factory,
		modules: [ zoom ],
		...options,
	} );
	lightbox.on( 'zoom', ( { detail } ) => {
		zooms.push( [ detail.index, detail.previousRatio, detail.ratio ] );
	} );
	return {
		lightbox,
		zooms,
		engine,
		drags: () =>
			engine.calls
				.filter( ( [ name ] ) => name === 'setDragEnabled' )
				.map( ( [ , enabled ] ) => enabled ),
	};
}

/** Every image that is in the page arrives. */
async function load() {
	document
		.querySelectorAll( '.zenlightbox-image' )
		.forEach( ( image ) => image.dispatchEvent( new Event( 'load' ) ) );
	await later();
}
const isZoomed = () => dialogs()[ 0 ]!.classList.contains( 'is-zoomed' );
const scales = () =>
	[ ...document.querySelectorAll< HTMLElement >( '.zenlightbox-media' ) ]
		.map( ( { style } ) =>
			style.getPropertyValue( '--zenlightbox-zoom-scale' )
		)
		.filter( Boolean );

it( 'waits until the image is there', async () => {
	const { lightbox, zooms } = create();
	expect( lightbox.zoomIn() ).toBe( false );
	lightbox.open();
	expect( lightbox.zoomIn() ).toBe( false );
	await load();
	expect( lightbox.zoomIn() ).toBe( true );
	expect( zooms ).toEqual( [ [ 0, 1, 1.5 ] ] );
	lightbox.close();
	expect( lightbox.zoomIn() ).toBe( false );
} );

it( 'has four methods that say whether something changed', async () => {
	const { lightbox, zooms } = create();
	lightbox.open();
	await load();
	expect( lightbox.zoomOut() ).toBe( false );
	expect( lightbox.zoomReset() ).toBe( false );
	expect( lightbox.zoomTo( 1 ) ).toBe( false );
	expect( lightbox.zoomTo( NaN ) ).toBe( false );
	expect( lightbox.zoomTo( '2' as never ) ).toBe( false );
	expect( zooms ).toEqual( [] );
	expect( lightbox.zoomTo( 2 ) ).toBe( true );
	expect( lightbox.zoomTo( 2 ) ).toBe( false );
	// 2400 pixels on 800.
	expect( lightbox.zoomTo( 99 ) ).toBe( true );
	expect( lightbox.zoomIn() ).toBe( false );
	expect( lightbox.zoomOut() ).toBe( true );
	expect( lightbox.zoomReset() ).toBe( true );
	expect( zooms ).toEqual( [
		[ 0, 1, 2 ],
		[ 0, 2, 3 ],
		[ 0, 3, 2.5 ],
		[ 0, 2.5, 1 ],
	] );
} );

it( 'reads its options', async () => {
	const { lightbox, zooms } = create( { zoomStep: 0.25, zoomMax: 1.5 } );
	lightbox.open();
	await load();
	lightbox.zoomIn();
	lightbox.zoomTo( 9 );
	expect( zooms ).toEqual( [
		[ 0, 1, 1.25 ],
		[ 0, 1.25, 1.5 ],
	] );
	const off = create( { zoom: false } );
	lightbox.destroy();
	off.lightbox.open();
	await load();
	expect( off.lightbox.zoomIn() ).toBe( false );
} );

it( 'does not zoom an image without more pixels', async () => {
	size.file = 800;
	const { lightbox, zooms } = create();
	lightbox.open();
	await load();
	expect( lightbox.zoomIn() ).toBe( false );
	expect( lightbox.zoomTo( 2 ) ).toBe( false );
	expect( zooms ).toEqual( [] );
} );

it( 'leaves a video alone, also one with an image in it', async () => {
	const player: ZenLightboxModule = {
		name: 'player',
		options: { player: { type: 'boolean', default: true } },
		setup: ( { registerType } ) =>
			registerType( 'video', {
				render() {
					const element = document.createElement( 'div' );
					element.className = 'zenlightbox-media';
					element.append( document.createElement( 'img' ) );
					return {
						element,
						ready: Promise.resolve(),
						destroy: () => element.remove(),
					};
				},
			} ),
	};
	const { lightbox, zooms } = create( {
		items: [ { type: 'video', src: '/a.mp4' }, ...list( 'b' ) ],
		modules: [ zoom, player ],
	} );
	lightbox.open();
	await later();
	await load();
	expect(
		document.querySelector( '.is-current.is-loaded img' )
	).not.toBeNull();
	expect( lightbox.zoomIn() ).toBe( false );
	expect( lightbox.zoomTo( 2 ) ).toBe( false );
	expect( [ scales(), zooms, isZoomed() ] ).toEqual( [ [], [], false ] );
	lightbox.goTo( 1 );
	expect( lightbox.zoomIn() ).toBe( true );
} );

it( 'emits nothing when the image only moves', async () => {
	const { lightbox, zooms } = create();
	lightbox.open();
	await load();
	lightbox.zoomTo( 2 );
	expect( lightbox.zoomTo( 2, { x: 5, y: 5 } ) ).toBe( false );
	expect( zooms ).toHaveLength( 1 );
} );

it( 'stops the drag while zoomed', async () => {
	const { lightbox, drags } = create();
	lightbox.open();
	await load();
	expect( drags() ).toEqual( [] );
	lightbox.zoomIn();
	lightbox.zoomIn();
	expect( isZoomed() ).toBe( true );
	expect( drags() ).toEqual( [ false ] );
	lightbox.zoomReset();
	expect( isZoomed() ).toBe( false );
	expect( drags() ).toEqual( [ false, true ] );
} );

it( 'never turns the drag of a single item on', async () => {
	const { lightbox, drags } = create( { items: list( 'a' ) } );
	lightbox.open();
	await load();
	lightbox.zoomIn();
	lightbox.zoomReset();
	expect( drags() ).not.toContain( true );
} );

it( 'resets on a change, and zooms a neighbour that was there', async () => {
	const { lightbox, zooms } = create();
	// Added before the module's own: with the `change`, not at the end of it.
	const settled: boolean[] = [];
	lightbox.on( 'settle', () => void settled.push( isZoomed() ) );
	lightbox.open();
	await load();
	// The neighbours were asked for after the first one.
	await load();
	lightbox.zoomTo( 2 );
	lightbox.goTo( 1 );
	expect( settled ).toEqual( [ false ] );
	expect( isZoomed() ).toBe( false );
	expect( scales() ).toEqual( [] );
	expect( lightbox.zoomIn() ).toBe( true );
	expect( zooms ).toEqual( [
		[ 0, 1, 2 ],
		[ 0, 2, 1 ],
		[ 1, 1, 1.5 ],
	] );
	expect( scales() ).toEqual( [ '1.5' ] );
} );

it( 'resets on a resize and works out the limit again', async () => {
	const { lightbox, zooms } = create();
	const resize = () => observers.forEach( ( { tell } ) => tell() );
	lightbox.open();
	await load();
	lightbox.zoomTo( 2 );
	resize();
	expect( zooms ).toHaveLength( 1 );
	Object.assign( size, { stage: 900, file: 1200 } );
	resize();
	expect( zooms.at( -1 ) ).toEqual( [ 0, 2, 1 ] );
	lightbox.zoomTo( 9 );
	expect( zooms.at( -1 ) ).toEqual( [ 0, 1, 1.5 ] );
} );

it( 'takes the limit of another file that the browser chose', async () => {
	const { lightbox, zooms } = create();
	lightbox.open();
	await load();
	size.file = 1600;
	await load();
	lightbox.zoomTo( 9 );
	expect( zooms ).toEqual( [ [ 0, 1, 2 ] ] );
	// Not while the visitor looks at a part of it.
	await load();
	expect( zooms ).toHaveLength( 1 );
} );

it( 'follows the image into the slide of a new list', async () => {
	const { lightbox, zooms } = create();
	lightbox.open();
	await load();
	lightbox.zoomTo( 2 );
	lightbox.setItems( list( 'ax' ) );
	expect( isZoomed() ).toBe( false );
	expect( zooms.at( -1 ) ).toEqual( [ 0, 2, 1 ] );
	expect( lightbox.zoomTo( 2 ) ).toBe( true );
	expect( scales() ).toEqual( [ '2' ] );
} );

it( 'is gone after close, and starts fitted', async () => {
	const { lightbox, zooms } = create();
	const order: string[] = [];
	lightbox.on( 'zoom', ( { detail } ) => {
		order.push( `zoom ${ detail.ratio }` );
	} );
	lightbox.on( 'close', () => void order.push( 'close' ) );
	lightbox.open();
	await load();
	lightbox.zoomTo( 2 );
	lightbox.close();
	expect( order ).toEqual( [ 'zoom 2', 'zoom 1', 'close' ] );
	lightbox.open();
	expect( isZoomed() ).toBe( false );
	await load();
	lightbox.zoomIn();
	expect( zooms.at( -1 ) ).toEqual( [ 0, 1, 1.5 ] );
} );

it( 'bears a listener that closes or destroys', async () => {
	for ( const method of [ 'close', 'destroy' ] as const ) {
		const { lightbox, zooms } = create();
		lightbox.on( 'zoom', () => void lightbox[ method ]() );
		lightbox.open();
		await load();
		lightbox.zoomTo( 2 );
		expect( dialogs() ).toEqual( [] );
		expect( zooms ).toEqual( [
			[ 0, 1, 2 ],
			[ 0, 2, 1 ],
		] );
	}
} );

const find = < T extends HTMLElement >( name: string ) =>
	document.querySelector< T >( `.zenlightbox-${ name }` )!;
const button = ( id: string ) => find< HTMLButtonElement >( `button--${ id }` );
const property = ( name: string ) =>
	find( 'media' ).style.getPropertyValue( `--zenlightbox-zoom-${ name }` );

/** Presses a key and tells whether the module took it. */
function press( key: string, init: KeyboardEventInit = {}, on?: Element ) {
	const event = new KeyboardEvent( 'keydown', {
		key,
		bubbles: true,
		cancelable: true,
		...init,
	} );
	( on ?? dialogs()[ 0 ]! ).dispatchEvent( event );
	return event.defaultPrevented;
}

const ALL = { toolbar: [ 'zoom-out', 'zoom-reset', 'zoom-in' ] };

it( 'has buttons that are disabled when they do nothing', async () => {
	const { lightbox, zooms } = create( ALL );
	const disabled = () =>
		ALL.toolbar.filter( ( id ) => button( id ).disabled );
	lightbox.open();
	expect( disabled() ).toEqual( ALL.toolbar );
	await load();
	expect( disabled() ).toEqual( [ 'zoom-out', 'zoom-reset' ] );
	expect( button( 'zoom-in' ).getAttribute( 'aria-label' ) ).toBe(
		'Zoom in'
	);
	button( 'zoom-in' ).click();
	expect( disabled() ).toEqual( [] );
	button( 'zoom-out' ).click();
	lightbox.zoomTo( 99 );
	expect( disabled() ).toEqual( [ 'zoom-in' ] );
	button( 'zoom-reset' ).click();
	expect( zooms.map( ( [ , , to ] ) => to ) ).toEqual( [ 1.5, 1, 3, 1 ] );
	// The next item is not there yet.
	lightbox.goTo( 1 );
	expect( disabled() ).toEqual( ALL.toolbar );
} );

it( 'keeps focus on a button when the next image is there', async () => {
	const { lightbox } = create();
	lightbox.open();
	await load();
	await load();
	lightbox.zoomTo( 2 );
	// Or jsdom leaves focus on a button that is disabled for a moment.
	dialogs()[ 0 ]!.tabIndex = -1;
	button( 'zoom-in' ).focus();
	lightbox.goTo( 1 );
	expect( document.activeElement ).toBe( button( 'zoom-in' ) );
	lightbox.close();
} );

it( 'toggles at a click on the image', async () => {
	const { lightbox, engine } = create();
	lightbox.open();
	await load();
	const image = find( 'image' );
	engine.tap( image, { pointerType: 'touch' } );
	engine.tap( button( 'zoom-in' ) );
	expect( isZoomed() ).toBe( false );
	// jsdom puts the slide at 0, 0 and its centre there too.
	engine.tap( image, { x: 100, y: 50, pointerType: 'pen' } );
	expect( [ 'scale', 'x', 'y' ].map( property ) ).toEqual( [
		'2',
		'-100px',
		'-50px',
	] );
	engine.tap( image );
	expect( isZoomed() ).toBe( false );
	lightbox.destroy();

	const off = create( { zoomClick: false } );
	off.lightbox.open();
	await load();
	off.engine.tap( find( 'image' ) );
	expect( isZoomed() ).toBe( false );
} );

it( 'zooms with the keys', async () => {
	const { lightbox, zooms } = create();
	lightbox.open();
	await load();
	for ( const key of [ '+', '=', '-', '0' ] ) {
		expect( press( key ) ).toBe( true );
	}
	expect( zooms.map( ( [ , , to ] ) => to ) ).toEqual( [ 1.5, 2, 1.5, 1 ] );
	// `+` is on the key of `=` on many keyboards, and `0` is above another one.
	expect( press( '+', { shiftKey: true } ) ).toBe( true );
	expect( press( '0', { shiftKey: true } ) ).toBe( true );
	zooms.length = 0;
	// Those of the browser.
	for ( const init of [
		{ ctrlKey: true },
		{ metaKey: true },
		{ altKey: true },
	] ) {
		expect( press( '+', init ) ).toBe( false );
	}
	const own = document.createElement( 'div' );
	own.className = 'zenlightbox-no-drag';
	find( 'slide' ).append( own );
	expect( press( '+', {}, own ) ).toBe( false );
	expect( isZoomed() ).toBe( false );
} );

it( 'leaves the keys of the zoom alone without `shortcuts`', async () => {
	const { lightbox } = create( { shortcuts: false } );
	lightbox.open();
	await load();
	for ( const key of [ '+', '=', '-', '0' ] ) {
		expect( press( key ) ).toBe( false );
	}
	expect( isZoomed() ).toBe( false );
	lightbox.zoomTo( 2 );
	expect( press( 'ArrowLeft' ) ).toBe( true );
	expect( property( 'x' ) ).toBe( '-80px' );
} );

it( 'moves the image with the arrows, and the item only when fitted', async () => {
	const { lightbox } = create();
	lightbox.open();
	await load();
	lightbox.zoomTo( 2 );
	press( 'ArrowRight' );
	press( 'ArrowDown' );
	expect( [ property( 'x' ), property( 'y' ) ] ).toEqual( [
		'80px',
		'80px',
	] );
	press( 'ArrowUp' );
	// With Shift it marks text.
	press( 'ArrowRight', { shiftKey: true } );
	expect( property( 'x' ) ).toBe( '80px' );
	expect( lightbox.index ).toBe( 0 );
	// ( 1600 - 1000 ) / 2, and one more press at the edge.
	for ( let count = 0; count < 5; count++ ) {
		expect( press( 'ArrowRight' ) ).toBe( true );
	}
	expect( [ property( 'x' ), property( 'y' ) ] ).toEqual( [
		'300px',
		'0px',
	] );
	expect( lightbox.index ).toBe( 0 );
	lightbox.zoomReset();
	press( 'ArrowRight' );
	expect( lightbox.index ).toBe( 1 );
} );

it( 'moves the image with four buttons', async () => {
	const { lightbox } = create();
	lightbox.open();
	await load();
	lightbox.zoomTo( 2 );
	const offsets = [ 'up', 'left', 'down', 'right' ].map( ( side ) => {
		const element = find( `pan-button--${ side }` );
		element.click();
		const label = element.getAttribute( 'aria-label' );
		return [ label, property( 'x' ), property( 'y' ) ];
	} );
	expect( offsets ).toEqual( [
		[ 'Move image up', '0px', '-80px' ],
		[ 'Move image left', '-80px', '-80px' ],
		[ 'Move image down', '-80px', '0px' ],
		[ 'Move image right', '0px', '0px' ],
	] );
} );

it( 'brings focus from a pan button to one that stays', async () => {
	const { lightbox } = create();
	lightbox.open();
	await load();
	lightbox.zoomTo( 2 );
	find( 'pan-button--up' ).focus();
	lightbox.zoomReset();
	expect( document.activeElement ).toBe( button( 'zoom-in' ) );
	lightbox.destroy();

	const bare = create( { toolbar: [] } );
	bare.lightbox.open();
	await load();
	bare.lightbox.zoomTo( 2 );
	// jsdom gives focus to no dialog without it.
	dialogs()[ 0 ]!.tabIndex = -1;
	find( 'pan-button--up' ).focus();
	bare.lightbox.zoomReset();
	expect( document.activeElement ).toBe( dialogs()[ 0 ] );
} );

it( 'says the level once for a run of presses, in the language', async () => {
	const { lightbox } = create( { lang: 'fa' } );
	const wait = () => new Promise( ( done ) => setTimeout( done, 200 ) );
	lightbox.open();
	await load();
	const texts: ( string | null )[] = [];
	const observer = new MutationObserver( () =>
		texts.push( find( 'live' ).textContent )
	);
	observer.observe( find( 'live' ), { childList: true } );
	press( '+' );
	press( '+' );
	press( '+' );
	await wait();
	expect( texts ).toEqual( [ 'Zoom \u06f2\u06f5\u06f0%' ] );
	// The position of the next item is said, and not that the zoom went.
	lightbox.goTo( 1 );
	await wait();
	expect( texts ).toHaveLength( 2 );
	expect( texts[ 1 ] ).not.toContain( 'Zoom' );
	observer.disconnect();
} );
