import { __ } from '@wordpress/i18n';
import { PanelBody } from '@wordpress/components';
import InputControls from '@Components/input-control';
import SelectControls from '@Components/select-controls';

/**
 * General tab: the panel that sets how image links open.
 *
 * @param {Object}   props               Component properties.
 * @param {Object}   props.attributes    Block attributes.
 * @param {Function} props.setAttributes Attribute setter.
 * @param {Object}   props.openPanels    The open panel of each tab.
 * @param {Function} props.togglePanel   Opens or closes a panel.
 * @return {Element} The panel.
 */
const LinkSettingsPanel = ( {
	attributes,
	setAttributes,
	openPanels,
	togglePanel,
} ) => {
	const { imageLinkTarget, imageLinkRel } = attributes;

	return (
		<PanelBody
			title={ __( 'image Link Settings', 'gslider-blocks' ) }
			opened={ openPanels.general === 'image-link-settings' }
			onToggle={ () => togglePanel( 'general', 'image-link-settings' ) }
		>
			<SelectControls
				label={ __( 'Link Target', 'gslider-blocks' ) }
				options={ [
					{
						label: __( 'New Tab', 'gslider-blocks' ),
						value: '_blank',
					},
					{
						label: __( 'Same Tab', 'gslider-blocks' ),
						value: '_self',
					},
				] }
				value={ imageLinkTarget }
				onChange={ ( value ) =>
					setAttributes( { imageLinkTarget: value } )
				}
			/>

			<InputControls
				label={ __( 'Link Rel Attribute', 'gslider-blocks' ) }
				helpText={ __(
					'Relationship between current and linked document',
					'gslider-blocks'
				) }
				value={ imageLinkRel }
				onChangeValue={ ( value ) =>
					setAttributes( { imageLinkRel: value } )
				}
			/>
		</PanelBody>
	);
};

export default LinkSettingsPanel;
