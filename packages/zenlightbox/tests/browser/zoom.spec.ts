/** Zoom in a real browser: where the image is, and how far it goes. */
import type { Page } from '@playwright/test';
import type {} from '../../src/global.js';
import type { ImageItem, ZenLightboxInstance } from '../../src/index.js';
import { expect, test } from './helpers/base.js';

const FILES = '/tests/fixtures/';
const items = [ 1, 2, 3 ].map( ( number ) => ( {
	src: `${ FILES }grid-${ number }.png`,
	width: 1600,
	height: 1200,
} ) );

type Lightbox = { lightbox: ZenLightboxInstance };
type Items = Omit< ImageItem, 'opener' | 'caption' >[];

type Given = { toolbar?: string[]; shortcuts?: boolean };

/** Opens the first item and waits for its image. */
const open = ( page: Page, list: Items = items, options: Given = {} ) =>
	page.evaluate(
		async ( [ given, more ] ) => {
			const lightbox = window.ZenLightbox.createLightbox( {
				items: given,
				zoomMax: 8,
				loop: false,
				...more,
			} );
			Object.assign( window, { lightbox } );
			const loaded = new Promise( ( done ) => {
				lightbox.on( 'load', done );
			} );
			lightbox.open();
			await loaded;
		},
		[ list, options ] as const
	);

const zoomTo = (
	page: Page,
	ratio: number,
	point?: { x: number; y: number }
) =>
	page.evaluate(
		( [ to, at ] ) =>
			( window as unknown as Lightbox ).lightbox.zoomTo( to, at ),
		[ ratio, point ] as const
	);

/** The box of an element, to a hundredth of a pixel. */
const box = ( page: Page, selector: string ) =>
	page
		.locator( selector )
		.first()
		.evaluate( ( element ) => {
			const { x, y, width, height } = element.getBoundingClientRect();
			return { x, y, width, height };
		} );
const MEDIA = '.is-current .zenlightbox-media';
const STAGE = '.zenlightbox-stage';

// A file of 1600 pixels has more than twice as many as this shows.
test.use( { viewport: { width: 640, height: 480 } } );
test.beforeEach( async ( { page } ) => {
	// Without it each box is one amid a transition.
	await page.emulateMedia( { reducedMotion: 'reduce' } );
	await page.goto( '/demo/index.html' );
} );

test( 'doubles the image around its centre', async ( { page } ) => {
	await open( page );
	const before = await box( page, MEDIA );
	expect( await zoomTo( page, 2 ) ).toBe( true );
	const after = await box( page, MEDIA );
	expect( after.width ).toBeCloseTo( before.width * 2, 1 );
	expect( after.height ).toBeCloseTo( before.height * 2, 1 );
	expect( after.x + after.width / 2 ).toBeCloseTo(
		before.x + before.width / 2,
		1
	);
	expect( after.y + after.height / 2 ).toBeCloseTo(
		before.y + before.height / 2,
		1
	);
	await expect( page.locator( 'dialog' ) ).toHaveClass( /\bis-zoomed\b/ );
} );

test( 'stops where one pixel of the file is one of the screen', async ( {
	page,
} ) => {
	await open( page );
	const before = await box( page, MEDIA );
	expect( await zoomTo( page, 99 ) ).toBe( true );
	const scale = await page.evaluate( () => Math.min( devicePixelRatio, 2 ) );
	const width = Math.min( 1600 / scale, before.width * 8 );
	expect( ( await box( page, MEDIA ) ).width ).toBeCloseTo( width, 0 );
} );

test( 'leaves no empty band at the edge of the stage', async ( { page } ) => {
	await open( page );
	const stage = await box( page, STAGE );
	await zoomTo( page, 2, { x: stage.x, y: stage.y } );
	const image = await box( page, MEDIA );
	expect( image.x ).toBeLessThanOrEqual( stage.x + 0.1 );
	expect( image.y ).toBeLessThanOrEqual( stage.y + 0.1 );
	expect( image.x + image.width ).toBeGreaterThanOrEqual(
		stage.x + stage.width - 0.1
	);
	expect( image.y + image.height ).toBeGreaterThanOrEqual(
		stage.y + stage.height - 0.1
	);
} );

