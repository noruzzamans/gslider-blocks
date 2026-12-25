/**
 * Fingers on the image, with pointer events that the page makes itself. That
 * shows the arithmetic and that all parts are connected. It says nothing about a
 * phone, whose browser also sends touch events and has gestures of its own.
 */
import type { Page } from '@playwright/test';
import type {} from '../../src/global.js';
import type { ZenLightboxInstance } from '../../src/index.js';
import { expect, test } from './helpers/base.js';

type Lab = { lightbox: ZenLightboxInstance; changes: number };
type Place = readonly [ x: number, y: number ];

const MEDIA = '.is-current .zenlightbox-media';

const open = ( page: Page ) =>
	page.evaluate( async () => {
		const lightbox = window.ZenLightbox.createLightbox( {
			items: [ 1, 2, 3 ].map( ( number ) => ( {
				src: `/tests/fixtures/grid-${ number }.png`,
				width: 1600,
				height: 1200,
			} ) ),
			zoomMax: 8,
			loop: false,
		} );
		Object.assign( window, { lightbox, changes: 0 } );
		lightbox.on( 'change', () => {
			( window as unknown as Lab ).changes++;
		} );
		const loaded = new Promise( ( done ) => lightbox.on( 'load', done ) );
		lightbox.open();
		await loaded;
	} );

/** One event of a finger on the image. Finger 1 is the first one. */
const send = ( page: Page, type: string, finger: number, [ x, y ]: Place ) =>
	page.evaluate(
		( [ name, id, clientX, clientY ] ) => {
			const event = new PointerEvent( `pointer${ name }`, {
				pointerId: 100 + id,
				pointerType: 'touch',
				isPrimary: id === 1,
				bubbles: true,
				cancelable: true,
				composed: true,
				clientX,
				clientY,
			} );
			document
				.querySelector( '.is-current .zenlightbox-image' )!
				.dispatchEvent( event );
			return new Promise< void >( ( done ) =>
				requestAnimationFrame( () => done() )
			);
		},
		[ type, finger, x, y ] as const
	);

const box = ( page: Page ) =>
	page.locator( MEDIA ).evaluate( ( element ) => {
		const { x, y, width, height } = element.getBoundingClientRect();
		return { x, y, width, height };
	} );
const state = ( page: Page ) =>
	page.evaluate( () => {
		const { lightbox, changes } = window as unknown as Lab;
		const { classList } = document.querySelector( 'dialog' )!;
		return {
			index: lightbox.index,
			changes,
			isZoomed: classList.contains( 'is-zoomed' ),
			isZooming: classList.contains( 'is-zooming' ),
			isDragging: classList.contains( 'is-dragging' ),
		};
	} );
const AT_REST = {
	index: 0,
	changes: 0,
	isZoomed: false,
	isZooming: false,
	isDragging: false,
};

/**
 * Two fingers around a place go from one distance to another in ten steps, while
 * their middle goes along `by`.
 */
async function pinch(
	page: Page,
	[ x, y ]: Place,
	[ from, to ]: Place,
	[ dx, dy ]: Place = [ 0, 0 ]
) {
	const at = ( side: number, part: number ): Place => [
		x + dx * part + ( side * ( from + ( to - from ) * part ) ) / 2,
		y + dy * part,
	];
	await send( page, 'down', 1, at( -1, 0 ) );
	await send( page, 'down', 2, at( 1, 0 ) );
	for ( let step = 1; step <= 10; step++ ) {
		await send( page, 'move', 1, at( -1, step / 10 ) );
		await send( page, 'move', 2, at( 1, step / 10 ) );
	}
	return [ at( -1, 1 ), at( 1, 1 ) ] as const;
}

test.use( { viewport: { width: 640, height: 480 } } );
test.beforeEach( async ( { page } ) => {
	// Without it each box is one amid a transition.
	await page.emulateMedia( { reducedMotion: 'reduce' } );
	await page.goto( '/demo/index.html' );
	await open( page );
} );

