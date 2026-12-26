import type { ImageSliderAttributes } from './types';

const POSITION_CLASSES = new Map( [
	[ 'hover', 'is-caption-hover' ],
	[ 'below', 'is-caption-below' ],
] );

/**
 * The classes that tell the stylesheet where and when captions show.
 *
 * They are part of the saved markup, so the wrapper has them only for a value
 * somebody chose.
 *
 * @param attributes Block attributes.
 * @return The classes with a space before each, or an empty string.
 */
const captionClasses = (
	attributes: Pick< ImageSliderAttributes, 'imageCaptionPosition' >
) => {
	const position = POSITION_CLASSES.get( attributes.imageCaptionPosition );
	return position ? ` ${ position }` : '';
};

export default captionClasses;