test( 'a small image does not zoom', async ( { page } ) => {
	await open( page, [ { src: `${ FILES }grid-1-small.png` } ] );
	const before = await box( page, MEDIA );
	expect( await zoomTo( page, 2 ) ).toBe( false );
	expect( await box( page, MEDIA ) ).toEqual( before );
} );

test( 'goTo() and a resize go back to the fitted image', async ( { page } ) => {
	await open( page );
	const zoomed = page.locator( 'dialog.is-zoomed' );
	await zoomTo( page, 2 );
	await expect( zoomed ).toHaveCount( 1 );
	await page.evaluate( () =>
		( window as unknown as Lightbox ).lightbox.goTo( 1 )
	);
	await expect( zoomed ).toHaveCount( 0 );
	await expect( page.locator( '.is-current.is-loaded' ) ).toHaveCount( 1 );
	expect( await zoomTo( page, 2 ) ).toBe( true );
	await expect( zoomed ).toHaveCount( 1 );
	await page.setViewportSize( { width: 600, height: 400 } );
	await expect( zoomed ).toHaveCount( 0 );
} );

test( 'writes custom properties only', async ( { page } ) => {
	await open( page );
	const names = () =>
		page
			.locator( MEDIA )
			.evaluate( ( element ) =>
				[ ...( element as HTMLElement ).style ].sort()
			);
	const own = [ '--zenlightbox-media-ratio', '--zenlightbox-media-width' ];
	expect( await names() ).toEqual( own );
	await zoomTo( page, 2 );
	expect( await names() ).toEqual( [
		...own,
		'--zenlightbox-zoom-scale',
		'--zenlightbox-zoom-x',
		'--zenlightbox-zoom-y',
	] );
	await zoomTo( page, 1 );
	expect( await names() ).toEqual( own );
	await expect( page.locator( MEDIA ) ).toHaveCSS( 'transform', 'none' );
} );

const FILE = `${ FILES }grid-1.png`;

/** What the browser says the width is, and the width at the limit. */
async function readWidths( page: Page, item: Items[ number ] ) {
	await open( page, [ item ] );
	const width = await page
		.locator( '.is-current .zenlightbox-image' )
		.evaluate( ( image ) => ( image as HTMLImageElement ).naturalWidth );
	await zoomTo( page, 99 );
	return [ width, Math.round( ( await box( page, MEDIA ) ).width ) ];
}

// The browser divides the width of the file by the density it gives it.
test( 'zooms to all pixels of a file with a width in its srcset', async ( {
	page,
} ) => {
	const item = { src: FILE, srcset: `${ FILE } 1600w`, sizes: '400px' };
	expect( await readWidths( page, item ) ).toEqual( [ 400, 1600 ] );
} );

test.describe( 'on a screen with two pixels for each', () => {
	test.use( { deviceScaleFactor: 2 } );

	test( 'zooms to all pixels of a file with a density in its srcset', async ( {
		page,
	} ) => {
		const item = { src: `${ FILES }grid-2.png`, srcset: `${ FILE } 2x` };
		expect( await readWidths( page, item ) ).toEqual( [ 800, 800 ] );
	} );
} );

const ALL: Given = { toolbar: [ 'zoom-out', 'zoom-reset', 'zoom-in' ] };
const button = ( page: Page, name: string ) =>
	page.getByRole( 'button', { name, exact: true } );
/** How many times as wide as at first the image is. */
const ratio = async ( page: Page, before: { width: number } ) =>
	( await box( page, MEDIA ) ).width / before.width;

