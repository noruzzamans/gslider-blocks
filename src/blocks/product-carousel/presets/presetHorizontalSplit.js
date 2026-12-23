import { __ } from '@wordpress/i18n';
import { classicCardStyles, allDevices } from './presetClassicCard';

/**
 * Horizontal Split: wide white cards with the image on the left and the
 * name, rating, price, short description and add to cart button on the
 * right; on phones the content sits below the image. The sides mirror on
 * right-to-left sites.
 *
 * It starts from the Classic Card values, so it sets every key of the shared
 * preset key set. It uses the content position "right" on desktops and
 * tablets and turns the short description on: #50575e on white is 7.4:1.
 * Two cards per view on desktops: one leaves half of a wide card empty and
 * three squeeze the text. In a theme's narrow content column the text goes
 * below the image (style.scss).
 */
export const horizontalSplitStyles = {
	...classicCardStyles,
	presetStyle: 'horizontal-split',
	contentPosition: { Desktop: 'right', Tablet: 'right', Mobile: 'below' },
	carouselPerColumn: { Desktop: 2, Tablet: 1, Mobile: 1 },
	peekNextProduct: allDevices( false ),
	carouselPerColumnGap: { Desktop: 24, Tablet: 20, Mobile: 16 },

	showProductDescription: allDevices( true ),
	productDescriptionFontSize: allDevices( '14' ),
	productDescriptionLineHeight: allDevices( '21' ),
	productDescriptionColor: '#50575e',
};

/**
 * Picker thumbnail: a wide card with the image on the left and text lines
 * and a button on the right.
 *
 * @return {Element} SVG.
 */
const HorizontalSplitPreview = () => (
	<svg
		viewBox="0 0 120 90"
		width="120"
		height="90"
		fill="none"
		aria-hidden="true"
	>
		<rect
			x="4"
			y="16"
			width="54"
			height="58"
			rx="6"
			fill="#ffffff"
			stroke="#f3d5dc"
			strokeWidth="1.5"
		/>
		<rect x="8" y="20" width="20" height="50" rx="3" fill="#fecdd3" />
		<rect x="32" y="29" width="21" height="4.5" rx="2.25" fill="#1c1917" />
		<rect x="32" y="37" width="12" height="3.5" rx="1.75" fill="#be123c" />
		<rect x="32" y="44" width="21" height="2.5" rx="1.25" fill="#a8a29e" />
		<rect x="32" y="49" width="16" height="2.5" rx="1.25" fill="#a8a29e" />
		<rect x="32" y="56" width="18" height="7" rx="3" fill="#be123c" />
		<rect
			x="62"
			y="16"
			width="54"
			height="58"
			rx="6"
			fill="#ffffff"
			stroke="#f3d5dc"
			strokeWidth="1.5"
		/>
		<rect x="66" y="20" width="20" height="50" rx="3" fill="#ffe4e6" />
		<rect x="90" y="29" width="21" height="4.5" rx="2.25" fill="#1c1917" />
		<rect x="90" y="37" width="12" height="3.5" rx="1.75" fill="#be123c" />
		<rect x="90" y="44" width="21" height="2.5" rx="1.25" fill="#a8a29e" />
		<rect x="90" y="49" width="16" height="2.5" rx="1.25" fill="#a8a29e" />
		<rect x="90" y="56" width="18" height="7" rx="3" fill="#be123c" />
	</svg>
);

const presetHorizontalSplit = {
	value: 'horizontal-split',
	label: __( 'Horizontal Split', 'gslider-blocks' ),
	description: __(
		'Wide cards with the image on one side and the name, rating, price, short description and button on the other; on phones the text sits below the image.',
		'gslider-blocks'
	),
	preview: <HorizontalSplitPreview />,
	styles: horizontalSplitStyles,
	attributes: Object.entries( horizontalSplitStyles ).map(
		( [ label, value ] ) => ( { label, value } )
	),
};

export default presetHorizontalSplit;
