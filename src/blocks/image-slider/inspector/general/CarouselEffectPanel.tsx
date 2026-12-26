/* eslint-disable import/no-unresolved */
import { __ } from '@wordpress/i18n';
import { PanelBody, ToggleControl } from '@wordpress/components';
import { IMAGE_SLIDER_EFFECT_OPTIONS } from '@Constants';
import SelectControls from '@Components/select-controls';
import { isSingleSlideEffect, showsSingleSlide } from '../../slideEffect';
import type { PanelProps } from '../../types';

// The names are the ones of creativeTransitions.ts.
const TRANSITION_STYLE_OPTIONS = [
	{ label: __( 'Push', 'gslider-blocks' ), value: 'push' },
	{ label: __( 'Tilt', 'gslider-blocks' ), value: 'tilt' },
	{ label: __( 'Depth', 'gslider-blocks' ), value: 'depth' },
	{ label: __( 'Shift', 'gslider-blocks' ), value: 'shift' },
];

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
	const {
		carouselEffect,
		carouselPerColumn,
		cardsSlideShadows,
		creativeTransitionStyle,
	} = attributes;

	return (
		<PanelBody
			title={ __( 'Carousel Effect', 'gslider-blocks' ) }
			opened={ openPanels.general === 'carousel-effect' }
			onToggle={ () => togglePanel( 'general', 'carousel-effect' ) }
		>
			<SelectControls
				label={ __( 'Effect Type', 'gslider-blocks' ) }
				options={ IMAGE_SLIDER_EFFECT_OPTIONS }
				value={ carouselEffect }
				onChange={ ( value ) =>
					setAttributes( { carouselEffect: value } )
				}
			/>
			{ isSingleSlideEffect( carouselEffect ) &&
				! showsSingleSlide( carouselEffect, carouselPerColumn ) && (
					<p className="components-base-control__help">
						{ __(
							'Fade, Flip, Cube, Cards and Creative show one slide at a time. They need one column on every device; until then the slider slides.',
							'gslider-blocks'
						) }
					</p>
				) }
			{ carouselEffect === 'cards' && (
				<ToggleControl
					label={ __( 'Card Shadows', 'gslider-blocks' ) }
					help={ __(
						'Darkens the cards behind the top one.',
						'gslider-blocks'
					) }
					checked={ cardsSlideShadows }
					onChange={ ( value ) =>
						setAttributes( { cardsSlideShadows: value } )
					}
				/>
			) }
			{ carouselEffect === 'creative' && (
				<SelectControls
					label={ __( 'Transition Style', 'gslider-blocks' ) }
					options={ TRANSITION_STYLE_OPTIONS }
					value={ creativeTransitionStyle }
					onChange={ ( value ) =>
						setAttributes( { creativeTransitionStyle: value } )
					}
				/>
			) }
		</PanelBody>
	);
};

export default CarouselEffectPanel;
