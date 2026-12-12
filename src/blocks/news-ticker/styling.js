/**
 * News Ticker Block - Style Generation
 * Builds the block CSS for Desktop, Tablet and Mobile from its attributes.
 */

/* eslint-disable import/no-unresolved */
import {
	buildBackgroundStyles,
	buildTypographyCss,
} from '../post-carousel/styling/styleHelpers';

const DEVICES = {
	Tablet: '1024px',
	Mobile: '767px',
};

/**
 * A declaration when the value is set.
 *
 * @param {string} property CSS property.
 * @param {*}      value    Value, skipped when empty.
 * @return {string} Declaration or an empty string.
 */
const declare = ( property, value ) =>
	value !== undefined && value !== null && value !== ''
		? `${ property }: ${ value };`
		: '';

/**
 * The color of an element, or its hover color.
 *
 * @param {Object}  attributes Block attributes.
 * @param {string}  prefix     Color attribute prefix.
 * @param {boolean} hover      Whether to read the hover color.
 * @return {string} Declaration or an empty string.
 */
const color = ( attributes, prefix, hover = false ) =>
	declare(
		'color',
		attributes[ hover ? `${ prefix }ColorHover` : `${ prefix }Color` ]
	);

/**
 * Rules that change per device.
 *
 * @param {Object} attributes Block attributes.
 * @param {string} device     `Desktop`, `Tablet` or `Mobile`.
 * @return {string} CSS rules.
 */
const deviceRules = ( attributes, device ) => {
	const { blockId, globalZIndex } = attributes;
	const wrapper = `.${ blockId }.gslider-news-ticker-wrapper`;
	const background = buildBackgroundStyles( attributes, 'global', 'Normal', {
		device,
		withImage: true,
	} );

	return `
        ${ wrapper } {
            ${ device === 'Desktop' ? '' : background }
            ${ declare(
				'margin',
				attributes[ `globalMargin${ device }CssStyle` ]
			) }
            ${ declare(
				'padding',
				attributes[ `globalPadding${ device }CssStyle` ]
			) }
            ${ declare(
				'border-width',
				attributes[ `globalBorder${ device }CssStyle` ]
			) }
            ${ declare(
				'border-radius',
				attributes[ `globalBorderRadius${ device }CssStyle` ]
			) }
            ${ declare( 'z-index', globalZIndex?.[ device ] ) }
        }
        ${ wrapper } .gslider-news-ticker-label {
            ${ declare(
				'padding',
				attributes[ `labelPadding${ device }CssStyle` ]
			) }
            ${ buildTypographyCss( attributes, 'label', device ) }
        }
        ${ wrapper } .gslider-news-ticker-link {
            ${ buildTypographyCss( attributes, 'headline', device ) }
        }
        ${ wrapper } .gslider-news-ticker-date {
            ${ buildTypographyCss( attributes, 'date', device ) }
        }
	`;
};

/**
 * Generate the block CSS.
 *
 * @param {Object} attributes Block attributes.
 * @return {string} Minified CSS string.
 */
const generateNewsTickerStyle = ( attributes ) => {
	const {
		blockId,
		globalBorder,
		globalBorderColor,
		globalBorderHoverColor,
		globalBoxShadowCssValue,
		globalBoxShadowHoverCssValue,
	} = attributes;
	const wrapper = `.${ blockId }.gslider-news-ticker-wrapper`;

	const css = `
        ${ wrapper } {
            ${ buildBackgroundStyles( attributes, 'global', 'Normal', {
				device: 'Desktop',
				withImage: true,
			} ) }
            ${
				globalBorder && globalBorder !== 'none'
					? `border-style: ${ globalBorder };`
					: ''
			}
            ${ declare( 'border-color', globalBorderColor ) }
            ${ declare( 'box-shadow', globalBoxShadowCssValue ) }
        }
        ${ wrapper }:hover {
            ${ buildBackgroundStyles( attributes, 'global', 'Hover', {
				device: 'Desktop',
				withImage: true,
			} ) }
            ${ declare( 'border-color', globalBorderHoverColor ) }
            ${ declare( 'box-shadow', globalBoxShadowHoverCssValue ) }
        }
        ${ wrapper } .gslider-news-ticker-label {
            ${ declare( 'color', attributes.labelColor ) }
            ${ declare( 'background-color', attributes.labelBackgroundColor ) }
        }
        ${ wrapper } .gslider-news-ticker-link {
            ${ color( attributes, 'headline' ) }
        }
        ${ wrapper } .gslider-news-ticker-link:hover,
        ${ wrapper } .gslider-news-ticker-link:focus-visible {
            ${ color( attributes, 'headline', true ) }
        }
        ${ wrapper } .gslider-news-ticker-date {
            ${ color( attributes, 'date' ) }
        }
        ${ wrapper } .gslider-news-ticker-item:hover .gslider-news-ticker-date {
            ${ color( attributes, 'date', true ) }
        }
        ${ wrapper } .gslider-news-ticker-button {
            ${ color( attributes, 'controls' ) }
        }
        ${ wrapper } .gslider-news-ticker-button:hover,
        ${ wrapper } .gslider-news-ticker-button:focus-visible {
            ${ color( attributes, 'controls', true ) }
        }
        ${ deviceRules( attributes, 'Desktop' ) }
        ${ Object.entries( DEVICES )
			.map(
				( [ device, maxWidth ] ) =>
					`@media only screen and (max-width: ${ maxWidth }) { ${ deviceRules(
						attributes,
						device
					) } }`
			)
			.join( '' ) }
	`;

	return css.replace( /\s+/g, ' ' ).trim();
};

export default generateNewsTickerStyle;
