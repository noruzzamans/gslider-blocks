import { __ } from '@wordpress/i18n';
import { Button, Notice, Popover } from '@wordpress/components';
import { useRef, useState } from '@wordpress/element';
import ImageControl from '@Components/image-control';
import Field from './Field';
import { isImageUrl } from './slideDeviceImages';
import type { DeviceImage, SlideDeviceImages } from './slideDeviceImages';
import type { SliderImage } from '../types';

/** The media library marks the page while it is open. */
const isLibraryOpen = () => document.body.classList.contains( 'modal-open' );

interface DeviceImageFieldProps {
	/** The device the image is for. */
	name: string;
	/** Which size to upload. */
	help: string;
	image: DeviceImage;
	onChange: ( image: DeviceImage ) => void;
}

/**
 * Chooses the image for one device.
 *
 * @param props
 * @param props.name     The device the image is for.
 * @param props.help     Which size to upload.
 * @param props.image    The chosen image.
 * @param props.onChange Gets the new image, or an empty object without one.
 * @return The field.
 */
const DeviceImageField = ( {
	name,
	help,
	image,
	onChange,
}: DeviceImageFieldProps ) => {
	const boxRef = useRef< HTMLDivElement >( null );
	// The control tells the address first and the ID last, one by one.
	const chosenUrl = useRef< string | null >( null );
	const [ isRefused, setIsRefused ] = useState( false );

	const finish = ( id: number | null ) => {
		const url = chosenUrl.current;
		const isWrong = !! url && ! isImageUrl( url );
		setIsRefused( isWrong );
		if ( ! isWrong ) {
			onChange( url ? { url, id: id ?? undefined } : {} );
		}
		// The pressed button can be gone. The last one opens the library.
		setTimeout( () => {
			const buttons = boxRef.current?.querySelectorAll( 'button' );
			buttons?.[ buttons.length - 1 ]?.focus();
		} );
	};

	return (
		<Field name={ name }>
			<div ref={ boxRef }>
				<ImageControl
					label={ name }
					imageUrl={ image.url }
					setImageUrl={ ( url: string | null ) => {
						chosenUrl.current = url;
					} }
					// The slide has one alternative text for all its images.
					setImageAlt={ () => {} }
					imageID={ image.id }
					setImageID={ finish }
					isImageSize={ false }
					helpText={ help }
				/>
			</div>
			{ isRefused && (
				<Notice status="error" isDismissible={ false }>
					{ __(
						'This file is not an image. Choose a JPG, PNG, GIF, WebP, AVIF or SVG file.',
						'gslider-blocks'
					) }
				</Notice>
			) }
		</Field>
	);
};

interface DeviceImagesPopoverProps {
	item: SliderImage;
	/** The toolbar button that opened it. */
	anchor: HTMLElement;
	onSave: ( values: SlideDeviceImages ) => void;
	/** Escape and Cancel. */
	onClose: () => void;
	/** The focus went somewhere else. */
	onFocusOutside: () => void;
}

/**
 * Chooses the images one slide shows on tablets and phones. They wait here
 * until they are saved.
 *
 * @param props
 * @param props.item           The slide.
 * @param props.anchor         The toolbar button, which it stands below.
 * @param props.onSave         Gets both images.
 * @param props.onClose        Closes the popover, on Escape or Cancel.
 * @param props.onFocusOutside Closes it when the focus is elsewhere.
 * @return The popover.
 */
export default function DeviceImagesPopover( {
	item,
	anchor,
	onSave,
	onClose,
	onFocusOutside,
}: DeviceImagesPopoverProps ) {
	const [ tablet, setTablet ] = useState< DeviceImage >( {
		url: item.tabletImageUrl,
		id: item.tabletImageId,
	} );
	const [ mobile, setMobile ] = useState< DeviceImage >( {
		url: item.mobileImageUrl,
		id: item.mobileImageId,
	} );

	return (
		<Popover
			anchor={ anchor }
			placement="bottom"
			// Stays on a narrow screen.
			shift
			onClose={ onClose }
			onFocusOutside={ () => {
				if ( ! isLibraryOpen() ) {
					onFocusOutside();
				}
			} }
			focusOnMount="firstElement"
			className="gslider-image-link-popover gslider-device-images-popover"
		>
			<div className="gslider-image-link-popover-wrapper">
				<div className="gslider-device-images-fields">
					<DeviceImageField
						name={ __( 'Tablet Image', 'gslider-blocks' ) }
						help={ __(
							'Best about 2000 px wide.',
							'gslider-blocks'
						) }
						image={ tablet }
						onChange={ setTablet }
					/>
					<DeviceImageField
						name={ __( 'Mobile Image', 'gslider-blocks' ) }
						help={ __(
							'Best about 1200 px wide.',
							'gslider-blocks'
						) }
						image={ mobile }
						onChange={ setMobile }
					/>
				</div>
				<p className="gslider-device-images-help">
					{ __(
						'Leave both empty to use the main image everywhere. A phone without an image of its own shows the tablet image. The lightbox always opens the main image.',
						'gslider-blocks'
					) }
				</p>
				<div className="gslider-image-link-popover-buttons-wrapper">
					<Button
						variant="primary"
						onClick={ () => onSave( { tablet, mobile } ) }
						className="gslider-image-link-save-button"
					>
						{ __( 'Save', 'gslider-blocks' ) }
					</Button>
					<Button
						variant="tertiary"
						onClick={ onClose }
						className="gslider-image-link-cancel-button"
					>
						{ __( 'Cancel', 'gslider-blocks' ) }
					</Button>
				</div>
			</div>
		</Popover>
	);
}
