/* eslint-disable import/no-unresolved */
import { queryAttributes } from '@Components/query-settings-panel/query-attributes';
import postCarouselGlobalAttributes from '../post-carousel/attributes/globalAttributes';

/**
 * A responsive map with the same value on every device.
 *
 * @param {*} value Value for Desktop, Tablet and Mobile.
 * @return {Object} Attribute definition.
 */
const responsive = ( value ) => ( {
	type: 'object',
	default: { Desktop: value, Tablet: value, Mobile: value },
} );

/**
 * The thirteen typography keys of one element (see AGENTS.md).
 *
 * @param {string} prefix              Attribute prefix.
 * @param {Object} defaults            Defaults of the element.
 * @param {string} defaults.fontSize   Default font size on every device.
 * @param {string} defaults.fontWeight Default font weight.
 * @return {Object} Attribute definitions.
 */
const typography = ( prefix, { fontSize = '', fontWeight = '' } = {} ) => ( {
	[ `${ prefix }FontFamily` ]: { type: 'string', default: '' },
	[ `${ prefix }FontSize` ]: responsive( fontSize ),
	[ `${ prefix }FontSizeUnits` ]: responsive( 'px' ),
	[ `${ prefix }FontWeight` ]: { type: 'string', default: fontWeight },
	[ `${ prefix }FontStyle` ]: { type: 'string', default: '' },
	[ `${ prefix }TextTransform` ]: { type: 'string', default: '' },
	[ `${ prefix }TextDecoration` ]: { type: 'string', default: '' },
	[ `${ prefix }LineHeight` ]: responsive( '' ),
	[ `${ prefix }LineHeightUnits` ]: responsive( 'px' ),
	[ `${ prefix }LetterSpacing` ]: responsive( '' ),
	[ `${ prefix }LetterSpacingUnits` ]: responsive( 'px' ),
	[ `${ prefix }WordSpacing` ]: responsive( '' ),
	[ `${ prefix }WordSpacingUnits` ]: responsive( 'px' ),
} );

/**
 * The eight spacing keys of one element (see AGENTS.md).
 *
 * @param {string} prefix Attribute prefix including the property, e.g. `labelPadding`.
 * @return {Object} Attribute definitions.
 */
const spacing = ( prefix ) => {
	const sides = { top: '', right: '', bottom: '', left: '' };
	return {
		[ `${ prefix }Units` ]: responsive( 'px' ),
		[ `${ prefix }Desktop` ]: { type: 'object', default: { ...sides } },
		[ `${ prefix }DesktopCssStyle` ]: { type: 'string', default: '' },
		[ `${ prefix }Tablet` ]: { type: 'object', default: { ...sides } },
		[ `${ prefix }TabletCssStyle` ]: { type: 'string', default: '' },
		[ `${ prefix }Mobile` ]: { type: 'object', default: { ...sides } },
		[ `${ prefix }MobileCssStyle` ]: { type: 'string', default: '' },
		[ `${ prefix }Link` ]: { type: 'boolean', default: true },
	};
};

/**
 * A color with its normal / hover switcher.
 *
 * @param {string} prefix Attribute prefix.
 * @return {Object} Attribute definitions.
 */
const colors = ( prefix ) => ( {
	[ `${ prefix }ColorSwitcher` ]: { type: 'string', default: 'normal' },
	[ `${ prefix }Color` ]: { type: 'string', default: '' },
	[ `${ prefix }ColorHover` ]: { type: 'string', default: '' },
} );

// The schema markup switch belongs to the Post Carousel.
const { enableSchemaMarkup, ...globalAttributes } =
	postCarouselGlobalAttributes;

const attributes = {
	blockId: { type: 'string', default: '' },
	deviceType: { type: 'string', default: 'Desktop' },
	blockStyle: { type: 'string', default: '' },
	preview: { type: 'boolean', default: false },

	/** Label */
	showLabel: { type: 'boolean', default: true },
	labelText: { type: 'string', default: '' },
	labelColor: { type: 'string', default: '' },
	labelBackgroundColor: { type: 'string', default: '' },
	...typography( 'label', { fontWeight: '700' } ),
	...spacing( 'labelPadding' ),

	/** Headline */
	...typography( 'headline' ),
	...colors( 'headline' ),

	/** Date */
	showDate: { type: 'boolean', default: true },
	...typography( 'date' ),
	...colors( 'date' ),

	/** Playback */
	tickerStyle: { type: 'string', default: 'step' },
	tickerEffect: { type: 'string', default: 'slide' },
	marqueeSpeed: responsive( 60 ),
	typeSpeed: responsive( 50 ),
	autoplay: { type: 'boolean', default: true },
	autoplayDelay: responsive( 4000 ),
	speed: responsive( 600 ),
	pauseOnHover: { type: 'boolean', default: true },
	showPlayPause: { type: 'boolean', default: true },
	showNavigation: { type: 'boolean', default: true },
	allowTouchMove: { type: 'boolean', default: true },
	...colors( 'controls' ),

	...globalAttributes,
	...queryAttributes,
};

export default attributes;
