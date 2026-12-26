import type { ImageSliderAttributes, Responsive } from '../types';

/**
 * The same value for Desktop, Tablet and Mobile.
 *
 * @param value Value.
 * @return Responsive value.
 */
export const allDevices = < Value >( value: Value ): Responsive< Value > => ( {
	Desktop: value,
	Tablet: value,
	Mobile: value,
} );

/**
 * A spacing box with the same value on every side. The sides are in the order
 * of the attribute defaults: a post leaves out a value only when it reads the
 * same as the default.
 *
 * @param value Value in the units of the box.
 * @return Spacing box.
 */
export const box = ( value: string ) => ( {
	top: value,
	bottom: value,
	left: value,
	right: value,
} );

/** An empty spacing box: the theme or the stylesheet decides. */
export const emptyBox = box( '' );

/**
 * The values the presets start from: those of a new slider. Every preset sets
 * exactly these keys and its slug, so one preset after another leaves nothing
 * of the first behind.
 *
 * - A switch that changes the layout, or that puts something in place of a
 *   value here, is in the list as soon as the block has it.
 * - A setting that shows only while such a switch is on is added by the first
 *   preset that needs it.
 * - Each value is the default of its attribute, also in its type.
 * - No key ends in `CssStyle`: the picker writes those strings itself.
 */
export const baseStyles = {
	/* Layout */
	carouselMode: 'carousel',
	carouselDirection: 'horizontal',
	carouselPerColumn: allDevices( 1 ),
	carouselPerColumnGap: allDevices( 0 ),
	carouselRows: allDevices( 1 ),
	carouselAutoWidth: allDevices( false ),
	centeredSlides: false,
	centerFewSlides: false,
	slidesPerStep: allDevices( 1 ),

	/* Movement */
	carouselEffect: 'slide',
	kenBurnsEffect: 'none',
	infiniteLoop: true,
	allowTouchMove: true,
	freeMode: false,
	autoplay: false,
	autoplayDelay: allDevices( 1000 ),
	speed: allDevices( 800 ),
	pauseOnHover: false,
	stopOnLastSlide: false,
	reverseDirection: false,
	keyboardNavigation: false,

	/* What shows. The texts, links and buttons of the slides stay stored. */
	showCaption: allDevices( false ),
	enableSlideButtons: false,
	showImageOverlay: allDevices( false ),
	enableLightbox: allDevices( false ),
	showNavigation: allDevices( true ),
	showPagination: allDevices( true ),
	showThumbnails: allDevices( false ),

	/* Dots, numbers and progress bar */
	paginationType: 'bullets',
	dynamicBullets: false,
	paginationPositionType: 'outside',
	paginationProgressbarPosition: allDevices( '' ),
	paginationProgressbarPositionUnits: allDevices( '%' ),
	paginationFractionColor: '',

	/* Arrows */
	navigationArrowPositionType: 'inside',
	navigationArrowPosition: 'center',
	navigationArrowColor: '#333333',
	navigationArrowNormalBackgroundType: 'classic',
	navigationArrowNormalClassicColor: '#d2d2d2c7',
	navigationArrowHoverBackgroundType: 'classic',
	navigationArrowHoverClassicColor: '#787878b8',
	navigationArrowBorder: 'none',

	/* Slide */
	layoutHeight: allDevices( '' ),
	layoutHeightUnits: allDevices( 'px' ),
	verticalAlign: allDevices( 'center' ),
	imageAspectRatio: allDevices( '' ),
	imageFit: allDevices( '' ),
	imageMaxWidth: allDevices( '' ),
	imageMaxWidthUnits: allDevices( '%' ),
	imagePaddingUnits: allDevices( 'px' ),
	imagePaddingDesktop: emptyBox,
	imagePaddingTablet: emptyBox,
	imagePaddingMobile: emptyBox,
	imageNormalBackgroundType: 'classic',
	imageNormalClassicColor: '',
	imageBorder: 'none',
	imageBorderRadiusUnits: allDevices( 'px' ),
	imageBorderRadiusDesktop: emptyBox,
	imageBorderRadiusTablet: emptyBox,
	imageBorderRadiusMobile: emptyBox,
	imageBoxShadowValues: [],
	imageBoxShadowCssValue: '',

	/* Caption */
	imageCaptionPosition: '',
	imageCaptionGradient: false,
	imageCaptionColor: '#ffffff',
	imageCaptionNormalBackgroundType: 'classic',
	imageCaptionNormalClassicColor: '#00000075',
	imageCaptionBorder: 'none',
	imageCaptionFontSize: allDevices( '' ),
	imageCaptionFontSizeUnits: allDevices( 'px' ),
	imageCaptionFontWeight: '',
	imageCaptionPaddingUnits: allDevices( 'px' ),
	imageCaptionPaddingDesktop: emptyBox,
	imageCaptionPaddingTablet: emptyBox,
	imageCaptionPaddingMobile: emptyBox,

	/* Around the slider */
	globalNormalBackgroundType: 'classic',
	globalNormalClassicColor: '',
	globalNormalBackgroundImageUrl: allDevices( '' ),
	globalBorder: 'none',
	globalPaddingUnits: allDevices( 'px' ),
	globalPaddingDesktop: emptyBox,
	globalPaddingTablet: emptyBox,
	globalPaddingMobile: emptyBox,
} satisfies Partial< ImageSliderAttributes >;

/** The keys of a preset, all of them, with the slug. */
export type PresetStyles = Pick<
	ImageSliderAttributes,
	keyof typeof baseStyles | 'presetStyle'
>;

/** What the picker shows, and the values it sets. */
export interface Preset {
	value: string;
	label: string;
	description: string;
	preview: JSX.Element;
	isDefault?: boolean;
	styles: PresetStyles;
	/** The same values, as the picker reads them. */
	attributes: { label: string; value: unknown }[];
}

/**
 * The values of a preset, as the picker reads them.
 *
 * @param styles Values of the preset.
 * @return One entry per attribute.
 */
export const presetAttributes = ( styles: PresetStyles ) =>
	Object.entries( styles ).map( ( [ label, value ] ) => ( {
		label,
		value,
	} ) );
