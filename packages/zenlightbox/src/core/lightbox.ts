import { documentBody, documentRoot } from './dom.js';
import { createEmitter, EVENT_NAMES } from './events.js';
import {
	focusedElement,
	hasFocusRing,
	isSupported,
	moveFocus,
	returnFocus,
} from './focus.js';
import { normalizeItems } from './items.js';
import { readDirection, readLanguage } from './labels.js';
import { readKeys, readOptions } from './options.js';
import {
	guardKeys,
	guardLostKeys,
	guardMiddleButton,
	guardWheel,
	lockRoot,
} from './scroll.js';
import { afterAnimations, buildShell } from './shell.js';
import type {
	CloseCause,
	ZenLightboxInstance,
	ZenLightboxOptions,
} from './types.js';

/** What belongs to one open, from showModal() until the dialog is gone. */
interface Session {
	readonly dialog: HTMLDialogElement;
	/** The element given to open(). */
	readonly opener: HTMLElement | null;
	/** What had focus before. */
	readonly previous: Element | null;
	/** Ends every listener of this open. */
	readonly controller: AbortController;
	/**
	 * `asking` while the listeners of `beforeclose` run, `closing` during the
	 * fade, `ending` while the dialog is taken away.
	 */
	state: 'open' | 'asking' | 'closing' | 'ending';
	/** Ends the wait for the running fade. */
	stopWaiting: () => void;
}

const OPEN_OPTIONS = { opener: { type: 'element', default: null } } as const;

/**
 * False when a script of the page closed the dialog, took it away or put it
 * somewhere else, which frees the page behind although the dialog is there.
 */
const isShown = ( dialog: HTMLDialogElement ) =>
	dialog.isConnected && dialog.open && dialog.matches( ':modal' );

/** Moves a number into the list. A fraction and any other value count as 0. */
const clampIndex = ( value: unknown, length: number ) =>
	typeof value === 'number' && ! ( value % 1 )
		? Math.max( 0, Math.min( value, length - 1 ) ) || 0
		: 0;

/**
 * Makes a lightbox. Never throws, whatever it gets, and touches nothing on the
 * page before open().
 */
