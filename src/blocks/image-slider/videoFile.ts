import type { SliderImage } from './types';

const FILE_URL = /^https?:\/\/[^\s"'<>]+$/i;
const FILE_TYPE = /\.(mp4|m4v|webm|ogv|ogg|mov)$/i;

/**
 * Whether an address is one of a video file that a browser can play.
 *
 * What save() prints depends on it and is frozen in posts, so it does not use
 * the shared parser. A test compares the two.
 *
 * @param url Address.
 * @return True for an absolute address of such a file.
 */
export const isFileVideoUrl = ( url: unknown ): boolean => {
	if ( typeof url !== 'string' || ! FILE_URL.test( url ) ) {
		return false;
	}
	try {
		return FILE_TYPE.test( new URL( url ).pathname );
	} catch ( error ) {
		return false;
	}
};

/**
 * Whether a slide plays a video file.
 *
 * @param item              Slide.
 * @param item.videoSource
 * @param item.videoFileUrl
 * @return True when it has a file that can be played.
 */
export const isFileVideo = ( {
	videoSource,
	videoFileUrl,
}: Pick< SliderImage, 'videoSource' | 'videoFileUrl' > ): boolean =>
	videoSource === 'file' && isFileVideoUrl( videoFileUrl );
