import { __ } from '@wordpress/i18n';
import { classicCardStyles, allDevices } from './presetClassicCard';

/**
 * Deal Countdown: Classic cards for products on sale, with the discount in
 * the sale badge, a countdown to the end of the sale in four boxes under the
 * price, and a bar of the stock left. The shop picks which products show (the
 * "On sale" source suits it); a preset never changes the products.
 *
 * It starts from the Classic Card values, so it sets every key of the shared
 * preset key set. The countdown is #b32d2e: 6.3:1 on the white card and
 * 5.7:1 on its #fdf2f2 boxes. The badge is white on #b32d2e, 6.3:1. The
 * countdown and the bar show only for sales with an end date and products
 * that track their stock.
 */
export const dealCountdownStyles = {
	...classicCardStyles,
	presetStyle: 'deal-countdown',
	saleBadgeContent: 'percentage',
	showSaleCountdown: allDevices( true ),
	saleCountdownStyle: 'boxed',
	/* 13px keeps the four boxes on one line in a three-column card. */
	saleCountdownFontSize: allDevices( '13' ),
	saleCountdownFontWeight: '600',
	showStockBar: allDevices( true ),
};

/**
 * Picker thumbnail: a card with a discount badge, a red price, four countdown
 * boxes and a stock bar.
 *
 * @return {Element} SVG.
 */
const DealCountdownPreview = () => (
	<svg
		viewBox="0 0 120 90"
		width="120"
		height="90"
		fill="none"
		aria-hidden="true"
	>
		<rect
			x="26"
			y="3"
			width="68"
			height="84"
			rx="6"
			fill="#ffffff"
			stroke="#fecaca"
			strokeWidth="1.5"
		/>
		<rect x="31" y="8" width="58" height="27" rx="4" fill="#fee2e2" />
		<rect x="34" y="11" width="20" height="7" rx="3.5" fill="#dc2626" />
		<rect x="31" y="40" width="42" height="4.5" rx="2.25" fill="#1c1917" />
		<rect x="31" y="48" width="22" height="4" rx="2" fill="#dc2626" />
		<rect
			x="31"
			y="56"
			width="13"
			height="10"
			rx="2.5"
			fill="#fef2f2"
			stroke="#dc2626"
			strokeWidth="0.75"
		/>
		<rect
			x="46"
			y="56"
			width="13"
			height="10"
			rx="2.5"
			fill="#fef2f2"
			stroke="#dc2626"
			strokeWidth="0.75"
		/>
		<rect
			x="61"
			y="56"
			width="13"
			height="10"
			rx="2.5"
			fill="#fef2f2"
			stroke="#dc2626"
			strokeWidth="0.75"
		/>
		<rect
			x="76"
			y="56"
			width="13"
			height="10"
			rx="2.5"
			fill="#fef2f2"
			stroke="#dc2626"
			strokeWidth="0.75"
		/>
		<rect x="31" y="70" width="58" height="3" rx="1.5" fill="#fee2e2" />
		<rect x="31" y="70" width="22" height="3" rx="1.5" fill="#dc2626" />
		<rect x="31" y="76" width="58" height="7" rx="3" fill="#1c1917" />
	</svg>
);

const presetDealCountdown = {
	value: 'deal-countdown',
	label: __( 'Deal Countdown', 'gslider-blocks' ),
	description: __(
		'Cards for deals: the discount in the badge, a countdown to the end of the sale and a bar of the stock left. Choose "On sale" products to show only deals.',
		'gslider-blocks'
	),
	preview: <DealCountdownPreview />,
	styles: dealCountdownStyles,
	attributes: Object.entries( dealCountdownStyles ).map(
		( [ label, value ] ) => ( { label, value } )
	),
};

export default presetDealCountdown;
