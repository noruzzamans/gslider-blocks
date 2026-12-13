/**
 * Product Carousel Block - Style Generation
 * Builds the block CSS for Desktop, Tablet and Mobile from its attributes.
 *
 * The wrapper rules (Advanced tab) follow News Ticker's `styling.js`. The
 * arrow and pagination rules come from the shared carousel style builders,
 * as in Post Carousel. The card rules come from `styling/buildCardStyles.js`.
 */

/* eslint-disable import/no-unresolved */
import { buildBackgroundStyles } from '@Carousel/styling/styleHelpers';
import {
	buildNavigationStyles,
	buildPaginationStyles,
} from '@Carousel/styling/buildNavPaginationStyles';
import verticalHeightProperty from '@Carousel/styling/verticalHeight';
import {
	buildCardStyles,
	buildCardDeviceStyles,
} from './styling/buildCardStyles';
import buildStartStyles from './styling/buildStartStyles';
import buildCardHoverStyles from '@Carousel/styling/buildCardHoverStyles';

/** Default space between cards per device, as SwiperSettingsBuilder reads it. */
const DEFAULT_GAP = { Desktop: 20, Tablet: 20, Mobile: 0 };

/** Class of the block wrapper, as ProductCarouselRenderer prints it. */
const WRAPPER_CLASS = 'gslider-product-carousel-wrapper';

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
            ${ verticalHeightProperty( attributes, device ) }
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
            --gslider-hover-room-x: ${ Math.min(
				8,
				Math.max(
					0,
					parseFloat(
						attributes.carouselPerColumnGap?.[ device ] ??
							DEFAULT_GAP[ device ]
					) / 2 || 0
				)
			) }px;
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
	const wrapper = `.${ blockId }.${ WRAPPER_CLASS }`;

	const css = `
        ${ wrapper } {
            --gslider-desktop-grid-columns: ${
				attributes.desktopGridColumns ?? 3
			};
            --gslider-desktop-grid-gap: ${ attributes.desktopGridGap ?? 24 }px;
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
        ${ buildCardStyles( attributes, wrapper ) }
        ${ buildCardHoverStyles(
			attributes,
			`${ wrapper } .gslider-product-carousel-card`
		) }
        ${ deviceRules( attributes, 'Desktop', wrapper ) }
        ${ buildStartStyles( attributes, 'Desktop', wrapper ) }
        ${ buildCardDeviceStyles( attributes, 'Desktop', wrapper ) }
        ${ buildNavigationStyles( attributes, 'Desktop', WRAPPER_CLASS ) }
        ${ buildPaginationStyles( attributes, 'Desktop', WRAPPER_CLASS ) }
        ${ Object.entries( DEVICES )
			.map(
				( [ device, maxWidth ] ) =>
					`@media only screen and (max-width: ${ maxWidth }) { ${ deviceRules(
						attributes,
						device,
						wrapper
					) } ${ buildStartStyles(
						attributes,
						device,
						wrapper
					) } ${ buildCardDeviceStyles(
						attributes,
						device,
						wrapper
					) } ${ buildNavigationStyles(
						attributes,
						device,
						WRAPPER_CLASS
					) } ${ buildPaginationStyles(
						attributes,
						device,
						WRAPPER_CLASS
					) } }`
			)
			.join( '' ) }
	`;

	return css.replace( /\s+/g, ' ' ).trim();
};

export default generateProductCarouselStyle;
