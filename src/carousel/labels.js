/**
 * Names of the slider controls in the language of the site.
 *
 * PHP writes them on the wrapper when the page renders (RuntimeLabels.php).
 * Swiper names the arrows, the bullets and the slides itself when it starts,
 * in English without these. A page without them works as before.
 */

/** Attribute of a wrapper with the names, as JSON. */
export const LABELS_ATTRIBUTE = 'data-gslider-labels';

/** Name of a label, and the message of Swiper that it is. */
const MESSAGES = {
	prev: 'prevSlideMessage',
	next: 'nextSlideMessage',
	first: 'firstSlideMessage',
	last: 'lastSlideMessage',
	bullet: 'paginationBulletMessage',
	slide: 'slideLabelMessage',
};

/**
 * The names on a wrapper.
 *
 * @param {Element} element Slider wrapper.
 * @return {Object} Names by key. Empty when there are none.
 */
export const readLabels = ( element ) => {
	try {
		const labels = JSON.parse( element.getAttribute( LABELS_ATTRIBUTE ) );
		return Object.fromEntries(
			Object.entries( labels || {} ).filter(
				( [ , text ] ) => typeof text === 'string' && text.trim()
			)
		);
	} catch ( error ) {
		return {};
	}
};

/**
 * Hand Swiper the names. A message the settings have already is kept.
 *
 * @param {Object} settings Swiper settings, changed in place.
 * @param {Object} labels   Names from readLabels().
 */
export const applyA11yLabels = ( settings, labels ) => {
	const messages = Object.entries( MESSAGES )
		.filter( ( [ key ] ) => labels[ key ] )
		.map( ( [ key, message ] ) => [ message, labels[ key ] ] );
	if ( messages.length ) {
		settings.a11y = {
			...Object.fromEntries( messages ),
			...settings.a11y,
		};
	}
};
