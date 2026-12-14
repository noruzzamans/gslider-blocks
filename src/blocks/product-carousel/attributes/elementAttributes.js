/* eslint-disable import/no-unresolved */
import {
	responsive,
	typographyAttributes,
	spacingAttributes,
	colorAttributes,
	backgroundAttributes,
	borderAttributes,
	boxShadowAttributes,
} from '@Carousel/attributes/attributeSets';
import BADGE_KEYS, { badgePrefix } from './badgeKeys';
import { DEFAULT_PRODUCT_ELEMENT_ORDER } from '../content-order';

/**
 * One more badge: per-device toggle, text, corner and colours. Its colours
 * give the text at least 4.5:1 contrast.
 *
 * @param {Object} badge            Badge from badgeKeys.js.
 * @param {string} badge.name       Badge name, such as `NewBadge`.
 * @param {string} badge.background Default background colour.
 * @return {Object} Attributes.
 */
const badgeAttributes = ( { name, background } ) => {
	const prefix = badgePrefix( name );
	return {
		[ `show${ name }` ]: responsive( false ),
		[ `${ prefix }Text` ]: { type: 'string', default: '' },
		[ `${ prefix }Position` ]: { type: 'string', default: 'top-right' },
		[ `${ prefix }Color` ]: { type: 'string', default: '#ffffff' },
		[ `${ prefix }BackgroundColor` ]: {
			type: 'string',
			default: background,
		},
	};
};

/**
 * Card element attributes of the Product Carousel: which parts of the card
 * show on each device, the card layout, and the styles of the card, the
 * name, the price and the sale badge.
 *
 * Read by `styling.js` (styles) and by the PHP renderer (which parts print).
 * Colours left empty follow the theme; the sale badge has its own colours,
 * so its text meets 4.5:1 contrast (white on #b32d2e is 6.1:1).
 */
