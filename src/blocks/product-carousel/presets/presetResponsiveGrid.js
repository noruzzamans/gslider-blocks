import { __ } from '@wordpress/i18n';
import { classicCardStyles } from './presetClassicCard';

/**
 * Responsive Grid: the Classic Card look in a four-column grid on desktops,
 * which becomes a swipeable carousel with bullets on tablets and phones,
 * arrows on tablets as in Post Carousel's Responsive Grid, and part of the
 * next product in view on phones.
 *
 * It starts from the Classic Card values, so it sets every key of the shared
 * preset key set, and changes only the layout keys. The grid is the shared
 * "Desktop Grid / Mobile Carousel" mode, which shows the grid from 1025px.
 */
export const responsiveGridStyles = {
	...classicCardStyles,
	presetStyle: 'responsive-grid',
	carouselMode: 'mobile-only',
	desktopGridColumns: 4,
	desktopGridGap: 24,
	carouselPerColumn: { Desktop: 4, Tablet: 2, Mobile: 1 },
	carouselPerColumnGap: { Desktop: 24, Tablet: 20, Mobile: 16 },
	peekNextProduct: { Desktop: false, Tablet: false, Mobile: true },
	showNavigation: { Desktop: true, Tablet: true, Mobile: false },
	showPagination: { Desktop: true, Tablet: true, Mobile: true },
};

/**
 * Picker thumbnail: a row of four white cards over a phone-width carousel
 * with bullets.
 *
 * @return {Element} SVG.
 */
const ResponsiveGridPreview = () => (
	<svg
		viewBox="0 0 120 90"
		width="120"
		height="90"
		fill="none"
		aria-hidden="true"
	>
		<rect
			x="8"
			y="6"
			width="32"
			height="36"
			rx="4"
			fill="#ffffff"
			stroke="#e2e8f0"
		/>
		<rect x="11" y="9" width="26" height="15" rx="2" fill="#ede9fe" />
		<rect x="11" y="27" width="20" height="3.5" rx="1.75" fill="#0f172a" />
		<rect x="11" y="33.5" width="26" height="5" rx="2" fill="#6d28d9" />
		<rect
			x="44"
			y="6"
			width="32"
			height="36"
			rx="4"
			fill="#ffffff"
			stroke="#e2e8f0"
		/>
		<rect x="47" y="9" width="26" height="15" rx="2" fill="#ede9fe" />
		<rect x="47" y="27" width="20" height="3.5" rx="1.75" fill="#0f172a" />
		<rect x="47" y="33.5" width="26" height="5" rx="2" fill="#6d28d9" />
		<rect
			x="80"
			y="6"
			width="32"
			height="36"
			rx="4"
			fill="#ffffff"
			stroke="#e2e8f0"
		/>
		<rect x="83" y="9" width="26" height="15" rx="2" fill="#ede9fe" />
		<rect x="83" y="27" width="20" height="3.5" rx="1.75" fill="#0f172a" />
		<rect x="83" y="33.5" width="26" height="5" rx="2" fill="#6d28d9" />
		<rect
			x="8"
			y="48"
			width="32"
			height="36"
			rx="4"
			fill="#ffffff"
			stroke="#e2e8f0"
		/>
		<rect x="11" y="51" width="26" height="15" rx="2" fill="#ddd6fe" />
		<rect x="11" y="69" width="20" height="3.5" rx="1.75" fill="#0f172a" />
		<rect x="11" y="75.5" width="26" height="5" rx="2" fill="#6d28d9" />
		<rect
			x="44"
			y="48"
			width="32"
			height="36"
			rx="4"
			fill="#ffffff"
			stroke="#e2e8f0"
		/>
		<rect x="47" y="51" width="26" height="15" rx="2" fill="#ddd6fe" />
		<rect x="47" y="69" width="20" height="3.5" rx="1.75" fill="#0f172a" />
		<rect x="47" y="75.5" width="26" height="5" rx="2" fill="#6d28d9" />
		<rect
			x="80"
			y="48"
			width="32"
			height="36"
			rx="4"
			fill="#ffffff"
			stroke="#e2e8f0"
		/>
		<rect x="83" y="51" width="26" height="15" rx="2" fill="#ddd6fe" />
		<rect x="83" y="69" width="20" height="3.5" rx="1.75" fill="#0f172a" />
		<rect x="83" y="75.5" width="26" height="5" rx="2" fill="#6d28d9" />
	</svg>
);

const presetResponsiveGrid = {
	value: 'responsive-grid',
	label: __( 'Responsive Grid', 'gslider-blocks' ),
	description: __(
		'Classic cards in a grid on desktops that becomes a swipeable carousel with bullets on tablets and phones, and arrows on tablets.',
		'gslider-blocks'
	),
	preview: <ResponsiveGridPreview />,
	styles: responsiveGridStyles,
	attributes: Object.entries( responsiveGridStyles ).map(
		( [ label, value ] ) => ( { label, value } )
	),
};

export default presetResponsiveGrid;
