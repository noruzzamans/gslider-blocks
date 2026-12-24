import { __ } from '@wordpress/i18n';
import { baseStyles, allDevices, box, emptyBox } from './baseStyles';

/**
 * Lookbook: the photo is the whole card. The category, a large name and the
 * price stand on its lower part, on a fade in the card's colour, with a
 * round white button at the end of the price line. Nothing waits for a
 * hover, so phones show the same card.
 *
 * It starts from the shared base values, so it sets every key of the shared
 * preset key set. The fade is #101216 and at least 80% opaque behind the
 * text, so on a white photo the white name is still 11:1. The button is
 * #101216 on white (18.7:1), on hover on #dfe3e8 (14.5:1).
 */
export const lookbookStyles = {
	...baseStyles,
	presetStyle: 'lookbook',

	/* Carousel: three photos, close together. */
	carouselPerColumn: { Desktop: 3, Tablet: 2, Mobile: 1 },
	carouselPerColumnGap: { Desktop: 16, Tablet: 14, Mobile: 12 },
	peekNextProduct: { Desktop: false, Tablet: true, Mobile: true },
	navigationArrowPositionType: 'inside',
	navigationArrowColor: '#101216',
	navigationArrowColorHover: '#ffffff',
	navigationArrowNormalClassicColor: '#ffffff',
	navigationArrowHoverClassicColor: '#101216',

	/* Card: the photo to every edge. */
	productCardNormalClassicColor: '#101216',
	productCardPaddingDesktop: box( '0' ),
	productCardPaddingMobile: emptyBox,
	productCardBorder: 'none',
	productCardBorderColor: '',
	productCardBorderHoverColor: '',
	productCardBorderDesktop: emptyBox,
	productCardBorderRadiusDesktop: box( '22' ),
	productCardBorderRadiusMobile: box( '18' ),
	productCardBoxShadowHoverCssValue: '',

	/* Photo: tall, from a size large enough for it. */
	productImageSize: 'woocommerce_single',
	productImageRatio: '3/4',
	imageHoverZoom: 'zoom-in',

	/* Text on the photo. */
	contentPosition: allDevices( 'over' ),
	contentOverStyle: 'fade',
	showCategoryLabel: allDevices( true ),
	showProductRating: allDevices( false ),
	termLabelColor: '#d5d9df',
	termLabelColorHover: '#ffffff',
	productNameFontSize: { Desktop: '26', Tablet: '24', Mobile: '24' },
	productNameFontWeight: '600',
	productNameColor: '#ffffff',
	productNameColorHover: '#ffffff',
	productPriceFontSize: allDevices( '17' ),
	productPriceFontWeight: '500',
	productPriceColor: '#ffffff',
	productRegularPriceColor: '#d5d9df',
	salePriceFirst: true,
	priceBesideButton: true,
	productDescriptionColor: '#d5d9df',
	readMoreColor: '#ffffff',
	readMoreColorHover: '#ffffff',
	productMetaColor: '#ffffff',
	productMetaLabelColor: '#d5d9df',
	productStockColor: '#d5d9df',
	ratingStarColor: '#ffc94d',

	/* The round button. */
	addToCartStyle: 'icon',
	actionsFullWidth: allDevices( false ),
	productButtonColor: '#101216',
	productButtonColorHover: '#101216',
	productButtonBackgroundColor: '#ffffff',
	productButtonBackgroundColorHover: '#dfe3e8',
	productButtonBorderRadiusDesktop: box( '26' ),

	/* Sale badge: the discount, dark on white. */
	saleBadgeContent: 'percentage',
	saleBadgePosition: 'top-left',
	saleBadgeShape: 'pill',
	saleBadgeColor: '#101216',
	saleBadgeBackgroundColor: '#ffffff',
	saleBadgeBorderRadiusDesktop: emptyBox,
	saleBadgeFontSize: allDevices( '13' ),
	saleBadgeFontWeight: '600',
	outOfStockBadgeFontSize: allDevices( '13' ),
	outOfStockBadgeBackgroundColor: '#101216',
};

/**
 * Picker thumbnail: two photos that fill their cards, darker at the bottom,
 * with the name, the price and a round button on them.
 *
 * @return {Element} SVG.
 */
const LookbookPreview = () => (
	<svg
		viewBox="0 0 120 90"
		width="120"
		height="90"
		fill="none"
		aria-hidden="true"
	>
		<rect x="6" y="5" width="52" height="80" rx="8" fill="#b7c3cf" />
		<circle cx="32" cy="26" r="8" fill="#f1e2d6" />
		<path d="M14 62c0-16 6-27 18-27s18 11 18 27z" fill="#5f7d9c" />
		<path d="M6 54h52v23a8 8 0 01-8 8H14a8 8 0 01-8-8z" fill="#101216" />
		<rect x="12" y="61" width="28" height="5" rx="2.5" fill="#ffffff" />
		<rect x="12" y="73" width="14" height="4" rx="2" fill="#d5d9df" />
		<circle cx="48" cy="75" r="5.5" fill="#ffffff" />
		<path
			d="M48 72.5v5M45.5 75h5"
			stroke="#101216"
			strokeWidth="1.3"
			strokeLinecap="round"
		/>
		<rect x="62" y="5" width="52" height="80" rx="8" fill="#d8c8b8" />
		<circle cx="88" cy="26" r="8" fill="#8a5a3c" />
		<path d="M70 62c0-16 6-27 18-27s18 11 18 27z" fill="#f4efe8" />
		<path d="M62 54h52v23a8 8 0 01-8 8H70a8 8 0 01-8-8z" fill="#101216" />
		<rect x="68" y="61" width="23" height="5" rx="2.5" fill="#ffffff" />
		<rect x="68" y="73" width="14" height="4" rx="2" fill="#d5d9df" />
		<circle cx="104" cy="75" r="5.5" fill="#ffffff" />
		<path
			d="M104 72.5v5M101.5 75h5"
			stroke="#101216"
			strokeWidth="1.3"
			strokeLinecap="round"
		/>
	</svg>
);

const presetLookbook = {
	value: 'lookbook',
	label: __( 'Lookbook', 'gslider-blocks' ),
	description: __(
		'The photo is the whole card: a large name and the price stand on its lower part, with a round button to add the product. For fashion, jewelry and other shops with strong photos.',
		'gslider-blocks'
	),
	preview: <LookbookPreview />,
	styles: lookbookStyles,
	attributes: Object.entries( lookbookStyles ).map(
		( [ label, value ] ) => ( {
			label,
			value,
		} )
	),
};

export default presetLookbook;
