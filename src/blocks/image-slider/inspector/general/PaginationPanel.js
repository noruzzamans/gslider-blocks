/* eslint-disable import/no-unresolved */
import { __ } from '@wordpress/i18n';
import { PanelBody, ToggleControl } from '@wordpress/components';
import { PAGINATION_TYPE, PAGINATION_POSITION_TYPE } from '@Constants';
import SwitcherControl from '@Components/switcher-control';
import SelectControls from '@Components/select-controls';

/**
 * General tab: the panel that sets the type and the place of the pagination.
 *
 * @param {Object}   props               Component properties.
 * @param {Object}   props.attributes    Block attributes.
 * @param {Function} props.setAttributes Attribute setter.
 * @param {Object}   props.openPanels    The open panel of each tab.
 * @param {Function} props.togglePanel   Opens or closes a panel.
 * @return {Element} The panel.
 */
const PaginationPanel = ( {
	attributes,
	setAttributes,
	openPanels,
	togglePanel,
} ) => {
	const { paginationType, dynamicBullets, paginationPositionType } =
		attributes;

	return (
		<PanelBody
			title={ __( 'Pagination', 'gslider-blocks' ) }
			opened={ openPanels.general === 'pagination' }
			onToggle={ () => togglePanel( 'general', 'pagination' ) }
		>
			<SwitcherControl
				label={ __( 'Position', 'gslider-blocks' ) }
				options={ PAGINATION_POSITION_TYPE }
				value={ paginationPositionType }
				onChange={ ( value ) =>
					setAttributes( { paginationPositionType: value } )
				}
			/>

			<SelectControls
				label={ __( 'Type', 'gslider-blocks' ) }
				options={ PAGINATION_TYPE }
				value={ paginationType }
				onChange={ ( value ) =>
					setAttributes( { paginationType: value } )
				}
			/>

			{ paginationType === 'bullets' && (
				<ToggleControl
					label={ __( 'Dynamic Bullets', 'gslider-blocks' ) }
					checked={ dynamicBullets }
					onChange={ ( value ) =>
						setAttributes( { dynamicBullets: value } )
					}
				/>
			) }
		</PanelBody>
	);
};

export default PaginationPanel;
