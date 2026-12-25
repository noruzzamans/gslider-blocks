import { createElement, setAttr, setText } from '../core/dom.js';
import type { ZenLightboxModule } from '../core/module.js';

/**
 * Shows the position, such as "3 of 12". Hidden from screen readers: the live
 * region and the name of the slide say it to them.
 */
export const counter: ZenLightboxModule = Object.freeze( {
	name: 'counter',
	options: Object.freeze( {
		counter: { type: 'boolean', default: true },
	} ),
	setup( { elements, label, lightbox, on } ) {
		const element = createElement( 'div', 'zenlightbox-counter' );
		setAttr( element, 'aria-hidden', 'true' );

		function draw() {
			const { index, items } = lightbox;
			if ( items.length < 2 ) {
				element.remove();
				return;
			}
			const total = items.length;
			setText( element, label( 'counter', { current: index + 1, total } ) );
			setAttr(
				element,
				'data-zenlightbox-widest',
				label( 'counter', { current: total, total } )
			);
			if ( ! element.parentNode ) {
				elements.toolbar.prepend( element );
			}
		}

		// `settle` also comes for a new list that keeps the index.
		on( 'open', draw );
		on( 'change', draw );
		on( 'settle', draw );
		return () => element.remove();
	},
} satisfies ZenLightboxModule );
