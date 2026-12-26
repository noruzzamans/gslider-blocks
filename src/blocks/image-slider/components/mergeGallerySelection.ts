import type { SliderImage } from '../types';

/**
 * The slides after a new choice in the gallery. A slide that stays keeps what
 * was set for it in the block. A setting added to the slides later belongs in
 * here too, or "Edit images" drops it.
 *
 * @param selection The chosen images, as slides with nothing set.
 * @param images    The slides there are now.
 * @return The new slides, in the order of the selection.
 */
const mergeGallerySelection = (
	selection: SliderImage[],
	images: SliderImage[]
): SliderImage[] =>
	selection.map( ( fresh ) => {
		const existing = images.find( ( image ) => image.id === fresh.id );
		if ( ! existing ) {
			return fresh;
		}
		return {
			...fresh,
			link: existing.link ?? fresh.link,
			tooltipText: existing.tooltipText ?? fresh.tooltipText,
			videoSource: existing.videoSource ?? fresh.videoSource,
			videoExternalUrl:
				existing.videoExternalUrl ?? fresh.videoExternalUrl,
			videoExternalId: existing.videoExternalId ?? fresh.videoExternalId,
			...( existing.videoFileUrl && {
				videoFileUrl: existing.videoFileUrl,
			} ),
			...( existing.videoFileId && {
				videoFileId: existing.videoFileId,
			} ),
			...( existing.videoPlayback && {
				videoPlayback: existing.videoPlayback,
			} ),
			...( 'altDecorative' in existing && {
				altDecorative: existing.altDecorative,
			} ),
			...( existing.hidden === true && { hidden: true } ),
			...( existing.slideHash && { slideHash: existing.slideHash } ),
			// The other slides follow the media library.
			...( existing.textEdited && {
				alt: existing.alt,
				caption: existing.caption,
				textEdited: true,
			} ),
		};
	} );

export default mergeGallerySelection;
