/**
 * Image Slider Block - height and color of the autoplay progress line
 *
 * The rules that use them are in style.scss.
 */

import showsProgressLine from '../progressLine';
import type { Device, ImageSliderAttributes } from '../types';

/**
 * The custom properties of the line on one device.
 *
 * @param attributes Block attributes.
 * @param device     `Desktop`, `Tablet` or `Mobile`.
 * @return CSS rule, or an empty string without the line.
 */
const buildProgressLine = (
	attributes: ImageSliderAttributes,
	device: Device
): string => {
	if ( ! showsProgressLine( attributes ) ) {
		return '';
	}
	const { blockId, autoplayProgressColor, autoplayProgressHeight } =
		attributes;
	const height = Number( autoplayProgressHeight?.[ device ] ) || 3;
	const color =
		device === 'Desktop' && autoplayProgressColor
			? `--gslider-autoplay-progress-color: ${ autoplayProgressColor };`
			: '';

	return `
        .${ blockId }.gslider-image-slider-wrapper {
            --gslider-autoplay-progress-height: ${ height }px;
            ${ color }
        }
    `;
};

export default buildProgressLine;
