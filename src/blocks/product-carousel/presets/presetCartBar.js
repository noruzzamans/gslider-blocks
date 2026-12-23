import { __ } from '@wordpress/i18n';
import { classicCardStyles, allDevices, box } from './presetClassicCard';

/**
 * Cart Bar: clean cards that show the image, the name and the price. On
 * hover and keyboard focus a full-width add to cart bar slides up over the
 * bottom of the image and the stars take the place of the price. Touch
 * screens always show the bar, the price and the stars.
 *
 * It starts from the Classic Card values, so it sets every key of the shared
 * preset key set. The bar is white on #111c2d (17:1), #0a4b78 on hover
 * (8.6:1); it sits on its own colour, so any photo keeps it readable.
 */
export const cartBarStyles = {
	...classicCardStyles,
	presetStyle: 'cart-bar',
	actionsOverImage: allDevices( true ),
	actionsOverImageMotion: 'slide',
	actionsFullWidth: allDevices( true ),
	swapPriceWithRating: true,

	/* A borderless card on a soft shadow. */
	productCardBorder: 'none',
	productCardBorderDesktop: box( '' ),
	productCardBorderRadiusDesktop: box( '16' ),
	productCardPaddingDesktop: box( '12' ),
	productCardBoxShadowCssValue:
		'0 1px 2px rgba(15, 23, 42, 0.06), 0 12px 28px -18px rgba(15, 23, 42, 0.35)',
	productCardBoxShadowHoverCssValue:
		'0 1px 2px rgba(15, 23, 42, 0.06), 0 18px 36px -18px rgba(15, 23, 42, 0.45)',

	/* The bar: square, with room to tap. */
	productButtonPaddingDesktop: {
		top: '12',
		right: '16',
		bottom: '12',
		left: '16',
	},
	productButtonBorderRadiusDesktop: box( '0' ),
};

/**
 * Picker thumbnail: two clean cards; the first is hovered, with the bar over
 * the bottom of its image and the stars in place of the price.
 *
 * @return {Element} SVG.
 */
const CartBarPreview = () => (
	<svg
		viewBox="0 0 120 90"
		width="120"
		height="90"
		fill="none"
		aria-hidden="true"
	>
		<rect
			x="6"
			y="5"
			width="51"
			height="80"
			rx="6"
			fill="#ffffff"
			stroke="#b45309"
			strokeWidth="1.5"
		/>
		<rect x="10" y="9" width="43" height="48" rx="4" fill="#fde68a" />
		<path
			d="M10 45 H53 V53 A4 4 0 0 1 49 57 H14 A4 4 0 0 1 10 53 Z"
			fill="#b45309"
		/>
		<rect x="21" y="49.5" width="21" height="3" rx="1.5" fill="#ffffff" />
		<rect x="10" y="63" width="34" height="5" rx="2.5" fill="#1c1917" />
		<rect x="10" y="72" width="18" height="4" rx="2" fill="#b45309" />
		<rect
			x="63"
			y="5"
			width="51"
			height="80"
			rx="6"
			fill="#ffffff"
			stroke="#f1e5d1"
		/>
		<rect x="67" y="9" width="43" height="48" rx="4" fill="#fef3c7" />
		<rect x="67" y="63" width="28" height="5" rx="2.5" fill="#1c1917" />
		<rect x="67" y="72" width="18" height="4" rx="2" fill="#a8a29e" />
	</svg>
);

const presetCartBar = {
	value: 'cart-bar',
	label: __( 'Cart Bar', 'gslider-blocks' ),
	description: __(
		'Clean cards with the image, the name and the price. On hover or keyboard focus a full-width add to cart bar slides up over the image and the stars take the place of the price; touch screens always show the bar, the price and the stars.',
		'gslider-blocks'
	),
	preview: <CartBarPreview />,
	styles: cartBarStyles,
	attributes: Object.entries( cartBarStyles ).map( ( [ label, value ] ) => ( {
		label,
		value,
	} ) ),
};

export default presetCartBar;