export function createLightbox(
	options?: ZenLightboxOptions
): ZenLightboxInstance {
	const settings = readOptions( options, [] );
	const items = Object.freeze(
		normalizeItems( settings.items, {
			allowLocal: settings.allowLocalSources,
		} ).map( ( { item } ) => item )
	);
	let index = 0;
	let session: Session | null = null;
	let isOpening = false;
	let isDestroyed = false;

	/** Takes the dialog away and tells the listeners. */
	function finish() {
		const current = session;
		if ( ! current || current.state === 'ending' ) {
			return;
		}
		// Focus moves in close(), and a script of the page may answer to that
		// with a call of a method. It finds a lightbox that is busy.
		current.state = 'ending';
		current.stopWaiting();
		current.controller.abort();
		const { dialog, opener, previous } = current;
		// The page behind cannot take focus. When it has it, the dialog was
		// taken away and somebody went on, or another dialog lies above.
		const focused = dialog.open ? focusedElement() : null;
		const holder = dialog.contains( focused ) ? null : focused;
		try {
			dialog.close();
		} catch {
			// Replaced by the page. The dialog goes all the same.
		}
		dialog.remove();
		const own =
			settings.returnFocus === 'current' ? items[ index ]!.opener : null;
		returnFocus(
			holder ? [ holder ] : [ own ?? opener, settings.focusFallback ],
			previous
		);
		session = null;
		emitter.emit( 'close', { index, item: items[ index ]! } );
		if ( isDestroyed ) {
			end();
		}
	}

	/** The end of the instance. The second call finds no listener. */
	function end() {
		emitter.emit( 'destroy', {} );
		emitter.clear();
	}

	/** Finishes what a script of the page has closed behind our back. */
	function catchUp() {
		if ( session && ! isShown( session.dialog ) ) {
			finish();
		}
	}

	function startClose( cause: CloseCause ) {
		const current = session;
		if ( current?.state !== 'open' ) {
			return false;
		}
		current.state = 'asking';
		const { defaultPrevented } = emitter.emit(
			'beforeclose',
			{ index, item: items[ index ]!, cause },
			{ cancelable: true }
		);
		// A listener may have destroyed the lightbox.
		if ( session !== current ) {
			return false;
		}
		if ( defaultPrevented ) {
			current.state = 'open';
			return false;
		}
		current.state = 'closing';
		current.stopWaiting();
		current.dialog.classList.remove( 'is-opening', 'is-open' );
		current.dialog.classList.add( 'is-closing' );
		current.stopWaiting = afterAnimations( current.dialog, finish );
		return true;
	}

	/** Builds the dialog and shows it, or gives null and leaves nothing. */
	function show( opener: HTMLElement | null ): Session | null {
		const controller = new AbortController();
		const { signal } = controller;
		const previous = focusedElement();
		const hasRing = hasFocusRing( opener );
		let shell: ReturnType< typeof buildShell > | undefined;
		try {
			shell = buildShell( {
				labels: settings.labels,
				lang: readLanguage( settings.lang, opener ),
				dir: readDirection( settings.dir, opener ),
				className: settings.className,
			} );
			const { dialog, backdrop, close } = shell;
			const listen = (
				target: HTMLElement,
				type: string,
				handler: ( event: Event ) => void
			) =>
				target.addEventListener(
					type,
					( event ) => {
						// An element inside may send an event of the same name.
						if ( event.target === target || target === close ) {
							handler( event );
						}
					},
					{ signal }
				);
			const closeOnClick = ( cause: CloseCause ) => ( event: Event ) => {
				const { detail, ctrlKey } = event as MouseEvent;
				// Not for the second half of a double click on the opener, and
				// not for the click that opens the context menu on a Mac.
				if ( detail < 2 && ! ctrlKey ) {
					startClose( cause );
				}
			};
			listen( dialog, 'cancel', ( event ) => {
				event.preventDefault();
				startClose( 'escape' );
			} );
			listen( dialog, 'close', finish );
			listen( close, 'click', closeOnClick( 'button' ) );
			if ( settings.closeOnBackdrop ) {
				listen( backdrop, 'click', closeOnClick( 'backdrop' ) );
			}
			// Safari scrolls the page when a drag from here passes the edge.
			listen( backdrop, 'mousedown', ( event ) =>
				event.preventDefault()
			);
			dialog.addEventListener( 'wheel', guardWheel, {
				passive: false,
				signal,
			} );
			dialog.addEventListener( 'keydown', guardKeys, { signal } );
			dialog.addEventListener( 'mousedown', guardMiddleButton, {
				signal,
			} );
			documentRoot().addEventListener(
				'keydown',
				( event ) => guardLostKeys( event, dialog ),
				{ signal }
			);
			const body = documentBody()!;
			body.append( dialog );
			dialog.showModal();
			// Chrome starts on the first button, where Enter would close.
			moveFocus( dialog, hasRing );
			// The page may stop it, hide every dialog, take this one away or
			// call destroy() while focus moves. A modal dialog nobody sees would
			// block the page. The question also makes the browser work out where
			// the fade starts.
			const { display, visibility } = getComputedStyle( dialog );
			if (
				isShown( dialog ) &&
				! isDestroyed &&
				display !== 'none' &&
				visibility !== 'hidden'
			) {
				if ( settings.scrollLock === 'root' ) {
					signal.addEventListener( 'abort', lockRoot() );
				}
				// A script of the page may take the dialog away, or the body.
				const observer = new MutationObserver( catchUp );
				observer.observe( dialog, { attributeFilter: [ 'open' ] } );
				observer.observe( body, { childList: true } );
				observer.observe( documentRoot(), { childList: true } );
				signal.addEventListener( 'abort', () => observer.disconnect() );
				return {
					dialog,
					opener,
					previous,
					controller,
					state: 'open',
					stopWaiting: () => {},
				};
			}
			dialog.close();
		} catch {
			// The answer of open() says it.
		}
		controller.abort();
		shell?.dialog.remove();
		// The browser forgets it when the page took the dialog away.
		returnFocus( [ previous ], previous );
		return null;
	}

	const lightbox: ZenLightboxInstance = Object.freeze( {
		get index() {
			return index;
		},
		get items() {
			return items;
		},
		get isOpen() {
			return !! session && isShown( session.dialog );
		},

		open( at?: number, openOptions?: { opener?: HTMLElement | null } ) {
			if ( isOpening ) {
				return false;
			}
			if ( session?.state === 'closing' ) {
				finish();
			}
			catchUp();
			if (
				session ||
				isDestroyed ||
				! items.length ||
				! isSupported() ||
				! documentBody()
			) {
				return false;
			}
			const { opener } = readKeys( openOptions, OPEN_OPTIONS );
			const next = clampIndex( at, items.length );
			const item = items[ next ]!;
			isOpening = true;
			const { defaultPrevented } = emitter.emit(
				'beforeopen',
				{ index: next, item, opener, originalEvent: null },
				{ cancelable: true }
			);
			// A listener may have destroyed the lightbox.
			const current =
				defaultPrevented || isDestroyed ? null : show( opener );
			isOpening = false;
			if ( ! current ) {
				return false;
			}
			session = current;
			index = next;
			const { dialog } = current;
			dialog.classList.add( 'is-opening' );
			current.stopWaiting = afterAnimations( dialog, () =>
				dialog.classList.replace( 'is-opening', 'is-open' )
			);
			emitter.emit( 'open', { index, item, opener } );
			return true;
		},

		close() {
			catchUp();
			return startClose( 'api' );
		},

		destroy() {
			if ( isDestroyed ) {
				return;
			}
			isDestroyed = true;
			if ( session ) {
				finish();
			} else {
				end();
			}
		},

		on: ( ...args ) => emitter.on( ...args ),
		off: ( ...args ) => emitter.off( ...args ),
	} satisfies ZenLightboxInstance );
	const emitter = createEmitter( EVENT_NAMES, lightbox );
	settings.on.forEach( ( handler, name ) => emitter.on( name, handler ) );
	return lightbox;
}
