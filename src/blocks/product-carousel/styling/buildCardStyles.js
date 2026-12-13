/**
 * Product Carousel card styles: which card parts show on each device, the
 * card box, the name, the price and the sale badge. Every value comes from
 * the block attributes (`attributes/elementAttributes.js`); a value left
 * empty adds no rule, so the theme decides.
 */

/* eslint-disable import/no-unresolved */
import {
	buildBackgroundStyles,
	buildTypographyCss,
} from '@Carousel/styling/styleHelpers';

/** Card parts that can be hidden per device, with the display they show with. */
const TOGGLED_PARTS = [
	[ 'showProductImage', '.gslider-product-carousel-image' ],
	[ 'showProductName', '.gslider-product-carousel-name' ],
	[ 'showProductPrice', '.gslider-product-carousel-price' ],
	[ 'showSaleBadge', '.gslider-product-carousel-image .onsale' ],
];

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
 * Whether a per-device toggle is on; a missing value means on.
 *
 * @param {Object} attributes Block attributes.
 * @param {string} key        Toggle attribute.
 * @param {string} device     `Desktop`, `Tablet` or `Mobile`.
 * @return {boolean} True when the part shows.
 */
const isShown = ( attributes, key, device ) =>
	attributes[ key ]?.[ device ] !== false;

/**
 * Card rules that do not change per device: colours, backgrounds, borders
 * and shadows, normal and hover.
 *
 * @param {Object} attributes Block attributes.
 * @param {string} wrapper    Wrapper selector.
 * @return {string} CSS rules.
 */
export const buildCardStyles = ( attributes, wrapper ) => {
	const card = `${ wrapper } .gslider-product-carousel-card`;
	const border = attributes.productCardBorder;

	return `
        ${ card } {
            ${ buildBackgroundStyles( attributes, 'productCard', 'Normal' ) }
            ${ border && border !== 'none' ? `border-style: ${ border };` : '' }
            ${ declare( 'border-color', attributes.productCardBorderColor ) }
            ${ declare(
				'box-shadow',
				attributes.productCardBoxShadowCssValue
			) }
        }
        ${ card }:hover {
            ${ buildBackgroundStyles( attributes, 'productCard', 'Hover' ) }
            ${ declare(
				'border-color',
				attributes.productCardBorderHoverColor
			) }
            ${ declare(
				'box-shadow',
				attributes.productCardBoxShadowHoverCssValue
			) }
        }
        ${ wrapper } .gslider-product-carousel-name-link {
            ${ declare( 'color', attributes.productNameColor ) }
        }
        ${ wrapper } .gslider-product-carousel-name-link:hover,
        ${ wrapper } .gslider-product-carousel-name-link:focus-visible {
            ${ declare( 'color', attributes.productNameColorHover ) }
        }
        ${ wrapper } .gslider-product-carousel-price .price {
            ${ declare( 'color', attributes.productPriceColor ) }
        }
        ${ wrapper } .gslider-product-carousel-price del {
            ${ declare( 'color', attributes.productRegularPriceColor ) }
        }
        ${ wrapper } .gslider-product-carousel-image .onsale {
            ${ declare( 'color', attributes.saleBadgeColor ) }
            ${ declare(
				'background-color',
				attributes.saleBadgeBackgroundColor
			) }
        }
	`;
};

/**
 * Card rules for one device: shown parts, alignment, spacing, radius and type.
 *
 * @param {Object} attributes Block attributes.
 * @param {string} device     `Desktop`, `Tablet` or `Mobile`.
 * @param {string} wrapper    Wrapper selector.
 * @return {string} CSS rules.
 */
export const buildCardDeviceStyles = ( attributes, device, wrapper ) => `
        ${ TOGGLED_PARTS.map(
			( [ key, selector ] ) =>
				`${ wrapper } ${ selector } { display: ${
					isShown( attributes, key, device ) ? 'block' : 'none'
				}; }`
		).join( ' ' ) }
        ${ wrapper } .gslider-product-carousel-card {
            ${ declare(
				'text-align',
				attributes.productTextAlign?.[ device ]
			) }
            ${ declare(
				'padding',
				attributes[ `productCardPadding${ device }CssStyle` ]
			) }
            ${ declare(
				'border-width',
				attributes[ `productCardBorder${ device }CssStyle` ]
			) }
            ${ declare(
				'border-radius',
				attributes[ `productCardBorderRadius${ device }CssStyle` ]
			) }
        }
        ${ wrapper } .gslider-product-carousel-name {
            ${ buildTypographyCss( attributes, 'productName', device ) }
        }
        ${ wrapper } .gslider-product-carousel-price .price {
            ${ buildTypographyCss( attributes, 'productPrice', device ) }
        }
        ${ wrapper } .gslider-product-carousel-image .onsale {
            ${ declare(
				'border-radius',
				attributes[ `saleBadgeBorderRadius${ device }CssStyle` ]
			) }
        }
	`;
