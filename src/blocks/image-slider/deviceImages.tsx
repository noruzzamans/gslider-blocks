import { deviceImageSources } from '@Carousel/deviceImage';
import type { Device, SliderImage } from './types';
import visibleSlides from './visibleSlides';

/** The breakpoints of the block. */
const WIDTHS = { tabletMax: 1024, mobileMax: 767 };

const sourcesOf = ( { tabletImageUrl, mobileImageUrl }: SliderImage ) =>
	deviceImageSources(
		{ tabletUrl: tabletImageUrl, mobileUrl: mobileImageUrl },
		WIDTHS
	);

/**
 * Whether visitors get at least one slide with an image of its own for tablets
 * or phones.
 *
 * @param images Slides of the block.
 * @return True with at least one.
 */
export const hasDeviceImage = ( images: SliderImage[] = [] ): boolean =>
	visibleSlides( images ).some( ownsDeviceImage );

/**
 * Whether a slide has an image of its own for tablets or phones, also one that
 * is hidden.
 *
 * @param item The slide.
 * @return True with at least one.
 */
export const ownsDeviceImage = ( item: SliderImage ): boolean =>
	sourcesOf( item ).length > 0;

/**
 * The image the canvas shows for the previewed device. A `<picture>` would go
 * by the width of the canvas, which is not always that of the device.
 *
 * @param item   The slide.
 * @param device The previewed device.
 * @return Address of the image a visitor sees there.
 */
export const imageUrlOn = (
	item: SliderImage,
	device: Device
): string | undefined => {
	const { url, tabletImageUrl, mobileImageUrl } = item;
	const tablet = tabletImageUrl?.trim() || url;
	const byDevice = {
		Desktop: url,
		Tablet: tablet,
		Mobile: mobileImageUrl?.trim() || tablet,
	};
	return byDevice[ device ];
};

/**
 * The image of a slide, in a `<picture>` when the slide has another image for
 * tablets or phones. The stylesheet gives the `<picture>` no box.
 *
 * @param item  The slide.
 * @param image Its image.
 * @return The image alone for every other slide.
 */
export const withDeviceImages = ( item: SliderImage, image: JSX.Element ) => {
	const sources = sourcesOf( item );
	return sources.length ? (
		<picture>
			{ sources.map( ( { media, srcset } ) => (
				<source key={ media } media={ media } srcSet={ srcset } />
			) ) }
			{ image }
		</picture>
	) : (
		image
	);
};
