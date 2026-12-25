import { __ } from '@wordpress/i18n';
import { PanelBody, ToggleControl } from '@wordpress/components';
import type { PanelProps } from '../../types';

/**
 * General tab: the panel that turns lazy loading on or off.
 *
 * @param props               Component properties.
 * @param props.attributes    Block attributes.
 * @param props.setAttributes Attribute setter.
 * @param props.openPanels    The open panel of each tab.
 * @param props.togglePanel   Opens or closes a panel.
 * @return The panel.
 */
const PerformancePanel = ( {
	attributes,
	setAttributes,
	openPanels,
	togglePanel,
}: PanelProps ) => {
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
