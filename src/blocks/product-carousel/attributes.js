/* eslint-disable import/no-unresolved */
import carouselAttributes from '@Carousel/attributes/carouselAttributes';
import sharedGlobalAttributes from '@Carousel/attributes/globalAttributes';
import queryAttributes from './attributes/queryAttributes';
import carouselLayoutAttributes from './attributes/carouselLayoutAttributes';
import elementAttributes from './attributes/elementAttributes';

// The schema markup switch belongs to the Post Carousel.
const { enableSchemaMarkup, ...globalAttributes } = sharedGlobalAttributes;

const attributes = {
	blockId: { type: 'string', default: '' },
	deviceType: { type: 'string', default: 'Desktop' },
	blockStyle: { type: 'string', default: '' },
	preview: { type: 'boolean', default: false },

	...queryAttributes,
	...carouselAttributes,
	...carouselLayoutAttributes,
	...elementAttributes,
	...globalAttributes,
};

export default attributes;
