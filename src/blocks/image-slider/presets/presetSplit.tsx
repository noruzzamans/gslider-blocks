import { __ } from '@wordpress/i18n';
import { allDevices, baseStyles, box, presetAttributes } from './baseStyles';
import type { Preset, PresetStyles } from './baseStyles';

const brick = '#9c3a20';
const noColor = '#00000000';
const square = box( '0' );
const buttonPadding = { top: '13', bottom: '13', left: '24', right: '24' };

/**
 * A picture beside a block of color with a large sentence. The dots are
 * numbers, and the next picture is pulled up over the last one. What no setting
 * can say is in `styles/_preset-split.scss`.
 */
export const splitStyles: PresetStyles = {
	...baseStyles,
	presetStyle: 'split',

	carouselEffect: 'fade',
	infiniteLoop: false,
	rewind: true,
	speed: allDevices( 900 ),

	layoutHeight: { Desktop: '600', Tablet: '480', Mobile: '' },
	imageAspectRatio: { Desktop: '', Tablet: '', Mobile: '1/1' },
	imageFit: allDevices( 'cover' ),
	globalNormalClassicColor: brick,

	// The numbers stand in the room above the text.
	showCaption: allDevices( true ),
	imageCaptionPosition: 'split',
	imageCaptionSplitWidth: { Desktop: 42, Tablet: 46, Mobile: 50 },
	imageCaptionFontSize: { Desktop: '46', Tablet: '34', Mobile: '32' },
	imageCaptionFontWeight: '700',
	imageCaptionLineHeight: { Desktop: '49', Tablet: '36', Mobile: '34' },
	imageCaptionLetterSpacing: {
		Desktop: '-1.2',
		Tablet: '-0.9',
		Mobile: '-0.8',
	},
	imageCaptionNormalClassicColor: brick,
	imageCaptionPaddingDesktop: {
		top: '96',
		bottom: '44',
		left: '48',
		right: '48',
	},
	imageCaptionPaddingTablet: { ...box( '32' ), top: '76' },
	imageCaptionPaddingMobile: {
		top: '76',
		bottom: '28',
		left: '22',
		right: '22',
	},

	enableSlideButtons: true,
	imageButtonFontSize: allDevices( '16' ),
	imageButtonFontWeight: '600',
	// Not the ones of the sentence.
	imageButtonLineHeight: allDevices( '22' ),
	imageButtonLetterSpacing: allDevices( '0' ),
	imageButtonColor: '#5c1f0f',
	imageButtonColorHover: '#5c1f0f',
	imageButtonBgColor: '#ffffff',
	imageButtonBgColorHover: '#ffe3d8',
	imageButtonPaddingDesktop: buttonPadding,
	imageButtonPaddingTablet: buttonPadding,
	imageButtonPaddingMobile: buttonPadding,
	imageButtonBorderRadiusDesktop: square,
	imageButtonBorderRadiusTablet: square,
	imageButtonBorderRadiusMobile: square,

	showNavigation: allDevices( false ),
	paginationPositionType: 'inside',
	// Room for the numbers, if somebody puts them outside.
	paginationOutsideOffset: allDevices( '44' ),
	paginationNormalDotsBgColor: noColor,
	paginationActiveDotsBgColor: noColor,
	paginationNormalDotsWidth: allDevices( '34' ),
	paginationNormalDotsHeight: allDevices( '36' ),
	paginationNormalDotsDesktopBorderRadius: square,
	paginationNormalDotsTabletBorderRadius: square,
	paginationNormalDotsMobileBorderRadius: square,
};

/**
 * Picker thumbnail: a picture beside a block of color with three numbers, two
 * lines of text and a button.
 *
 * @return SVG.
 */
const SplitPreview = () => (
	<svg
		viewBox="0 0 120 90"
		width="120"
		height="90"
		fill="none"
		aria-hidden="true"
	>
		<rect x="4" y="12" width="64" height="66" fill="#d5dae0" />
		<path d="M4 78V60l18-16 14 12 10-8 22 18v12z" fill="#aab2bc" />
		<rect x="68" y="12" width="48" height="66" fill="#9c3a20" />
		<g fill="#ffffff">
			<path d="M75.5 19h1.5v5h-1.5v-3.5h-1v-1z" />
			<path d="M81 19h3.5v3H82.5v1h2v1H81v-3h2v-1h-2zM88 19h3.5v5H88v-1h2v-1h-1.5v-1H90v-1h-2z" />
			<rect x="73" y="26" width="5" height="1.5" />
			<rect x="74" y="48" width="34" height="5" />
			<rect x="74" y="56" width="24" height="5" />
			<rect x="74" y="66" width="16" height="6" />
		</g>
	</svg>
);

const presetSplit: Preset = {
	value: 'split',
	label: __( 'Split', 'gslider-blocks' ),
	description: __(
		'A picture on one side, a block of color with a large sentence on the other.',
		'gslider-blocks'
	),
	preview: <SplitPreview />,
	styles: splitStyles,
	attributes: presetAttributes( splitStyles ),
};

export default presetSplit;
