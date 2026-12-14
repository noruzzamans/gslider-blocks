/* eslint-disable import/no-unresolved */
import { __ } from '@wordpress/i18n';
import { PanelBody, ToggleControl } from '@wordpress/components';
import { TEXT_ALIGN } from '@Constants';
import ResponsiveAlignmentControl from '@Components/responsive-alignment-control';
import ResponsiveToggleControl from '@Components/responsive-toggle-control';
import Select2Control from '@Components/select2-control';
import {
	spacingKeys,
	BoundSpacingControl,
	BoundBackgroundControl,
	BoundBorderGroup,
	BoundBoxShadowControl,
} from '@Carousel/inspector/sharedControls';

/** Where the name, price and button sit, relative to the image. */
const CONTENT_POSITIONS = [
	{ value: 'below', label: __( 'Below', 'gslider-blocks' ) },
	{ value: 'above', label: __( 'Above', 'gslider-blocks' ) },
	{ value: 'left', label: __( 'Left', 'gslider-blocks' ) },
	{ value: 'right', label: __( 'Right', 'gslider-blocks' ) },
	{ value: 'over', label: __( 'Over', 'gslider-blocks' ) },
];

/** How the buttons over the image appear on hover and keyboard focus. */
const ACTIONS_MOTIONS = [
	{ value: 'fade', label: __( 'Fade In', 'gslider-blocks' ) },
	{ value: 'slide', label: __( 'Slide Up', 'gslider-blocks' ) },
];

/**
 * Style panel for the product card: equal heights, text alignment, padding,
 * background, border and shadow. Built like Post Carousel's card panel.
 *
 * @param {Object}   props               Component properties.
 * @param {Object}   props.attributes    Current block attributes.
 * @param {Function} props.setAttributes Block attribute setter callback.
 * @param {string}   props.deviceType    Active responsive viewport.
 * @param {boolean}  props.isOpen        Whether panel is expanded.
 * @param {Function} props.onToggle      Panel toggle callback.
 * @return {Element} Card style panel element.
 */
const CardStylePanel = ( {
	attributes,
	setAttributes,
	deviceType,
	isOpen,
	onToggle,
} ) => (
	<PanelBody
		title={ __( 'Product Card', 'gslider-blocks' ) }
		opened={ isOpen }
		onToggle={ onToggle }
	>
		<ToggleControl
			__nextHasNoMarginBottom
			label={ __( 'Equal Height Cards', 'gslider-blocks' ) }
			help={ __(
				'Cards in a row get the height of the tallest one.',
				'gslider-blocks'
			) }
			checked={ attributes.equalHeight !== false }
			onChange={ ( value ) => setAttributes( { equalHeight: value } ) }
		/>

		<ToggleControl
			__nextHasNoMarginBottom
			label={ __( 'Link the Whole Card', 'gslider-blocks' ) }
			help={ __(
				'A click anywhere on the card opens the product. The button and other links keep working, and keyboard and screen reader users still meet one product link.',
				'gslider-blocks'
			) }
			checked={ !! attributes.wholeCardLink }
			onChange={ ( value ) => setAttributes( { wholeCardLink: value } ) }
		/>

		<ResponsiveAlignmentControl
			label={ __( 'Text Alignment', 'gslider-blocks' ) }
			options={ TEXT_ALIGN }
			alignmentValue={ attributes.productTextAlign }
			setAlignmentValue={ ( value ) =>
				setAttributes( { productTextAlign: value } )
			}
			deviceType={ deviceType }
			setAttributes={ setAttributes }
		/>

		<ResponsiveAlignmentControl
			label={ __( 'Content Position', 'gslider-blocks' ) }
			options={ CONTENT_POSITIONS }
			alignmentValue={ attributes.contentPosition || {} }
			setAlignmentValue={ ( value ) =>
				setAttributes( { contentPosition: value } )
			}
			deviceType={ deviceType }
			setAttributes={ setAttributes }
			className="gslider-product-carousel-content-position"
		/>

		<ResponsiveToggleControl
			label={ __( 'Buttons Over the Image', 'gslider-blocks' ) }
			toggleValue={ attributes.actionsOverImage }
			setToggleValue={ ( value ) =>
				setAttributes( { actionsOverImage: value } )
			}
			deviceType={ deviceType }
			setAttributes={ setAttributes }
		/>
		<p className="components-base-control__help">
			{ __(
				'The add to cart and quick view buttons sit over the bottom of the image and show on hover and keyboard focus; touch screens always show them. Works with the content below the image.',
				'gslider-blocks'
			) }
		</p>

		{ Object.values( attributes.actionsOverImage || {} ).includes(
			true
		) && (
			<Select2Control
				label={ __( 'Button Animation', 'gslider-blocks' ) }
				options={ ACTIONS_MOTIONS }
				value={ attributes.actionsOverImageMotion || 'fade' }
				onChange={ ( value ) =>
					setAttributes( { actionsOverImageMotion: value } )
				}
			/>
		) }

		<ResponsiveToggleControl
			label={ __( 'Full-Width Buttons', 'gslider-blocks' ) }
			toggleValue={ attributes.actionsFullWidth }
			setToggleValue={ ( value ) =>
				setAttributes( { actionsFullWidth: value } )
			}
			deviceType={ deviceType }
			setAttributes={ setAttributes }
		/>
		<p className="components-base-control__help">
			{ __(
				'Each button takes a line across the card, which is easier to tap. Over the image, the buttons fill its bottom edge as one bar.',
				'gslider-blocks'
			) }
		</p>

		<BoundSpacingControl
			label={ __( 'Padding', 'gslider-blocks' ) }
			deviceType={ deviceType }
			attributes={ attributes }
			setAttributes={ setAttributes }
			keys={ spacingKeys( 'productCard', 'Padding', true ) }
		/>

		<BoundBackgroundControl
			label={ __( 'Background Color', 'gslider-blocks' ) }
			prefix="productCard"
			attributes={ attributes }
			setAttributes={ setAttributes }
			deviceType={ deviceType }
		/>

		<BoundBorderGroup
			prefix="productCard"
			deviceType={ deviceType }
			attributes={ attributes }
			setAttributes={ setAttributes }
			borderWidthKeys={ spacingKeys( 'productCard', 'Border', true ) }
			borderRadiusKeys={ spacingKeys(
				'productCard',
				'BorderRadius',
				true
			) }
		/>

		<BoundBoxShadowControl
			prefix="productCard"
			attributes={ attributes }
			setAttributes={ setAttributes }
		/>
	</PanelBody>
);

export default CardStylePanel;
