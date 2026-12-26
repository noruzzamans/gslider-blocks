/* eslint-disable import/no-unresolved */
import { __ } from '@wordpress/i18n';
import { ToggleControl } from '@wordpress/components';
import SelectControls from '@Components/select-controls';
import captionPositionUpdates from '../../captionPosition';
import type { PanelProps } from '../../types';

const CAPTION_POSITIONS = [
	{ label: __( 'Overlay', 'gslider-blocks' ), value: '' },
	{ label: __( 'Overlay on hover', 'gslider-blocks' ), value: 'hover' },
	{ label: __( 'Below image', 'gslider-blocks' ), value: 'below' },
];

/**
 * The settings for where and when the captions show, for a slider that has
 * them on the previewed device.
 *
 * @param props               Component properties.
 * @param props.attributes    Block attributes.
 * @param props.setAttributes Attribute setter.
 * @return The controls, or nothing while the captions are off.
 */
const CaptionPositionControls = ( {
	attributes,
	setAttributes,
}: Pick< PanelProps, 'attributes' | 'setAttributes' > ) => {
	const {
		deviceType,
		showCaption,
		imageCaptionPosition,
		imageCaptionGradient,
	} = attributes;

	if ( ! showCaption?.[ deviceType ] ) {
		return null;
	}

	return (
		<>
			<SelectControls
				label={ __( 'Caption Position', 'gslider-blocks' ) }
				options={ CAPTION_POSITIONS }
				value={ imageCaptionPosition }
				onChange={ ( value: string ) =>
					setAttributes( {
						imageCaptionPosition: value,
						...captionPositionUpdates( attributes, value ),
					} )
				}
			/>
			{ imageCaptionPosition !== 'below' && (
				<ToggleControl
					label={ __( 'Gradient behind caption', 'gslider-blocks' ) }
					help={ __(
						'A dark gradient in place of the caption background. It suits a light caption color.',
						'gslider-blocks'
					) }
					checked={ imageCaptionGradient }
					onChange={ ( value ) =>
						setAttributes( { imageCaptionGradient: value } )
					}
				/>
			) }
		</>
	);
};

export default CaptionPositionControls;
