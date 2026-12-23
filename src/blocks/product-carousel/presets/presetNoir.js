import { __ } from '@wordpress/i18n';
import {
	classicCardStyles,
	allDevices,
	box,
	emptyBox,
} from './presetClassicCard';

/**
 * Noir: for premium shops. The photo is the whole card; the category, a
 * large light name, the price and an outlined button stand on a dark fade at
 * its bottom.
 *
 * It starts from the Classic Card values, so it sets every key of the shared
 * preset key set. The fade is the card colour #0e1b18, 80% opaque where the
 * text starts: over a white photo the cream text #f1ece0 is 7.9:1 there,
 * the gold #d9c9a3 5.7:1 and the crossed-out price #c4beb0 5:1, and all are
 * higher below and on darker photos. On
 * hover the button is #0e1b18 on the gold, 10.7:1. The card brings its own
 * background, so it stands on a dark or a light section.
 */
export const noirStyles = {
	...classicCardStyles,
	presetStyle: 'noir',

	/* Carousel: three large photos, part of the next on small screens. The
	   bar and the arrows show on dark and light sections. */
	carouselPerColumn: { Desktop: 3, Tablet: 2, Mobile: 1 },
	carouselPerColumnGap: { Desktop: 20, Tablet: 16, Mobile: 12 },
	peekNextProduct: { Desktop: false, Tablet: true, Mobile: true },
	paginationType: 'progressbar',
	paginationProgressbarBGColor: '#8a8a7a59',
	paginationProgressbarBGActiveColor: '#a88c4f',
	paginationProgressbarHeight: allDevices( '2' ),
	navigationArrowColor: '#f1ece0',
	navigationArrowColorHover: '#0e1b18',
	navigationArrowNormalClassicColor: '#1f332d',
	navigationArrowHoverClassicColor: '#d9c9a3',

	/* Card: nothing but the photo. */
	productCardNormalClassicColor: '#0e1b18',
	productCardPaddingDesktop: box( '0' ),
	productCardPaddingMobile: emptyBox,
	productCardBorder: 'none',
	productCardBorderColor: '',
	productCardBorderHoverColor: '',
	productCardBorderDesktop: emptyBox,
	productCardBorderRadiusDesktop: box( '4' ),
	productCardBoxShadowHoverCssValue: '',

	/* Photo: 2:3, from a size large enough for it. */
	productImageSize: 'woocommerce_single',
	productImageRatio: '2/3',
	imageHoverZoom: 'zoom-in',

	/* Text on the fade. */
	contentPosition: allDevices( 'over' ),
	contentOverStyle: 'fade',
	showCategoryLabel: allDevices( true ),
	showProductRating: allDevices( false ),
	termLabelColor: '#d9c9a3',
	termLabelColorHover: '#f1ece0',
	productNameFontSize: { Desktop: '24', Tablet: '22', Mobile: '22' },
	productNameFontWeight: '400',
	productNameColor: '#f1ece0',
	productNameColorHover: '#d9c9a3',
	productPriceFontSize: allDevices( '16' ),
	productPriceFontWeight: '500',
	productPriceColor: '#f1ece0',
	productRegularPriceColor: '#c4beb0',
	salePriceFirst: true,
	productDescriptionColor: '#d8d3c7',
	readMoreColor: '#d9c9a3',
	readMoreColorHover: '#f1ece0',
	productMetaColor: '#f1ece0',
	productMetaLabelColor: '#c4beb0',
	ratingStarColor: '#d9c9a3',
	productStockColor: '#d8d3c7',
	stockBarColor: '#d9c9a3',
	stockBarTrackColor: '#46564f',
	saleCountdownColor: '#d9c9a3',
	saleCountdownBoxColor: '#1f332d',

	/* The button: a gold outline that fills on hover. */
	actionsFullWidth: allDevices( true ),
	productButtonFontSize: allDevices( '15' ),
	productButtonFontWeight: '500',
	productButtonColor: '#f1ece0',
	productButtonColorHover: '#0e1b18',
	productButtonBackgroundColor: 'transparent',
	productButtonBackgroundColorHover: '#d9c9a3',
	productButtonPaddingDesktop: {
		top: '11',
		right: '16',
		bottom: '11',
		left: '16',
	},
	productButtonBorder: 'solid',
	productButtonBorderColor: '#d9c9a3',
	productButtonBorderHoverColor: '#d9c9a3',
	productButtonBorderDesktop: box( '1' ),
	productButtonBorderRadiusDesktop: box( '2' ),

	/* Badges: gold on the photo, dark when sold out. */
	saleBadgeContent: 'percentage',
	saleBadgePosition: 'top-left',
	saleBadgeShape: 'square',
	saleBadgeColor: '#0e1b18',
	saleBadgeBackgroundColor: '#d9c9a3',
	saleBadgeBorderRadiusDesktop: emptyBox,
	saleBadgeFontSize: allDevices( '13' ),
	saleBadgeFontWeight: '600',
	outOfStockBadgeColor: '#f1ece0',
	outOfStockBadgeBackgroundColor: '#0e1b18',
};

