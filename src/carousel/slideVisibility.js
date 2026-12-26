/**
 * Hides the slides that are not in view from assistive technology.
 *
 * A slide counts as in view by the same test that decides whether Tab reaches
 * its links (focusHold.js). `aria-hidden` and not `inert`: a slide that peeks
 * in at the edge stays clickable.
 */

import { onReducedMotionChange } from '@Utils/animation-utils';
import { isInView, syncReachableSlides } from './focusHold';

/** Marks a slide that was hidden here, so that only those are shown again. */
const HIDDEN = 'data-gslider-hidden';

/**
 * Hide the slides out of view, and show those in view.
 *
 * @param {Object}       swiper  Swiper instance.
 * @param {Element|null} focused Element with the focus. Its slide stays shown.
 * @param {boolean}      showAll Whether no slide is hidden.
 */
const syncSlideVisibility = ( swiper, focused, showAll ) => {
	if ( ! swiper.el || swiper.destroyed ) {
		return;
	}
	const frame = swiper.el.getBoundingClientRect();
	swiper.slides.forEach( ( slide ) => {
		if (
			showAll ||
			isInView( swiper, slide, frame ) ||
			slide.contains( focused )
		) {
			if ( slide.hasAttribute( HIDDEN ) ) {
				slide.removeAttribute( HIDDEN );
				slide.removeAttribute( 'aria-hidden' );
			}
		} else if ( ! slide.hasAttribute( 'aria-hidden' ) ) {
			slide.setAttribute( HIDDEN, '' );
			slide.setAttribute( 'aria-hidden', 'true' );
		}
	} );
};

/**
 * Bind one carousel. Call it after initFocusHold(), so that no link of a
 * hidden slide is in the tab order.
 *
 * @param {Object}      swiper           Swiper instance.
 * @param {HTMLElement} sliderContainer  Block wrapper.
 * @param {Object}      options          Options.
 * @param {Function}    options.reachAll Called with the Swiper. Returns true
 *                                       while no slide may be hidden. Use the
 *                                       same function as for initFocusHold().
 */
const initSlideVisibility = (
	swiper,
	sliderContainer,
	{ reachAll = () => false } = {}
) => {
	if ( ! swiper?.el || ! sliderContainer ) {
		return;
	}
	const { el } = swiper;
	const sync = ( focused ) => {
		const current = el.swiper || swiper;
		const showAll = reachAll( current );
		// The focus can move while the slides do. Both go by the same positions,
		// so no hidden slide keeps a link that Tab reaches.
		syncReachableSlides( current, showAll );
		syncSlideVisibility(
			current,
			// Also when only the window lost the focus.
			focused || el.ownerDocument.activeElement,
			showAll
		);
	};

	let bound = null;
	const bind = () => {
		if ( ! el.swiper || el.swiper === bound ) {
			return;
		}
		bound = el.swiper;
		bound.on( 'transitionEnd resize slidesLengthChange', () => sync() );
		sync();
	};

	el.addEventListener( 'focusin', ( { target } ) => sync( target ) );
	el.addEventListener( 'focusout', ( { relatedTarget } ) =>
		sync( relatedTarget )
	);

	bind();
	// Turning reduced motion off creates the Swiper again. That listener was
	// registered first, so the new Swiper exists by now.
	onReducedMotionChange( bind );
};

export default initSlideVisibility;
