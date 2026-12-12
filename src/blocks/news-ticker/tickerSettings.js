/**
 * Swiper settings of the News Ticker.
 *
 * Mirrors NewsTickerRenderer::build_settings(), which builds the settings of
 * the front end and the REST API; keep the two in step.
 */

const EFFECTS = [ 'slide', 'fade' ];

const STYLES = [ 'step', 'marquee', 'vertical' ];

const BREAKPOINTS = { 0: 'Mobile', 768: 'Tablet', 1025: 'Desktop' };

/**
 * The effect the ticker changes headlines with; anything unknown slides.
 *
 * @param {Object} attributes Block attributes.
 * @return {string} `slide` or `fade`.
 */
export const resolveTickerEffect = ( attributes = {} ) =>
	EFFECTS.includes( attributes.tickerEffect )
		? attributes.tickerEffect
		: 'slide';

/**
 * The ticker style; anything unknown is `step`.
 *
 * @param {Object} attributes Block attributes.
 * @return {string} `step`, `marquee` or `vertical`.
 */
export const resolveTickerStyle = ( attributes = {} ) =>
	STYLES.includes( attributes.tickerStyle ) ? attributes.tickerStyle : 'step';

/**
 * A responsive whole number, clamped, with a fallback for each device.
 *
 * @param {Object} value    Responsive attribute.
 * @param {number} fallback Value for a missing device.
 * @param {number} min      Smallest allowed value.
 * @param {number} max      Largest allowed value.
 * @param {string} device   `Desktop`, `Tablet` or `Mobile`.
 * @return {number} Clamped value.
 */
const responsiveInt = ( value, fallback, min, max, device ) => {
	const raw = parseInt( value?.[ device ], 10 );
	return Math.max(
		min,
		Math.min( max, Number.isNaN( raw ) ? fallback : raw )
	);
};

/**
 * Build the Swiper settings for a set of block attributes.
 *
 * @param {Object} attributes Block attributes.
 * @param {number} postCount  Number of headlines.
 * @return {Object} Swiper settings.
 */
const buildTickerSettings = ( attributes = {}, postCount = 0 ) => {
	const style = resolveTickerStyle( attributes );
	if ( style === 'marquee' ) {
		return {
			marqueeSpeed: Object.fromEntries(
				[ 'Desktop', 'Tablet', 'Mobile' ].map( ( device ) => [
					device,
					responsiveInt(
						attributes.marqueeSpeed,
						60,
						10,
						400,
						device
					),
				] )
			),
			pauseOnHover: attributes.pauseOnHover !== false,
		};
	}

	const effect =
		style === 'vertical' ? 'slide' : resolveTickerEffect( attributes );
	const autoplay = attributes.autoplay !== false && postCount > 1;
	const delay = ( device ) =>
		responsiveInt( attributes.autoplayDelay, 4000, 1000, 30000, device );
	const speed = ( device ) =>
		responsiveInt( attributes.speed, 600, 0, 5000, device );

	return {
		effect,
		slidesPerView: 1,
		spaceBetween: 0,
		loop: postCount > 1,
		speed: speed( 'Desktop' ),
		allowTouchMove: attributes.allowTouchMove !== false,
		autoplay: autoplay
			? {
					delay: delay( 'Desktop' ),
					disableOnInteraction: false,
					pauseOnMouseEnter: attributes.pauseOnHover !== false,
			  }
			: false,
		breakpoints: Object.fromEntries(
			Object.entries( BREAKPOINTS ).map( ( [ width, device ] ) => [
				width,
				{
					speed: speed( device ),
					autoplay: autoplay ? { delay: delay( device ) } : false,
				},
			] )
		),
		...( effect === 'fade' ? { fadeEffect: { crossFade: true } } : {} ),
		...( style === 'vertical' ? { direction: 'vertical' } : {} ),
	};
};

export default buildTickerSettings;
