/**
 * The page behind the dialog in a real browser: it stays where it is, whatever
 * the visitor does, and it is as it was after the close.
 */
import type { Page } from '@playwright/test';
import type {} from '../../src/global.js';
import { expect, test } from './helpers/base.js';

// The browser of the run hides every scrollbar unless it is told not to.
test.use( {
	launchOptions: { ignoreDefaultArgs: [ '--hide-scrollbars' ] },
} );

const TOP = 400;

/** Everything about the page that must not change. */
const state = ( page: Page ) =>
	page.evaluate( () => {
		const { documentElement: root, body } = document;
		const box = ( id: string ) => {
			const { x, y, width } = document
				.getElementById( id )!
				.getBoundingClientRect();
			return [ x, y, width ];
		};
		return {
			scroll: [ window.scrollX, window.scrollY ],
			width: root.clientWidth,
			marker: box( 'marker' ),
			header: box( 'header' ),
			attributes: [ root, body ].flatMap( ( element ) => [
				element.getAttribute( 'class' ),
				element.getAttribute( 'style' ),
			] ),
		};
	} );

/** Scrolls the page down and opens a lightbox. Gives the state before. */
async function open( page: Page, scrollLock: 'contain' | 'root' = 'contain' ) {
	await page.evaluate( ( top ) => window.scrollTo( 0, top ), TOP );
	const before = await state( page );
	await page.evaluate( ( lock ) => {
		const lightbox = window.ZenLightbox.createLightbox( {
			items: [ { src: '/tests/fixtures/grid-1.png' } ],
			scrollLock: lock,
		} );
		lightbox.open();
	}, scrollLock );
	return before;
}

/** Gives a scroll the time to show. */
const pause = ( page: Page ) => page.waitForTimeout( 150 );

const KEYS = [
	'Space',
	'Shift+Space',
	'PageDown',
	'PageUp',
	'End',
	'Home',
	'ArrowDown',
	'ArrowUp',
];

async function tryAll(
	page: Page,
	check: ( what: string ) => Promise< void >
) {
	await page.mouse.move( 640, 450 );
	await page.mouse.wheel( 0, 600 );
	await pause( page );
	await check( 'the wheel' );
	for ( const key of KEYS ) {
		await page.keyboard.press( key );
		await pause( page );
		await check( key );
	}
}

test.beforeEach( ( { page } ) => page.goto( '/demo/index.html' ) );

test( 'the wheel moves the page while the lightbox is closed', async ( {
	page,
} ) => {
	await page.mouse.move( 640, 450 );
	await page.mouse.wheel( 0, 600 );
	await expect
		.poll( () => page.evaluate( () => window.scrollY ) )
		.toBe( 600 );
} );

for ( const lock of [ 'contain', 'root' ] as const ) {
	test( `nothing moves with "${ lock }"`, async ( { page } ) => {
		// It proves nothing about a shift where no scrollbar takes place.
		expect(
			await page.evaluate(
				() => window.innerWidth - document.documentElement.clientWidth
			)
		).toBeGreaterThan( 0 );
		const before = await open( page, lock );
		// The page has the class then, and the browser may count the place of
		// the scrollbar as free. The boxes say whether anything moved.
		const { scroll, marker, header } = before;
		const isSame = async ( what: string ) => {
			const now = await state( page );
			if ( lock === 'contain' ) {
				expect( now, what ).toEqual( before );
			} else {
				expect( now, what ).toMatchObject( { scroll, marker, header } );
				expect( now.attributes[ 0 ] ).toBe( 'zenlightbox-scroll-lock' );
			}
		};
		await isSame( 'open' );
		await tryAll( page, isSame );
		await page.keyboard.press( 'Escape' );
		await expect( page.locator( 'dialog' ) ).toHaveCount( 0 );
		expect( await state( page ) ).toEqual( before );
	} );
}

test( 'the listeners alone hold the page', async ( { page } ) => {
	// Firefox and Safari do not follow the property on this dialog.
	await page.addStyleTag( {
		content: '.zenlightbox[open] { overscroll-behavior: auto !important }',
	} );
	const before = await open( page );
	await tryAll( page, async ( what ) =>
		expect( await state( page ), what ).toEqual( before )
	);
} );

