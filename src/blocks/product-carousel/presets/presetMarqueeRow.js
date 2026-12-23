import { __ } from '@wordpress/i18n';
import {
	classicCardStyles,
	allDevices,
	box,
	emptyBox,
} from './presetClassicCard';

/**
 * Marquee Row: compact white cards with the image, the name and the price,
 * moving in a continuous row. The marquee prints its pause button, as every
 * carousel that moves on its own does (WCAG 2.2.2), and pauses on hover.
 *
 * It starts from the Classic Card values, so it sets every key of the shared
 * preset key set, and changes the layout keys, the card parts and the card
 * size. Text colours stay Classic Card's: the name is 17:1 on white.
 */
export const marqueeRowStyles = {
	...classicCardStyles,
	presetStyle: 'marquee-row',
	carouselMode: 'marquee',
	marqueeSpeed: 7000,
	carouselPerColumn: { Desktop: 5, Tablet: 3, Mobile: 2 },
	peekNextProduct: allDevices( false ),
	carouselPerColumnGap: { Desktop: 16, Tablet: 12, Mobile: 12 },

	showSaleBadge: allDevices( false ),
	showAddToCart: allDevices( false ),
	showProductRating: allDevices( false ),

	productCardPaddingDesktop: box( '10' ),
	productCardPaddingTablet: emptyBox,
	productCardPaddingMobile: box( '8' ),
	productCardBorderRadiusDesktop: box( '8' ),
	productCardBoxShadowHoverCssValue: '',

	productNameFontSize: { Desktop: '14', Tablet: '14', Mobile: '13' },
	productPriceFontSize: { Desktop: '14', Tablet: '14', Mobile: '13' },
};

/**
 * Picker thumbnail: a row of small cards running out of both edges, with
 * the pause button under it.
 *
 * @return {Element} SVG.
 */
const MarqueeRowPreview = () => (
	<svg
		viewBox="0 0 120 90"
		width="120"
		height="90"
		fill="none"
		aria-hidden="true"
	>
		<rect
			x="-14"
			y="12"
			width="30"
			height="50"
			rx="4"
			fill="#ffffff"
			stroke="#e2e8f0"
		/>
		<rect x="-11" y="15" width="24" height="26" rx="3" fill="#ccfbf1" />
		<rect x="-11" y="46" width="20" height="4" rx="2" fill="#0f172a" />
		<rect x="-11" y="54" width="13" height="3.5" rx="1.75" fill="#0f766e" />
		<rect
			x="20"
			y="12"
			width="30"
			height="50"
			rx="4"
			fill="#ffffff"
			stroke="#e2e8f0"
		/>
		<rect x="23" y="15" width="24" height="26" rx="3" fill="#99f6e4" />
		<rect x="23" y="46" width="20" height="4" rx="2" fill="#0f172a" />
		<rect x="23" y="54" width="13" height="3.5" rx="1.75" fill="#0f766e" />
		<rect
			x="54"
			y="12"
			width="30"
			height="50"
			rx="4"
			fill="#ffffff"
			stroke="#e2e8f0"
		/>
		<rect x="57" y="15" width="24" height="26" rx="3" fill="#ccfbf1" />
		<rect x="57" y="46" width="20" height="4" rx="2" fill="#0f172a" />
		<rect x="57" y="54" width="13" height="3.5" rx="1.75" fill="#0f766e" />
		<rect
			x="88"
			y="12"
			width="30"
			height="50"
			rx="4"
			fill="#ffffff"
			stroke="#e2e8f0"
		/>
		<rect x="91" y="15" width="24" height="26" rx="3" fill="#99f6e4" />
		<rect x="91" y="46" width="20" height="4" rx="2" fill="#0f172a" />
		<rect x="91" y="54" width="13" height="3.5" rx="1.75" fill="#0f766e" />
		<circle cx="60" cy="76" r="7" fill="#0f766e" />
		<rect x="57" y="73" width="2" height="6" rx="1" fill="#ffffff" />
		<rect x="61" y="73" width="2" height="6" rx="1" fill="#ffffff" />
	</svg>
);

const presetMarqueeRow = {
	value: 'marquee-row',
	label: __( 'Marquee Row', 'gslider-blocks' ),
	description: __(
		'Compact cards with the image, the name and the price in a continuous moving row, with a pause button.',
		'gslider-blocks'
	),
	preview: <MarqueeRowPreview />,
	styles: marqueeRowStyles,
	attributes: Object.entries( marqueeRowStyles ).map(
		( [ label, value ] ) => ( { label, value } )
	),
};

export default presetMarqueeRow;
