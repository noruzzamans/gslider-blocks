/**
 * Starts one News Ticker: its Swiper (or the marquee), the previous / next
 * buttons and the play/pause button. Used by view.js on the page and by
 * edit.js in the editor.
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
 * Breakpoint widths of the per-device settings.
 *
 * @param {Window} view Window of the ticker.
 * @return {string} `Desktop`, `Tablet` or `Mobile`.
 */
const currentDevice = ( view ) => {
	if ( view.matchMedia( '(min-width: 1025px)' ).matches ) {
		return 'Desktop';
	}
	return view.matchMedia( '(min-width: 768px)' ).matches
		? 'Tablet'
		: 'Mobile';
};

/**
 * Start a marquee: the headlines run as one continuous line.
 *
 * The headlines are followed by a copy of themselves, hidden from assistive
 * technology and the keyboard, and a CSS animation moves the line by the
 * width of one set, so it loops without a jump. The animation pauses on
 * hover (when enabled), while a headline has keyboard focus, and with the
 * play/pause button. Its duration follows the speed in pixels per second.
 *
 * @param {HTMLElement} wrapper  The `.gslider-news-ticker-wrapper`.
 * @param {HTMLElement} track    The `.gslider-news-ticker-track`.
 * @param {Object}      settings Marquee settings (see tickerSettings.js).
 * @return {Function} Stops the marquee and removes the copy and listeners.
 */
const initMarquee = ( wrapper, track, settings ) => {
	const line = track.querySelector( '.swiper-wrapper' );
	if ( ! line ) {
		return () => {};
	}
	const toggle = wrapper.querySelector( '.gslider-news-ticker-toggle' );
	const view = wrapper.ownerDocument.defaultView;

	const originals = Array.from( line.children );
	originals.forEach( ( item ) => {
		const copy = item.cloneNode( true );
		copy.classList.add( 'is-marquee-copy' );
		copy.setAttribute( 'aria-hidden', 'true' );
		copy.querySelectorAll( 'a, button' ).forEach( ( el ) =>
			el.setAttribute( 'tabindex', '-1' )
		);
		line.appendChild( copy );
	} );

	wrapper.classList.toggle(
		'is-hover-pause',
		settings.pauseOnHover !== false
	);

	const fit = () => {
		const speed = settings.marqueeSpeed?.[ currentDevice( view ) ] || 60;
		const distance = line.scrollWidth / 2;
		line.style.setProperty(
			'--gslider-news-ticker-duration',
			`${ Math.max( 1, distance / speed ).toFixed( 2 ) }s`
		);
	};
	fit();
	const observer = new view.ResizeObserver( fit );
	observer.observe( track );

	let paused = false;
	const render = () => {
		wrapper.classList.toggle( 'is-paused', paused );
		toggle?.setAttribute(
			'aria-label',
			paused ? toggle.dataset.labelPlay : toggle.dataset.labelPause
		);
	};
	const onToggle = () => {
		paused = ! paused;
		render();
	};
	toggle?.addEventListener( 'click', onToggle );

	const applyReducedMotion = ( reduceMotion ) => {
		if ( reduceMotion ) {
			paused = true;
			render();
		}
	};
	applyReducedMotion( prefersReducedMotion() );
	const stopWatchingMotion = onReducedMotionChange( applyReducedMotion );

	return () => {
		stopWatchingMotion();
		observer.disconnect();
		toggle?.removeEventListener( 'click', onToggle );
		line.querySelectorAll( '.is-marquee-copy' ).forEach( ( copy ) =>
			copy.remove()
		);
		line.style.removeProperty( '--gslider-news-ticker-duration' );
		wrapper.classList.remove( 'is-paused', 'is-hover-pause' );
	};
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
	if ( track && wrapper.classList.contains( 'is-style-marquee' ) ) {
		return initMarquee( wrapper, track, settings );
	}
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
