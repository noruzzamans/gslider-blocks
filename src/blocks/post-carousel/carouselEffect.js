/**
 * Transition effect of the Post Carousel.
 *
 * Swiper's fade effect stacks the slides and shows one at a time, so it is
 * used only where the carousel shows one post per view. The same rule lives
 * in PostCarouselRenderer::resolve_carousel_effect(), which decides for the
 * front end and the REST API.
 */

const EFFECTS = [ 'slide', 'coverflow', 'fade' ];

/** Column defaults of the `carouselPerColumn` attribute. */
const DEFAULT_COLUMNS = { Desktop: 3, Tablet: 2, Mobile: 1 };

/**
 * Whether every device is set to one column.
 *
 * @param {Object} perColumn The `carouselPerColumn` attribute.
 * @return {boolean} True when Desktop, Tablet and Mobile all show one column.
 */
const showsOnePost = ( perColumn ) =>
	Object.keys( DEFAULT_COLUMNS ).every(
		( device ) =>
			parseInt(
				perColumn?.[ device ] ?? DEFAULT_COLUMNS[ device ],
				10
			) === 1
	);

/**
 * Whether the block's settings allow the fade effect.
 *
 * @param {Object} attributes Block attributes.
 * @return {boolean} True when one post shows at a time in a standard carousel.
 */
export const canFade = ( attributes = {} ) => {
	const { carouselMode, postLayoutMode, enableSpotlight, carouselPerColumn } =
		attributes;

	// The Overlay Grid always shows one page and ignores carousel mode and spotlight.
	if ( postLayoutMode === 'grid' ) {
		return true;
	}

	if (
		[ 'marquee', 'mobile-only' ].includes( carouselMode ) ||
		enableSpotlight
	) {
		return false;
	}

	// The newsroom stage always shows one post, whatever the column setting.
	return postLayoutMode === 'newsroom' || showsOnePost( carouselPerColumn );
};

/**
 * The effect Swiper runs with for a set of block attributes.
 *
 * @param {Object} attributes Block attributes.
 * @return {string} `slide`, `coverflow` or `fade`.
 */
export const resolveCarouselEffect = ( attributes = {} ) => {
	const effect = EFFECTS.includes( attributes.carouselEffect )
		? attributes.carouselEffect
		: 'slide';

	return effect === 'fade' && ! canFade( attributes ) ? 'slide' : effect;
};

/**
 * Swiper settings for an effect.
 *
 * Cross-fade hides the outgoing slide, which would otherwise show through
 * the transparent parts of the incoming card.
 *
 * @param {string} effect Resolved effect.
 * @return {Object} Settings to spread into the Swiper options.
 */
export const effectSettings = ( effect ) =>
	effect === 'fade'
		? { effect, fadeEffect: { crossFade: true } }
		: { effect };
