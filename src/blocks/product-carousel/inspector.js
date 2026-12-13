/* eslint-disable import/no-unresolved */
/**
 * Product Carousel Block - Inspector
 *
 * The Advanced tab (wrapper spacing, background, border, shadow, ID and
 * class) comes from the shared carousel inspector. The query, carousel and
 * card panels are added by the issues that add those settings.
 */

import { useState, useCallback, memo } from '@wordpress/element';
import InspectorControl from '@Components/inspector-controls';
import AdvancedTab from '@Carousel/inspector/AdvancedTab';

/**
 * Product Carousel inspector.
 *
 * @param {Object}   props               Component properties.
 * @param {Object}   props.attributes    Block attributes.
 * @param {Function} props.setAttributes Attribute setter.
 * @return {Element} Inspector tabs.
 */
const Inspector = ( { attributes, setAttributes } ) => {
	const { deviceType } = attributes;
	const [ openPanel, setOpenPanel ] = useState( null );
	const togglePanel = useCallback(
		( key ) => setOpenPanel( ( prev ) => ( prev === key ? null : key ) ),
		[]
	);

	return (
		<InspectorControl
			advancedControls={
				<AdvancedTab
					attributes={ attributes }
					setAttributes={ setAttributes }
					deviceType={ deviceType }
					openPanel={ openPanel }
					onTogglePanel={ togglePanel }
				/>
			}
		/>
	);
};

export default memo( Inspector );
