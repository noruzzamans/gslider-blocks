/* eslint-disable import/no-unresolved */
import { __ } from '@wordpress/i18n';
import { PanelBody } from '@wordpress/components';
import ColorControl from '@Components/color-control';
import ImageControl from '@Components/image-control';
import ResponsiveRangeControl from '@Components/responsive-range-control';
import Select2Control from '@Components/select2-control';
import SwitcherControl from '@Components/switcher-control';
import {
	spacingKeys,
	BoundBorderGroup,
} from '@Carousel/inspector/sharedControls';

/** Aspect ratios of the image. */
const RATIOS = [
	{ label: __( 'Original', 'gslider-blocks' ), value: 'original' },
	{ label: '1:1', value: '1/1' },
	{ label: '4:5', value: '4/5' },
	{ label: '3:4', value: '3/4' },
	{ label: '4:3', value: '4/3' },
	{ label: '16:9', value: '16/9' },
];

/** How an image fills its shape. */
const FITS = [
	{ label: __( 'Cover', 'gslider-blocks' ), value: 'cover' },
	{ label: __( 'Contain', 'gslider-blocks' ), value: 'contain' },
];

/**
 * Style panel for the product image: shape, fit, height, border and the
 * placeholder for products without an image.
 *
 * @param {Object}   props               Component properties.
 * @param {Object}   props.attributes    Current block attributes.
 * @param {Function} props.setAttributes Block attribute setter callback.
 * @param {string}   props.deviceType    Active responsive viewport.
 * @param {boolean}  props.isOpen        Whether panel is expanded.
 * @param {Function} props.onToggle      Panel toggle callback.
 * @return {Element} Panel element.
 */
const ImageStylePanel = ( {
	attributes,
	setAttributes,
	deviceType,
	isOpen,
	onToggle,
} ) => (
	<PanelBody
		title={ __( 'Product Image', 'gslider-blocks' ) }
		opened={ isOpen }
		onToggle={ onToggle }
	>
		<Select2Control
			label={ __( 'Aspect Ratio', 'gslider-blocks' ) }
			options={ RATIOS }
			value={ attributes.productImageRatio || 'original' }
			onChange={ ( value ) =>
				setAttributes( { productImageRatio: value } )
			}
		/>
		<SwitcherControl
			label={ __( 'Fit', 'gslider-blocks' ) }
			options={ FITS }
			value={ attributes.productImageFit || 'cover' }
			onChange={ ( value ) =>
				setAttributes( { productImageFit: value } )
			}
			help={ __(
				'Cover fills the shape and crops the edges; Contain shows the whole photo. Both apply with a ratio or a height.',
				'gslider-blocks'
			) }
		/>
		{ attributes.productImageFit === 'contain' && (
			<ColorControl
				label={ __( 'Background Color', 'gslider-blocks' ) }
				color={ attributes.productImageBackground }
				onChangeColor={ ( value ) =>
					setAttributes( { productImageBackground: value } )
				}
				defaultColor=""
			/>
		) }
		<ResponsiveRangeControl
			label={ __( 'Height (px)', 'gslider-blocks' ) }
			rangeValue={ attributes.productImageHeight }
			onChangeValue={ ( value ) =>
				setAttributes( { productImageHeight: value } )
			}
			deviceType={ deviceType }
			min={ 40 }
			max={ 1000 }
			step={ 1 }
			resetFallbackValue=""
			isRangeUnit={ false }
		/>
		<BoundBorderGroup
			prefix="productImage"
			deviceType={ deviceType }
			attributes={ attributes }
			setAttributes={ setAttributes }
			borderWidthKeys={ spacingKeys( 'productImage', 'Border', true ) }
			borderRadiusKeys={ spacingKeys(
				'productImage',
				'BorderRadius',
				true
			) }
		/>
		<ImageControl
			label={ __( 'Placeholder Image', 'gslider-blocks' ) }
			imageUrl={ attributes.productPlaceholderUrl }
			setImageUrl={ ( value ) =>
				setAttributes( { productPlaceholderUrl: value || '' } )
			}
			imageAlt=""
			setImageAlt={ () => {} }
			imageID={ attributes.productPlaceholderId }
			setImageID={ ( value ) =>
				setAttributes( {
					productPlaceholderId: value ? Number( value ) : 0,
				} )
			}
			isImageSize={ false }
			helpText={ __(
				'Shown for products without an image. Leave empty to keep the store placeholder.',
				'gslider-blocks'
			) }
		/>
	</PanelBody>
);

export default ImageStylePanel;
