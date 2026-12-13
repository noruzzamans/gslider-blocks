/* eslint-disable import/no-unresolved */
import { __ } from '@wordpress/i18n';
import { PanelBody } from '@wordpress/components';
import Select2Control from '@Components/select2-control';

/** What happens to the image on hover and keyboard focus. */
const HOVER_EFFECTS = [
	{ label: __( 'None', 'gslider-blocks' ), value: 'none' },
	{ label: __( 'Fade', 'gslider-blocks' ), value: 'fade' },
	{ label: __( 'Slide', 'gslider-blocks' ), value: 'slide' },
	{ label: __( 'Zoom', 'gslider-blocks' ), value: 'zoom' },
	{ label: __( 'Flip', 'gslider-blocks' ), value: 'flip' },
];

/**
 * General panel for the product image: the second image on hover.
 *
 * @param {Object}   props               Component properties.
 * @param {Object}   props.attributes    Current block attributes.
 * @param {Function} props.setAttributes Block attribute setter callback.
 * @param {boolean}  props.isOpen        Whether panel is expanded.
 * @param {Function} props.onToggle      Panel toggle callback.
 * @return {Element} Panel element.
 */
const ImagePanel = ( { attributes, setAttributes, isOpen, onToggle } ) => (
	<PanelBody
		title={ __( 'Product Image', 'gslider-blocks' ) }
		opened={ isOpen }
		onToggle={ onToggle }
	>
		<Select2Control
			label={ __( 'Second Image on Hover', 'gslider-blocks' ) }
			options={ HOVER_EFFECTS }
			value={ attributes.imageHoverEffect || 'none' }
			onChange={ ( value ) =>
				setAttributes( { imageHoverEffect: value } )
			}
		/>
		<p className="components-base-control__help">
			{ __(
				'Shows the first gallery image when the pointer is on the card or the keyboard reaches it. Products without a gallery and touch screens keep the main image; with reduced motion the images swap without moving.',
				'gslider-blocks'
			) }
		</p>
	</PanelBody>
);

export default ImagePanel;
