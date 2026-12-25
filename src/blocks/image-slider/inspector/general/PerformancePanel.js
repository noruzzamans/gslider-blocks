import { __ } from '@wordpress/i18n';
import { PanelBody, ToggleControl } from '@wordpress/components';

/**
 * General tab: the panel that turns lazy loading on or off.
 *
 * @param {Object}   props               Component properties.
 * @param {Object}   props.attributes    Block attributes.
 * @param {Function} props.setAttributes Attribute setter.
 * @param {Object}   props.openPanels    The open panel of each tab.
 * @param {Function} props.togglePanel   Opens or closes a panel.
 * @return {Element} The panel.
 */
const PerformancePanel = ( {
	attributes,
	setAttributes,
	openPanels,
	togglePanel,
} ) => {
	const { enableLazyLoad } = attributes;

	return (
		<PanelBody
			title={ __( 'Performance Settings', 'gslider-blocks' ) }
			opened={ openPanels.general === 'performance-settings' }
			onToggle={ () => togglePanel( 'general', 'performance-settings' ) }
			initialOpen={ false }
		>
			<ToggleControl
				label={ __( 'Enable Lazy Loading', 'gslider-blocks' ) }
				help={ __(
					'Delay loading of images until they are in the viewport.',
					'gslider-blocks'
				) }
				checked={ enableLazyLoad }
				onChange={ ( value ) =>
					setAttributes( { enableLazyLoad: value } )
				}
			/>
		</PanelBody>
	);
};

export default PerformancePanel;