test( 'two fingers zoom around what is between them', async ( { page } ) => {
	const before = await box( page );
	// A place at a quarter of the image, and it goes along with the fingers.
	const place = [
		before.x + before.width / 4,
		before.y + before.height / 4,
	] as const;
	const [ one, two ] = await pinch( page, place, [ 100, 200 ], [ 30, -10 ] );
	expect( await state( page ) ).toEqual( {
		...AT_REST,
		isZoomed: true,
		isZooming: true,
	} );
	const after = await box( page );
	expect( after.width / before.width ).toBeCloseTo( 2, 2 );
	expect( after.height / before.height ).toBeCloseTo( 2, 2 );
	const drift = Math.hypot(
		after.x + after.width / 4 - ( place[ 0 ] + 30 ),
		after.y + after.height / 4 - ( place[ 1 ] - 10 )
	);
	expect( drift ).toBeLessThan( 2 );

	// A third finger changes nothing.
	await send( page, 'down', 3, [ 320, 400 ] );
	await send( page, 'move', 3, [ 100, 300 ] );
	await send( page, 'up', 3, [ 100, 300 ] );
	expect( await box( page ) ).toEqual( after );

	await send( page, 'up', 2, two );
	await send( page, 'move', 1, [ 300, 300 ] );
	await send( page, 'up', 1, one );
	expect( await box( page ) ).toEqual( after );
	expect( await state( page ) ).toEqual( { ...AT_REST, isZoomed: true } );
} );

test( 'after a pinch back to fitted a drag changes the item', async ( {
	page,
} ) => {
	const before = await box( page );
	for ( const [ from, to ] of [
		[ 100, 200 ],
		[ 300, 100 ],
	] as const ) {
		const ends = await pinch( page, [ 320, 240 ], [ from, to ] );
		await send( page, 'up', 1, ends[ 0 ] );
		await send( page, 'up', 2, ends[ 1 ] );
	}
	expect( await box( page ) ).toEqual( before );
	expect( await state( page ) ).toEqual( AT_REST );
	await page.mouse.move( 540, 240 );
	await page.mouse.down();
	await page.mouse.move( 100, 240, { steps: 10 } );
	await page.mouse.up();
	await expect.poll( async () => ( await state( page ) ).index ).toBe( 1 );
} );

test( 'a finger that has begun to drag does not change the item', async ( {
	page,
} ) => {
	await send( page, 'down', 1, [ 300, 240 ] );
	for ( const x of [ 290, 280, 270, 260 ] ) {
		await send( page, 'move', 1, [ x, 240 ] );
	}
	expect( ( await state( page ) ).isDragging ).toBe( true );
	await send( page, 'down', 2, [ 460, 240 ] );
	expect( ( await state( page ) ).isDragging ).toBe( false );
	await send( page, 'move', 2, [ 660, 240 ] );
	await send( page, 'move', 1, [ 200, 240 ] );
	await send( page, 'up', 1, [ 200, 240 ] );
	await send( page, 'up', 2, [ 660, 240 ] );
	await page.waitForTimeout( 400 );
	expect( await state( page ) ).toEqual( { ...AT_REST, isZoomed: true } );
	const { x, width } = await box( page );
	expect( x ).toBeLessThan( 0 );
	expect( x + width ).toBeGreaterThan( 640 );
} );

test( 'a press of one finger leaves the lightbox open', async ( { page } ) => {
	await send( page, 'down', 1, [ 320, 240 ] );
	await send( page, 'up', 1, [ 320, 240 ] );
	await page
		.locator( '.is-current .zenlightbox-image' )
		.dispatchEvent( 'click', {
			bubbles: true,
			detail: 1,
		} );
	await page.waitForTimeout( 100 );
	await expect( page.locator( 'dialog[open]' ) ).toHaveCount( 1 );
	expect( await state( page ) ).toEqual( AT_REST );
} );
