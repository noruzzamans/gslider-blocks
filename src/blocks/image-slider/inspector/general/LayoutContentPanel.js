/* eslint-disable import/no-unresolved */
import { __ } from '@wordpress/i18n';
import { PanelBody } from '@wordpress/components';
import { VERTICAL_ALIGN } from '@Constants';
import ResponsiveRangeControl from '@Components/responsive-range-control';
import ResponsiveAlignmentControl from '@Components/responsive-alignment-control';

/**
 * General tab: the panel that sets the height and the vertical alignment.
 *
 * @param {Object}   props               Component properties.
 * @param {Object}   props.attributes    Block attributes.
 * @param {Function} props.setAttributes Attribute setter.
 * @param {Object}   props.openPanels    The open panel of each tab.
 * @param {Function} props.togglePanel   Opens or closes a panel.
 * @return {Element} The panel.
 */
const LayoutContentPanel = ( {
	attributes,
	setAttributes,
	openPanels,
	togglePanel,
} ) => {
	const { deviceType, verticalAlign, layoutHeight, layoutHeightUnits } =
		attributes;

	return (
		<PanelBody
			title={ __( 'Layout & Content Setting', 'gslider-blocks' ) }
			opened={ openPanels.general === 'layout-content-setting' }
			onToggle={ () =>
				togglePanel( 'general', 'layout-content-setting' )
			}
		>
			<ResponsiveRangeControl
				label={ __( 'Height', 'gslider-blocks' ) }
				rangeValue={ layoutHeight }
				onChangeValue={ ( value ) =>
					setAttributes( { layoutHeight: value } )
				}
				onUnitChange={ ( value ) =>
					setAttributes( { layoutHeightUnits: value } )
				}
				deviceType={ deviceType }
				units={ layoutHeightUnits }
				resetFallbackValue={ {
					px: '500',
					'%': '50',
					vh: '50',
					vw: '50',
					em: '20',
					rem: '20',
				} }
			/>

			<ResponsiveAlignmentControl
				label={ __( 'Vertical Alignment', 'gslider-blocks' ) }
				options={ VERTICAL_ALIGN }
				alignmentValue={ verticalAlign }
				setAlignmentValue={ ( value ) =>
					setAttributes( { verticalAlign: value } )
				}
				deviceType={ deviceType }
				setAttributes={ setAttributes }
				className="gslider-vertical-alignment"
			/>
		</PanelBody>
	);
};

export default LayoutContentPanel;
