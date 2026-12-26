import { createElement, setAttr, setText } from '../core/dom.js';
import { focusedElement, moveFocus } from '../core/focus.js';
import { captionText } from '../core/items.js';
import { HIGH_WINDOW, isTightPlayer } from '../core/lowWindow.js';
import type { ZenLightboxModule } from '../core/module.js';
import { watchMedia } from '../core/preferences.js';
import type { ZenLightboxInstance } from '../core/types.js';

const readCaption = ( item?: ZenLightboxInstance[ 'items' ][ number ] ) =>
	item?.caption instanceof HTMLElement ? item.caption : captionText( item );

/**
 * Shows the caption of the current item under the stage: a text, or the element
 * that a script of the page gave. A list with a caption keeps the row of one line
 * for every item, and a longer caption grows from there over the stage.
 */
export const caption: ZenLightboxModule = Object.freeze( {
	name: 'caption',
	options: Object.freeze( {
		caption: { type: 'boolean', default: true },
	} ),
	setup( {
		addRegion,
		elements: { dialog, stage },
		getSlide,
		label,
		lightbox,
		on,
		setState,
		signal,
	} ) {
		// A drag that starts here marks text and moves no item.
		const box = createElement(
			'div',
			'zenlightbox-caption zenlightbox-no-drag'
		);
		const content = createElement( 'div', 'zenlightbox-caption-text' );
		box.append( content );
		let shown: string | HTMLElement = '';

		/** Only a box that scrolls is a stop for the keyboard, with a name. */
		function checkOverflow() {
			// The styles give a box with a role more padding. Without it for the
			// measure, or a text that just fits would go on scrolling. Not the
			// tabindex: focus could leave with it.
			const { scrollTop } = box;
			setAttr( box, 'role', false );
			// A part of a pixel is rounded up in one of them.
			const isScrolling = box.scrollHeight > box.clientHeight + 1;
			if ( ! isScrolling && focusedElement() === box ) {
				moveFocus( dialog );
			}
			setAttr( box, 'tabindex', isScrolling ? 0 : false );
			setAttr( box, 'role', isScrolling ? 'group' : false );
			setAttr( box, 'aria-label', isScrolling && label( 'caption' ) );
			box.scrollTop = scrollTop;
		}

		/**
		 * A long caption may lie over an image. Everything else has controls or
		 * text there, so its slide keeps that part of the stage free.
		 */
		function clearSlide() {
			const slide = getSlide( lightbox.index );
			if ( ! slide ) {
				return;
			}
			const { holder, item } = slide;
			const covered =
				shown &&
				( item.type !== 'image' ||
					holder.classList.contains( 'is-error' ) )
					? stage.offsetTop + stage.offsetHeight - box.offsetTop
					: 0;
			holder.style.setProperty(
				'--zenlightbox-caption-cover',
				covered > 0 ? `${ covered }px` : ''
			);
		}

		function fit() {
			checkOverflow();
			clearSlide();
		}

		function draw() {
			const { index, items } = lightbox;
			const item = items[ index ];
			const next = readCaption( item );
			setState(
				'captionRow',
				items.some( ( other ) => readCaption( other ) )
			);
			// Its stage takes the empty row, and the arrows keep their place.
			setState( 'tightPlayer', ! next && isTightPlayer( item ) );
			// The same text stays: the visitor may have marked a part of it.
			if ( next === shown ) {
				clearSlide();
				return;
			}
			// Focus on what goes would be lost, and with it every key.
			const focused = focusedElement();
			if (
				next ? content.contains( focused ) : box.contains( focused )
			) {
				moveFocus( dialog );
			}
			shown = next;
			if ( typeof next === 'string' ) {
				setText( content, next );
			} else {
				content.replaceChildren( next );
			}
			setState( 'caption', !! next );
			fit();
		}

		// The box changes with the window, the content with a font or an image.
		const observer = new ResizeObserver( fit );
		observer.observe( box );
		observer.observe( content );
		addRegion( 'caption', box );
		watchMedia( HIGH_WINDOW, draw, signal );
		on( 'open', draw );
		on( 'change', () => {
			draw();
			box.scrollTop = 0;
		} );
		on( 'settle', draw );
		// An image that fails becomes a message with a button, and back.
		on( 'error', clearSlide );
		on( 'load', clearSlide );
		return () => {
			observer.disconnect();
			// An element of the page goes back as it came.
			content.replaceChildren();
		};
	},
} satisfies ZenLightboxModule );
