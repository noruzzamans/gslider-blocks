/* eslint-disable import/no-unresolved */
import { __ } from '@wordpress/i18n';
import { PanelBody, ToggleControl } from '@wordpress/components';
import ResponsiveRangeControl from '@Components/responsive-range-control';
import { syncAllDevices } from '@Carousel/inspector/deviceIndependent';
import {
	BoundTypographyControl,
	BoundColorSwitcherControl,
} from '@Carousel/inspector/sharedControls';

/**
 * General panel for the category and tag labels: how many terms show and
 * whether they link to their archives. The labels are turned on per device
 * in Show / Hide Elements.
 *
 * @param {Object}   props               Component properties.
 * @param {Object}   props.attributes    Current block attributes.
 * @param {Function} props.setAttributes Block attribute setter callback.
 * @param {string}   props.deviceType    Active responsive viewport.
 * @param {boolean}  props.isOpen        Whether panel is expanded.
 * @param {Function} props.onToggle      Panel toggle callback.
 * @return {Element} Panel element.
 */
export const TermsPanel = ( {
	attributes,
	setAttributes,
	deviceType,
	isOpen,
	onToggle,
} ) => {
	const range = ( key, label ) => (
		<ResponsiveRangeControl
			label={ label }
			rangeValue={ attributes[ key ] }
			onChangeValue={ ( value ) =>
				setAttributes( {
					[ key ]: syncAllDevices(
						attributes[ key ],
						value,
						deviceType
					),
				} )
			}
			deviceType={ deviceType }
			min={ 1 }
			max={ 10 }
			step={ 1 }
			resetFallbackValue="2"
			isRangeUnit={ false }
		/>
	);
	return (
		<PanelBody
			title={ __( 'Categories & Tags', 'gslider-blocks' ) }
			opened={ isOpen }
			onToggle={ onToggle }
		>
			<p className="components-base-control__help">
				{ __(
					'Turn the labels on in Show / Hide Elements. Terms past the limit show as “+2”.',
					'gslider-blocks'
				) }
			</p>
			{ range(
				'categoryLabelMax',
				__( 'Most Categories', 'gslider-blocks' )
			) }
			{ range( 'tagLabelMax', __( 'Most Tags', 'gslider-blocks' ) ) }
			<ToggleControl
				__nextHasNoMarginBottom
				label={ __( 'Link to the Archive', 'gslider-blocks' ) }
				checked={ attributes.termLabelLink !== false }
				onChange={ ( value ) =>
					setAttributes( { termLabelLink: value } )
				}
			/>
		</PanelBody>
	);
};

/**
 * Style panel for the category and tag labels: type and colour.
 *
 * @param {Object}   props               Component properties.
 * @param {Object}   props.attributes    Current block attributes.
 * @param {Function} props.setAttributes Block attribute setter callback.
 * @param {string}   props.deviceType    Active responsive viewport.
 * @param {boolean}  props.isOpen        Whether panel is expanded.
 * @param {Function} props.onToggle      Panel toggle callback.
 * @return {Element} Panel element.
 */
export const TermsStylePanel = ( {
	attributes,
	setAttributes,
	deviceType,
	isOpen,
	onToggle,
} ) => (
	<PanelBody
		title={ __( 'Categories & Tags', 'gslider-blocks' ) }
		opened={ isOpen }
		onToggle={ onToggle }
	>
		<BoundTypographyControl
			prefix="termLabel"
			deviceType={ deviceType }
			attributes={ attributes }
			setAttributes={ setAttributes }
		/>
		<BoundColorSwitcherControl
			label={ __( 'Color', 'gslider-blocks' ) }
			attributes={ attributes }
			setAttributes={ setAttributes }
			switcherKey="termLabelColorSwitcher"
			normalKey="termLabelColor"
			hoverKey="termLabelColorHover"
			defaultColor=""
		/>
	</PanelBody>
);
