/**
 * Attribute sets for the tests that freeze what the Image Slider generates.
 *
 * In a sentinel set each value names its attribute, and its device as `d-`,
 * `t-` or `m-`. So a rule that reads another attribute, or the tablet value in
 * the mobile part, gives another text.
 *
 * A new option adds a case of its own. The frozen files of the cases that are
 * here stay as they are.
 */

/**
 * Internal dependencies
 */
import definitions from '../../attributes';

const DEVICES = [ 'Desktop', 'Tablet', 'Mobile' ];

const BLOCK_ID = 'gslider-image-slider-test0001';

/**
 * A set with one value for every attribute.
 *
 * @param {Function} valueOf Gets the name and the definition of an attribute.
 * @return {Object} Attributes.
 */
const setOf = ( valueOf ) => ( {
	...Object.fromEntries(
		Object.entries( definitions ).map( ( [ name, definition ] ) => [
			name,
			valueOf( name, definition ),
		] )
	),
	blockId: BLOCK_ID,
} );

const hasDevices = ( { type, default: value } ) =>
	type === 'object' && DEVICES.every( ( device ) => device in value );

const perDevice = ( valueOf ) =>
	Object.fromEntries(
		DEVICES.map( ( device ) => [ device, valueOf( device ) ] )
	);

const defaults = setOf( ( name, definition ) => definition.default );

const sentinel = {
	...setOf( ( name, definition ) => {
		if ( definition.type === 'string' ) {
			return `s-${ name }`;
		}
		if ( definition.type === 'boolean' ) {
			return true;
		}
		if ( hasDevices( definition ) ) {
			return perDevice(
				( device ) => `${ device[ 0 ].toLowerCase() }-${ name }`
			);
		}
		return definition.default;
	} ),
	// The style code multiplies these by 100, so a name would print NaN.
	globalNormalBackgroundImagePosition: {
		Desktop: { x: 0.11, y: 0.12 },
		Tablet: { x: 0.21, y: 0.22 },
		Mobile: { x: 0.31, y: 0.32 },
	},
	globalHoverBackgroundImagePosition: {
		Desktop: { x: 0.41, y: 0.42 },
		Tablet: { x: 0.51, y: 0.52 },
		Mobile: { x: 0.61, y: 0.62 },
	},
};

/** Nothing is set, as after clearing every field. */
const empty = setOf( ( name, definition ) => {
	if ( definition.type === 'string' ) {
		return '';
	}
	if ( definition.type === 'boolean' ) {
		return false;
	}
	return hasDevices( definition )
		? perDevice( () => '' )
		: definition.default;
} );

/**
 * The sentinel set with other values.
 *
 * @param {string} name    Name of the case and of its frozen file.
 * @param {Object} changes Attributes that differ.
 * @return {Object} The case.
 */
const variant = ( name, changes ) => ( {
	name,
	attributes: { ...sentinel, ...changes },
} );

/**
 * One case for each value of an attribute.
 *
 * @param {string}   attribute Name of the attribute.
 * @param {string[]} values    Its values.
 * @return {Object[]} The cases.
 */
const variantsOf = ( attribute, values ) =>
	values.map( ( value ) =>
		variant( `${ attribute }-${ value }`, { [ attribute ]: value } )
	);

/** The arrow positions with offsets of their own. */
const CORNERS_AND_EDGES = [
	'top-left',
	'top-center',
	'top-right',
	'bottom-left',
	'bottom-center',
	'bottom-right',
];

/** The parts of the slider that have a background, for each state. */
const BACKGROUNDS = [
	'globalNormal',
	'globalHover',
	'imageNormal',
	'imageHover',
	'imageCaptionNormal',
	'imageCaptionHover',
	'navigationArrowNormal',
	'navigationArrowHover',
];

/**
 * Attributes of all backgrounds at once.
 *
 * @param {Object} values Values by the end of the attribute name.
 * @return {Object} Attributes.
 */
const everyBackground = ( values ) =>
	Object.fromEntries(
		BACKGROUNDS.flatMap( ( prefix ) =>
			Object.entries( values ).map( ( [ end, value ] ) => [
				prefix + end,
				value,
			] )
		)
	);

const onDevices = ( ...devices ) =>
	perDevice( ( device ) => devices.includes( device ) );

/**
 * The sentinel values of one attribute on some devices, nothing on the others.
 *
 * @param {string}    name    Name of the attribute.
 * @param {...string} devices Devices that keep their value.
 * @return {Object} Values by device.
 */
const only = ( name, ...devices ) =>
	perDevice( ( device ) =>
		devices.includes( device ) ? sentinel[ name ][ device ] : ''
	);

/**
 * Every value that belongs to a device, on one device alone. Some attributes
 * hold a value for each device, others have the device in their name.
 *
 * @param {string} device The device that keeps its values.
 * @return {Object} Attributes.
 */
const onlyOn = ( device ) =>
	Object.fromEntries(
		Object.entries( definitions ).flatMap( ( [ name, definition ] ) => {
			if ( hasDevices( definition ) ) {
				return [ [ name, only( name, device ) ] ];
			}
			const isOfAnother =
				definition.type === 'string' &&
				DEVICES.some(
					( other ) => other !== device && name.includes( other )
				);
			return isOfAnother ? [ [ name, '' ] ] : [];
		} )
	);

const backgroundImagesOn = ( ...devices ) => ( {
	globalNormalBackgroundImageUrl: only(
		'globalNormalBackgroundImageUrl',
		...devices
	),
	globalHoverBackgroundImageUrl: only(
		'globalHoverBackgroundImageUrl',
		...devices
	),
} );

