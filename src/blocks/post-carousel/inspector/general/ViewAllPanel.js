/* eslint-disable import/no-unresolved */
import { __ } from '@wordpress/i18n';
import { PanelBody, ToggleControl } from '@wordpress/components';
import { TEXT_ALIGN } from '@Constants';
import SwitcherControl from '@Components/switcher-control';
import InputControls from '@Components/input-control';
import ColorControl from '@Components/color-control';

/**
 * Inspector panel for the optional "View all posts" link under the carousel.
 *
 * A carousel shows a few posts; the link takes visitors to the rest. Without
 * a URL it points to the archive of the one category or tag the query uses,
 * or else to the posts page of the post type.
 *
 * @param {Object}   props               Component properties.
 * @param {Object}   props.attributes    Current block attributes.
 * @param {Function} props.setAttributes Block attribute setter callback.
 * @param {boolean}  props.isOpen        Whether panel is expanded.
 * @param {Function} props.onToggle      Panel toggle callback.
 * @return {Element} View all link panel element.
 */
const ViewAllPanel = ( { attributes, setAttributes, isOpen, onToggle } ) => {
	const {
		showViewAll,
		viewAllText,
		viewAllUrl,
		viewAllAlign,
		viewAllColor,
		viewAllColorHover,
	} = attributes;

	return (
		<PanelBody
			title={ __( 'View All Link', 'gslider-blocks' ) }
			opened={ isOpen }
			onToggle={ onToggle }
		>
			<ToggleControl
				label={ __( 'Show View All Link', 'gslider-blocks' ) }
				help={ __(
					'A link under the carousel to the rest of the posts.',
					'gslider-blocks'
				) }
				checked={ Boolean( showViewAll ) }
				onChange={ ( value ) =>
					setAttributes( { showViewAll: value } )
				}
			/>
			{ showViewAll && (
				<>
					<InputControls
						label={ __( 'Link Text', 'gslider-blocks' ) }
						value={ viewAllText }
						onChangeValue={ ( value ) =>
							setAttributes( { viewAllText: value } )
						}
						helpText={ __(
							'Empty shows "View all posts".',
							'gslider-blocks'
						) }
					/>
					<InputControls
						label={ __( 'Link URL', 'gslider-blocks' ) }
						value={ viewAllUrl }
						onChangeValue={ ( value ) =>
							setAttributes( { viewAllUrl: value } )
						}
						helpText={ __(
							'Empty links to the archive of the one category or tag the query uses, or else to the posts page.',
							'gslider-blocks'
						) }
					/>
					<SwitcherControl
						label={ __( 'Alignment', 'gslider-blocks' ) }
						options={ TEXT_ALIGN }
						value={ viewAllAlign || 'center' }
						onChange={ ( value ) =>
							setAttributes( { viewAllAlign: value } )
						}
					/>
					<ColorControl
						label={ __( 'Link Color', 'gslider-blocks' ) }
						color={ viewAllColor }
						onChangeColor={ ( value ) =>
							setAttributes( { viewAllColor: value } )
						}
					/>
					<ColorControl
						label={ __( 'Link Hover Color', 'gslider-blocks' ) }
						color={ viewAllColorHover }
						onChangeColor={ ( value ) =>
							setAttributes( { viewAllColorHover: value } )
						}
					/>
				</>
			) }
		</PanelBody>
	);
};

export default ViewAllPanel;
