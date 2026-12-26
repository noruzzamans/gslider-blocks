/**
 * Image Slider Block - a page with few pictures in the preset Gallery Grid
 */

import { pageFillProperties } from '../pageFill';
import type { Device, ImageSliderAttributes } from '../types';
import visibleSlides from '../visibleSlides';

/**
 * The rule with the properties of one device.
 *
 * @param attributes Block attributes.
 * @param device     `Desktop`, `Tablet` or `Mobile`.
 * @return CSS rule, or an empty string for another slider.
 */
const buildPageFill = (
	attributes: ImageSliderAttributes,
	device: Device
): string => {
	const properties = Object.entries(
		pageFillProperties(
			attributes,
			device,
			visibleSlides( attributes.images || [] ).length
		)
	).map( ( [ name, value ] ) => `${ name }: ${ value };` );
	return properties.length
		? `
        .${ attributes.blockId }.gslider-image-slider-wrapper {
            ${ properties.join( '\n            ' ) }
        }`
		: '';
};

export default buildPageFill;
