/** Gets to a stop of the open dialog as somebody with a keyboard does. */
import type { Locator, Page } from '@playwright/test';
import { expect } from './base.js';

const isFocused = ( node: Element ) => node === document.activeElement;

/** Presses Tab until focus is there, and fails when it never comes. */
export async function tabTo( page: Page, target: Locator ) {
	for ( let count = 0; count < 20; count++ ) {
		await page.keyboard.press( 'Tab' );
		if ( await target.evaluate( isFocused ) ) {
			return;
		}
	}
	await expect( target ).toBeFocused();
}
