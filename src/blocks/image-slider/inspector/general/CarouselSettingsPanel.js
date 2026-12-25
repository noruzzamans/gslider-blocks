import { __ } from '@wordpress/i18n';
import { PanelBody, ToggleControl } from '@wordpress/components';
import ResponsiveRangeControl from '@Components/responsive-range-control';

/**
 * General tab: the panel that sets the columns, the autoplay and the speed.
 *
 * @param {Object}   props               Component properties.
 * @param {Object}   props.attributes    Block attributes.
 * @param {Function} props.setAttributes Attribute setter.
 * @param {Object}   props.openPanels    The open panel of each tab.
 * @param {Function} props.togglePanel   Opens or closes a panel.
 * @return {Element} The panel.
 */
const CarouselSettingsPanel = ( {
	attributes,
	setAttributes,
	openPanels,
	togglePanel,
} ) => {
	const {
		deviceType,
		carouselPerColumn,
		carouselPerColumnGap,
		speed,
		autoplay,
		autoplayDelay,
		infiniteLoop,
		allowTouchMove,
		pauseOnHover,
		stopOnLastSlide,
		reverseDirection,
		mousewheelControl,
		keyboardNavigation,
	} = attributes;

	return (
		<PanelBody
			title={ __( 'Carousel Settings', 'gslider-blocks' ) }
			opened={ openPanels.general === 'carousel-settings' }
			onToggle={ () => togglePanel( 'general', 'carousel-settings' ) }
		>
			<ResponsiveRangeControl
				min={ 1 }
				max={ 12 }
				label={ __( 'Number of Columns', 'gslider-blocks' ) }
				rangeValue={ carouselPerColumn }
				onChangeValue={ ( value ) =>
					setAttributes( { carouselPerColumn: value } )
				}
				deviceType={ deviceType }
				step={ 1 }
				resetFallbackValue={ '1' }
				isRangeUnit={ false }
			/>
			<ResponsiveRangeControl
				min={ 0 }
				max={ 200 }
				label={ __( 'Column Gap (px)', 'gslider-blocks' ) }
				rangeValue={ carouselPerColumnGap }
				onChangeValue={ ( value ) =>
					setAttributes( { carouselPerColumnGap: value } )
				}
				deviceType={ deviceType }
				step={ 1 }
				resetFallbackValue={ '0' }
				isRangeUnit={ false }
			/>
			<ToggleControl
				label={ __( 'Infinite Loop', 'gslider-blocks' ) }
				checked={ infiniteLoop }
				onChange={ ( value ) =>
					setAttributes( { infiniteLoop: value } )
				}
			/>
			<ToggleControl
				label={ __( 'Touch Swipe Control', 'gslider-blocks' ) }
				checked={ allowTouchMove }
				onChange={ ( value ) =>
					setAttributes( { allowTouchMove: value } )
				}
			/>
			<ToggleControl
				label={ __( 'Pause on Hover', 'gslider-blocks' ) }
				checked={ pauseOnHover }
				onChange={ ( value ) =>
					setAttributes( { pauseOnHover: value } )
				}
			/>
			<ToggleControl
				label={ __( 'Stop Autoplay at Last Slide', 'gslider-blocks' ) }
				checked={ stopOnLastSlide }
				onChange={ ( value ) => {
					setAttributes( { stopOnLastSlide: value } );
					if ( value ) {
						setAttributes( { infiniteLoop: false } );
						setAttributes( { autoplay: true } );
					}
				} }
			/>
			<ToggleControl
				label={ __( 'Reverse Autoplay Direction', 'gslider-blocks' ) }
				checked={ reverseDirection }
				onChange={ ( value ) => {
					setAttributes( { reverseDirection: value } );
					if ( value ) {
						setAttributes( { autoplay: true } );
					}
				} }
			/>
			<ToggleControl
				label={ __( 'Mousewheel Navigation', 'gslider-blocks' ) }
				checked={ mousewheelControl }
				onChange={ ( value ) =>
					setAttributes( { mousewheelControl: value } )
				}
			/>
			<ToggleControl
				label={ __( 'Keyboard Navigation', 'gslider-blocks' ) }
				checked={ keyboardNavigation }
				onChange={ ( value ) =>
					setAttributes( { keyboardNavigation: value } )
				}
			/>
			<ToggleControl
				label={ __( 'Autoplay', 'gslider-blocks' ) }
				checked={ autoplay }
				onChange={ ( value ) => setAttributes( { autoplay: value } ) }
			/>
			{ autoplay && (
				<ResponsiveRangeControl
					min={ 500 }
					max={ 20000 }
					label={ __( 'Autoplay Delay (ms)', 'gslider-blocks' ) }
					rangeValue={ autoplayDelay }
					onChangeValue={ ( value ) =>
						setAttributes( { autoplayDelay: value } )
					}
					deviceType={ deviceType }
					step={ 100 }
					resetFallbackValue={ '1000' }
					isRangeUnit={ false }
				/>
			) }

			<ResponsiveRangeControl
				min={ 100 }
				max={ 5000 }
				label={ __( 'Transition Speed (ms)', 'gslider-blocks' ) }
				rangeValue={ speed }
				onChangeValue={ ( value ) => setAttributes( { speed: value } ) }
				deviceType={ deviceType }
				step={ 50 }
				resetFallbackValue={ '800' }
				isRangeUnit={ false }
			/>
		</PanelBody>
	);
};

export default CarouselSettingsPanel;
