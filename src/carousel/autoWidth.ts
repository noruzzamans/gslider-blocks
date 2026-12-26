/**
 * Slides of natural width: every slide has the height of the slider and the
 * width its image needs. The styles are in styles/_auto-width.scss.
 */

import type { SwiperOptions } from 'swiper/types';
import type { Device, Responsive } from './types';

const DEVICES: Device[] = [ 'Desktop', 'Tablet', 'Mobile' ];

/** Whether the slides keep their natural width, for each device. */
type AutoWidth = Responsive< boolean >;

/**
 * The devices on which the slides keep their natural width.
 *
 * @param value Stored setting.
 * @return A boolean per device, or null while no device is on.
 */
export const autoWidthOf = (
	value?: Partial< AutoWidth > | null
): AutoWidth | null => {
	const autoWidth = {
		Desktop: value?.Desktop === true,
		Tablet: value?.Tablet === true,
		Mobile: value?.Mobile === true,
	};
	return DEVICES.some( ( device ) => autoWidth[ device ] ) ? autoWidth : null;
};

/**
 * Swiper's `slidesPerView` on one device.
 *
 * @param autoWidth From autoWidthOf().
 * @param device    `Desktop`, `Tablet` or `Mobile`.
 * @param columns   Columns of the device, returned as they are when it is off.
 * @return `auto` or the columns.
 */
export const perViewFor = < Columns >(
	autoWidth: AutoWidth | null,
	device: Device,
	columns: Columns
): Columns | 'auto' => ( autoWidth?.[ device ] ? 'auto' : columns );

/**
 * Classes of the wrapper, to append to its class string.
 *
 * @param autoWidth From autoWidthOf().
 * @return A class per device that is on, each after a space.
 */
export const autoWidthClasses = ( autoWidth: AutoWidth | null ): string =>
	DEVICES.filter( ( device ) => autoWidth?.[ device ] )
		.map( ( device ) => ` is-auto-width-${ device.toLowerCase() }` )
		.join( '' );

/**
 * Whether a row of natural width is long enough to loop: the slides and the
 * gaps between them take at least twice the width of the slider. No slide is
 * wider than the slider, so one is always left over then.
 *
 * A centred row never loops. Swiper puts a number of slides on each side of the
 * active one, not a width, which leaves an empty space beside narrow slides.
 *
 * It measures the elements, so it can be asked before Swiper starts, and again
 * after a resize.
 *
 * @param swiperEl                The `.swiper` element.
 * @param settings                Swiper settings.
 * @param settings.centeredSlides Whether slides are centred.
 * @return True when the slider can loop. Also while it is not shown, when there
 *         is nothing to measure.
 */
export const hasRoomToLoop = (
	swiperEl: HTMLElement,
	{ centeredSlides }: SwiperOptions = {}
): boolean => {
	if ( centeredSlides ) {
		return false;
	}
	const track = swiperEl.querySelector( '.swiper-wrapper' );
	// Where they are laid out, which no transform of an effect changes.
	const slides = Array.from(
		( track?.children ?? [] ) as Iterable< HTMLElement >
	);
	const start = Math.min( ...slides.map( ( slide ) => slide.offsetLeft ) );
	const end = Math.max(
		...slides.map( ( slide ) => slide.offsetLeft + slide.offsetWidth )
	);
	return end - start >= 2 * swiperEl.clientWidth;
};
