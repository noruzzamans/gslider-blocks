import { __ } from '@wordpress/i18n';
import {
	classicCardStyles,
	allDevices,
	box,
	emptyBox,
} from './presetClassicCard';

/**
 * Overlay: the image fills the card and the name and the price sit over its
 * bottom on a floating caption, a small rounded white panel with a margin on
 * every side, so the product shows around it.
 *
 * It starts from the Classic Card values, so it sets every key of the shared
 * preset key set and keeps the Classic Card colours for the text and for the
 * parts a shop may turn on (button, stars, stock, description). The content
 * position is "over", and the caption takes the card's background colour,
 * white: 88% opaque with a blur behind it, so the name #111c2d is at least
 * 11:1 and the crossed-out price #50575e at least 5:1 on any photo. The
 * sale badge is a small pill, and the image zooms in on hover.
 */
export const overlayStyles = {
	...classicCardStyles,
	presetStyle: 'overlay',
	contentPosition: allDevices( 'over' ),

	showAddToCart: allDevices( false ),
	showProductRating: allDevices( false ),
	imageHoverEffect: 'zoom-in',

	productCardPaddingDesktop: box( '0' ),
	productCardPaddingTablet: emptyBox,
	productCardPaddingMobile: emptyBox,
	productCardBorder: 'none',
	productCardBorderColor: '',
	productCardBorderHoverColor: '',
	productCardBorderDesktop: emptyBox,
	productCardBorderRadiusDesktop: box( '16' ),
	productCardBoxShadowHoverCssValue: '0 12px 28px rgba(15, 23, 42, 0.14)',

	productNameFontSize: allDevices( '15' ),

	saleBadgePosition: 'top-left',
	saleBadgeShape: 'pill',
	saleBadgeFontSize: allDevices( '12' ),
	saleBadgeFontWeight: '600',
};

/**
 * Picker thumbnail: three photo cards, each with a small white caption
 * floating at the bottom.
 *
 * @return {Element} SVG.
 */
const OverlayPreview = () => (
	<svg
		viewBox="0 0 120 90"
		width="120"
		height="90"
		fill="none"
		aria-hidden="true"
	>
		{ [ 6, 44, 82 ].map( ( x ) => (
			<g key={ x }>
				<rect
					x={ x }
					y="10"
					width="32"
					height="70"
					rx="5"
					fill="#cbd5e1"
				/>
				<circle cx={ x + 16 } cy="32" r="9" fill="#e2e8f0" />
				<rect
					x={ x + 3 }
					y="58"
					width="26"
					height="19"
					rx="3"
					fill="#ffffff"
				/>
				<rect
					x={ x + 6 }
					y="63"
					width="18"
					height="3"
					rx="1.5"
					fill="#111c2d"
				/>
				<rect
					x={ x + 6 }
					y="70"
					width="11"
					height="3"
					rx="1.5"
					fill="#64748b"
				/>
			</g>
		) ) }
	</svg>
);

const presetOverlay = {
	value: 'overlay',
	label: __( 'Overlay', 'gslider-blocks' ),
	description: __(
		'The image fills the card and the name and the price sit over its bottom on a small floating caption, so the product shows around it.',
		'gslider-blocks'
	),
	preview: <OverlayPreview />,
	styles: overlayStyles,
	attributes: Object.entries( overlayStyles ).map( ( [ label, value ] ) => ( {
		label,
		value,
	} ) ),
};

export default presetOverlay;