test( 'the stylesheet holds the root when no event arrives', async ( {
	page,
} ) => {
	// A script of the page that keeps every event for itself.
	await page.evaluate( () => {
		for ( const type of [ 'wheel', 'keydown' ] ) {
			window.addEventListener(
				type,
				( event ) => event.stopImmediatePropagation(),
				true
			);
		}
	} );
	await page.addStyleTag( {
		content: '.zenlightbox[open] { overscroll-behavior: auto !important }',
	} );
	await open( page, 'root' );
	await tryAll( page, async ( what ) =>
		expect( ( await state( page ) ).scroll, what ).toEqual( [ 0, TOP ] )
	);
	// On paper the page goes on.
	await page.emulateMedia( { media: 'print' } );
	await expect( page.locator( 'html' ) ).toHaveCSS( 'overflow', 'visible' );
} );

test( 'the dialog keeps a scroll for itself', async ( { page } ) => {
	await open( page );
	await expect( page.locator( 'dialog' ) ).toHaveCSS(
		'overscroll-behavior',
		'contain'
	);
} );

test( 'Space on the button still closes', async ( { page } ) => {
	await open( page );
	await page.keyboard.press( 'Tab' );
	await page.keyboard.press( 'Space' );
	await expect( page.locator( 'dialog' ) ).toHaveCount( 0 );
	expect( await page.evaluate( () => window.scrollY ) ).toBe( TOP );
} );

test( 'something in the dialog can scroll to its end', async ( { page } ) => {
	const before = await open( page );
	await page.locator( '.zenlightbox-wrapper' ).evaluate( ( wrapper ) => {
		const box = document.createElement( 'div' );
		box.id = 'box';
		box.tabIndex = 0;
		// A caption has such rules in the stylesheet.
		box.setAttribute(
			'style',
			'position: absolute; inset: 200px; z-index: 1; overflow: auto'
		);
		const text = document.createElement( 'div' );
		text.setAttribute( 'style', 'height: 1500px' );
		box.append( text );
		wrapper.append( box );
	} );
	const box = page.locator( '#box' );
	const top = () => box.evaluate( ( node ) => node.scrollTop );
	const end = await box.evaluate(
		( node ) => node.scrollHeight - node.clientHeight
	);
	await page.mouse.move( 640, 450 );
	await page.mouse.wheel( 0, 200 );
	await expect.poll( top ).toBe( 200 );
	await box.focus();
	await page.keyboard.press( 'End' );
	await expect.poll( top ).toBe( end );
	await page.keyboard.press( 'End' );
	await page.mouse.wheel( 0, 400 );
	await pause( page );
	expect( await top() ).toBe( end );
	expect( await state( page ) ).toEqual( before );
} );

test( 'the root is free after the last of two lightboxes', async ( {
	page,
} ) => {
	const names = await page.evaluate( () => {
		const make = () =>
			window.ZenLightbox.createLightbox( {
				items: [ { src: '/tests/fixtures/grid-1.png' } ],
				scrollLock: 'root',
			} );
		const [ lower, upper ] = [ make(), make() ];
		const seen: ( string | null )[] = [];
		const look = () =>
			seen.push( document.documentElement.getAttribute( 'class' ) );
		lower.open();
		upper.open();
		look();
		lower.destroy();
		look();
		upper.destroy();
		look();
		return seen;
	} );
	const name = 'zenlightbox-scroll-lock';
	expect( names ).toEqual( [ name, name, null ] );
} );

test( 'a page without a scrollbar gets no space for one', async ( {
	page,
} ) => {
	await page.addStyleTag( {
		content: '#header ~ main { min-height: 0 !important }',
	} );
	const before = await open( page, 'root' );
	expect( ( await state( page ) ).marker ).toEqual( before.marker );
} );

test( 'a padding of the theme on the root stays', async ( { page } ) => {
	await page.addStyleTag( { content: 'html { padding: 0 20px }' } );
	const before = await open( page, 'root' );
	expect( ( await state( page ) ).marker ).toEqual( before.marker );
} );

