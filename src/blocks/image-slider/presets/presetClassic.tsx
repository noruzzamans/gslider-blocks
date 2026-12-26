import { __ } from '@wordpress/i18n';
import { allDevices, baseStyles, box, presetAttributes } from './baseStyles';
import type { Preset, PresetStyles } from './baseStyles';

const imageCorners = box( '6' );
const captionPadding = { ...box( '0' ), top: '14' };

/**
 * Three pictures in a row with their text below. No color is set: the text, the
 * line and the arrows take the one of the page. What no setting can say is in
 * `styles/_preset-classic.scss`.
 */
export const classicStyles: PresetStyles = {
	...baseStyles,
	presetStyle: 'classic',

	carouselPerColumn: { Desktop: 3, Tablet: 2, Mobile: 1.2 },
	carouselPerColumnGap: { Desktop: 28, Tablet: 22, Mobile: 14 },
	infiniteLoop: false,
	centerFewSlides: true,
	speed: allDevices( 500 ),

	imageAspectRatio: allDevices( '4/3' ),
	imageFit: allDevices( 'cover' ),
	imageBorderRadiusDesktop: imageCorners,
	imageBorderRadiusTablet: imageCorners,
	imageBorderRadiusMobile: imageCorners,
	imageLinkHoverEffect: 'scale',
	imageLinkHoverScale: allDevices( 1.05 ),
	imageLinkTransitionDuration: allDevices( 500 ),

	showCaption: allDevices( true ),
	imageCaptionPosition: 'below',
	imageCaptionFontSize: { Desktop: '17', Tablet: '17', Mobile: '16' },
	imageCaptionFontWeight: '500',
	imageCaptionColor: '',
	imageCaptionNormalClassicColor: '#00000000',
	imageCaptionPaddingDesktop: captionPadding,
	imageCaptionPaddingTablet: captionPadding,
	imageCaptionPaddingMobile: captionPadding,

	// One bar below the row: the line at the left, the arrows at the right.
	navigationArrowPositionType: 'outside',
	navigationArrowPosition: 'bottom-right',
	navigationArrowPositionOutsidePadding: allDevices( '68' ),
	navigationArrowGap: allDevices( '8' ),
	navigationArrowWidth: allDevices( '44' ),
	navigationArrowHeight: allDevices( '44' ),
	navigationArrowColor: '',
	navigationArrowNormalClassicColor: '',
	navigationArrowHoverClassicColor: '',
	paginationType: 'progressbar',
	paginationProgressbarHeight: allDevices( '2' ),
	paginationOutsideOffset: allDevices( '0' ),
};

/**
 * Picker thumbnail: three pictures with a line of text below each, and the bar
 * with the progress line and two arrows.
 *
 * @return SVG.
 */
const ClassicPreview = () => (
	<svg
		viewBox="0 0 120 90"
		width="120"
		height="90"
		fill="none"
		aria-hidden="true"
	>
		<g fill="#c5ccd5">
			<rect x="8" y="16" width="32" height="24" rx="2" />
			<rect x="44" y="16" width="32" height="24" rx="2" />
			<rect x="80" y="16" width="32" height="24" rx="2" />
		</g>
		<g fill="#5b626b">
			<rect x="8" y="45" width="22" height="3" rx="1.5" />
			<rect x="44" y="45" width="26" height="3" rx="1.5" />
			<rect x="80" y="45" width="18" height="3" rx="1.5" />
		</g>
		<rect x="8" y="67" width="76" height="1.5" fill="#dfe4ea" />
		<rect x="8" y="67" width="25" height="1.5" fill="#15171a" />
		<g stroke="#8b929b">
			<circle cx="95" cy="67.75" r="4.5" />
			<circle cx="107" cy="67.75" r="4.5" />
		</g>
	</svg>
);

const presetClassic: Preset = {
	value: 'classic',
	label: __( 'Classic', 'gslider-blocks' ),
	description: __(
		'Three pictures in a row with their text below, in the colors of your theme.',
		'gslider-blocks'
	),
	preview: <ClassicPreview />,
	styles: classicStyles,
	attributes: presetAttributes( classicStyles ),
};

export default presetClassic;
