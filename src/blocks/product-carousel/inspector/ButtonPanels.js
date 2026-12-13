/* eslint-disable import/no-unresolved */
import { __ } from '@wordpress/i18n';
import { PanelBody } from '@wordpress/components';
import InputControls from '@Components/input-control';
import {
	spacingKeys,
	BoundSpacingControl,
	BoundTypographyControl,
	BoundColorSwitcherControl,
	BoundBorderGroup,
} from '@Carousel/inspector/sharedControls';

/**
 * General panel for the add to cart button: its text.
 *
 * @param {Object}   props               Component properties.
 * @param {Object}   props.attributes    Current block attributes.
 * @param {Function} props.setAttributes Block attribute setter callback.
 * @param {boolean}  props.isOpen        Whether panel is expanded.
 * @param {Function} props.onToggle      Panel toggle callback.
 * @return {Element} Button panel element.
 */
export const ButtonPanel = ( {
	attributes,
	setAttributes,
	isOpen,
	onToggle,
} ) => (
	<PanelBody
		title={ __( 'Add to Cart Button', 'gslider-blocks' ) }
		opened={ isOpen }
		onToggle={ onToggle }
	>
		<InputControls
			label={ __( 'Button Text', 'gslider-blocks' ) }
			value={ attributes.addToCartText || '' }
			onChangeValue={ ( value ) =>
				setAttributes( { addToCartText: value } )
			}
			helpText={ __(
				'Leave empty to keep WooCommerce’s text for each product: Add to cart, Select options, View products or the external product’s own text.',
				'gslider-blocks'
			) }
		/>
		<InputControls
			label={ __( 'Buy Now Text', 'gslider-blocks' ) }
			value={ attributes.buyNowText || '' }
			onChangeValue={ ( value ) =>
				setAttributes( { buyNowText: value } )
			}
			helpText={ __(
				'Turn the Buy now button on in Show / Hide Elements. It adds the product and opens the checkout; leave empty to keep “Buy now”.',
				'gslider-blocks'
			) }
		/>
		<InputControls
			label={ __( 'Quick View Text', 'gslider-blocks' ) }
			value={ attributes.quickViewText || '' }
			onChangeValue={ ( value ) =>
				setAttributes( { quickViewText: value } )
			}
			helpText={ __(
				'Turn the quick view button on in Show / Hide Elements. It opens the product’s images, price, description and add to cart in a dialog; leave empty to keep “Quick view”.',
				'gslider-blocks'
			) }
		/>
	</PanelBody>
);

/**
 * Style panel for the add to cart button: typography, text and background
 * colours (normal / hover), padding and border.
 *
 * @param {Object}   props               Component properties.
 * @param {Object}   props.attributes    Current block attributes.
 * @param {Function} props.setAttributes Block attribute setter callback.
 * @param {string}   props.deviceType    Active responsive viewport.
 * @param {boolean}  props.isOpen        Whether panel is expanded.
 * @param {Function} props.onToggle      Panel toggle callback.
 * @return {Element} Button style panel element.
 */
export const ButtonStylePanel = ( {
	attributes,
	setAttributes,
	deviceType,
	isOpen,
	onToggle,
} ) => (
	<PanelBody
		title={ __( 'Add to Cart Button', 'gslider-blocks' ) }
		opened={ isOpen }
		onToggle={ onToggle }
	>
		<BoundTypographyControl
			prefix="productButton"
			deviceType={ deviceType }
			attributes={ attributes }
			setAttributes={ setAttributes }
		/>
		<BoundColorSwitcherControl
			label={ __( 'Text Color', 'gslider-blocks' ) }
			attributes={ attributes }
			setAttributes={ setAttributes }
			switcherKey="productButtonColorSwitcher"
			normalKey="productButtonColor"
			hoverKey="productButtonColorHover"
			defaultColor=""
		/>
		<BoundColorSwitcherControl
			label={ __( 'Background Color', 'gslider-blocks' ) }
			attributes={ attributes }
			setAttributes={ setAttributes }
			switcherKey="productButtonBackgroundColorSwitcher"
			normalKey="productButtonBackgroundColor"
			hoverKey="productButtonBackgroundColorHover"
			defaultColor=""
		/>
		<BoundSpacingControl
			label={ __( 'Padding', 'gslider-blocks' ) }
			deviceType={ deviceType }
			attributes={ attributes }
			setAttributes={ setAttributes }
			keys={ spacingKeys( 'productButton', 'Padding', true ) }
		/>
		<BoundBorderGroup
			prefix="productButton"
			deviceType={ deviceType }
			attributes={ attributes }
			setAttributes={ setAttributes }
			borderWidthKeys={ spacingKeys( 'productButton', 'Border', true ) }
			borderRadiusKeys={ spacingKeys(
				'productButton',
				'BorderRadius',
				true
			) }
		/>
	</PanelBody>
);
