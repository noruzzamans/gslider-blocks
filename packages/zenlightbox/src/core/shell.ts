import { CLOSE_TIMEOUT } from './constants.js';
import { createElement, setAttr } from './dom.js';
import { closeIcon } from './icons.js';
import { formatLabel } from './labels.js';
import type { Label } from './types.js';

export interface ShellOptions {
	readonly labels: Readonly< Record< 'dialog' | 'close', Label > >;
	readonly lang: string;
	readonly dir: 'ltr' | 'rtl';
}

/** Builds the tree of the dialog. It is not in the document yet. */
export function buildShell( { labels, lang, dir }: ShellOptions ) {
	const dialog = createElement( 'dialog', 'zenlightbox' );
	setAttr( dialog, 'aria-label', formatLabel( labels.dialog, {}, lang ) );
	// Firefox and Safari start on the dialog, Chrome on its first button. #1558
	// moves the focus.
	setAttr( dialog, 'autofocus', true );
	setAttr( dialog, 'lang', lang || false );
	setAttr( dialog, 'dir', dir );

	const close = createElement( 'button', 'zenlightbox-close' );
	setAttr( close, 'type', 'button' );
	setAttr( close, 'aria-label', formatLabel( labels.close, {}, lang ) );
	close.append( closeIcon() );

	const backdrop = createElement( 'div', 'zenlightbox-backdrop' );
	const wrapper = createElement( 'div', 'zenlightbox-wrapper' );
	wrapper.append( backdrop, close );
	dialog.append( wrapper );
	return { dialog, backdrop, close };
}

/** The animations inside an element that will end without help. */
function endingAnimations( element: Element ) {
	try {
		return element
			.getAnimations( { subtree: true } )
			.filter(
				( { playState, effect } ) =>
					playState === 'running' &&
					effect?.getComputedTiming().endTime !== Infinity
			);
	} catch {
		// No such method, or a page that replaced it.
		return [];
	}
}

/**
 * Calls `done` when the animations inside an element are over, after
 * CLOSE_TIMEOUT at the latest and at once when there is none. Returns what
 * stops the wait.
 */
export function afterAnimations( element: Element, done: () => void ) {
	const animations = endingAnimations( element );
	if ( ! animations.length ) {
		done();
		return () => {};
	}
	let isWaiting = true;
	const stop = () => {
		isWaiting = false;
		clearTimeout( timer );
	};
	const finish = () => {
		if ( isWaiting ) {
			stop();
			done();
		}
	};
	const timer = setTimeout( finish, CLOSE_TIMEOUT );
	// One that is cancelled rejects. That is an end too.
	Promise.allSettled( animations.map( ( { finished } ) => finished ) ).then(
		finish
	);
	return stop;
}
