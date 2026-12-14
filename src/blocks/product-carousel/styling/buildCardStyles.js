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
import BADGES, { badgePrefix } from '../attributes/badgeKeys';
import { buildContentPositionStyles } from './buildContentPositionStyles';

/** Card parts that can be hidden per device, with the display they show with (`block` unless given). */
const TOGGLED_PARTS = [
	[ 'showProductImage', '.gslider-product-carousel-image' ],
	[ 'showProductName', '.gslider-product-carousel-name' ],
	[ 'showProductPrice', '.gslider-product-carousel-price' ],
	[ 'showSaleBadge', '.gslider-product-carousel-image .onsale' ],
	[ 'showAddToCart', '.gslider-product-carousel-actions' ],
	[ 'showProductRating', '.gslider-product-carousel-rating' ],
	[ 'showStockLabel', '.gslider-product-carousel-stock .stock' ],
	[ 'showStockBar', '.gslider-product-carousel-stock-bar' ],
	[ 'showCategoryLabel', '.gslider-product-carousel-categories' ],
	[ 'showTagLabel', '.gslider-product-carousel-tags' ],
	[ 'showProductSku', '.gslider-product-carousel-meta-item.is-sku' ],
	[ 'showProductBrand', '.gslider-product-carousel-meta-item.is-brand' ],
	[ 'showProductWeight', '.gslider-product-carousel-meta-item.is-weight' ],
	[
		'showProductDimensions',
		'.gslider-product-carousel-meta-item.is-dimensions',
	],
	[
		'showCustomField',
		'.gslider-product-carousel-meta-item.is-custom-field',
	],
	[ 'showShareButton', '.gslider-product-carousel-share' ],
	[ 'showQuantity', '.gslider-product-carousel-quantity' ],
	[ 'showVariations', '.gslider-product-carousel-variations' ],
	[ 'showBuyNow', '.gslider-product-carousel-buy-now' ],
	[
		'showQuickView',
		'.gslider-product-carousel-quick-view-button',
		'inline-block',
	],
	[ 'showSaleCountdown', '.gslider-product-carousel-countdown' ],
	[ 'showProductDescription', '.gslider-product-carousel-description' ],
	[
		'showOutOfStockBadge',
		'.gslider-product-carousel-image .gslider-product-carousel-out-of-stock',
	],
	...BADGES.map( ( { name, className } ) => [
		`show${ name }`,
		`.gslider-product-carousel-badge.is-${ className }`,
	] ),
];

/** Aspect ratios of the image; `original` keeps each photo's own shape. */
const IMAGE_RATIOS = {
	'1/1': '1 / 1',
	'4/5': '4 / 5',
	'3/4': '3 / 4',
	'4/3': '4 / 3',
	'16/9': '16 / 9',
};

/**
 * A line clamp of 1 to 10 lines, when the limit type is `lines`.
 *
 * @param {string} type  Limit type.
 * @param {*}      lines Lines for the device.
 * @return {string} Declaration or an empty string.
 */
const lineClamp = ( type, lines ) =>
	type === 'lines' && lines
		? `-webkit-line-clamp: ${ Math.min(
				10,
				Math.max( 1, parseInt( lines, 10 ) || 2 )
		  ) };`
		: '';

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
 * A rule, or nothing when it has no declarations.
 *
 * @param {string} selector     Selector list.
 * @param {string} declarations Declarations.
 * @return {string} CSS rule or an empty string.
 */
