/**
 * The page behind the lightbox, with a scrollbar that takes room. Playwright
 * hides the scrollbars of Chromium, and a browser starts with them or without,
 * so this is a file of its own.
 */
const { test, expect, Slider } = require( '../slider' );

test.use( { launchOptions: { ignoreDefaultArgs: [ '--hide-scrollbars' ] } } );

const DIALOG = 'dialog.zenlightbox[open]';

for ( const width of [ 1280, 390 ] ) {
	test( `image-lightbox-old at ${ width }px: page and slider keep their width`, async ( {
		page,
		browserName,
	} ) => {
		test.skip( browserName !== 'chromium', 'The scrollbar takes no room.' );
		await page.setViewportSize( { width, height: 600 } );
		await page.goto( '/image-lightbox-old/' );
		// On a Mac the scrollbar takes room only with a mouse, or with a style.
		// A theme may size with 100vw, which can change with the scrollbar.
		await page.addStyleTag( {
			content: `html::-webkit-scrollbar { width: 15px; }
				body { padding-bottom: 1000px !important; }
				.gslider-image-slider-wrapper { width: 100vw !important; max-width: none !important; }`,
		} );
		const slider = await new Slider( page, 'image-slider' ).ready();
		const read = () =>
			page.evaluate( () => {
				const box = ( selector ) => {
					const {
						x,
						y,
						width: size,
					} = document
						.querySelector( selector )
						.getBoundingClientRect();
					return [ x, y, size ];
				};
				return {
					page: document.documentElement.clientWidth,
					body: box( 'body' ),
					slider: box( '.gslider-image-slider-wrapper' ),
				};
			} );

		const before = await read();
		expect( before.page ).toBeLessThan( width );

		await slider.track.locator( '.swiper-slide-active a' ).click();
		await expect( page.locator( DIALOG ) ).toBeVisible();
		await slider.settle();
		expect( await read() ).toEqual( before );
		// Nor does the page scroll.
		await page.mouse.wheel( 0, 300 );
		await slider.settle();
		expect( await read() ).toEqual( before );

		await page.keyboard.press( 'Escape' );
		await expect( page.locator( DIALOG ) ).toHaveCount( 0 );
		await slider.settle();
		expect( await read() ).toEqual( before );
	} );
}
