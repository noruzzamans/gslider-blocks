/**
 * Builders for the standard attribute key sets of one element (AGENTS.md):
 * typography, spacing, a normal / hover colour, a background, a border and
 * a box shadow. The keys and defaults match the ones Post Carousel writes out
 * by hand, so the shared inspector controls (`@Carousel/inspector/sharedControls`)
 * and style helpers (`@Carousel/styling/styleHelpers`) read them by prefix.
 */

const SIDES = { top: '', right: '', bottom: '', left: '' };

/**
 * A responsive map with the same value on every device.
 *
 * @param {*} value Value for Desktop, Tablet and Mobile.
 * @return {Object} Attribute definition.
 */
export const responsive = ( value ) => ( {
	type: 'object',
	default: { Desktop: value, Tablet: value, Mobile: value },
} );

/**
 * The thirteen typography keys of one element.
 *
 * @param {string} prefix Attribute prefix, such as `productName`.
 * @return {Object} Attribute definitions.
 */
export const typographyAttributes = ( prefix ) => ( {
	[ `${ prefix }FontFamily` ]: { type: 'string', default: '' },
	[ `${ prefix }FontSize` ]: responsive( '' ),
	[ `${ prefix }FontSizeUnits` ]: responsive( 'px' ),
	[ `${ prefix }FontWeight` ]: { type: 'string', default: '' },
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
 * The eight spacing keys of one property, in `spacingKeys( prefix, suffix, true )` order.
 *
 * @param {string} prefix Attribute prefix, such as `productCard`.
 * @param {string} suffix Property, such as `Padding` or `BorderRadius`.
 * @return {Object} Attribute definitions.
 */
export const spacingAttributes = ( prefix, suffix ) => ( {
	[ `${ prefix }${ suffix }Units` ]: responsive( 'px' ),
	[ `${ prefix }${ suffix }Desktop` ]: {
		type: 'object',
		default: { ...SIDES },
	},
	[ `${ prefix }${ suffix }DesktopCssStyle` ]: {
		type: 'string',
		default: '',
	},
	[ `${ prefix }${ suffix }Tablet` ]: {
		type: 'object',
		default: { ...SIDES },
	},
	[ `${ prefix }${ suffix }TabletCssStyle` ]: { type: 'string', default: '' },
	[ `${ prefix }${ suffix }Mobile` ]: {
		type: 'object',
		default: { ...SIDES },
	},
	[ `${ prefix }${ suffix }MobileCssStyle` ]: { type: 'string', default: '' },
	[ `${ prefix }${ suffix }Link` ]: { type: 'boolean', default: true },
} );

/**
 * A colour with its normal / hover switcher.
 *
 * @param {string} prefix Attribute prefix.
 * @return {Object} Attribute definitions.
 */
export const colorAttributes = ( prefix ) => ( {
	[ `${ prefix }ColorSwitcher` ]: { type: 'string', default: 'normal' },
	[ `${ prefix }Color` ]: { type: 'string', default: '' },
	[ `${ prefix }ColorHover` ]: { type: 'string', default: '' },
} );

/**
 * A normal and a hover background (colour or gradient), for BoundBackgroundControl.
 *
 * @param {string} prefix Attribute prefix.
 * @return {Object} Attribute definitions.
 */
export const backgroundAttributes = ( prefix ) =>
	[ 'Normal', 'Hover' ].reduce(
		( set, state ) => ( {
			...set,
			[ `${ prefix }${ state }BackgroundType` ]: {
				type: 'string',
				default: 'classic',
			},
			[ `${ prefix }${ state }ClassicColor` ]: {
				type: 'string',
				default: '',
			},
			[ `${ prefix }${ state }GradientColor` ]: {
				type: 'string',
				default: '',
			},
			[ `${ prefix }${ state }CustomGradientSwitcher` ]: {
				type: 'boolean',
				default: false,
			},
			[ `${ prefix }${ state }CustomGradientInputValue` ]: {
				type: 'string',
				default: '',
			},
		} ),
		{}
	);

/**
 * Border style, colours, widths and radius, for BoundBorderGroup.
 *
 * @param {string} prefix Attribute prefix.
 * @return {Object} Attribute definitions.
 */
export const borderAttributes = ( prefix ) => ( {
	[ `${ prefix }Border` ]: { type: 'string', default: 'none' },
	[ `${ prefix }BorderColorSwitcher` ]: { type: 'string', default: 'normal' },
	[ `${ prefix }BorderColor` ]: { type: 'string', default: '' },
	[ `${ prefix }BorderHoverColor` ]: { type: 'string', default: '' },
	...spacingAttributes( prefix, 'Border' ),
	...spacingAttributes( prefix, 'BorderRadius' ),
} );

/**
 * A normal and a hover box shadow, for BoundBoxShadowControl.
 *
 * @param {string} prefix Attribute prefix.
 * @return {Object} Attribute definitions.
 */
export const boxShadowAttributes = ( prefix ) => ( {
	[ `${ prefix }BoxShadowValuesSwitcher` ]: {
		type: 'string',
		default: 'normal',
	},
	[ `${ prefix }BoxShadowValues` ]: { type: 'array', default: [] },
	[ `${ prefix }BoxShadowCssValue` ]: { type: 'string', default: '' },
	[ `${ prefix }BoxShadowHoverValues` ]: { type: 'array', default: [] },
	[ `${ prefix }BoxShadowHoverCssValue` ]: { type: 'string', default: '' },
} );