const rule = ( selector, declarations ) =>
	declarations.trim() ? `${ selector } { ${ declarations.trim() } }` : '';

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
	const nameLink = `${ wrapper } .gslider-product-carousel-name-link`;
	const button = `${ wrapper } .gslider-product-carousel-actions .button`;
	const buttonBorder = attributes.productButtonBorder;
	const imageBorder = attributes.productImageBorder;
	const ratio = IMAGE_RATIOS[ attributes.productImageRatio ];
	const fit = attributes.productImageFit === 'contain' ? 'contain' : 'cover';

	return [
		rule(
			`${ wrapper } .gslider-product-carousel-image img`,
			// A ratio crops (cover) or fits (contain) every image to one shape.
			ratio ? `aspect-ratio: ${ ratio }; object-fit: ${ fit };` : ''
		),
		rule(
			`${ wrapper } .gslider-product-carousel-image::after`,
			attributes.imageColorMode === 'tint'
				? declare( 'background-color', attributes.imageTintColor )
				: ''
		),
		rule(
			`${ wrapper } .gslider-product-carousel-image-link`,
			fit === 'contain'
				? declare(
						'background-color',
						attributes.productImageBackground
				  )
				: ''
		),
		rule(
			`${ wrapper } .gslider-product-carousel-image`,
			[
				imageBorder && imageBorder !== 'none'
					? `border-style: ${ imageBorder };`
					: '',
				declare( 'border-color', attributes.productImageBorderColor ),
			].join( ' ' )
		),
		rule(
			`${ wrapper } .gslider-product-carousel-card:hover .gslider-product-carousel-image`,
			declare( 'border-color', attributes.productImageBorderHoverColor )
		),
		rule(
			card,
			[
				buildBackgroundStyles( attributes, 'productCard', 'Normal' ),
				border && border !== 'none' ? `border-style: ${ border };` : '',
				declare( 'border-color', attributes.productCardBorderColor ),
				declare(
					'box-shadow',
					attributes.productCardBoxShadowCssValue
				),
			].join( ' ' )
		),
		rule(
			`${ card }:hover`,
			[
				buildBackgroundStyles( attributes, 'productCard', 'Hover' ),
				declare(
					'border-color',
					attributes.productCardBorderHoverColor
				),
				declare(
					'box-shadow',
					attributes.productCardBoxShadowHoverCssValue
				),
			].join( ' ' )
		),
		rule(
			`${ wrapper } .gslider-product-carousel-terms, ${ wrapper } .gslider-product-carousel-terms a`,
			declare( 'color', attributes.termLabelColor )
		),
		rule(
			`${ wrapper } .gslider-product-carousel-terms a:hover, ${ wrapper } .gslider-product-carousel-terms a:focus-visible`,
			declare( 'color', attributes.termLabelColorHover )
		),
		rule(
			`${ wrapper } .gslider-product-carousel-description-text`,
			declare( 'color', attributes.productDescriptionColor )
		),
		rule(
			`${ wrapper } .gslider-product-carousel-read-more`,
			declare( 'color', attributes.readMoreColor )
		),
		rule(
			`${ wrapper } .gslider-product-carousel-read-more:hover, ${ wrapper } .gslider-product-carousel-read-more:focus-visible`,
			declare( 'color', attributes.readMoreColorHover )
		),
		rule(
			`${ wrapper } .gslider-product-carousel-meta dd`,
			declare( 'color', attributes.productMetaColor )
		),
		rule(
			`${ wrapper } .gslider-product-carousel-meta dt`,
			declare( 'color', attributes.productMetaLabelColor )
		),
		/* The parts of the buttons row without a colour of their own (the
		   View cart link, the "Added to cart" message and the quick view
		   outline button) take the colour of the card's small text, so they
		   follow the colour scheme. Cards only: the quick view dialog keeps
		   its own colours. */
		rule(
			`${ wrapper } .gslider-product-carousel-card .gslider-product-carousel-actions`,
			declare( 'color', attributes.productMetaColor )
		),
		rule(
			`${ wrapper } .gslider-product-carousel-countdown`,
			declare( 'color', attributes.saleCountdownColor )
		),
		rule(
			`${ wrapper } .gslider-product-carousel-countdown.is-boxed .gslider-product-carousel-countdown-part`,
			declare( 'background-color', attributes.saleCountdownBoxColor )
		),
		rule( nameLink, declare( 'color', attributes.productNameColor ) ),
		rule(
			`${ nameLink }:hover, ${ nameLink }:focus-visible`,
			declare( 'color', attributes.productNameColorHover )
		),
		rule(
			`${ wrapper } .gslider-product-carousel-price .price`,
			declare( 'color', attributes.productPriceColor )
		),
		rule(
			`${ wrapper } .gslider-product-carousel-price del`,
			declare( 'color', attributes.productRegularPriceColor )
		),
		rule(
			button,
			[
				declare( 'color', attributes.productButtonColor ),
				declare(
					'background-color',
					attributes.productButtonBackgroundColor
				),
				buttonBorder && buttonBorder !== 'none'
					? `border-style: ${ buttonBorder };`
					: '',
				declare( 'border-color', attributes.productButtonBorderColor ),
			].join( ' ' )
		),
		rule(
			`${ button }:hover, ${ button }:focus-visible`,
			[
				declare( 'color', attributes.productButtonColorHover ),
				declare(
					'background-color',
					attributes.productButtonBackgroundColorHover
				),
				declare(
					'border-color',
					attributes.productButtonBorderHoverColor
				),
			].join( ' ' )
		),
		rule(
			`${ wrapper } .gslider-product-carousel-stock .stock`,
			declare( 'color', attributes.productStockColor )
		),
		rule(
			`${ wrapper } .gslider-product-carousel-stock-bar`,
			declare( 'background-color', attributes.stockBarTrackColor )
		),
		rule(
			`${ wrapper } .gslider-product-carousel-stock-bar-fill`,
			declare( 'background-color', attributes.stockBarColor )
		),
		rule(
			`${ wrapper } .gslider-product-carousel-rating .star-rating span::before`,
			declare( 'color', attributes.ratingStarColor )
		),
		rule(
			`${ wrapper } .gslider-product-carousel-image .onsale`,
			[
				declare( 'color', attributes.saleBadgeColor ),
				declare(
					'background-color',
					attributes.saleBadgeBackgroundColor
				),
			].join( ' ' )
		),
		...BADGES.map( ( { name, className } ) =>
			rule(
				`${ wrapper } .gslider-product-carousel-badge.is-${ className }`,
				[
					declare(
						'color',
						attributes[ `${ badgePrefix( name ) }Color` ]
					),
					declare(
						'background-color',
						attributes[ `${ badgePrefix( name ) }BackgroundColor` ]
					),
				].join( ' ' )
			)
		),
		rule(
			`${ wrapper } .gslider-product-carousel-out-of-stock`,
			[
				declare( 'color', attributes.outOfStockBadgeColor ),
				declare(
					'background-color',
					attributes.outOfStockBadgeBackgroundColor
				),
			].join( ' ' )
		),
	]
		.filter( Boolean )
		.join( ' ' );
};

