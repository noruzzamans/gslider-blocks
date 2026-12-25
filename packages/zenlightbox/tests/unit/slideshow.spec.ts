import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
	createLightbox,
	type ZenLightboxInstance,
	type ZenLightboxOptions,
} from '../../src/index.js';
import type { ModuleApi } from '../../src/core/module.js';
import { slideshow } from '../../src/modules/slideshow.js';
import { dialogs, useDialog } from './helpers/dialog.js';
import { createFakeEngine } from './helpers/fakeEngine.js';
import { watchLeaks } from './helpers/leaks.js';

useDialog();

const errors = vi.spyOn( console, 'error' );
const warnings = vi.spyOn( console, 'warn' );
let leaks: ReturnType< typeof watchLeaks >;
let isHidden = false;

beforeEach( () => {
	vi.useFakeTimers( { toFake: [ 'setTimeout', 'clearTimeout' ] } );
	errors.mockReset();
	warnings.mockReset();
	isHidden = false;
	Object.defineProperty( Document.prototype, 'hidden', {
		configurable: true,
		get: () => isHidden,
	} );
	leaks = watchLeaks();
} );
afterEach( () => {
	// The stand-in of the dialog sends `close` later, and jsdom has a timer of
	// its own after a change of focus. Less than any interval.
	vi.advanceTimersByTime( 40 );
	leaks.check();
	leaks.restore();
	vi.useRealTimers();
	expect( errors ).not.toHaveBeenCalled();
	expect( warnings ).not.toHaveBeenCalled();
	expect( dialogs() ).toEqual( [] );
} );

/** Stands for the core option `shortcuts` of #1576. To be taken out with it. */
const withoutShortcuts = {
	...slideshow,
	setup: ( api: ModuleApi ) =>
		slideshow.setup( {
			...api,
			options: { ...api.options, shortcuts: false },
		} ),
};

const find = () =>
	document.querySelector< HTMLButtonElement >(
		'[data-zenlightbox-button="slideshow"]'
	)!;
const name = () => find().getAttribute( 'aria-label' );
const hasState = () => dialogs()[ 0 ]!.classList.contains( 'is-playing' );
const wait = ( ms: number ) => vi.advanceTimersByTime( ms );

/** Ends the load of the image at an index. */
async function finishLoad( index: number, type = 'load' ) {
	const slide = document.querySelectorAll( '.zenlightbox-slide' )[ index ]!;
	slide.querySelector( 'img' )!.dispatchEvent( new Event( type ) );
	for ( let turn = 0; turn < 9; turn++ ) {
		await null;
	}
}

const LIST = [ '/a.jpg', '/b.jpg', '/c.jpg' ].map( ( src ) => ( { src } ) );

async function open( {
	engine = createFakeEngine(),
	at = 0,
	isLoaded = true,
	...options
}: {
	engine?: ReturnType< typeof createFakeEngine >;
	at?: number;
	isLoaded?: boolean;
	[ key: string ]: unknown;
} = {} ) {
	const lightbox = createLightbox( {
		items: LIST,
		engine: engine.factory,
		modules: [ slideshow ],
		slideshow: true,
		// So that only the current item loads.
		preload: 0,
		...options,
	} as ZenLightboxOptions );
	const log: string[] = [];
	lightbox.on( 'change', ( { detail } ) => {
		log.push( `${ detail.index } ${ detail.cause }` );
	} );
	lightbox.on( 'slideshow', ( { detail, cancelable } ) => {
		log.push( `${ detail.playing ? 'play' : 'pause' } ${ cancelable }` );
	} );
	expect( lightbox.open( at ) ).toBe( true );
	if ( isLoaded ) {
		await finishLoad( at );
	}
	return { lightbox, log, engine };
}

/** Waits one interval and loads what came. */
async function step( lightbox: ZenLightboxInstance, ms = 4000 ) {
	wait( ms );
	await finishLoad( lightbox.index );
}

describe( 'the button', () => {
	it( 'plays and pauses', async () => {
		const { lightbox, log } = await open();
		expect( name() ).toBe( 'Play slideshow' );
		expect( find().localName ).toBe( 'button' );
		// Nothing moves before a press.
		wait( 60_000 );
		expect( log ).toEqual( [] );
		const drawing = find().innerHTML;

		find().click();
		expect( [ name(), hasState() ] ).toEqual( [ 'Pause slideshow', true ] );
		expect( find().innerHTML ).not.toBe( drawing );
		expect( find().hasAttribute( 'aria-pressed' ) ).toBe( false );
		wait( 3999 );
		expect( lightbox.index ).toBe( 0 );
		await step( lightbox, 1 );
		expect( lightbox.index ).toBe( 1 );

		find().click();
		expect( [ name(), hasState() ] ).toEqual( [ 'Play slideshow', false ] );
		expect( find().innerHTML ).toBe( drawing );
		wait( 60_000 );
		expect( log ).toEqual( [ 'play false', '1 slideshow', 'pause false' ] );
		lightbox.destroy();
	} );

	it( 'shows the words of the page as text', async () => {
		const { lightbox } = await open( {
			labels: { playSlideshow: '<b>Los</b>' },
			icons: { play: () => null },
		} );
		expect( name() ).toBe( '<b>Los</b>' );
		expect( find().querySelector( 'b' ) ).toBeNull();
		lightbox.destroy();
	} );

	it( 'does nothing with one item', async () => {
		const { lightbox, log } = await open( { items: LIST.slice( 1 ) } );
		find().click();
		lightbox.setItems( LIST.slice( 1, 2 ) );
		expect( hasState() ).toBe( false );
		find().click();
		expect( lightbox.toggleSlideshow( true ) ).toBe( false );
		wait( 60_000 );
		expect( log ).toEqual( [ 'play false', 'pause false' ] );
		lightbox.destroy();
	} );
} );

