import { __ } from '@wordpress/i18n';
import { classicCardStyles, allDevices } from './presetClassicCard';

/**
 * Hover Actions: Classic cards whose image swaps to the second gallery image
 * on hover and keyboard focus, with the add to cart and quick view buttons
 * over the bottom of the image. On touch screens the buttons always show.
 *
 * It starts from the Classic Card values, so it sets every key of the shared
 * preset key set. The buttons sit on a panel in the card colour that fades
 * in from the photo, so they keep their contrast on any photo: the button is
 * white on #111c2d (17:1), the quick view outline #111c2d on white (17:1).
 */
export const hoverActionsStyles = {
	...classicCardStyles,
	presetStyle: 'hover-actions',
	actionsOverImage: allDevices( true ),
	actionsFullWidth: allDevices( false ),
	imageHoverEffect: 'fade',
	showQuickView: allDevices( true ),
};

/**
 * Picker thumbnail: two cards; the first is hovered, with its second image
 * showing and two buttons over the bottom of the image.
 *
 * @return {Element} SVG.
 */
const HoverActionsPreview = () => (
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
			stroke="#047857"
			strokeWidth="1.5"
		/>
		<rect x="10" y="9" width="43" height="48" rx="4" fill="#a7f3d0" />
		<rect x="13" y="44" width="23" height="9" rx="3" fill="#047857" />
		<rect
			x="39"
			y="44"
			width="11"
			height="9"
			rx="3"
			fill="#ffffff"
			stroke="#047857"
		/>
		<rect x="10" y="63" width="34" height="5" rx="2.5" fill="#0f172a" />
		<rect x="10" y="72" width="18" height="4" rx="2" fill="#047857" />
		<rect
			x="63"
			y="5"
			width="51"
			height="80"
			rx="6"
			fill="#ffffff"
			stroke="#e2e8f0"
		/>
		<rect x="67" y="9" width="43" height="48" rx="4" fill="#d1fae5" />
		<rect x="67" y="63" width="28" height="5" rx="2.5" fill="#0f172a" />
		<rect x="67" y="72" width="18" height="4" rx="2" fill="#94a3b8" />
	</svg>
);

const presetHoverActions = {
	value: 'hover-actions',
	label: __( 'Hover Actions', 'gslider-blocks' ),
	description: __(
		'On hover or keyboard focus the image swaps to the second gallery image and the add to cart and quick view buttons appear over it; touch screens always show them.',
		'gslider-blocks'
	),
	preview: <HoverActionsPreview />,
	styles: hoverActionsStyles,
	attributes: Object.entries( hoverActionsStyles ).map(
		( [ label, value ] ) => ( { label, value } )
	),
};

export default presetHoverActions;
