/**
 * Focus: into the dialog at open and back to the page at close. No other file
 * of the package calls `focus()`.
 */

/** Whether the browser can open the dialog. False, too, where there is no DOM. */
export function isSupported(): boolean {
	return (
		typeof HTMLDialogElement === 'function' &&
		typeof HTMLDialogElement.prototype.showModal === 'function'
	);
}

// The members are taken from the prototypes: a form of the page hides them
// behind its fields, and the document behind a form of that name.

function activeElement( root: Node ): Element | null {
	const { prototype } = root instanceof ShadowRoot ? ShadowRoot : Document;
	return Reflect.get( prototype, 'activeElement', root );
}

/** The element of the page that has focus. The body stands for none. */
export function focusedElement(): Element | null {
	const element = activeElement( document );
	return element instanceof HTMLBodyElement ? null : element;
}

/**
 * Whether the dialog shows a focus ring: when the opener, or what has focus, had
 * one. Safari does not focus a button that is clicked, and would take the click
 * for the keyboard: no ring then. Undefined leaves it to the browser.
 */
export function hasFocusRing( opener: Element | null ): boolean | undefined {
	try {
		if ( ! opener ) {
			return undefined;
		}
		if (
			opener.matches( ':focus-visible' ) ||
			focusedElement()?.matches( ':focus-visible' )
		) {
			return true;
		}
		// It knows better whether the last press was a key.
		return opener.matches( ':focus-within' ) ? undefined : false;
	} catch {
		return undefined;
	}
}

/**
 * Focuses an element without scrolling. Returns whether it took focus: one that
 * is hidden, disabled, inert or gone does not. `focusVisible` says whether the
 * focus ring shows. Without it the browser decides.
 */
export function moveFocus( element: Element, focusVisible?: boolean ): boolean {
	const options: FocusOptions = { preventScroll: true };
	if ( focusVisible !== undefined ) {
		options.focusVisible = focusVisible;
	}
	try {
		// Safari does not think again about an element that has focus.
		if (
			focusVisible !== undefined &&
			element.matches( ':focus-visible' ) !== focusVisible
		) {
			HTMLElement.prototype.blur.call( element );
		}
		HTMLElement.prototype.focus.call( element, options );
		// The body is the active element also when nothing has focus.
		return (
			! ( element instanceof HTMLBodyElement ) &&
			activeElement( Node.prototype.getRootNode.call( element ) ) ===
				element
		);
	} catch {
		// Its document is gone, or it is no HTML element.
		return false;
	}
}

/**
 * Focuses the first of `targets` that takes it, after the dialog is gone.
 * `previous` had focus before the dialog opened, and the browser may have given
 * it back there. When focus is anywhere else, the visitor or a script of the
 * page put it there, and it stays.
 */
export function returnFocus(
	targets: readonly ( Element | null | undefined )[],
	previous: Element | null
) {
	for ( const target of targets ) {
		const current = focusedElement();
		if ( current && current !== previous ) {
			return;
		}
		if ( target && moveFocus( target ) ) {
			return;
		}
	}
}
