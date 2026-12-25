/* eslint-disable import/no-unresolved */
import { __ } from '@wordpress/i18n';
import { PanelBody } from '@wordpress/components';
import { VERTICAL_ALIGN } from '@Constants';
import ResponsiveRangeControl from '@Components/responsive-range-control';
import ResponsiveAlignmentControl from '@Components/responsive-alignment-control';
import { ratioDeclarations } from '../../styling/helpers';
import type { PanelProps } from '../../types';

const IMAGE_ASPECT_RATIO_OPTIONS = [
	{ label: __( 'Default', 'gslider-blocks' ), value: '' },
	{ label: __( 'Fixed height', 'gslider-blocks' ), value: 'none' },
	{ label: '1:1', value: '1/1' },
	{ label: '4:3', value: '4/3' },
	{ label: '3:2', value: '3/2' },
	{ label: '16:9', value: '16/9' },
	{ label: '21:9', value: '21/9' },
	{ label: '3:4', value: '3/4' },
	{ label: '2:3', value: '2/3' },
	{ label: '9:16', value: '9/16' },
];

/**
 * General tab: the panel that sets the ratio or the height of the slides and
 * the vertical alignment.
 *
 * @param props               Component properties.
 * @param props.attributes    Block attributes.
 * @param props.setAttributes Attribute setter.
 * @param props.openPanels    The open panel of each tab.
 * @param props.togglePanel   Opens or closes a panel.
 * @return The panel.
 */
const LayoutContentPanel = ( {
	attributes,
	setAttributes,
	openPanels,
	togglePanel,
}: PanelProps ) => {
	const {
		deviceType,
		imageAspectRatio,
		verticalAlign,
		layoutHeight,
		layoutHeightUnits,
	} = attributes;
	const hasRatio = !! ratioDeclarations( attributes, deviceType );

	return (
		<PanelBody
			title={ __( 'Layout & Content Setting', 'gslider-blocks' ) }
			opened={ openPanels.general === 'layout-content-setting' }
			onToggle={ () =>
				togglePanel( 'general', 'layout-content-setting' )
			}
		>
			<ResponsiveAlignmentControl
				label={ __( 'Aspect Ratio', 'gslider-blocks' ) }
				options={ IMAGE_ASPECT_RATIO_OPTIONS }
				alignmentValue={ imageAspectRatio }
				setAlignmentValue={ ( value ) =>
					setAttributes( { imageAspectRatio: value } )
				}
				deviceType={ deviceType }
				setAttributes={ setAttributes }
				className="gslider-image-slider-ratio"
			/>

			{ ! hasRatio && (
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
			) }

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
