import { __ } from '@wordpress/i18n';
import { allDevices, baseStyles, box, presetAttributes } from './baseStyles';
import type { Preset, PresetStyles } from './baseStyles';

const dark = '#17212b';
const arrowCorners = box( '8' );
// Wide where the arrows stand.
const barPadding = { top: '21', bottom: '21', left: '20', right: '112' };

/**
 * A large picture with all the others in a column beside it, on a cool gray
 * surface. The text and the arrows share a white bar under the picture. What no
 * setting can say is in `styles/_preset-thumbnails.scss`.
 */
export const thumbnailsStyles: PresetStyles = {
	...baseStyles,
	presetStyle: 'thumbnails',

	carouselEffect: 'fade',
	infiniteLoop: false,
	rewind: true,
	speed: allDevices( 260 ),

	layoutHeight: { Desktop: '600', Tablet: '430', Mobile: '' },
	imageAspectRatio: { Desktop: '', Tablet: '', Mobile: '1/1' },
	imageFit: allDevices( 'cover' ),
	imageNormalClassicColor: '#ffffff',

	showCaption: allDevices( true ),
	imageCaptionPosition: 'below',
	imageCaptionFontSize: allDevices( '16' ),
	imageCaptionFontWeight: '600',
	imageCaptionColor: dark,
	imageCaptionNormalClassicColor: '#ffffff',
	imageCaptionPaddingDesktop: barPadding,
	imageCaptionPaddingTablet: barPadding,
	imageCaptionPaddingMobile: { ...barPadding, left: '14' },

	showPagination: allDevices( false ),
	showThumbnails: allDevices( true ),
	thumbnailPosition: { Desktop: 'left', Tablet: 'left', Mobile: 'below' },
	thumbnailSideWidth: { Desktop: 104, Tablet: 80, Mobile: 72 },
	thumbnailHeight: { Desktop: 72, Tablet: 64, Mobile: 68 },
	thumbnailActiveBorderColor: dark,

	navigationArrowPosition: 'bottom-right',
	navigationArrowPositionRightOffset: allDevices( '10' ),
	navigationArrowPositionRightOffsetUnits: allDevices( 'px' ),
	navigationArrowPositionBottomOffset: allDevices( '10' ),
	navigationArrowPositionBottomOffsetUnits: allDevices( 'px' ),
	// Room for them, if somebody puts them outside.
	navigationArrowPositionOutsidePadding: allDevices( '64' ),
	navigationArrowGap: allDevices( '2' ),
	navigationArrowWidth: allDevices( '44' ),
	navigationArrowHeight: allDevices( '44' ),
	navigationArrowColor: '#ffffff',
	navigationArrowNormalClassicColor: dark,
	navigationArrowHoverClassicColor: '#34414e',
	navigationArrowDesktopBorderRadius: arrowCorners,
	navigationArrowTabletBorderRadius: arrowCorners,
	navigationArrowMobileBorderRadius: arrowCorners,

	globalNormalClassicColor: '#e9edf1',
	globalPaddingDesktop: box( '16' ),
	globalPaddingTablet: box( '16' ),
	globalPaddingMobile: box( '8' ),
	globalBorderRadiusDesktop: box( '16' ),
	globalBorderRadiusTablet: box( '16' ),
	globalBorderRadiusMobile: box( '12' ),
};

/**
 * Picker thumbnail: a column of small pictures, the first with a ring, beside a
 * large one with a white bar and two dark squares.
 *
 * @return SVG.
 */
const ThumbnailsPreview = () => (
	<svg
		viewBox="0 0 120 90"
		width="120"
		height="90"
		fill="none"
		aria-hidden="true"
	>
		<rect x="4" y="5" width="112" height="80" rx="5" fill="#dfe5ea" />
		<g fill="#aab2bc">
			<rect x="9" y="10" width="17" height="15" rx="2" />
			<rect x="9" y="28.5" width="17" height="15" rx="2" />
			<rect x="9" y="47" width="17" height="15" rx="2" />
			<rect x="9" y="65.5" width="17" height="14.5" rx="2" />
		</g>
		<rect
			x="10"
			y="11"
			width="15"
			height="13"
			rx="1.5"
			stroke="#17212b"
			strokeWidth="2"
		/>
		<rect x="30" y="10" width="81" height="56" fill="#c3cad2" />
		<path d="M30 66V54l20-16 16 13 12-9 33 21v3z" fill="#97a1ac" />
		<rect x="30" y="66" width="81" height="14" fill="#ffffff" />
		<rect x="34" y="71.5" width="30" height="3" fill="#17212b" />
		<g fill="#17212b">
			<rect x="90" y="69" width="8" height="8" rx="1.5" />
			<rect x="100" y="69" width="8" height="8" rx="1.5" />
		</g>
	</svg>
);

const presetThumbnails: Preset = {
	value: 'thumbnails',
	label: __( 'Thumbnails', 'gslider-blocks' ),
	description: __(
		'A large picture with all the others standing beside it.',
		'gslider-blocks'
	),
	preview: <ThumbnailsPreview />,
	styles: thumbnailsStyles,
	attributes: presetAttributes( thumbnailsStyles ),
};

export default presetThumbnails;
