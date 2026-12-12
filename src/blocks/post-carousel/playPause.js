/**
 * Play/pause button of a Post Carousel that moves on its own.
 *
 * Autoplay and the marquee keep moving for more than five seconds, so they
 * need a pause control that works with the keyboard and on touch screens, not
 * only on mouse hover (WCAG 2.2.2). Pausing stops autoplay until the visitor
 * presses play again; hover and tab visibility do not restart it. The marquee
 * is stopped where it is, because Swiper would otherwise finish its long
 * linear transition first.
 */

import {
	prefersReducedMotion,
	onReducedMotionChange,
} from '@Utils/animation-utils';

/**
 * swiper.translate and the wrapper transform are mirrored in right-to-left
 * pages, and setTranslate() mirrors again, so values passed to it carry this
 * sign.
 *
 * @param {Object} swiper Swiper instance.
 * @return {number} 1, or -1 for a horizontal right-to-left carousel.
 */
const translateSign = ( swiper ) =>
	swiper.isHorizontal() && swiper.rtlTranslate ? -1 : 1;

/**
 * The wrapper position Swiper is animating through, ready for setTranslate().
 *
 * @param {Object} swiper Swiper instance.
 * @return {number} Current translate.
 */
const currentTranslate = ( swiper ) => {
	const { m41, m42 } = new window.DOMMatrix(
		window.getComputedStyle( swiper.wrapperEl ).transform
	);
	return ( swiper.isHorizontal() ? m41 : m42 ) * translateSign( swiper );
};

/**
 * Bind the play/pause button of one carousel.
 *
 * @param {HTMLElement} sliderContainer The `.gslider-post-carousel-wrapper`.
 */
const initPlayPause = ( sliderContainer ) => {
	const button = sliderContainer.querySelector( '.gslider-play-pause' );
	const swiperEl = button?.closest( '.swiper' );
	if ( ! button || ! swiperEl ) {
		return;
	}

	const isMarquee = sliderContainer.classList.contains( 'is-mode-marquee' );
	let paused = false;
	let resumeTarget = null;
	let onResumeEnd = null;

	// Reduced motion re-creates the Swiper, so always read the current one.
	const getSwiper = () =>
		swiperEl.swiper && ! swiperEl.swiper.destroyed ? swiperEl.swiper : null;

	const render = () => {
		sliderContainer.classList.toggle( 'is-paused', paused );
		button.setAttribute(
			'aria-label',
			paused ? button.dataset.labelPlay : button.dataset.labelPause
		);
	};

	const stopResume = ( swiper ) => {
		if ( onResumeEnd ) {
			swiper.wrapperEl.removeEventListener(
				'transitionend',
				onResumeEnd
			);
			onResumeEnd = null;
		}
	};

	const pause = () => {
		const swiper = getSwiper();
		if ( ! swiper ) {
			return;
		}
		if ( isMarquee ) {
			stopResume( swiper );
			// Where the running slide ends; play() finishes the move to it.
			resumeTarget = swiper.translate * translateSign( swiper );
			const current = currentTranslate( swiper );
			swiper.autoplay.stop();
			swiper.setTransition( 0 );
			swiper.setTranslate( current );
			// The stopped transition sends no transitionend.
			swiper.animating = false;
		} else {
			swiper.autoplay.stop();
		}
		paused = true;
		render();
	};

	const play = () => {
		const swiper = getSwiper();
		paused = false;
		render();
		if ( ! swiper || ! swiper.params.autoplay ) {
			return;
		}
		// A hover pause may have left this set, which would block the next one.
		swiper.autoplay.paused = false;
		if ( isMarquee && null !== resumeTarget ) {
			const target = resumeTarget;
			resumeTarget = null;
			const distance = Math.abs( target - currentTranslate( swiper ) );
			const step =
				Math.abs(
					( swiper.slidesGrid[ 1 ] ?? 0 ) - swiper.slidesGrid[ 0 ]
				) || swiper.width;
			const remaining =
				Math.min( 1, distance / step ) * swiper.params.speed;
			if ( remaining < 1 ) {
				swiper.setTranslate( target );
				swiper.autoplay.start();
				return;
			}
			onResumeEnd = ( event ) => {
				if ( event.target !== swiper.wrapperEl ) {
					return;
				}
				stopResume( swiper );
				if ( ! paused ) {
					swiper.autoplay.start();
				}
			};
			swiper.wrapperEl.addEventListener( 'transitionend', onResumeEnd );
			swiper.setTransition( remaining );
			swiper.setTranslate( target );
			return;
		}
		swiper.autoplay.start();
	};

	button.addEventListener( 'click', () => ( paused ? play() : pause() ) );

	// Nothing moves under reduced motion, so there is nothing to pause.
	const syncReducedMotion = ( reduceMotion ) => {
		button.hidden = reduceMotion;
		if ( reduceMotion ) {
			paused = false;
			resumeTarget = null;
			render();
		}
	};
	syncReducedMotion( prefersReducedMotion() );
	onReducedMotionChange( syncReducedMotion );
};

export default initPlayPause;
