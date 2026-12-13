import { __ } from '@wordpress/i18n';
import {
	classicCardStyles,
	allDevices,
	box,
	emptyBox,
} from './presetClassicCard';

/**
 * Overlay: the image fills the card and the name and the price sit over its
 * bottom on a dark panel that fades in from the image.
 *
 * It starts from the Classic Card values, so it sets every key of the shared
 * preset key set. The content position is "over", and the panel takes the
 * card's background colour, #111c2d: 92% opaque behind the text, so white
 * text is at least 12:1 on any photo and the crossed-out price #cbd5e1 at
 * least 8:1. Colours for the parts a shop may turn on (button, stars, stock,
 * description, labels, "Read more" and details) are set for the dark panel
 * too.
 */
export const overlayStyles = {
	...classicCardStyles,
	presetStyle: 'overlay',
	contentPosition: allDevices( 'over' ),

	showAddToCart: allDevices( false ),
	showProductRating: allDevices( false ),

	productCardNormalClassicColor: '#111c2d',
	productCardPaddingDesktop: box( '0' ),
	productCardPaddingTablet: emptyBox,
	productCardPaddingMobile: emptyBox,
	productCardBorder: 'none',
	productCardBorderColor: '',
	productCardBorderHoverColor: '',
	productCardBorderDesktop: emptyBox,
	productCardBoxShadowHoverCssValue: '0 8px 24px rgba(15, 23, 42, 0.18)',

	productNameColor: '#ffffff',
	productNameColorHover: '#e2e8f0',
	productPriceColor: '#ffffff',
	productRegularPriceColor: '#cbd5e1',

	productButtonColor: '#111c2d',
	productButtonColorHover: '#111c2d',
	productButtonBackgroundColor: '#ffffff',
	productButtonBackgroundColorHover: '#e2e8f0',
	ratingStarColor: '#fbbf24',
	productStockColor: '#e2e8f0',
	productDescriptionColor: '#cbd5e1',
	termLabelColor: '#cbd5e1',
	termLabelColorHover: '#ffffff',
	readMoreColor: '#ffffff',
	readMoreColorHover: '#e2e8f0',
	productMetaColor: '#ffffff',
	productMetaLabelColor: '#cbd5e1',
	saleCountdownColor: '#fecaca',
	saleCountdownBoxColor: '#1f2d44',
};

/**
 * Picker thumbnail: three photo cards with a dark panel at the bottom.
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
		<defs>
			<linearGradient
				id="gslider-pc-overlay-fade"
				x1="0"
				y1="0"
				x2="0"
				y2="1"
			>
				<stop offset="0" stopColor="#111c2d" stopOpacity="0" />
				<stop offset="0.35" stopColor="#111c2d" stopOpacity="0.92" />
			</linearGradient>
		</defs>
		{ [ 6, 44, 82 ].map( ( x ) => (
			<g key={ x }>
				<rect
					x={ x }
					y="10"
					width="32"
					height="70"
					rx="4"
					fill="#cbd5e1"
				/>
				<circle cx={ x + 16 } cy="30" r="9" fill="#e2e8f0" />
				<path
					d={ `M${ x } 50 h32 v26 a4 4 0 0 1 -4 4 h-24 a4 4 0 0 1 -4 -4 z` }
					fill="url(#gslider-pc-overlay-fade)"
				/>
				<rect
					x={ x + 4 }
					y="64"
					width="20"
					height="3"
					rx="1.5"
					fill="#ffffff"
				/>
				<rect
					x={ x + 4 }
					y="71"
					width="12"
					height="3"
					rx="1.5"
					fill="#cbd5e1"
				/>
			</g>
		) ) }
	</svg>
);

const presetOverlay = {
	value: 'overlay',
	label: __( 'Overlay', 'gslider-blocks' ),
	description: __(
		'The image fills the card and the name and the price sit over its bottom on a dark panel that fades in from the image.',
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