/**
 * Picker thumbnail: two tall photos with the text and an outlined button on
 * a dark fade, and a thin progress bar under them.
 *
 * @return {Element} SVG.
 */
const NoirPreview = () => (
	<svg
		viewBox="0 0 120 90"
		width="120"
		height="90"
		fill="none"
		aria-hidden="true"
	>
		<rect width="120" height="90" rx="4" fill="#0e1b18" />
		<rect x="8" y="6" width="50" height="71" rx="2" fill="#8d8a8f" />
		<rect x="62" y="6" width="50" height="71" rx="2" fill="#a3875f" />
		<path
			d="M8 36h50v39a2 2 0 0 1-2 2H10a2 2 0 0 1-2-2z"
			fill="#0e1b18"
			fillOpacity="0.35"
		/>
		<path
			d="M8 47h50v28a2 2 0 0 1-2 2H10a2 2 0 0 1-2-2z"
			fill="#0e1b18"
			fillOpacity="0.75"
		/>
		<path
			d="M62 36h50v39a2 2 0 0 1-2 2H64a2 2 0 0 1-2-2z"
			fill="#0e1b18"
			fillOpacity="0.35"
		/>
		<path
			d="M62 47h50v28a2 2 0 0 1-2 2H64a2 2 0 0 1-2-2z"
			fill="#0e1b18"
			fillOpacity="0.75"
		/>
		<rect x="13" y="50" width="12" height="2.5" rx="1.25" fill="#d9c9a3" />
		<rect x="13" y="55" width="28" height="4.5" rx="2.25" fill="#f1ece0" />
		<rect x="13.5" y="64.5" width="39" height="8" rx="1" stroke="#d9c9a3" />
		<rect x="67" y="50" width="12" height="2.5" rx="1.25" fill="#d9c9a3" />
		<rect x="67" y="55" width="22" height="4.5" rx="2.25" fill="#f1ece0" />
		<rect x="67" y="64" width="40" height="9" rx="1" fill="#d9c9a3" />
		<rect x="8" y="82" width="104" height="1.5" fill="#46564f" />
		<rect x="8" y="82" width="34" height="1.5" fill="#d9c9a3" />
	</svg>
);

const presetNoir = {
	value: 'noir',
	label: __( 'Noir', 'gslider-blocks' ),
	description: __(
		'For premium shops: the photo is the whole card, with the category, a large light name, the price and an outlined button on a dark fade.',
		'gslider-blocks'
	),
	preview: <NoirPreview />,
	styles: noirStyles,
	attributes: Object.entries( noirStyles ).map( ( [ label, value ] ) => ( {
		label,
		value,
	} ) ),
};

export default presetNoir;
