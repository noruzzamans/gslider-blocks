/* eslint-disable import/no-unresolved */
import { __ } from '@wordpress/i18n';
import { PanelBody } from '@wordpress/components';
import ColorControl from '@Components/color-control';
import SwitcherControl from '@Components/switcher-control';
import { BoundTypographyControl } from '@Carousel/inspector/sharedControls';

/** Countdown looks. */
const STYLES = [
	{ label: __( 'Inline', 'gslider-blocks' ), value: 'inline' },
	{ label: __( 'Boxed', 'gslider-blocks' ), value: 'boxed' },
];

/**
 * Style panel for the sale countdown: its look, type and colours. The
 * countdown is turned on per device in Show / Hide Elements and shows only on
 * products whose sale has an end date.
 *
 * @param {Object}   props               Component properties.
 * @param {Object}   props.attributes    Current block attributes.
 * @param {Function} props.setAttributes Block attribute setter callback.
 * @param {string}   props.deviceType    Active responsive viewport.
 * @param {boolean}  props.isOpen        Whether panel is expanded.
 * @param {Function} props.onToggle      Panel toggle callback.
 * @return {Element} Panel element.
 */
const CountdownStylePanel = ( {
	attributes,
	setAttributes,
	deviceType,
	isOpen,
	onToggle,
} ) => (
	<PanelBody
		title={ __( 'Sale Countdown', 'gslider-blocks' ) }
		opened={ isOpen }
		onToggle={ onToggle }
	>
		<SwitcherControl
			label={ __( 'Look', 'gslider-blocks' ) }
			options={ STYLES }
			value={ attributes.saleCountdownStyle || 'inline' }
			onChange={ ( value ) =>
				setAttributes( { saleCountdownStyle: value } )
			}
			help={ __(
				'Shows on products whose sale has an end date. It counts down in the browser and hides when the sale is over.',
				'gslider-blocks'
			) }
		/>
		<BoundTypographyControl
			prefix="saleCountdown"
			deviceType={ deviceType }
			attributes={ attributes }
			setAttributes={ setAttributes }
		/>
		<ColorControl
			label={ __( 'Text Color', 'gslider-blocks' ) }
			color={ attributes.saleCountdownColor }
			onChangeColor={ ( value ) =>
				setAttributes( { saleCountdownColor: value } )
			}
			defaultColor=""
		/>
		{ attributes.saleCountdownStyle === 'boxed' && (
			<ColorControl
				label={ __( 'Box Color', 'gslider-blocks' ) }
				color={ attributes.saleCountdownBoxColor }
				onChangeColor={ ( value ) =>
					setAttributes( { saleCountdownBoxColor: value } )
				}
				defaultColor=""
			/>
		) }
	</PanelBody>
);

export default CountdownStylePanel;
