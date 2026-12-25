import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { holdFocus } from '../../src/core/focus.js';

// Firefox and Safari send no `focusout` for an element that is taken away, and
// neither does jsdom. The first test makes sure of it.
const later = () => new Promise( ( done ) => setTimeout( done, 5 ) );
const add = ( parent: Element, name = 'button' ) =>
	parent.appendChild( document.createElement( name ) );
let dialog: HTMLElement;
let box: HTMLElement;
let button: HTMLElement;
let end: AbortController;
let hasWindow: boolean;
const events: string[] = [];

beforeEach( () => {
	hasWindow = true;
	vi.spyOn( Document.prototype, 'hasFocus' ).mockImplementation(
		() => hasWindow
	);
	dialog = add( document.body, 'div' );
	dialog.tabIndex = -1;
	box = add( dialog, 'div' );
	button = add( box );
	end = new AbortController();
	holdFocus( dialog, end.signal );
	button.focus();
	events.length = 0;
	dialog.addEventListener( 'focusout', () => events.push( 'focusout' ) );
} );
afterEach( () => {
	end.abort();
	document.body.replaceChildren();
	vi.restoreAllMocks();
} );

it.each( [
	[ 'the element with focus', () => button.remove() ],
	[ 'a box around it', () => box.remove() ],
	[ 'all of the dialog', () => dialog.replaceChildren() ],
] )(
	'takes focus back when %s goes away without an event',
	async ( _, lose ) => {
		lose();
		expect( document.activeElement ).toBe( document.body );
		await later();
		expect( events ).toEqual( [] );
		expect( document.activeElement ).toBe( dialog );
	}
);

it( 'follows focus to the next element', async () => {
	const other = add( add( dialog, 'div' ) );
	other.focus();
	other.parentElement!.remove();
	await later();
	expect( document.activeElement ).toBe( dialog );
} );

it( 'leaves focus that went somewhere else', async () => {
	const field = add( document.body, 'input' );
	button.remove();
	field.focus();
	await later();
	expect( document.activeElement ).toBe( field );
} );

it( 'leaves focus on an element beside the one that goes', async () => {
	add( box ).remove();
	await later();
	expect( document.activeElement ).toBe( button );
} );

it( 'does nothing while the window has no focus, or after the end', async () => {
	const focus = vi.spyOn( dialog, 'focus' );
	hasWindow = false;
	button.remove();
	await later();
	expect( document.activeElement ).toBe( document.body );
	hasWindow = true;
	const next = add( box );
	next.focus();
	end.abort();
	next.remove();
	await later();
	expect( document.activeElement ).toBe( document.body );
	expect( focus ).not.toHaveBeenCalled();
} );