export default [
	{ name: 'defaults', attributes: defaults },
	{ name: 'sentinel', attributes: sentinel },

	...variantsOf( 'navigationArrowPosition', [
		'center',
		...CORNERS_AND_EDGES,
	] ),
	...variantsOf( 'paginationPositionType', [ 'inside', 'outside' ] ),
	...variantsOf( 'paginationType', [ 'bullets', 'fraction', 'progressbar' ] ),
	...variantsOf( 'imageLinkHoverEffect', [
		'none',
		'opacity',
		'scale',
		'both',
		'move-up',
		'grayscale',
	] ),
	// Without a gradient all eight take the same path, so one case will do.
	variant(
		'backgroundTypes-classic',
		everyBackground( { BackgroundType: 'classic' } )
	),
	// Its own switch is the only one that is on.
	...BACKGROUNDS.map( ( prefix ) =>
		variant( `${ prefix }BackgroundType-gradient`, {
			...everyBackground( { CustomGradientSwitcher: false } ),
			[ `${ prefix }BackgroundType` ]: 'gradient',
			[ `${ prefix }CustomGradientSwitcher` ]: true,
		} )
	),

	// What a gradient falls back to: the picked one, the colour, nothing.
	variant(
		'gradient-picked',
		everyBackground( {
			BackgroundType: 'gradient',
			CustomGradientSwitcher: false,
		} )
	),
	variant(
		'gradient-custom-empty',
		everyBackground( {
			BackgroundType: 'gradient',
			CustomGradientInputValue: '',
		} )
	),
	variant(
		'gradient-colour',
		everyBackground( {
			BackgroundType: 'gradient',
			CustomGradientSwitcher: false,
			GradientColor: '',
		} )
	),
	variant(
		'gradient-nothing',
		everyBackground( {
			BackgroundType: 'gradient',
			CustomGradientSwitcher: false,
			GradientColor: '',
			ClassicColor: '',
		} )
	),

	{
		name: 'booleans-off',
		attributes: {
			...sentinel,
			...Object.fromEntries(
				Object.entries( definitions )
					.filter( ( [ , { type } ] ) => type === 'boolean' )
					.map( ( [ name ] ) => [ name, false ] )
			),
			// These hold a boolean for each device.
			showCaption: onDevices(),
			showNavigation: onDevices(),
			showPagination: onDevices(),
			enableLightbox: onDevices(),
		},
	},

	// These show a condition that asks for another device than the rule prints.
	...DEVICES.flatMap( ( device ) => [
		variant( `only-${ device.toLowerCase() }`, onlyOn( device ) ),
		...CORNERS_AND_EDGES.map( ( position ) =>
			variant( `only-${ device.toLowerCase() }-${ position }`, {
				...onlyOn( device ),
				navigationArrowPosition: position,
			} )
		),
	] ),

	// And this one a condition that asks for the unit instead of the value.
	variant(
		'no-units',
		Object.fromEntries(
			Object.entries( definitions )
				.filter(
					( [ name, definition ] ) =>
						name.endsWith( 'Units' ) && hasDevices( definition )
				)
				.map( ( [ name ] ) => [ name, only( name ) ] )
		)
	),

	variant( 'background-image-desktop', backgroundImagesOn( 'Desktop' ) ),
	variant( 'background-image-tablet', backgroundImagesOn( 'Tablet' ) ),

	// An image with nothing else set gets the middle as its position.
	variant( 'background-image-plain', {
		globalNormalBackgroundImagePosition: perDevice( () => undefined ),
		globalNormalBackgroundImageAttachment: perDevice( () => '' ),
		globalNormalBackgroundImageRepeat: perDevice( () => '' ),
		globalNormalBackgroundImageSize: perDevice( () => '' ),
		globalHoverBackgroundImagePosition: perDevice( () => undefined ),
		globalHoverBackgroundImageAttachment: perDevice( () => '' ),
		globalHoverBackgroundImageRepeat: perDevice( () => '' ),
		globalHoverBackgroundImageSize: perDevice( () => '' ),
	} ),

	// Below the slider: a smaller screen takes the offset of a larger one, and
	// no room when only the larger one shows the pagination.
	variant( 'pagination-outside-desktop', {
		paginationPositionType: 'outside',
		paginationOutsideOffset: only( 'paginationOutsideOffset', 'Desktop' ),
		paginationOutsideOffsetUnits: only( 'paginationOutsideOffsetUnits' ),
		showPagination: onDevices( 'Desktop' ),
	} ),
	variant( 'pagination-outside-tablet', {
		paginationPositionType: 'outside',
		paginationOutsideOffset: only( 'paginationOutsideOffset', 'Tablet' ),
		showPagination: onDevices( 'Tablet' ),
	} ),
	...[ 'Desktop', 'Tablet' ].map( ( device ) =>
		variant( `pagination-outside-offset-${ device.toLowerCase() }`, {
			paginationPositionType: 'outside',
			paginationOutsideOffset: only( 'paginationOutsideOffset', device ),
		} )
	),
	variant( 'pagination-outside-no-offset', {
		paginationPositionType: 'outside',
		paginationOutsideOffset: only( 'paginationOutsideOffset' ),
	} ),

	{ name: 'empty', attributes: empty },
	...CORNERS_AND_EDGES.map( ( position ) => ( {
		name: `empty-arrows-${ position }`,
		attributes: { ...empty, navigationArrowPosition: position },
	} ) ),
	{
		name: 'empty-progressbar',
		attributes: { ...empty, paginationType: 'progressbar' },
	},
	{
		name: 'empty-pagination-outside',
		attributes: { ...empty, paginationPositionType: 'outside' },
	},
];
