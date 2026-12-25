import { itemLabel } from '../core/announce.js';
import { THUMBNAIL_WINDOW } from '../core/constants.js';
import { createElement, setAttr, setUrl } from '../core/dom.js';
import { focusedElement, moveFocus } from '../core/focus.js';
import type { ZenLightboxModule } from '../core/module.js';
import type { ZenLightboxItem, ZenLightboxOptions } from '../core/types.js';

/**
 * The items that have a button: `radius` on each side of the current one, from
 * `start` up to and without `end`.
 */
export function thumbnailWindow(
	current: number,
	count: number,
	radius: number
) {
	const isGood =
		[ current, count, radius ].every( Number.isInteger ) &&
		radius >= 0 &&
		current >= 0 &&
		current < count;
	return isGood
		? {
				start: Math.max( 0, current - radius ),
				end: Math.min( count, current + radius + 1 ),
		  }
		: { start: 0, end: 0 };
}

/**
 * A row of small images under the item. It is a scroller of the browser with
 * real buttons, and knows nothing of the engine.
 */
export const thumbnails: ZenLightboxModule = Object.freeze( {
	name: 'thumbnails',
	options: Object.freeze( {
		thumbnails: { type: 'boolean', default: false },
	} ),
	setup( api ) {
		const { label, lightbox, on, signal } = api;
		const { referrerPolicy, allowLocalSources: allowLocal } =
			api.options as Required< ZenLightboxOptions >;
		const row = createElement( 'div', 'zenlightbox-thumbnails' );
		setAttr( row, 'role', 'group' );
		setAttr( row, 'aria-label', label( 'thumbnails' ) );
		/** The buttons there are, by the index of their item. */
		const buttons = new Map< number, HTMLButtonElement >();
		const indexes = new WeakMap< Element, number >();
		let shown: readonly Readonly< ZenLightboxItem >[] = [];
		let current: HTMLButtonElement | undefined;

		function build( at: number ) {
			const item = shown[ at ]!;
			const button = createElement( 'button', 'zenlightbox-thumbnail' );
			setAttr( button, 'type', 'button' );
			setAttr(
				button,
				'aria-label',
				itemLabel( label, item, at, shown.length )
			);
			const image = createElement( 'img', 'zenlightbox-thumbnail-image' );
			setAttr( image, 'alt', '' );
			setAttr( image, 'loading', 'lazy' );
			setAttr( image, 'decoding', 'async' );
			setAttr( image, 'referrerpolicy', referrerPolicy );
			// Never the full-size file: that would load every one of them.
			if ( setUrl( image, 'src', item.thumb, 'thumb', { allowLocal } ) ) {
				button.append( image );
			}
			buttons.set( at, button );
			indexes.set( button, at );
			return button;
		}

		/** Scrolls the row alone. The offset also holds from right to left. */
		function centre( behavior: ScrollBehavior ) {
			if ( current ) {
				const { offsetLeft, offsetWidth } = current;
				const left = offsetLeft + ( offsetWidth - row.clientWidth ) / 2;
				row.scrollTo( { left, behavior } );
			}
		}

		/** Moves the window to the current item. What stays is kept. */
		function fill( index: number ) {
			const { start, end } = thumbnailWindow(
				index,
				shown.length,
				THUMBNAIL_WINDOW
			);
			const focused = focusedElement();
			let next: Element | null = null;
			for ( const [ at, button ] of buttons ) {
				if ( at >= start && at < end ) {
					continue;
				}
				// Focus would be lost with it.
				if ( button !== focused ) {
					button.remove();
					buttons.delete( at );
				} else if ( at >= end ) {
					next = button;
				}
			}
			for ( let at = end - 1; at >= start; at-- ) {
				const button = buttons.get( at ) ?? build( at );
				if ( ! button.parentNode ) {
					row.insertBefore( button, next );
				}
				next = button;
			}
		}

		function mark( button: HTMLButtonElement | undefined, is: boolean ) {
			button?.classList.toggle( 'is-current', is );
			if ( button ) {
				setAttr( button, 'aria-current', is && 'true' );
			}
		}

		function draw() {
			// Not the index of the event: a listener may have moved on.
			const { index, items } = lightbox;
			const isNew = items !== shown;
			const hadFocus = isNew && row.contains( focusedElement() );
			const offset = current?.offsetLeft;
			if ( isNew ) {
				shown = items;
				buttons.clear();
				row.replaceChildren();
			}
			// One item needs no overview, as it needs no arrows.
			const isNeeded = shown.length > 1;
			api.setState( 'thumbnails', isNeeded );
			if ( isNeeded ) {
				fill( index );
			}
			// Buttons that came or went at the start have moved the others. A smooth
			// scroll would begin at the wrong place, and Chrome loses its way when
			// one is corrected as it runs.
			const isMoved = isNew || current?.offsetLeft !== offset;
			mark( current, false );
			current = buttons.get( index );
			mark( current, true );
			if ( hadFocus ) {
				moveFocus( current ?? api.elements.dialog );
			}
			centre( isMoved ? 'instant' : 'auto' );
		}

		// The second half of a double click on the opener may land here.
		let isPressed = false;
		row.addEventListener(
			'click',
			( { target, detail, ctrlKey } ) => {
				isPressed ||= detail < 2;
				const at = indexes.get( target as Element );
				if ( at !== undefined && isPressed && ! ctrlKey ) {
					api.navigate( at, 'thumbnail' );
				}
			},
			{ signal }
		);
		// The event of an image does not bubble. Its button is empty then.
		row.addEventListener(
			'error',
			( { target } ) => ( target as Element ).remove(),
			{ capture: true, signal }
		);
		if ( typeof ResizeObserver === 'function' ) {
			const observer = new ResizeObserver( () => centre( 'instant' ) );
			observer.observe( row );
			signal.addEventListener( 'abort', () => observer.disconnect() );
		}

		on( 'open', draw );
		on( 'change', draw );
		// Also comes for a new list that keeps the index.
		on( 'settle', () => {
			if ( lightbox.items !== shown ) {
				draw();
			}
		} );
		api.addRegion( 'thumbnails', row );
	},
} satisfies ZenLightboxModule );
