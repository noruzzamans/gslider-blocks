/**
 * Product Carousel Block - Style Generation
 * Builds the block CSS for Desktop, Tablet and Mobile from its attributes.
 *
 * The wrapper rules (Advanced tab) follow News Ticker's `styling.js`. The
 * carousel and card rules are added by the issues that add those settings.
 */

/* eslint-disable import/no-unresolved */
import { buildBackgroundStyles } from '@Carousel/styling/styleHelpers';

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
 * Wrapper rules that change per device.
 *
 * @param {Object} attributes Block attributes.
 * @param {string} device     `Desktop`, `Tablet` or `Mobile`.
 * @param {string} wrapper    Wrapper selector.
 * @return {string} CSS rules.
 */
const deviceRules = ( attributes, device, wrapper ) => `
        ${ wrapper } {
            ${
				device === 'Desktop'
					? ''
					: buildBackgroundStyles( attributes, 'global', 'Normal', {
							device,
							withImage: true,
					  } )
			}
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
            ${ declare( 'z-index', attributes.globalZIndex?.[ device ] ) }
        }
	`;

/**
 * Generate the block CSS.
 *
 * @param {Object} attributes Block attributes.
 * @return {string} Minified CSS string.
 */
const generateProductCarouselStyle = ( attributes ) => {
	const {
		blockId,
		globalBorder,
		globalBorderColor,
		globalBorderHoverColor,
		globalBoxShadowCssValue,
		globalBoxShadowHoverCssValue,
	} = attributes;
	const wrapper = `.${ blockId }.gslider-product-carousel-wrapper`;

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
        ${ deviceRules( attributes, 'Desktop', wrapper ) }
        ${ Object.entries( DEVICES )
			.map(
				( [ device, maxWidth ] ) =>
					`@media only screen and (max-width: ${ maxWidth }) { ${ deviceRules(
						attributes,
						device,
						wrapper
					) } }`
			)
			.join( '' ) }
	`;

	return css.replace( /\s+/g, ' ' ).trim();
};

export default generateProductCarouselStyle;
