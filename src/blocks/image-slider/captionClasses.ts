import type { ImageSliderAttributes } from './types';

const POSITION_CLASSES = new Map( [
	[ 'hover', 'is-caption-hover' ],
	[ 'below', 'is-caption-below' ],
] );

type CaptionAttributes = Pick<
	ImageSliderAttributes,
	'imageCaptionPosition' | 'imageCaptionGradient'
>;

/**
 * Whether the captions stand on the gradient. Below the image they never do.
 *
 * @param attributes Block attributes.
 * @return True with the gradient.
 */
export const hasCaptionGradient = ( attributes: CaptionAttributes ) =>
	!! attributes.imageCaptionGradient &&
	attributes.imageCaptionPosition !== 'below';

/**
 * The classes that tell the stylesheet where and when captions show.
 *
 * They are part of the saved markup, so the wrapper has them only for a value
 * somebody chose.
 *
 * @param attributes Block attributes.
 * @return The classes with a space before each, or an empty string.
 */
const captionClasses = ( attributes: CaptionAttributes ) => {
	const position = POSITION_CLASSES.get( attributes.imageCaptionPosition );
	return `${ position ? ` ${ position }` : '' }${
		hasCaptionGradient( attributes ) ? ' has-caption-gradient' : ''
	}`;
};

export default captionClasses;
