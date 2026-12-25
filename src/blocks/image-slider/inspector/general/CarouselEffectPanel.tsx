/* eslint-disable import/no-unresolved */
import { __ } from '@wordpress/i18n';
import { PanelBody } from '@wordpress/components';
import { CAROUSEL_EFFECT_OPTIONS } from '@Constants';
import SelectControls from '@Components/select-controls';
import type { PanelProps } from '../../types';

/**
 * General tab: the panel that picks the effect between two slides.
 *
 * @param props               Component properties.
 * @param props.attributes    Block attributes.
 * @param props.setAttributes Attribute setter.
 * @param props.openPanels    The open panel of each tab.
 * @param props.togglePanel   Opens or closes a panel.
 * @return The panel.
 */
const CarouselEffectPanel = ( {
	attributes,
	setAttributes,
	openPanels,
	togglePanel,
}: PanelProps ) => {
	const { carouselEffect } = attributes;

	return (
		<PanelBody
			title={ __( 'Carousel Effect', 'gslider-blocks' ) }
			opened={ openPanels.general === 'carousel-effect' }
			onToggle={ () => togglePanel( 'general', 'carousel-effect' ) }
		>
			<SelectControls
				label={ __( 'Effect Type', 'gslider-blocks' ) }
				options={ CAROUSEL_EFFECT_OPTIONS }
				value={ carouselEffect }
				onChange={ ( value ) =>
					setAttributes( { carouselEffect: value } )
				}
			/>
		</PanelBody>
	);
};

export default CarouselEffectPanel;
