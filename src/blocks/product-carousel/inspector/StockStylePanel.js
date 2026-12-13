/* eslint-disable import/no-unresolved */
import { __ } from '@wordpress/i18n';
import { PanelBody } from '@wordpress/components';
import ColorControl from '@Components/color-control';
import ResponsiveRangeControl from '@Components/responsive-range-control';
import { BoundTypographyControl } from '@Carousel/inspector/sharedControls';

/**
 * Style panel for the stock status text and the stock bar.
 *
 * @param {Object}   props               Component properties.
 * @param {Object}   props.attributes    Current block attributes.
 * @param {Function} props.setAttributes Block attribute setter callback.
 * @param {string}   props.deviceType    Active responsive viewport.
 * @param {boolean}  props.isOpen        Whether panel is expanded.
 * @param {Function} props.onToggle      Panel toggle callback.
 * @return {Element} Stock style panel element.
 */
const StockStylePanel = ( {
	attributes,
	setAttributes,
	deviceType,
	isOpen,
	onToggle,
} ) => (
	<PanelBody
		title={ __( 'Stock', 'gslider-blocks' ) }
		opened={ isOpen }
		onToggle={ onToggle }
	>
		<BoundTypographyControl
			prefix="productStock"
			deviceType={ deviceType }
			attributes={ attributes }
			setAttributes={ setAttributes }
		/>
		<ColorControl
			label={ __( 'Status Text Color', 'gslider-blocks' ) }
			color={ attributes.productStockColor }
			onChangeColor={ ( value ) =>
				setAttributes( { productStockColor: value } )
			}
			defaultColor=""
		/>
		<ColorControl
			label={ __( 'Bar Color (Sold)', 'gslider-blocks' ) }
			color={ attributes.stockBarColor }
			onChangeColor={ ( value ) =>
				setAttributes( { stockBarColor: value } )
			}
			defaultColor="#b32d2e"
		/>
		<ColorControl
			label={ __( 'Bar Track Color', 'gslider-blocks' ) }
			color={ attributes.stockBarTrackColor }
			onChangeColor={ ( value ) =>
				setAttributes( { stockBarTrackColor: value } )
			}
			defaultColor="#dcdcde"
		/>
		<ResponsiveRangeControl
			min={ 2 }
			max={ 20 }
			label={ __( 'Bar Height (px)', 'gslider-blocks' ) }
			rangeValue={ attributes.stockBarHeight }
			onChangeValue={ ( value ) =>
				setAttributes( { stockBarHeight: value } )
			}
			deviceType={ deviceType }
			resetFallbackValue={ '' }
			isRangeUnit={ false }
		/>
	</PanelBody>
);

export default StockStylePanel;
