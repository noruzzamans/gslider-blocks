import type { ImageSliderAttributes } from './types';

/**
 * Whether the images pass as one row at a steady speed. It counts for all
 * devices. The only place of this rule.
 *
 * @param attributes              Block attributes.
 * @param attributes.carouselMode Not set in sliders saved before 1.2.5.
 * @return True for a marquee.
 */
export const isMarquee = ( {
	carouselMode,
}: Partial< Pick< ImageSliderAttributes, 'carouselMode' > > ): boolean =>
	carouselMode === 'marquee';

/**
 * The settings a marquee is saved with: those of a slider with autoplay. It is
 * that slider where motion is not wanted, and view.ts turns it into a marquee
 * everywhere else.
 *
 * What stands on one slide has no place in a row that never stops: effects, the
 * slow zoom, a centred slide, thumbnails, and an address that follows the
 * slides. There is no wait for a progress line, and the row is counted in
 * columns, not in slides of natural width. The stored settings stay, for the
 * way back.
 *
 * @param attributes Block attributes.
 * @return The same object for any other slider.
 */
export const withMarquee = <
	Attributes extends Partial< ImageSliderAttributes >,
>(
	attributes: Attributes
): Attributes =>
	isMarquee( attributes )
		? {
				...attributes,
				autoplay: true,
				pauseOnHover: attributes.marqueePauseOnHover,
				stopOnLastSlide: false,
				showAutoplayProgress: false,
				carouselEffect: 'slide',
				kenBurnsEffect: 'none',
				centeredSlides: false,
				showThumbnails: {
					Desktop: false,
					Tablet: false,
					Mobile: false,
				},
				enableHashNavigation: false,
				carouselAutoWidth: {
					Desktop: false,
					Tablet: false,
					Mobile: false,
				},
		  }
		: attributes;
