import { __ } from '@wordpress/i18n';
import { classicCardStyles, allDevices } from './presetClassicCard';

/**
 * Center Spotlight: the Classic Card look in a centred coverflow. The
 * product in the middle faces the visitor at full size; the products beside
 * it turn away and step back, so they look smaller.
 *
 * It starts from the Classic Card values, so it sets every key of the shared
 * preset key set, and changes only the layout keys. It uses the shared
 * coverflow effect with centred slides. Phones show one product at a time,
 * which turns away as the next one comes in: at that width the turned
 * neighbours would be too narrow to see.
 */
export const centerSpotlightStyles = {
	...classicCardStyles,
	presetStyle: 'center-spotlight',
	carouselEffect: 'coverflow',
	centeredSlides: true,
	carouselPerColumn: { Desktop: 3, Tablet: 3, Mobile: 1 },
	peekNextProduct: allDevices( false ),
	carouselPerColumnGap: { Desktop: 24, Tablet: 20, Mobile: 16 },
};

/**
 * Picker thumbnail: a large card in the middle between two smaller cards
 * that turn away from it.
 *
 * @return {Element} SVG.
 */
const CenterSpotlightPreview = () => (
	<svg
		viewBox="0 0 120 90"
		width="120"
		height="90"
		fill="none"
		aria-hidden="true"
	>
		<path d="M5 22 L29 16 L29 70 L5 64 Z" fill="#f8faff" stroke="#dbe4ff" />
		<path d="M9 26 L25 22 L25 40 L9 42 Z" fill="#c7d2fe" />
		<path
			d="M115 22 L91 16 L91 70 L115 64 Z"
			fill="#f8faff"
			stroke="#dbe4ff"
		/>
		<path d="M111 26 L95 22 L95 40 L111 42 Z" fill="#c7d2fe" />
		<rect
			x="34"
			y="5"
			width="52"
			height="74"
			rx="6"
			fill="#ffffff"
			stroke="#4f46e5"
			strokeWidth="1.5"
		/>
		<rect x="39" y="10" width="42" height="32" rx="4" fill="#c7d2fe" />
		<rect x="39" y="47" width="34" height="5" rx="2.5" fill="#1e1b4b" />
		<rect x="39" y="56" width="18" height="4" rx="2" fill="#4f46e5" />
		<rect x="39" y="65" width="42" height="9" rx="3" fill="#4f46e5" />
		<circle cx="54" cy="86" r="1.75" fill="#4f46e5" />
		<circle cx="60" cy="86" r="1.75" fill="#cbd5e1" />
		<circle cx="66" cy="86" r="1.75" fill="#cbd5e1" />
	</svg>
);

const presetCenterSpotlight = {
	value: 'center-spotlight',
	label: __( 'Center Spotlight', 'gslider-blocks' ),
	description: __(
		'Classic cards in a centred coverflow: the product in the middle faces you at full size and the ones beside it turn away and step back.',
		'gslider-blocks'
	),
	preview: <CenterSpotlightPreview />,
	styles: centerSpotlightStyles,
	attributes: Object.entries( centerSpotlightStyles ).map(
		( [ label, value ] ) => ( { label, value } )
	),
};

export default presetCenterSpotlight;
