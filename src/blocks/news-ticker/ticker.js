/**
 * Starts one News Ticker: its Swiper, the previous / next buttons and the
 * play/pause button. Used by view.js on the page and by edit.js in the editor.
 *
 * A ticker that moves on its own must be pausable by keyboard, mouse and
 * touch (WCAG 2.2.2). The play/pause button stops it until it is pressed
 * again; keyboard focus on a headline holds it while the focus stays. Under
 * reduced motion the ticker starts paused and changes without animation.
 */

/* eslint-disable import/no-unresolved */
import {
	prefersReducedMotion,
	onReducedMotionChange,
} from '@Utils/animation-utils';

/**
 * Only the headline in view can take keyboard focus.
 *
 * @param {Object} swiper Swiper instance.
 */
const syncFocusableHeadlines = ( swiper ) => {
	swiper.slides.forEach( ( slide, index ) => {
		const link = slide.querySelector( '.gslider-news-ticker-link' );
		if ( ! link ) {
			return;
		}
		if ( index === swiper.activeIndex ) {
			link.removeAttribute( 'tabindex' );
		} else {
			link.setAttribute( 'tabindex', '-1' );
		}
	} );
};

/**
 * Start a ticker.
 *
 * @param {Function}    SwiperClass Swiper constructor.
 * @param {HTMLElement} wrapper     The `.gslider-news-ticker-wrapper`.
 * @param {Object}      settings    Swiper settings (see tickerSettings.js).
 * @return {Function} Stops the ticker and removes its listeners.
 */
const initNewsTicker = ( SwiperClass, wrapper, settings ) => {
	const track = wrapper.querySelector( '.gslider-news-ticker-track' );
	if ( ! track || ! SwiperClass ) {
		return () => {};
	}

	const prevEl = wrapper.querySelector( '.gslider-news-ticker-prev' );
	const nextEl = wrapper.querySelector( '.gslider-news-ticker-next' );
	const toggle = wrapper.querySelector( '.gslider-news-ticker-toggle' );
	const baseSpeed = settings.speed;

	const swiper = new SwiperClass( track, {
		...settings,
		navigation: prevEl || nextEl ? { prevEl, nextEl } : false,
		// Swiper's a11y module labels the buttons; keep the translated labels.
		a11y: {
			prevSlideMessage: prevEl?.getAttribute( 'aria-label' ) || '',
			nextSlideMessage: nextEl?.getAttribute( 'aria-label' ) || '',
		},
	} );

	let paused = false;
	const render = () => {
		wrapper.classList.toggle( 'is-paused', paused );
		toggle?.setAttribute(
			'aria-label',
			paused ? toggle.dataset.labelPlay : toggle.dataset.labelPause
		);
	};
	const pause = () => {
		paused = true;
		swiper.autoplay?.stop();
		render();
	};
	const play = () => {
		paused = false;
		render();
		if ( swiper.params.autoplay && swiper.autoplay ) {
			// A hover pause may have left this set, which would block the start.
			swiper.autoplay.paused = false;
			swiper.autoplay.start();
		}
	};

	const onToggle = () => ( paused ? play() : pause() );
	toggle?.addEventListener( 'click', onToggle );

	// Hold the ticker while a headline has keyboard focus.
	const onFocusIn = () => {
		if ( ! paused && swiper.autoplay?.running ) {
			swiper.autoplay.pause();
		}
	};
	const onFocusOut = ( event ) => {
		if ( ! track.contains( event.relatedTarget ) && ! paused ) {
			swiper.autoplay?.resume();
		}
	};
	track.addEventListener( 'focusin', onFocusIn );
	track.addEventListener( 'focusout', onFocusOut );

	syncFocusableHeadlines( swiper );
	swiper.on( 'slideChange', () => syncFocusableHeadlines( swiper ) );

	const applyReducedMotion = ( reduceMotion ) => {
		swiper.params.speed = reduceMotion ? 0 : baseSpeed;
		if ( reduceMotion ) {
			pause();
		}
	};
	applyReducedMotion( prefersReducedMotion() );
	const stopWatchingMotion = onReducedMotionChange( applyReducedMotion );

	return () => {
		stopWatchingMotion();
		toggle?.removeEventListener( 'click', onToggle );
		track.removeEventListener( 'focusin', onFocusIn );
		track.removeEventListener( 'focusout', onFocusOut );
		if ( ! swiper.destroyed ) {
			swiper.destroy( true, true );
		}
		wrapper.classList.remove( 'is-paused' );
	};
};

export default initNewsTicker;
