/**
 * Tab through all images of a slider without arrows or bullets, where the links
 * in the slides are the only way for the keyboard to get to them.
 */
import { FOCUSABLE, hasKeyboardFocus } from '@Carousel/focusHold';

const indexOf = ( swiper, slide ) =>
	swiper.params.loop
		? Number( slide.dataset.swiperSlideIndex )
		: swiper.slides.indexOf( slide );

// A loop moves the slides in the page, so their order there is not the order
// of the images.
const getStops = ( swiper ) =>
	[ ...swiper.slides ]
		.sort( ( a, b ) => indexOf( swiper, a ) - indexOf( swiper, b ) )
		.flatMap( ( slide ) => [ ...slide.querySelectorAll( FOCUSABLE ) ] )
		.filter(
			( element ) =>
				element.tabIndex >= 0 &&
				! element.disabled &&
				element.getClientRects().length > 0
		);

const isFullyInView = ( swiper, slide ) => {
	if ( swiper.params.virtualTranslate ) {
		// The slides lie on top of each other.
		return slide.classList.contains( 'swiper-slide-active' );
	}
	const box = slide.getBoundingClientRect();
	const frame = swiper.el.getBoundingClientRect();
	return (
		box.left >= frame.left - 1 &&
		box.right <= frame.right + 1 &&
		box.top >= frame.top - 1 &&
		box.bottom <= frame.bottom + 1
	);
};

const show = ( swiper, slide ) => {
	swiper.el.scrollLeft = 0;
	swiper.el.scrollTop = 0;
	if ( ! swiper.animating && isFullyInView( swiper, slide ) ) {
		return;
	}
	const index = swiper.getSlideIndexWhenGrid( indexOf( swiper, slide ) );
	if ( swiper.params.loop ) {
		swiper.slideToLoop( index, 0 );
	} else {
		swiper.slideTo( index, 0 );
	}
};

/**
 * Bind one slider.
 *
 * @param {HTMLElement} swiperEl The `.swiper` element.
 * @param {Function}    reachAll Called with the Swiper. Returns true while Tab
 *                               must reach every slide.
 */
const initAllSlides = ( swiperEl, reachAll ) => {
	const { ownerDocument } = swiperEl;
	// The Tab press that is moving the focus.
	let tab = null;
	let isRestoring = false;

	const getSwiper = () => {
		const { swiper } = swiperEl;
		return swiper && ! swiper.destroyed && reachAll( swiper )
			? swiper
			: null;
	};

	// Keeps the browser from going on in a slide that follows in the page.
	const leave = ( swiper, target ) => {
		const others = swiper.slides.filter(
			( slide ) => ! slide.contains( target ) && ! slide.inert
		);
		others.forEach( ( slide ) => slide.setAttribute( 'inert', '' ) );
		setTimeout( () =>
			others.forEach( ( slide ) => slide.removeAttribute( 'inert' ) )
		);
	};

	ownerDocument.addEventListener(
		'keydown',
		( event ) => {
			tab = event.key === 'Tab' ? event : null;
		},
		true
	);
	[ 'keyup', 'pointerdown' ].forEach( ( type ) =>
		ownerDocument.addEventListener( type, () => ( tab = null ), true )
	);

	swiperEl.addEventListener( 'keydown', ( event ) => {
		const { key, shiftKey, target } = event;
		if (
			key !== 'Tab' ||
			event.ctrlKey ||
			event.metaKey ||
			event.defaultPrevented
		) {
			return;
		}
		const swiper = getSwiper();
		if ( ! swiper?.params.loop ) {
			return;
		}
		const stops = getStops( swiper );
		const position = stops.indexOf( target );
		if ( position < 0 ) {
			return;
		}
		const next = stops[ position + ( shiftKey ? -1 : 1 ) ];
		if ( next ) {
			event.preventDefault();
			next.focus();
		} else {
			leave( swiper, target );
		}
	} );

	swiperEl.addEventListener( 'focusin', ( { target, relatedTarget } ) => {
		const swiper = getSwiper();
		const slide = target.closest( '.swiper-slide' );
		if (
			isRestoring ||
			! slide ||
			! swiper?.slides.includes( slide ) ||
			! hasKeyboardFocus( target )
		) {
			return;
		}

		if (
			tab &&
			swiper.params.loop &&
			! swiperEl.contains( relatedTarget )
		) {
			const edge = getStops( swiper ).at( tab.shiftKey ? -1 : 0 );
			tab = null;
			if ( edge && edge !== target ) {
				edge.focus();
				return;
			}
		}

		// After Swiper, which moves to a slide that is out of view.
		window.requestAnimationFrame( () => {
			const { activeElement, body } = ownerDocument;
			if (
				swiper.destroyed ||
				( activeElement !== target && activeElement !== body )
			) {
				return;
			}
			show( swiper, slide );
			// A loop may have moved the slide in the page, which takes the
			// focus from it.
			if ( ownerDocument.activeElement === body ) {
				isRestoring = true;
				target.focus( { preventScroll: true } );
				isRestoring = false;
			}
		} );
	} );
};

export default initAllSlides;
