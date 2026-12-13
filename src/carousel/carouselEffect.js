/**
 * Transition effect of the Post Carousel.
 *
 * Swiper's fade, cube, flip and cards effects stack the slides and show one
 * at a time, so they are used only where the carousel shows one post per
 * view. The same rule lives in PostCarouselRenderer::resolve_carousel_effect(),
 * which decides for the front end and the REST API.
 */

const EFFECTS = [ 'slide', 'coverflow', 'fade', 'cube', 'flip', 'cards' ];

/** Effects that show one post at a time. */
export const SINGLE_POST_EFFECTS = [ 'fade', 'cube', 'flip', 'cards' ];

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
 * Whether the block's settings allow an effect that shows one post at a time
 * (fade, cube, flip, cards).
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
 * Whether the block shows the thumbnail strip under the carousel. It needs
 * the Standard Carousel mode (the marquee never stops on a post and the
 * desktop grid does not slide); the newsroom stage has its own headline list
 * and an Overlay Grid slide is a page of posts. Mirrors
 * PostCarouselRenderer::shows_thumb_strip().
 *
 * @param {Object} attributes Block attributes.
 * @return {boolean} True when the strip is on and can be shown.
 */
export const showsThumbStrip = ( attributes = {} ) =>
	Boolean( attributes.showThumbsNav ) &&
	! [ 'newsroom', 'grid' ].includes( attributes.postLayoutMode ) &&
	( attributes.carouselMode || 'carousel' ) === 'carousel';

/**
 * The effect Swiper runs with for a set of block attributes.
 *
 * @param {Object} attributes Block attributes.
 * @return {string} `slide`, `coverflow`, `fade`, `cube`, `flip` or `cards`.
 */
export const resolveCarouselEffect = ( attributes = {} ) => {
	const effect = EFFECTS.includes( attributes.carouselEffect )
		? attributes.carouselEffect
		: 'slide';

	return SINGLE_POST_EFFECTS.includes( effect ) && ! canFade( attributes )
		? 'slide'
		: effect;
};

/** Effects that turn or stack the slides in 3D and cannot run vertically. */
export const HORIZONTAL_ONLY_EFFECTS = [ 'coverflow', 'cube', 'flip', 'cards' ];

/**
 * The direction Swiper runs in for a set of block attributes.
 *
 * Vertical needs the Standard Carousel mode without spotlight, a card layout
 * (the Newsroom Stage and the Overlay Grid have their own shape) and an
 * effect that is not 3D. Elsewhere the carousel stays horizontal. Mirrors
 * PostCarouselRenderer::resolve_carousel_direction().
 *
 * @param {Object} attributes Block attributes.
 * @return {string} `horizontal` or `vertical`.
 */
export const resolveCarouselDirection = ( attributes = {} ) => {
	const { carouselDirection, carouselMode, postLayoutMode, enableSpotlight } =
		attributes;

	if (
		carouselDirection !== 'vertical' ||
		( carouselMode || 'carousel' ) !== 'carousel' ||
		enableSpotlight ||
		[ 'newsroom', 'grid' ].includes( postLayoutMode ) ||
		HORIZONTAL_ONLY_EFFECTS.includes( resolveCarouselEffect( attributes ) )
	) {
		return 'horizontal';
	}

	return 'vertical';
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