const elementAttributes = {
	/** Show / hide per device */
	showProductImage: responsive( true ),
	showProductName: responsive( true ),
	showProductPrice: responsive( true ),
	showSaleBadge: responsive( true ),
	showAddToCart: responsive( true ),
	showProductRating: responsive( true ),
	showStockLabel: responsive( false ),
	showStockBar: responsive( false ),
	showOutOfStockBadge: responsive( true ),
	showCategoryLabel: responsive( false ),
	showTagLabel: responsive( false ),
	showProductDescription: responsive( false ),
	showProductSku: responsive( false ),
	showProductBrand: responsive( false ),
	showProductWeight: responsive( false ),
	showProductDimensions: responsive( false ),
	showCustomField: responsive( false ),
	showShareButton: responsive( false ),
	showQuantity: responsive( false ),
	showVariations: responsive( false ),
	showBuyNow: responsive( false ),
	showQuickView: responsive( false ),
	showSaleCountdown: responsive( false ),

	/**
	 * Image: a registered size, an aspect ratio with cover or contain (and a
	 * background behind contained images), a height, radius and border per
	 * device, and a placeholder for products without an image.
	 */
	productImageSize: { type: 'string', default: 'woocommerce_thumbnail' },
	productImageRatio: { type: 'string', default: 'original' },
	productImageFit: { type: 'string', default: 'cover' },
	productImageBackground: { type: 'string', default: '' },
	productImageHeight: responsive( '' ),
	...borderAttributes( 'productImage' ),
	productPlaceholderId: { type: 'number', default: 0 },
	productPlaceholderUrl: { type: 'string', default: '' },

	/**
	 * Image hover effect (none, zoom in, zoom out, fade) and colour mode
	 * (normal, grayscale, grayscale until hover, colour until hover, tint).
	 */
	imageHoverZoom: { type: 'string', default: 'none' },
	/* The image opens the product image and its gallery in a lightbox. */
	imageLightbox: { type: 'boolean', default: false },
	/* Product custom field with a YouTube or Vimeo link or a media library
	   video (its ID or URL); a play button over the image loads it on click. */
	productVideoKey: { type: 'string', default: '' },
	imageColorMode: { type: 'string', default: 'normal' },
	imageTintColor: { type: 'string', default: 'rgba(0, 0, 0, 0.3)' },

	/** The first gallery image on hover and keyboard focus: none, fade, slide, zoom or flip */
	imageHoverEffect: { type: 'string', default: 'none' },

	/** Card: the block's own card, or the theme's shop card (WooCommerce's loop template) */
	cardSource: { type: 'string', default: 'gslider' },

	/** Card layout */
	equalHeight: { type: 'boolean', default: true },
	/** A click anywhere on the card opens the product; the button stays its own control */
	wholeCardLink: { type: 'boolean', default: false },

	/** Devices the whole block is hidden on, with CSS at the plugin breakpoints */
	hideOnDevice: {
		type: 'object',
		default: { Desktop: false, Tablet: false, Mobile: false },
	},
	productTextAlign: responsive( '' ),
	/* Where the name, price and button sit: below, above, left of, right of
	   or over the image. */
	contentPosition: responsive( 'below' ),
	/* The buttons sit over the bottom of the image and show on hover and
	   keyboard focus (always on touch screens); content below the image only. */
	actionsOverImage: responsive( false ),
	/* How the buttons over the image appear: `fade` in, or `slide` up from
	   the bottom of the image. */
	actionsOverImageMotion: { type: 'string', default: 'fade' },
	/* Full-width buttons, per device: in the card each part of the buttons
	   row takes a line across the card; over the image the buttons fill its
	   bottom edge as one bar. On phones by default, for the thumb. */
	actionsFullWidth: {
		type: 'object',
		default: { Desktop: false, Tablet: false, Mobile: true },
	},
	/* Order of the parts of the card body (content-order.js). */
	cardElementOrder: {
		type: 'array',
		default: [ ...DEFAULT_PRODUCT_ELEMENT_ORDER ],
	},

	/** Card */
	...spacingAttributes( 'productCard', 'Padding' ),
	...backgroundAttributes( 'productCard' ),
	...borderAttributes( 'productCard' ),
	...boxShadowAttributes( 'productCard' ),

	/** Category and tag labels above the name */
	categoryLabelMax: responsive( 2 ),
	tagLabelMax: responsive( 2 ),
	termLabelLink: { type: 'boolean', default: true },
	...typographyAttributes( 'termLabel' ),
	...colorAttributes( 'termLabel' ),

	/** Name: its tag, and a limit by lines (clamped), words or characters */
	productNameTag: { type: 'string', default: 'h3' },
	productNameLimitType: { type: 'string', default: 'lines' },
	productNameLimit: responsive( 2 ),

	/** Name */
	...typographyAttributes( 'productName' ),
	...colorAttributes( 'productName' ),

	/**
	 * Description under the name: the short description (or the start of the
	 * full one) or the full description, cut to words or characters on the
	 * server, or clamped to lines by the styles. "Read more" links the product.
	 */
	productDescriptionSource: { type: 'string', default: 'short' },
	productDescriptionLimitType: { type: 'string', default: 'words' },
	productDescriptionLimit: responsive( 20 ),
	...typographyAttributes( 'productDescription' ),
	productDescriptionColor: { type: 'string', default: '' },
	showReadMore: { type: 'boolean', default: false },
	readMoreText: { type: 'string', default: '' },
	...typographyAttributes( 'readMore' ),
	...colorAttributes( 'readMore' ),

	/** Details under the price: an empty label keeps "SKU:", "Brand:" and so on */
	skuLabel: { type: 'string', default: '' },
	brandLabel: { type: 'string', default: '' },
	weightLabel: { type: 'string', default: '' },
	dimensionsLabel: { type: 'string', default: '' },
	/** One public custom field (no key that starts with "_"), with an optional label */
	customFieldKey: { type: 'string', default: '' },
	customFieldLabel: { type: 'string', default: '' },
	...typographyAttributes( 'productMeta' ),
	productMetaColor: { type: 'string', default: '' },
	productMetaLabelColor: { type: 'string', default: '' },

	/** Share: the browser's share sheet or a copied link, and plain network links */
	shareButtonText: { type: 'string', default: '' },
	shareNetworks: { type: 'array', default: [] },

	/** Sale countdown: inline text or boxed days, hours, minutes and seconds */
	saleCountdownStyle: { type: 'string', default: 'inline' },
	...typographyAttributes( 'saleCountdown' ),
	saleCountdownColor: { type: 'string', default: '' },
	saleCountdownBoxColor: { type: 'string', default: '' },

	/** "Buy now": adds and opens the checkout; empty keeps "Buy now" */
	buyNowText: { type: 'string', default: '' },
	quickViewText: { type: 'string', default: '' },

	/** Price */
	...typographyAttributes( 'productPrice' ),
	productPriceColor: { type: 'string', default: '' },
	productRegularPriceColor: { type: 'string', default: '' },

	/** Add to cart button: WooCommerce's loop button. An empty text keeps WooCommerce's. */
	addToCartText: { type: 'string', default: '' },
	...typographyAttributes( 'productButton' ),
	...colorAttributes( 'productButton' ),
	...colorAttributes( 'productButtonBackground' ),
	...spacingAttributes( 'productButton', 'Padding' ),
	...borderAttributes( 'productButton' ),

	/** Rating: WooCommerce's stars, shown when the store has ratings on */
	showReviewCount: { type: 'boolean', default: false },
	showEmptyRating: { type: 'boolean', default: false },
	/* On hover and keyboard focus the rating takes the place of the price;
	   products without a rating keep their price. */
	swapPriceWithRating: { type: 'boolean', default: false },
	ratingStarColor: { type: 'string', default: '' },
	ratingStarSize: responsive( '' ),

	/** Stock: WooCommerce's stock text and a sold / left bar */
	...typographyAttributes( 'productStock' ),
	productStockColor: { type: 'string', default: '' },
	stockBarColor: { type: 'string', default: '#b32d2e' },
	stockBarTrackColor: { type: 'string', default: '#dcdcde' },
	stockBarHeight: responsive( '' ),

	/** Sale badge: "Sale!", the discount ("-25%") or both */
	saleBadgeContent: { type: 'string', default: 'text' },
	/** Empty keeps "Sale!"; position and shape empty keep the theme's badge. */
	saleBadgeText: { type: 'string', default: '' },
	saleBadgePosition: { type: 'string', default: '' },
	saleBadgeShape: { type: 'string', default: '' },
	...typographyAttributes( 'saleBadge' ),
	saleBadgeColor: { type: 'string', default: '#ffffff' },
	saleBadgeBackgroundColor: { type: 'string', default: '#b32d2e' },
	...spacingAttributes( 'saleBadge', 'BorderRadius' ),

	/** Out-of-stock badge: shown instead of the sale badge on sold-out products */
	outOfStockBadgeText: { type: 'string', default: '' },
	outOfStockBadgePosition: { type: 'string', default: 'top-left' },
	dimOutOfStockImage: { type: 'boolean', default: false },
	...typographyAttributes( 'outOfStockBadge' ),
	outOfStockBadgeColor: { type: 'string', default: '#ffffff' },
	outOfStockBadgeBackgroundColor: { type: 'string', default: '#1e1e1e' },

	/**
	 * More badges, off by default: New (published in the last N days),
	 * Featured, Best seller (top N by sales), Top rated (average rating at or
	 * above a minimum) and a custom text on chosen categories or tags.
	 */
	...Object.assign( {}, ...BADGE_KEYS.map( badgeAttributes ) ),
	newBadgeDays: responsive( 30 ),
	bestSellerBadgeCount: responsive( 10 ),
	topRatedBadgeMin: responsive( 4 ),
	customBadgeCategories: { type: 'array', default: [] },
	customBadgeTags: { type: 'array', default: [] },
};

export default elementAttributes;
