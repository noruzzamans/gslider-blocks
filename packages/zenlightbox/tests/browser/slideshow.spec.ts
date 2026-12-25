/** The slideshow in a real browser, on a clock that the test moves. */
import type { Page } from '@playwright/test';
import { expect, test } from './helpers/base.js';

const button = ( page: Page, name: string ) =>
	page.getByRole( 'button', { name, exact: true } );
const current = ( page: Page ) =>
	page.locator( '.zenlightbox-slide.is-current' );
/** Waits until an item is there, so that its time has begun. */
const showsItem = async ( page: Page, index: number ) => {
	await expect( current( page ) ).toHaveAttribute(
		'data-zenlightbox-index',
		String( index )
	);
	await expect( current( page ) ).toHaveClass( /is-loaded/ );
};

test.beforeEach( async ( { page } ) => {
	await page.clock.install();
	await page.goto( '/demo/index.html' );
	await page.click( '#open-slideshow' );
	await showsItem( page, 0 );
} );

test( 'plays after a press and pauses with the next', async ( { page } ) => {
	await page.clock.runFor( 9000 );
	await showsItem( page, 0 );
	await button( page, 'Play slideshow' ).click();
	await expect( button( page, 'Pause slideshow' ) ).toBeFocused();
	await expect( page.locator( 'dialog' ) ).toHaveClass( /is-playing/ );
	await page.clock.runFor( 4500 );
	await showsItem( page, 1 );
	await button( page, 'Pause slideshow' ).click();
	await expect( button( page, 'Play slideshow' ) ).toBeFocused();
	await page.clock.runFor( 9000 );
	await showsItem( page, 1 );
} );

test( 'has a button that is large enough and reached with Tab', async ( {
	page,
} ) => {
	const play = button( page, 'Play slideshow' );
	const box = ( await play.boundingBox() )!;
	expect( box.width ).toBeGreaterThanOrEqual( 44 );
	expect( box.height ).toBeGreaterThanOrEqual( 44 );
	await expect( play ).not.toHaveAttribute( 'aria-pressed' );
	for ( let count = 0; count < 5; count++ ) {
		await page.keyboard.press( 'Tab' );
		if ( await play.evaluate( ( node ) => node.matches( ':focus' ) ) ) {
			break;
		}
	}
	await expect( play ).toBeFocused();
	await page.keyboard.press( 'Space' );
	await expect( button( page, 'Pause slideshow' ) ).toBeFocused();
} );

test( 'ends with the lightbox', async ( { page } ) => {
	await button( page, 'Play slideshow' ).click();
	await page.click( '.zenlightbox-close' );
	await page.clock.runFor( 9000 );
	await expect( page.locator( 'dialog' ) ).toHaveCount( 0 );
	await page.click( '#open-slideshow' );
	await showsItem( page, 0 );
	await expect( button( page, 'Play slideshow' ) ).toBeVisible();
} );

test( 'Space on the dialog plays and pauses', async ( { page } ) => {
	await page.locator( 'dialog' ).focus();
	await page.keyboard.press( 'Space' );
	await expect( page.locator( 'dialog' ) ).toHaveClass( /is-playing/ );
	await page.keyboard.press( 'Space' );
	await expect( page.locator( 'dialog' ) ).not.toHaveClass( /is-playing/ );
} );