test( 'the padding for Safari is on the side of its scrollbar', async ( {
	page,
} ) => {
	await open( page, 'root' );
	const html = page.locator( 'html' );
	// The width that the script writes where the gutter is given away.
	await html.evaluate( ( root ) => {
		root.setAttribute( 'dir', 'rtl' );
		root.style.setProperty( '--zenlightbox-scrollbar-width', '15px' );
	} );
	await expect( html ).toHaveCSS( 'padding-left', '15px' );
	await expect( html ).toHaveCSS( 'padding-right', '0px' );
} );

test( 'a page that takes the dialog away is free again', async ( { page } ) => {
	const before = await state( page );
	await page.locator( '#open-root' ).click();
	await expect( page.locator( 'html' ) ).toHaveClass(
		'zenlightbox-scroll-lock'
	);
	await page.locator( 'dialog' ).evaluate( ( node ) => node.remove() );
	expect( await state( page ) ).toEqual( before );
	await expect( page.locator( '#open-root' ) ).toBeFocused();
} );

test.describe( 'on a phone', () => {
	test.use( {
		viewport: { width: 390, height: 664 },
		hasTouch: true,
		isMobile: true,
	} );

	type Point = [ x: number, y: number ];

	/** Moves fingers in ten steps. `at` gives where they are in each. */
	async function touch( page: Page, at: ( step: number ) => Point[] ) {
		const client = await page.context().newCDPSession( page );
		const send = (
			type: 'touchStart' | 'touchMove' | 'touchEnd',
			points: Point[]
		) =>
			client.send( 'Input.dispatchTouchEvent', {
				type,
				touchPoints: points.map( ( [ x, y ], id ) => ( { x, y, id } ) ),
			} );
		await send( 'touchStart', at( 0 ) );
		for ( let step = 1; step <= 10; step++ ) {
			await send( 'touchMove', at( step ) );
		}
		await send( 'touchEnd', [] );
		await page.waitForTimeout( 300 );
	}

	/** One finger, or two side by side, that move up by 300. */
	const drag = ( page: Page, x: number, y: number, fingers = 1 ) =>
		touch( page, ( step ) =>
			Array.from( { length: fingers }, ( _, id ) => [
				x - id * 80,
				y - step * 30,
			] )
		);

	test( 'a finger does not move the page', async ( { page } ) => {
		await drag( page, 200, 500 );
		expect(
			await page.evaluate( () => window.scrollY ),
			'the same drag without the lightbox'
		).toBeGreaterThan( 100 );
		// The page glides on for a moment.
		await page.waitForTimeout( 500 );
		const before = await open( page );
		await expect( page.locator( '.is-open' ) ).toBeVisible();
		await drag( page, 200, 500 );
		await drag( page, 200, 500, 2 );
		// From the button.
		await drag( page, 352, 38 );
		expect( await state( page ) ).toEqual( before );
		await expect( page.locator( 'dialog' ) ).toHaveCount( 1 );
	} );

	test( 'two fingers do not zoom the page', async ( { page } ) => {
		const pinch = () =>
			touch( page, ( step ) => [
				[ 200, 300 - step * 12 ],
				[ 200, 340 + step * 12 ],
			] );
		const zoom = () => page.evaluate( () => window.visualViewport!.scale );
		const before = await open( page );
		await expect( page.locator( '.is-open' ) ).toBeVisible();
		await pinch();
		expect( await zoom() ).toBe( 1 );
		expect( await state( page ) ).toEqual( before );
		await page.keyboard.press( 'Escape' );
		await expect( page.locator( 'dialog' ) ).toHaveCount( 0 );
		await pinch();
		expect( await zoom(), 'the same without it' ).toBeGreaterThan( 1 );
	} );

	test( 'the lightbox fills the screen', async ( { page } ) => {
		await open( page );
		expect( await page.locator( 'dialog' ).boundingBox() ).toEqual( {
			x: 0,
			y: 0,
			width: 390,
			height: 664,
		} );
	} );
} );