test( 'the buttons zoom by a step', async ( { page } ) => {
	await open( page, items, ALL );
	const before = await box( page, MEDIA );
	await expect( button( page, 'Zoom out' ) ).toBeDisabled();
	await button( page, 'Zoom in' ).click();
	await button( page, 'Zoom in' ).click();
	expect( await ratio( page, before ) ).toBeCloseTo( 2, 2 );
	await button( page, 'Zoom out' ).click();
	expect( await ratio( page, before ) ).toBeCloseTo( 1.5, 2 );
	await button( page, 'Reset zoom' ).click();
	expect( await ratio( page, before ) ).toBeCloseTo( 1, 2 );
	await expect( button( page, 'Reset zoom' ) ).toBeDisabled();
	await expect( page.locator( '.zenlightbox-live' ) ).toHaveText(
		'Zoom 100%'
	);
} );

test( 'a click zooms to its place, and a second one back', async ( {
	page,
} ) => {
	await open( page );
	const before = await box( page, MEDIA );
	const corner = { x: before.x + 20, y: before.y + 20 };
	await page.mouse.click( corner.x, corner.y );
	expect( await ratio( page, before ) ).toBeCloseTo( 2, 2 );
	// More of the corner is seen than after a zoom around the centre.
	expect( ( await box( page, MEDIA ) ).x ).toBeGreaterThan(
		before.x - before.width / 2 + 20
	);
	// Swiper takes any move of the mouse for a drag while drag is off.
	await page.mouse.move( corner.x, corner.y );
	await page.mouse.down();
	await page.mouse.move( corner.x + 2, corner.y + 1 );
	await page.mouse.up();
	expect( await ratio( page, before ) ).toBeCloseTo( 1, 2 );
} );

test( 'a press beside a single item closes, with a small move too', async ( {
	page,
} ) => {
	await open( page, items.slice( 0, 1 ) );
	const stage = await box( page, STAGE );
	const place = { x: stage.x + 5, y: stage.y + stage.height / 2 };
	await page.mouse.move( place.x, place.y );
	await page.mouse.down();
	await page.mouse.move( place.x + 2, place.y + 1 );
	await page.mouse.up();
	await expect( page.locator( 'dialog' ) ).toHaveCount( 0 );
} );

test( 'the keys zoom, and leave those of the browser alone', async ( {
	page,
} ) => {
	await open( page );
	const before = await box( page, MEDIA );
	for ( const [ key, expected ] of [
		[ '+', 1.5 ],
		[ '=', 2 ],
		[ '-', 1.5 ],
		[ '0', 1 ],
	] as const ) {
		await page.keyboard.press( key );
		expect( await ratio( page, before ) ).toBeCloseTo( expected, 2 );
	}
	const isPrevented = await page.evaluate( () => {
		const event = new KeyboardEvent( 'keydown', {
			key: '+',
			ctrlKey: true,
			bubbles: true,
			cancelable: true,
		} );
		document.querySelector( 'dialog' )!.dispatchEvent( event );
		return event.defaultPrevented;
	} );
	expect( isPrevented ).toBe( false );
	expect( await ratio( page, before ) ).toBeCloseTo( 1, 2 );
} );

test( 'without `shortcuts` only the arrows work', async ( { page } ) => {
	await open( page, items, { shortcuts: false } );
	const before = await box( page, MEDIA );
	await page.keyboard.press( '+' );
	expect( await box( page, MEDIA ) ).toEqual( before );
	await zoomTo( page, 2 );
	const zoomed = await box( page, MEDIA );
	await page.keyboard.press( 'ArrowUp' );
	expect( ( await box( page, MEDIA ) ).y ).toBeCloseTo( zoomed.y - 80, 1 );
	await zoomTo( page, 1 );
	await page.keyboard.press( 'ArrowRight' );
	await expect( page.locator( '.is-current' ) ).toHaveAttribute(
		'data-zenlightbox-index',
		'1'
	);
} );

