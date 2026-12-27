import { slideRows } from './rows';
import type { Device, ImageSliderAttributes } from './types';

/**
 * How the preset Gallery Grid fills a page of two rows that it has too few
 * pictures for: they share the full width, and an odd last one takes both rows.
 * The rules that use the properties are in styles/_preset-gallery-grid.scss.
 *
 * @param attributes Block attributes, after withMarquee(), withVertical() and
 *                   withRows().
 * @param device     `Desktop`, `Tablet` or `Mobile`.
 * @param count      Number of pictures.
 * @return CSS custom properties, none for another slider.
 */
export const pageFillProperties = (
	attributes: ImageSliderAttributes,
	device: Device,
	count: number
): Record< string, string > => {
	const { presetStyle, carouselPerColumn, carouselPerColumnGap } = attributes;
	const rows = presetStyle === 'gallery-grid' && slideRows( attributes );
	if ( ! rows || ! count ) {
		return {};
	}
	const hasTwoRows = rows[ device ] === 2;
	const columns = Number( carouselPerColumn[ device ] ) || 1;
	const gap = Number( carouselPerColumnGap[ device ] ) || 0;
	// One or two stand side by side, each in both rows.
	const areTall = hasTwoRows && count <= Math.min( 2, columns );
	const used = areTall ? count : Math.ceil( count / 2 );
	const isShort = hasTwoRows && used < columns;
	return {
		'--gslider-fill-width': isShort
			? `calc((100% - ${ ( used - 1 ) * gap }px) / ${ used })`
			: '0px',
		'--gslider-fill-height': areTall ? '100%' : '0px',
		'--gslider-fill-shift': areTall && count === 2 ? `${ -gap }px` : '0px',
		'--gslider-fill-last':
			areTall || ( hasTwoRows && count % 2 ) ? '100%' : '0px',
	};
};