describe( 'the time of an item', () => {
	it( 'starts again after a move of the visitor', async () => {
		const engine = createFakeEngine();
		const { lightbox, log } = await open( { engine } );
		find().click();
		wait( 3000 );
		engine.userChange( 1 );
		await finishLoad( 1 );
		wait( 3999 );
		expect( log ).toEqual( [ 'play false', '1 drag' ] );
		wait( 1 );
		expect( log.at( -1 ) ).toBe( '2 slideshow' );
		expect( hasState() ).toBe( true );
		lightbox.destroy();
	} );

	it( 'starts when the move is over', async () => {
		const engine = createFakeEngine();
		const { lightbox } = await open( { engine } );
		const count = () =>
			engine.calls.filter( ( [ method ] ) => method === 'next' ).length;
		find().click();
		// The move takes longer than an interval, and the image is there early.
		engine.emit( 'change', { index: 1, previousIndex: 0, byUser: true } );
		await finishLoad( 1 );
		wait( 9000 );
		expect( count() ).toBe( 0 );
		engine.emit( 'settle', { index: 1 } );
		wait( 3999 );
		expect( count() ).toBe( 0 );
		wait( 1 );
		expect( count() ).toBe( 1 );
		lightbox.destroy();
	} );

	it( 'starts when the item is loaded', async () => {
		const { lightbox } = await open( { isLoaded: false } );
		find().click();
		// Less than `loadTimeout`, after which it has failed.
		wait( 19_000 );
		expect( lightbox.index ).toBe( 0 );
		await finishLoad( 0 );
		wait( 3999 );
		expect( lightbox.index ).toBe( 0 );
		wait( 1 );
		expect( lightbox.index ).toBe( 1 );
		lightbox.destroy();
	} );

	it( 'starts when the item has failed', async () => {
		const { lightbox } = await open( { isLoaded: false, preload: 1 } );
		find().click();
		wait( 5000 );
		await finishLoad( 0, 'error' );
		wait( 3000 );
		expect( lightbox.index ).toBe( 0 );
		// A neighbour fails too, which changes nothing here.
		await finishLoad( 1, 'error' );
		wait( 999 );
		expect( lightbox.index ).toBe( 0 );
		wait( 1 );
		expect( lightbox.index ).toBe( 1 );
		lightbox.destroy();
	} );

	it( 'starts again when the engine drops a move', async () => {
		const engine = createFakeEngine();
		const move = vi.fn();
		const { lightbox } = await open( {
			engine: {
				...engine,
				factory: () => {
					const real = engine.factory();
					move.mockImplementation( real.next ).mockReturnValueOnce(
						undefined
					);
					return Object.create( real, { next: { value: move } } );
				},
			},
		} );
		find().click();
		wait( 4000 );
		expect( move ).toHaveBeenCalledOnce();
		expect( lightbox.index ).toBe( 0 );
		wait( 4000 );
		expect( lightbox.index ).toBe( 1 );
		lightbox.destroy();
	} );

	it( 'waits while the tab is hidden', async () => {
		const { lightbox, log } = await open();
		const show = ( isShown: boolean ) => {
			isHidden = ! isShown;
			document.dispatchEvent( new Event( 'visibilitychange' ) );
		};
		find().click();
		wait( 3000 );
		show( false );
		wait( 60_000 );
		expect( log ).toEqual( [ 'play false' ] );
		expect( hasState() ).toBe( true );
		show( true );
		wait( 3999 );
		expect( lightbox.index ).toBe( 0 );
		wait( 1 );
		expect( lightbox.index ).toBe( 1 );
		lightbox.destroy();
	} );

	it.each( [
		[ 1000, 1000 ],
		[ 60_000, 60_000 ],
		[ 10, 4000 ],
		[ 'fast', 4000 ],
	] )( 'is, for the option %s, %i ms', async ( given, expected ) => {
		const { lightbox } = await open( { slideshowInterval: given } );
		warnings.mockReset();
		find().click();
		wait( expected - 1 );
		expect( lightbox.index ).toBe( 0 );
		wait( 1 );
		expect( lightbox.index ).toBe( 1 );
		lightbox.destroy();
	} );
} );

