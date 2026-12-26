import type { SliderImage } from '../types';

/** A chosen image, or an empty object without one. */
export interface DeviceImage {
	url?: string;
	id?: number;
}

/** What the popover holds. */
export interface SlideDeviceImages {
	tablet: DeviceImage;
	mobile: DeviceImage;
}

const IMAGE_FILE = /\.(?:jpe?g|png|gif|webp|avif|svg)$/i;

/**
 * Whether an address is that of an image. The media library of the control
 * offers every kind of file.
 *
 * @param url Address, also with a query string.
 * @return False for another file and for an empty value.
 */
export const isImageUrl = ( url?: string | null ): boolean =>
	IMAGE_FILE.test( ( url ?? '' ).split( /[?#]/ )[ 0 ] );

/**
 * Sets or removes the tablet and the phone image of one slide. The slide is
 * found by its place, because a slide can have no ID. An image that is removed
 * leaves no key, so the slide is saved as if it never had one.
 *
 * @param images        The slides.
 * @param index         Place of the slide.
 * @param values        What the popover holds.
 * @param values.tablet
 * @param values.mobile
 * @return The slides with the change. The other slides are the same objects.
 */
export const applyDeviceImages = (
	images: SliderImage[],
	index: number,
	{ tablet, mobile }: SlideDeviceImages
): SliderImage[] =>
	images.map( ( image, i ) => {
		if ( i !== index ) {
			return image;
		}
		const {
			tabletImageUrl,
			tabletImageId,
			mobileImageUrl,
			mobileImageId,
			...others
		} = image;
		return {
			...others,
			...( tablet.url && {
				tabletImageUrl: tablet.url,
				...( tablet.id && { tabletImageId: tablet.id } ),
			} ),
			...( mobile.url && {
				mobileImageUrl: mobile.url,
				...( mobile.id && { mobileImageId: mobile.id } ),
			} ),
		};
	} );
