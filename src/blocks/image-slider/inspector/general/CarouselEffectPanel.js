/* eslint-disable import/no-unresolved */
import { __ } from '@wordpress/i18n';
import { PanelBody } from '@wordpress/components';
import { CAROUSEL_EFFECT_OPTIONS } from '@Constants';
import SelectControls from '@Components/select-controls';

/**
 * General tab: the panel that picks the effect between two slides.
 *
 * @param {Object}   props               Component properties.
 * @param {Object}   props.attributes    Block attributes.
 * @param {Function} props.setAttributes Attribute setter.
 * @param {Object}   props.openPanels    The open panel of each tab.
 * @param {Function} props.togglePanel   Opens or closes a panel.
 * @return {Element} The panel.
 */
const CarouselEffectPanel = ( {
	attributes,
	setAttributes,
	openPanels,
	togglePanel,
} ) => {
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
