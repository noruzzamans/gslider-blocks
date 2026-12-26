import { __ } from '@wordpress/i18n';
import { allDevices, baseStyles, box, presetAttributes } from './baseStyles';
import type { Preset, PresetStyles } from './baseStyles';

const black = '#0b0b0b';
const square = box( '0' );
const captionPadding = { top: '10', bottom: '10', left: '12', right: '12' };

/**
 * Two rows of square pictures in black and white, almost touching, that turn
 * like the pages of a book. What no setting can say is in
 * `styles/_preset-gallery-grid.scss`, and the page with few pictures in
 * `pageFill.ts`.
 */
export const galleryGridStyles: PresetStyles = {
	...baseStyles,
	presetStyle: 'gallery-grid',

	carouselPerColumn: { Desktop: 4, Tablet: 3, Mobile: 2 },
	carouselPerColumnGap: allDevices( 4 ),
	carouselRows: allDevices( 2 ),
	// A whole page.
	slidesPerStep: allDevices( 0 ),
	infiniteLoop: false,
	speed: allDevices( 700 ),

	imageAspectRatio: allDevices( '1/1' ),
	imageFit: allDevices( 'cover' ),
	imageLinkHoverEffect: 'grayscale',
	imageLinkTransitionDuration: allDevices( 350 ),
	enableLightbox: allDevices( true ),

	showCaption: allDevices( true ),
	imageCaptionPosition: 'hover',
	imageCaptionFontSize: allDevices( '14' ),
	imageCaptionFontWeight: '600',
	imageCaptionNormalClassicColor: black,
	imageCaptionPaddingDesktop: captionPadding,
	imageCaptionPaddingTablet: captionPadding,
	imageCaptionPaddingMobile: captionPadding,

	navigationArrowPositionType: 'outside',
	navigationArrowPosition: 'bottom-right',
	navigationArrowPositionOutsidePadding: {
		Desktop: '84',
		Tablet: '84',
		Mobile: '70',
	},
	navigationArrowGap: allDevices( '1' ),
	navigationArrowWidth: { Desktop: '64', Tablet: '64', Mobile: '56' },
	navigationArrowHeight: { Desktop: '64', Tablet: '64', Mobile: '56' },
	navigationArrowColor: '#ffffff',
	navigationArrowNormalClassicColor: black,
	navigationArrowHoverClassicColor: '#d3261a',
	navigationArrowDesktopBorderRadius: square,
	navigationArrowTabletBorderRadius: square,
	navigationArrowMobileBorderRadius: square,

	autoplayProgressColor: '#d3261a',

	paginationType: 'fraction',
	paginationOutsideOffset: allDevices( '0' ),
	paginationFractionFontSize: { Desktop: '44', Tablet: '44', Mobile: '34' },
	paginationFractionFontWeight: '800',
	paginationFractionLetterSpacing: {
		Desktop: '-1.8',
		Tablet: '-1.8',
		Mobile: '-1.4',
	},
	paginationActiveDotsBgColor: black,
	paginationProgressbarBGColor: '#d4d4d4',
	paginationProgressbarBGActiveColor: black,
};

/**
 * Picker thumbnail: two rows of four gray squares, one of them in color, with
 * the number of the page and two black arrows below.
 *
 * @return SVG.
 */
const GalleryGridPreview = () => (
	<svg
		viewBox="0 0 120 90"
		width="120"
		height="90"
		fill="none"
		aria-hidden="true"
	>
		<path
			d="M4 8h27v27H4zM60.7 8h27v27h-27zM32.3 36.3h27v27h-27zM89 36.3h27v27H89z"
			fill="#bdbdbd"
		/>
		<path
			d="M89 8h27v27H89zM4 36.3h27v27H4zM60.7 36.3h27v27h-27z"
			fill="#8f8f8f"
		/>
		<rect x="32.3" y="8" width="27" height="27" fill="#e08a3c" />
		<path d="M32.3 35v-8l8-7 7 6 5-4 7 6v7z" fill="#a4532a" />
		<path
			d="M6.5 71h3v12h-3v-9h-2v-2zM17 70h2.5l-4 14H13zM22 71h8v7h-5v2.5h5V83h-8v-7h5v-2.5h-5z"
			fill="#0b0b0b"
		/>
		<path d="M89 69h13v15H89zM103 69h13v15h-13z" fill="#0b0b0b" />
		<g stroke="#ffffff" strokeWidth="1.5">
			<path d="m97 73.5-3 3 3 3" />
			<path d="m108 73.5 3 3-3 3" />
		</g>
	</svg>
);

const presetGalleryGrid: Preset = {
	value: 'gallery-grid',
	label: __( 'Gallery Grid', 'gslider-blocks' ),
	description: __(
		'Two rows of black and white squares that turn page by page.',
		'gslider-blocks'
	),
	preview: <GalleryGridPreview />,
	styles: galleryGridStyles,
	attributes: presetAttributes( galleryGridStyles ),
};

export default presetGalleryGrid;
