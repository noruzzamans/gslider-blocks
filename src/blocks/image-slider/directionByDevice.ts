/* eslint-disable import/no-unresolved */
/**
 * A slider that is vertical on some devices and horizontal on the others.
 *
 * It is saved with the settings of a vertical slider, and a class names each
 * device that is vertical. Swiper changes the direction itself when a breakpoint
 * has one. What it leaves as it was is changed here.
 */
import { activeBreakpoint } from '@Carousel/fitColumns';
import type { SwiperElement } from '@Carousel/types';
import type { Swiper, SwiperOptions } from 'swiper/types';

const BY_DEVICE = 'is-direction-by-device';

/** The breakpoints of save.tsx. */
const DEVICE_NAMES: Record< string, string > = {
	0: 'mobile',
	768: 'tablet',
	1025: 'desktop',
};

/**
 * Give each breakpoint the direction of its device, and what goes with it.
 *
 * @param settings        Swiper settings of a slider.
 * @param sliderContainer Slider wrapper.
 * @return The same object for a slider with one direction.
 */
export const withDirections = < Settings extends SwiperOptions >(
	settings: Settings,
	sliderContainer: HTMLElement
): Settings => {
	if ( ! sliderContainer.classList.contains( BY_DEVICE ) ) {
		return settings;
	}
	const { mousewheel, pagination } = settings;
	const breakpoints = Object.fromEntries(
		Object.entries( settings.breakpoints ?? {} ).map(
			( [ key, breakpoint ] ) => {
				const vertical = sliderContainer.classList.contains(
					`is-vertical-${ DEVICE_NAMES[ key ] }`
				);
				return [
					key,
					{
						...breakpoint,
						direction: vertical ? 'vertical' : 'horizontal',
						touchReleaseOnEdges: vertical,
						...( mousewheel && {
							mousewheel: { releaseOnEdges: vertical },
						} ),
						pagination: {
							...( breakpoint.pagination as object ),
							progressbarOpposite: vertical,
						},
					},
				];
			}
		)
	) as SwiperOptions[ 'breakpoints' ];
	// Swiper reads these when it starts, before it looks at a breakpoint.
	const { direction, touchReleaseOnEdges } = activeBreakpoint(
		breakpoints,
		window.innerWidth
	);
	return {
		...settings,
		breakpoints,
		direction,
		touchReleaseOnEdges,
		pagination: {
			...( pagination as object ),
			progressbarOpposite: direction === 'vertical',
		},
	};
};

/**
 * Let a finger on a vertical slider scroll the page. The stylesheet of Swiper
 * keeps it from that until the first touch is over, or for good when the slides
 * cannot be swiped. Swiper stops the page itself while a slide moves.
 *
 * @param swiperEl  The `.swiper` element.
 * @param direction Direction of the slides.
 */
export const allowPageScroll = (
	swiperEl: SwiperElement,
	direction: SwiperOptions[ 'direction' ]
) => {
	swiperEl.style.touchAction = direction === 'vertical' ? 'auto' : '';
};

/**
 * Bring the slider in order each time a breakpoint changes its direction.
 *
 * @param swiper Swiper instance.
 */
export const followDirection = ( swiper: Swiper ) => {
	swiper.on( 'changeDirection', () => {
		const vertical = ! swiper.isHorizontal();
		allowPageScroll( swiper.el, vertical ? 'vertical' : 'horizontal' );
		// The bar stays along the top. Swiper sets this class only at its start.
		swiper.el
			.closest( '.gslider-image-slider-wrapper' )!
			.querySelectorAll( '.swiper-pagination-progressbar' )
			.forEach( ( bar ) =>
				bar.classList.toggle(
					'swiper-pagination-progressbar-opposite',
					vertical
				)
			);
		// Several rows make the track as wide as all their columns. Swiper leaves
		// that on a vertical track, and each slide would be as wide. Where the
		// slides stand in rows again, it sets the width again.
		swiper.wrapperEl.style.width = '';
	} );
};
