/**
 * Where and when the captions of an image slider show.
 */
const { devices } = require( '@playwright/test' );
const { test, expect, Slider } = require( '../slider' );

const open = async ( page, slug ) => {
	await page.goto( `/${ slug }/` );
	const slider = await new Slider( page, 'image-slider' ).ready();
	return {
		slider,
		boxes: slider.root.locator( '.gslider-image-slider-content-wrapper' ),
		captions: slider.root.locator( '.gslider-image-slider-caption' ),
	};
};

test( 'a caption on hover shows for the mouse and for the keyboard', async ( {
	page,
} ) => {
	const { slider, boxes, captions } = await open(
		page,
		'image-caption-hover'
	);
	const first = captions.first();
	const second = captions.nth( 1 );
	await page.mouse.move( 0, 0 );
	await expect( first ).toHaveCSS( 'opacity', '0' );

	await boxes.first().hover( { position: { x: 20, y: 20 } } );
	await expect( first ).toHaveCSS( 'opacity', '1' );
	await expect( second ).toHaveCSS( 'opacity', '0' );
	// The pointer moves on to the caption, which stays.
	await first.hover();
	await page.waitForTimeout( 500 );
	await expect( first ).toHaveCSS( 'opacity', '1' );

	// A click on an arrow puts the focus there and opens no caption.
	await slider.next.click();
	await page.mouse.move( 0, 0 );
	await expect( first ).toHaveCSS( 'opacity', '0' );
	await expect( second ).toHaveCSS( 'opacity', '0' );

	await slider.prev.focus();
	await page.keyboard.press( 'Tab' );
	await expect( slider.next ).toBeFocused();
	await expect( first ).toHaveCSS( 'opacity', '1' );
	await expect( second ).toHaveCSS( 'opacity', '1' );
} );

test( 'a caption on hover fades in only without reduced motion', async ( {
	page,
} ) => {
	const { captions } = await open( page, 'image-caption-hover' );
	const seconds = () =>
		captions
			.first()
			.evaluate( ( element ) =>
				Math.max(
					...window
						.getComputedStyle( element )
						.transitionDuration.split( ',' )
						.map( parseFloat )
				)
			);
	await page.emulateMedia( { reducedMotion: 'no-preference' } );
	expect( await seconds() ).toBe( 0.3 );
	await page.emulateMedia( { reducedMotion: 'reduce' } );
	expect( await seconds() ).toBe( 0 );
} );

test.describe( 'on a phone', () => {
	const { viewport, userAgent, hasTouch, isMobile } = devices[ 'Pixel 7' ];
	test.use( { viewport, userAgent, hasTouch, isMobile } );

	test( 'a caption on hover always shows', async ( {
		page,
		browserName,
	} ) => {
		test.skip( browserName === 'firefox', 'It cannot act as a phone.' );
		const { captions } = await open( page, 'image-caption-hover' );
		expect(
			await page.evaluate(
				() => window.matchMedia( '(hover: none)' ).matches
			)
		).toBe( true );
		await expect( captions.first() ).toHaveCSS( 'opacity', '1' );
	} );
} );
