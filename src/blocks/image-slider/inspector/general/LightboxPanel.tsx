import { __ } from '@wordpress/i18n';
import { PanelBody } from '@wordpress/components';
import ResponsiveAlignmentControl from '@Components/responsive-alignment-control';
import ResponsiveToggleControl from '@Components/responsive-toggle-control';
import type { PanelProps } from '../../types';

const LIGHTBOX_CAPTION_OPTIONS = [
	{ label: __( 'Same as slide', 'gslider-blocks' ), value: '' },
	{ label: __( 'Show', 'gslider-blocks' ), value: 'show' },
	{ label: __( 'Hide', 'gslider-blocks' ), value: 'hide' },
];

/**
 * General tab: the panel for what the lightbox shows. inspector.tsx leaves it
 * out on a device where the lightbox is off.
 *
 * @param props               Component properties.
 * @param props.attributes    Block attributes.
 * @param props.setAttributes Attribute setter.
 * @param props.openPanels    The open panel of each tab.
 * @param props.togglePanel   Opens or closes a panel.
 * @return The panel.
 */
const LightboxPanel = ( {
	attributes,
	setAttributes,
	openPanels,
	togglePanel,
}: PanelProps ) => {
	const {
		deviceType,
		lightboxCaption,
		lightboxCounter,
		lightboxThumbnails,
		lightboxZoom,
		lightboxFullscreen,
		lightboxSlideshow,
	} = attributes;

	return (
		<PanelBody
			title={ __( 'Lightbox', 'gslider-blocks' ) }
			opened={ openPanels.general === 'lightbox' }
			onToggle={ () => togglePanel( 'general', 'lightbox' ) }
		>
			<ResponsiveAlignmentControl
				label={ __( 'Caption', 'gslider-blocks' ) }
				className="gslider-image-slider-lightbox-caption"
				options={ LIGHTBOX_CAPTION_OPTIONS }
				alignmentValue={ lightboxCaption }
				setAlignmentValue={ ( value ) =>
					setAttributes( { lightboxCaption: value } )
				}
				deviceType={ deviceType }
				setAttributes={ setAttributes }
			/>
			<ResponsiveToggleControl
				label={ __( 'Counter', 'gslider-blocks' ) }
				toggleValue={ lightboxCounter }
				setToggleValue={ ( value ) =>
					setAttributes( { lightboxCounter: value } )
				}
				deviceType={ deviceType }
				setAttributes={ setAttributes }
			/>
			<ResponsiveToggleControl
				label={ __( 'Thumbnails', 'gslider-blocks' ) }
				toggleValue={ lightboxThumbnails }
				setToggleValue={ ( value ) =>
					setAttributes( { lightboxThumbnails: value } )
				}
				deviceType={ deviceType }
				setAttributes={ setAttributes }
			/>
			<ResponsiveToggleControl
				label={ __( 'Zoom', 'gslider-blocks' ) }
				toggleValue={ lightboxZoom }
				setToggleValue={ ( value ) =>
					setAttributes( { lightboxZoom: value } )
				}
				deviceType={ deviceType }
				setAttributes={ setAttributes }
			/>
			<ResponsiveToggleControl
				label={ __( 'Fullscreen button', 'gslider-blocks' ) }
				toggleValue={ lightboxFullscreen }
				setToggleValue={ ( value ) =>
					setAttributes( { lightboxFullscreen: value } )
				}
				deviceType={ deviceType }
				setAttributes={ setAttributes }
			/>
			<p className="components-base-control__help">
				{ __(
					'Some phones do not show this button.',
					'gslider-blocks'
				) }
			</p>
			<ResponsiveToggleControl
				label={ __( 'Slideshow button', 'gslider-blocks' ) }
				toggleValue={ lightboxSlideshow }
				setToggleValue={ ( value ) =>
					setAttributes( { lightboxSlideshow: value } )
				}
				deviceType={ deviceType }
				setAttributes={ setAttributes }
			/>
			<p className="components-base-control__help">
				{ __(
					'Visitors start and pause the slideshow. Nothing plays by itself.',
					'gslider-blocks'
				) }
			</p>
		</PanelBody>
	);
};

export default LightboxPanel;
