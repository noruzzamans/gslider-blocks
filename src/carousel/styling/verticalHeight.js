/* eslint-disable import/no-unresolved */
import { resolveCarouselDirection } from '@Carousel/carouselEffect';

/**
 * The height of a vertical carousel on one device, as a custom property the
 * stylesheet applies. Nothing when the carousel is horizontal or the height
 * is empty, which leaves the height to the tallest card (see fitColumns.js).
 *
 * @param {Object} attributes Block attributes.
 * @param {string} device     `Desktop`, `Tablet` or `Mobile`.
 * @return {string} CSS declaration or an empty string.
 */
const verticalHeightProperty = ( attributes, device ) => {
	const height = parseInt(
		attributes.carouselVerticalHeight?.[ device ],
		10
	);
	return resolveCarouselDirection( attributes ) === 'vertical' && height > 0
		? `--gslider-vertical-height: ${ height }px;`
		: '';
};

export default verticalHeightProperty;