test( 'each pan button moves the image up to its edge', async ( { page } ) => {
	await open( page );
	await expect( page.locator( '.zenlightbox-pan' ) ).toBeHidden();
	const stage = await box( page, STAGE );
	for ( const [ side, dx, dy ] of [
		[ 'up', 0, -80 ],
		[ 'down', 0, 80 ],
		[ 'left', -80, 0 ],
		[ 'right', 80, 0 ],
	] as const ) {
		await zoomTo( page, 1 );
		await zoomTo( page, 2.5 );
		const before = await box( page, MEDIA );
		const pan = button( page, `Move image ${ side }` );
		await pan.click();
		const after = await box( page, MEDIA );
		expect( after.x - before.x ).toBeCloseTo( dx, 1 );
		expect( after.y - before.y ).toBeCloseTo( dy, 1 );
		for ( let count = 0; count < 12; count++ ) {
			await pan.click();
		}
		const end = await box( page, MEDIA );
		const gap = {
			up: end.y + end.height - stage.y - stage.height,
			down: end.y - stage.y,
			left: end.x + end.width - stage.x - stage.width,
			right: end.x - stage.x,
		}[ side ];
		expect( Math.abs( gap ) ).toBeLessThan( 1 );
	}
	// Focus does not fall out with the buttons.
	await button( page, 'Move image up' ).focus();
	await page.keyboard.press( '0' );
	await expect( button( page, 'Zoom in' ) ).toBeFocused();
} );

for ( const viewport of [
	{ width: 320, height: 480 },
	{ width: 568, height: 320 },
	{ width: 1280, height: 720 },
] ) {
	const { width, height } = viewport;
	test( `no control lies on another, ${ width } by ${ height }`, async ( {
		page,
	} ) => {
		await page.setViewportSize( viewport );
		await open( page, items, ALL );
		await zoomTo( page, 1.2 );
		await expect( page.locator( '.zenlightbox-pan' ) ).toBeVisible();
		const boxes = await page
			.locator( 'dialog button:visible' )
			.evaluateAll( ( nodes ) =>
				nodes.map( ( node ) => {
					const rect = node.getBoundingClientRect();
					return {
						name: node.getAttribute( 'aria-label' )!,
						left: rect.left,
						top: rect.top,
						right: rect.right,
						bottom: rect.bottom,
					};
				} )
			);
		expect( boxes ).toHaveLength( 10 );
		const overlaps = boxes.flatMap( ( a, at ) =>
			boxes
				.slice( at + 1 )
				.filter(
					( b ) =>
						a.left < b.right &&
						b.left < a.right &&
						a.top < b.bottom &&
						b.top < a.bottom
				)
				.map( ( b ) => `${ a.name } on ${ b.name }` )
		);
		expect( overlaps ).toEqual( [] );
		for ( const { left, top, right, bottom } of boxes ) {
			expect( right - left ).toBeGreaterThanOrEqual( 44 );
			expect( bottom - top ).toBeGreaterThanOrEqual( 44 );
			expect( left ).toBeGreaterThanOrEqual( 0 );
			expect( right ).toBeLessThanOrEqual( width );
			expect( bottom ).toBeLessThanOrEqual( height );
		}
		// Each one that is not disabled, with Tab.
		const reached = new Set< string | null >();
		for ( let count = 0; count < 14; count++ ) {
			await page.keyboard.press( 'Tab' );
			reached.add(
				await page.evaluate(
					() =>
						document.activeElement?.getAttribute( 'aria-label' ) ??
						null
				)
			);
		}
		const enabled = await page
			.locator( 'dialog button:visible:enabled' )
			.evaluateAll( ( nodes ) =>
				nodes.map( ( node ) => node.getAttribute( 'aria-label' ) )
			);
		expect( enabled.filter( ( name ) => ! reached.has( name ) ) ).toEqual(
			[]
		);
	} );
}