/**
 * Card rules for one device: shown parts, alignment, spacing, radius and type.
 *
 * A part shown on every device gets no display rule, so the layout decides.
 *
 * @param {Object} attributes Block attributes.
 * @param {string} device     `Desktop`, `Tablet` or `Mobile`.
 * @param {string} wrapper    Wrapper selector.
 * @return {string} CSS rules.
 */
export const buildCardDeviceStyles = ( attributes, device, wrapper ) =>
	[
		buildContentPositionStyles( attributes, device, wrapper ),
		...TOGGLED_PARTS.filter( ( [ key ] ) =>
			[ 'Desktop', 'Tablet', 'Mobile' ].some(
				( each ) => ! isShown( attributes, key, each )
			)
		).map( ( [ key, selector, display = 'block' ] ) =>
			rule(
				`${ wrapper } ${ selector }`,
				`display: ${
					isShown( attributes, key, device ) ? display : 'none'
				};`
			)
		),
		rule(
			`${ wrapper } .gslider-product-carousel-card`,
			[
				declare(
					'text-align',
					attributes.productTextAlign?.[ device ]
				),
				declare(
					'padding',
					attributes[ `productCardPadding${ device }CssStyle` ]
				),
				declare(
					'border-width',
					attributes[ `productCardBorder${ device }CssStyle` ]
				),
				declare(
					'border-radius',
					attributes[ `productCardBorderRadius${ device }CssStyle` ]
				),
			].join( ' ' )
		),
		rule(
			`${ wrapper } .gslider-product-carousel-image`,
			[
				declare(
					'border-width',
					attributes[ `productImageBorder${ device }CssStyle` ]
				),
				attributes[ `productImageBorderRadius${ device }CssStyle` ]
					? `border-radius: ${
							attributes[
								`productImageBorderRadius${ device }CssStyle`
							]
					  }; overflow: hidden;`
					: '',
			].join( ' ' )
		),
		rule(
			`${ wrapper } .gslider-product-carousel-image img`,
			attributes.productImageHeight?.[ device ]
				? `height: ${ parseFloat(
						attributes.productImageHeight[ device ]
				  ) }px; object-fit: ${
						attributes.productImageFit === 'contain'
							? 'contain'
							: 'cover'
				  };`
				: ''
		),
		rule(
			`${ wrapper } .gslider-product-carousel-name`,
			buildTypographyCss( attributes, 'productName', device )
		),
		rule(
			`${ wrapper } .gslider-product-carousel-terms`,
			buildTypographyCss( attributes, 'termLabel', device )
		),
		rule(
			`${ wrapper } .gslider-product-carousel-countdown`,
			buildTypographyCss( attributes, 'saleCountdown', device )
		),
		rule(
			`${ wrapper } .gslider-product-carousel-meta`,
			buildTypographyCss( attributes, 'productMeta', device )
		),
		rule(
			`${ wrapper } .gslider-product-carousel-name.is-clamped`,
			lineClamp(
				attributes.productNameLimitType,
				attributes.productNameLimit?.[ device ]
			)
		),
		rule(
			`${ wrapper } .gslider-product-carousel-description-text`,
			[
				buildTypographyCss( attributes, 'productDescription', device ),
				lineClamp(
					attributes.productDescriptionLimitType,
					attributes.productDescriptionLimit?.[ device ]
				),
			].join( ' ' )
		),
		rule(
			`${ wrapper } .gslider-product-carousel-read-more`,
			buildTypographyCss( attributes, 'readMore', device )
		),
		rule(
			`${ wrapper } .gslider-product-carousel-price .price`,
			buildTypographyCss( attributes, 'productPrice', device )
		),
		rule(
			`${ wrapper } .gslider-product-carousel-image .onsale`,
			[
				declare(
					'border-radius',
					attributes[ `saleBadgeBorderRadius${ device }CssStyle` ]
				),
				buildTypographyCss( attributes, 'saleBadge', device ),
			].join( ' ' )
		),
		rule(
			`${ wrapper } .gslider-product-carousel-out-of-stock`,
			buildTypographyCss( attributes, 'outOfStockBadge', device )
		),
		rule(
			`${ wrapper } .gslider-product-carousel-rating .star-rating`,
			attributes.ratingStarSize?.[ device ]
				? `font-size: ${ attributes.ratingStarSize[ device ] }px;`
				: ''
		),
		rule(
			`${ wrapper } .gslider-product-carousel-stock .stock`,
			buildTypographyCss( attributes, 'productStock', device )
		),
		rule(
			`${ wrapper } .gslider-product-carousel-stock-bar`,
			attributes.stockBarHeight?.[ device ]
				? `height: ${ attributes.stockBarHeight[ device ] }px;`
				: ''
		),
		rule(
			`${ wrapper } .gslider-product-carousel-actions .button`,
			[
				buildTypographyCss( attributes, 'productButton', device ),
				declare(
					'padding',
					attributes[ `productButtonPadding${ device }CssStyle` ]
				),
				declare(
					'border-width',
					attributes[ `productButtonBorder${ device }CssStyle` ]
				),
				declare(
					'border-radius',
					attributes[ `productButtonBorderRadius${ device }CssStyle` ]
				),
			].join( ' ' )
		),
	]
		.filter( Boolean )
		.join( ' ' );
