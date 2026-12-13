/* eslint-disable import/no-unresolved */
import { __ } from '@wordpress/i18n';
import { PanelBody } from '@wordpress/components';
import ColorControl from '@Components/color-control';
import InputControls from '@Components/input-control';
import { BoundTypographyControl } from '@Carousel/inspector/sharedControls';
import { META_FIELDS } from '../components/metaFields';

/**
 * General panel for the product details: the label of each line. The lines
 * are turned on per device in Show / Hide Elements.
 *
 * @param {Object}   props               Component properties.
 * @param {Object}   props.attributes    Current block attributes.
 * @param {Function} props.setAttributes Block attribute setter callback.
 * @param {boolean}  props.isOpen        Whether panel is expanded.
 * @param {Function} props.onToggle      Panel toggle callback.
 * @return {Element} Panel element.
 */
export const MetaPanel = ( {
	attributes,
	setAttributes,
	isOpen,
	onToggle,
} ) => (
	<PanelBody
		title={ __( 'Product Details', 'gslider-blocks' ) }
		opened={ isOpen }
		onToggle={ onToggle }
	>
		<p className="components-base-control__help">
			{ __(
				'Turn SKU, brand, weight and dimensions on in Show / Hide Elements. Weight and dimensions use the store’s units; a product without a value shows no line.',
				'gslider-blocks'
			) }
		</p>
		{ META_FIELDS.map( ( { key, label } ) => (
			<InputControls
				key={ key }
				label={ label }
				value={ attributes[ `${ key }Label` ] || '' }
				onChangeValue={ ( value ) =>
					setAttributes( { [ `${ key }Label` ]: value } )
				}
				helpText={ __(
					'Label; leave empty to keep this one.',
					'gslider-blocks'
				) }
			/>
		) ) }
		<InputControls
			label={ __( 'Custom Field Key', 'gslider-blocks' ) }
			value={ attributes.customFieldKey || '' }
			onChangeValue={ ( value ) =>
				setAttributes( { customFieldKey: value } )
			}
			helpText={ __(
				'The name of a public custom field, such as "material". Fields that start with "_" are private and never show.',
				'gslider-blocks'
			) }
		/>
		<InputControls
			label={ __( 'Custom Field Label', 'gslider-blocks' ) }
			value={ attributes.customFieldLabel || '' }
			onChangeValue={ ( value ) =>
				setAttributes( { customFieldLabel: value } )
			}
			helpText={ __(
				'Optional, such as "Material:".',
				'gslider-blocks'
			) }
		/>
	</PanelBody>
);

/**
 * Style panel for the product details: type, value and label colours.
 *
 * @param {Object}   props               Component properties.
 * @param {Object}   props.attributes    Current block attributes.
 * @param {Function} props.setAttributes Block attribute setter callback.
 * @param {string}   props.deviceType    Active responsive viewport.
 * @param {boolean}  props.isOpen        Whether panel is expanded.
 * @param {Function} props.onToggle      Panel toggle callback.
 * @return {Element} Panel element.
 */
export const MetaStylePanel = ( {
	attributes,
	setAttributes,
	deviceType,
	isOpen,
	onToggle,
} ) => (
	<PanelBody
		title={ __( 'Product Details', 'gslider-blocks' ) }
		opened={ isOpen }
		onToggle={ onToggle }
	>
		<BoundTypographyControl
			prefix="productMeta"
			deviceType={ deviceType }
			attributes={ attributes }
			setAttributes={ setAttributes }
		/>
		<ColorControl
			label={ __( 'Label Color', 'gslider-blocks' ) }
			color={ attributes.productMetaLabelColor }
			onChangeColor={ ( value ) =>
				setAttributes( { productMetaLabelColor: value } )
			}
			defaultColor=""
		/>
		<ColorControl
			label={ __( 'Value Color', 'gslider-blocks' ) }
			color={ attributes.productMetaColor }
			onChangeColor={ ( value ) =>
				setAttributes( { productMetaColor: value } )
			}
			defaultColor=""
		/>
	</PanelBody>
);
