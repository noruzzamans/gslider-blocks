/* eslint-disable import/no-unresolved */
import { __ } from '@wordpress/i18n';
import { PanelBody } from '@wordpress/components';
import ColorControl from '@Components/color-control';
import SwitcherControl from '@Components/switcher-control';
import InputControls from '@Components/input-control';
import Select2Control from '@Components/select2-control';
import {
	spacingKeys,
	BoundSpacingControl,
	BoundTypographyControl,
	BoundColorSwitcherControl,
} from '@Carousel/inspector/sharedControls';

/** Sale badge corners; left and right mirror on right-to-left sites. */
const BADGE_POSITIONS = [
	{ label: __( 'Theme Default', 'gslider-blocks' ), value: '' },
	{ label: __( 'Top Left', 'gslider-blocks' ), value: 'top-left' },
	{ label: __( 'Top Right', 'gslider-blocks' ), value: 'top-right' },
	{ label: __( 'Bottom Left', 'gslider-blocks' ), value: 'bottom-left' },
	{ label: __( 'Bottom Right', 'gslider-blocks' ), value: 'bottom-right' },
];

/** Sale badge shapes. */
const BADGE_SHAPES = [
	{ label: __( 'Theme Default', 'gslider-blocks' ), value: '' },
	{ label: __( 'Pill', 'gslider-blocks' ), value: 'pill' },
	{ label: __( 'Square', 'gslider-blocks' ), value: 'square' },
	{ label: __( 'Circle', 'gslider-blocks' ), value: 'circle' },
	{ label: __( 'Ribbon', 'gslider-blocks' ), value: 'ribbon' },
];

/**
 * Shared props of the text style panels.
 *
 * @typedef {Object} StylePanelProps
 * @property {Object}   attributes    Current block attributes.
 * @property {Function} setAttributes Block attribute setter callback.
 * @property {string}   deviceType    Active responsive viewport.
 * @property {boolean}  isOpen        Whether panel is expanded.
 * @property {Function} onToggle      Panel toggle callback.
 */

/**
 * Style panel for the product name: typography and normal / hover colour.
 *
 * @param {StylePanelProps} props Component properties.
 * @return {Element} Name style panel element.
 */
export const NameStylePanel = ( {
	attributes,
	setAttributes,
	deviceType,
	isOpen,
	onToggle,
} ) => (
	<PanelBody
		title={ __( 'Product Name', 'gslider-blocks' ) }
		opened={ isOpen }
		onToggle={ onToggle }
	>
		<BoundTypographyControl
			prefix="productName"
			deviceType={ deviceType }
			attributes={ attributes }
			setAttributes={ setAttributes }
		/>
		<BoundColorSwitcherControl
			label={ __( 'Color', 'gslider-blocks' ) }
			attributes={ attributes }
			setAttributes={ setAttributes }
			switcherKey="productNameColorSwitcher"
			normalKey="productNameColor"
			hoverKey="productNameColorHover"
			defaultColor=""
		/>
	</PanelBody>
);

/**
 * Style panel for the price: typography, price colour and the colour of the
 * crossed-out regular price.
 *
 * @param {StylePanelProps} props Component properties.
 * @return {Element} Price style panel element.
 */
export const PriceStylePanel = ( {
	attributes,
	setAttributes,
	deviceType,
	isOpen,
	onToggle,
} ) => (
	<PanelBody
		title={ __( 'Price', 'gslider-blocks' ) }
		opened={ isOpen }
		onToggle={ onToggle }
	>
		<BoundTypographyControl
			prefix="productPrice"
			deviceType={ deviceType }
			attributes={ attributes }
			setAttributes={ setAttributes }
		/>
		<ColorControl
			label={ __( 'Price Color', 'gslider-blocks' ) }
			color={ attributes.productPriceColor }
			onChangeColor={ ( value ) =>
				setAttributes( { productPriceColor: value } )
			}
			defaultColor=""
		/>
		<ColorControl
			label={ __( 'Regular Price Color (On Sale)', 'gslider-blocks' ) }
			color={ attributes.productRegularPriceColor }
			onChangeColor={ ( value ) =>
				setAttributes( { productRegularPriceColor: value } )
			}
			defaultColor=""
		/>
	</PanelBody>
);

/**
 * Style panel for the sale badge: text and background colour, and radius.
 *
 * @param {StylePanelProps} props Component properties.
 * @return {Element} Sale badge style panel element.
 */
export const SaleBadgeStylePanel = ( {
	attributes,
	setAttributes,
	deviceType,
	isOpen,
	onToggle,
} ) => (
	<PanelBody
		title={ __( 'Sale Badge', 'gslider-blocks' ) }
		opened={ isOpen }
		onToggle={ onToggle }
	>
		<SwitcherControl
			label={ __( 'Badge Shows', 'gslider-blocks' ) }
			options={ [
				{ label: __( 'Text', 'gslider-blocks' ), value: 'text' },
				{
					label: __( 'Discount', 'gslider-blocks' ),
					value: 'percentage',
				},
				{ label: __( 'Both', 'gslider-blocks' ), value: 'both' },
			] }
			value={ attributes.saleBadgeContent || 'text' }
			onChange={ ( value ) =>
				setAttributes( { saleBadgeContent: value } )
			}
			help={ __(
				'The discount is worked out from the regular and sale price. Variable and grouped products show their largest discount, as "Up to -25%".',
				'gslider-blocks'
			) }
		/>
		<InputControls
			label={ __( 'Badge Text', 'gslider-blocks' ) }
			value={ attributes.saleBadgeText || '' }
			onChangeValue={ ( value ) =>
				setAttributes( { saleBadgeText: value } )
			}
			helpText={ __( 'Leave empty to keep “Sale!”.', 'gslider-blocks' ) }
		/>
		<Select2Control
			label={ __( 'Position', 'gslider-blocks' ) }
			options={ BADGE_POSITIONS }
			value={ attributes.saleBadgePosition || '' }
			onChange={ ( value ) =>
				setAttributes( { saleBadgePosition: value } )
			}
		/>
		<Select2Control
			label={ __( 'Shape', 'gslider-blocks' ) }
			options={ BADGE_SHAPES }
			value={ attributes.saleBadgeShape || '' }
			onChange={ ( value ) => setAttributes( { saleBadgeShape: value } ) }
		/>
		<BoundTypographyControl
			prefix="saleBadge"
			deviceType={ deviceType }
			attributes={ attributes }
			setAttributes={ setAttributes }
		/>
		<ColorControl
			label={ __( 'Text Color', 'gslider-blocks' ) }
			color={ attributes.saleBadgeColor }
			onChangeColor={ ( value ) =>
				setAttributes( { saleBadgeColor: value } )
			}
			defaultColor="#ffffff"
		/>
		<ColorControl
			label={ __( 'Background Color', 'gslider-blocks' ) }
			color={ attributes.saleBadgeBackgroundColor }
			onChangeColor={ ( value ) =>
				setAttributes( { saleBadgeBackgroundColor: value } )
			}
			defaultColor="#b32d2e"
		/>
		<BoundSpacingControl
			label={ __( 'Border Radius', 'gslider-blocks' ) }
			deviceType={ deviceType }
			attributes={ attributes }
			setAttributes={ setAttributes }
			keys={ spacingKeys( 'saleBadge', 'BorderRadius', true ) }
		/>
	</PanelBody>
);