describe( 'the last item', () => {
	it( 'leads to the first with `loop`', async () => {
		const { lightbox, log } = await open( { at: 1 } );
		find().click();
		await step( lightbox );
		await step( lightbox );
		expect( log ).toEqual( [ 'play false', '2 slideshow', '0 slideshow' ] );
		expect( hasState() ).toBe( true );
		lightbox.destroy();
	} );

	it( 'ends it without `loop`, and play begins again', async () => {
		const { lightbox, log } = await open( {
			loop: false,
			at: 1,
		} );
		find().click();
		await step( lightbox );
		expect( name() ).toBe( 'Play slideshow' );
		wait( 60_000 );
		find().click();
		await finishLoad( 0 );
		await step( lightbox );
		expect( log ).toEqual( [
			'play false',
			'2 slideshow',
			'pause false',
			'play false',
			'0 slideshow',
			'1 slideshow',
		] );
		lightbox.destroy();
	} );
} );

describe( 'toggleSlideshow()', () => {
	it( 'says whether the state changed', async () => {
		const { lightbox, log } = await open( { toolbar: [] } );
		expect( lightbox.toggleSlideshow( false ) ).toBe( false );
		expect( lightbox.toggleSlideshow( true ) ).toBe( true );
		expect( lightbox.toggleSlideshow( true ) ).toBe( false );
		expect( lightbox.toggleSlideshow() ).toBe( true );
		expect( log ).toEqual( [ 'play false', 'pause false' ] );
		lightbox.destroy();
	} );

	it( 'bears a listener that stops it at once', async () => {
		const { lightbox, log } = await open( {
			loop: false,
			at: 2,
		} );
		lightbox.on( 'slideshow', () => {
			lightbox.toggleSlideshow( false );
		} );
		lightbox.toggleSlideshow( true );
		wait( 60_000 );
		expect( log ).toEqual( [ 'play false', 'pause false' ] );
		lightbox.destroy();
	} );
} );

it( 'ends with the lightbox, also from a listener', async () => {
	for ( const way of [ 'close', 'destroy' ] as const ) {
		for ( const type of [ undefined, 'change', 'settle' ] as const ) {
			const { lightbox, log } = await open();
			find().click();
			if ( type ) {
				lightbox.on( type, () => void lightbox[ way ]() );
				wait( 4000 );
			} else {
				lightbox[ way ]();
			}
			expect( lightbox.isOpen ).toBe( false );
			const count = log.length;
			expect( log.at( -1 ) ).toBe( 'pause false' );
			wait( 60_000 );
			expect( log ).toHaveLength( count );
			// Forgotten.
			if ( way === 'close' && ! type ) {
				lightbox.open();
				expect( name() ).toBe( 'Play slideshow' );
				lightbox.destroy();
			}
		}
	}
} );

describe( 'Space', () => {
	const press = ( target: Element, init: KeyboardEventInit = {} ) => {
		const event = new KeyboardEvent( 'keydown', {
			key: ' ',
			bubbles: true,
			cancelable: true,
			composed: true,
			...init,
		} );
		target.dispatchEvent( event );
		return event.defaultPrevented;
	};

	it( 'plays and pauses, once for each press', async () => {
		const { lightbox, log } = await open();
		const dialog = dialogs()[ 0 ]!;
		expect( press( dialog ) ).toBe( true );
		expect( press( dialog, { repeat: true } ) ).toBe( true );
		expect( log ).toEqual( [ 'play false' ] );
		press( dialog );
		expect( log ).toEqual( [ 'play false', 'pause false' ] );
		press( dialog, { ctrlKey: true } );
		press( dialog, { shiftKey: true } );
		press( dialog, { key: 'a' } );
		expect( log ).toHaveLength( 2 );
		lightbox.destroy();
	} );

	it( 'belongs to a control or a text field that has focus', async () => {
		const { lightbox, log } = await open();
		const box = document.createElement( 'div' );
		box.innerHTML =
			'<button><i></i></button><a></a><input><textarea></textarea><p contenteditable></p><p tabindex="0"></p><p class="zenlightbox-no-drag"><b></b></p>';
		dialogs()[ 0 ]!.append( box );
		for ( const target of box.querySelectorAll( '*' ) ) {
			press( target );
			expect( log, target.outerHTML ).toEqual( [] );
		}
		press( box );
		expect( log ).toEqual( [ 'play false' ] );
		lightbox.destroy();
	} );

	it( 'does nothing without `shortcuts`', async () => {
		const { lightbox, log } = await open( {
			modules: [ withoutShortcuts ],
		} );
		press( dialogs()[ 0 ]! );
		expect( log ).toEqual( [] );
		lightbox.destroy();
	} );
} );

it( 'is off unless the page asks for it', async () => {
	const { lightbox } = await open( { slideshow: undefined } );
	expect( find() ).toBeNull();
	expect( lightbox.toggleSlideshow( true ) ).toBe( false );
	lightbox.destroy();
} );
