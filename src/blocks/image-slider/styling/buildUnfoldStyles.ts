/**
 * Image Slider Block - the numbers of the Unfold layout
 */

import type { Device, ImageSliderAttributes } from '../types';
import { isUnfold, unfoldClosedSizeOf, unfoldDoorsOf } from '../unfold';
import visibleSlides from '../visibleSlides';
import { DEFAULT_HEIGHT } from './helpers';

const DEVICES: Device[] = [ 'Mobile', 'Tablet', 'Desktop' ];

/**
 * The height of an open door. Like Height, an empty value takes the one of the
 * larger device.
 *
 * @param attributes                   Block attributes.
 * @param attributes.layoutHeight
 * @param attributes.layoutHeightUnits
 * @param device                       `Desktop`, `Tablet` or `Mobile`.
 * @return CSS length. The default one for a percentage, which has nothing to
 *         refer to.
 */
const heightOf = (
	{ layoutHeight, layoutHeightUnits }: ImageSliderAttributes,
	device: Device
) => {
	const from = DEVICES.slice( DEVICES.indexOf( device ) ).find(
		( name ) => layoutHeight?.[ name ]
	);
	const unit = from && ( layoutHeightUnits?.[ from ] || 'px' );
	return from && unit !== '%'
		? `${ layoutHeight[ from ] }${ unit }`
		: DEFAULT_HEIGHT;
};

/**
 * The numbers of one device, for _unfold.scss. The editor sets those of the
 * previewed device on the wrapper.
 *
 * @param attributes Block attributes, after withUnfold().
 * @param device     `Desktop`, `Tablet` or `Mobile`.
 * @param count      Number of pictures.
 * @return CSS custom properties, or nothing for any other slider.
 */
export const unfoldProperties = (
	attributes: ImageSliderAttributes,
	device: Device,
	count: number
): Record< string, string > => {
	if ( ! isUnfold( attributes ) ) {
		return {};
	}
	const gap = parseFloat(
		String( attributes.carouselPerColumnGap?.[ device ] )
	);
	const radius = attributes[ `imageBorderRadius${ device }CssStyle` ];
	return {
		'--gslider-unfold-doors': String(
			unfoldDoorsOf( attributes, device, count )
		),
		'--gslider-unfold-closed': `${ unfoldClosedSizeOf(
			attributes,
			device
		) }px`,
		'--gslider-unfold-gap': `${ gap > 0 ? gap : 0 }px`,
		'--gslider-unfold-height': heightOf( attributes, device ),
		'--gslider-unfold-names': attributes.showCaption?.[ device ]
			? 'block'
			: 'none',
		...( radius && { '--gslider-unfold-radius': radius } ),
	};
};

/**
 * The rule with the numbers of one device.
 *
 * @param attributes Block attributes, after withUnfold().
 * @param device     `Desktop`, `Tablet` or `Mobile`.
 * @return CSS rule, or an empty string for any other slider.
 */
const buildUnfold = ( attributes: ImageSliderAttributes, device: Device ) =>
	isUnfold( attributes )
		? `
        .${ attributes.blockId }.gslider-image-slider-wrapper {
            ${ Object.entries(
				unfoldProperties(
					attributes,
					device,
					visibleSlides( attributes.images ).length
				)
			)
				.map( ( [ name, value ] ) => `${ name }: ${ value };` )
				.join( ' ' ) }
        }`
		: '';

export default buildUnfold;
