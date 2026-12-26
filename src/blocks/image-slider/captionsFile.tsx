import { isCaptionsUrl } from '@Carousel/videoCaptions';
import type { SliderImage } from './types';

/**
 * The captions of a video that a click starts, for its box. videoCaptions.ts
 * gives them to the player.
 *
 * @param item Slide with a video.
 * @return Attributes, none without a captions file.
 */
export const captionsData = ( item: SliderImage ) =>
	item.videoSource === 'file' && isCaptionsUrl( item.videoCaptionsUrl )
		? {
				'data-captions-src': item.videoCaptionsUrl,
				'data-captions-lang': item.videoCaptionsLang || undefined,
				'data-captions-label': item.videoCaptionsLabel || undefined,
		  }
		: {};

/**
 * The captions of a looping video. They are on from the start: the video has no
 * controls to switch them on.
 *
 * `default` comes first: before the end of the tag the content filter of
 * WordPress 6.6 takes it for a part of the slash and removes it.
 *
 * @param item Slide with a looping video.
 * @return The track, or null without a captions file.
 */
export const captionsTrack = ( item: SliderImage ) =>
	isCaptionsUrl( item.videoCaptionsUrl ) ? (
		<track
			default
			kind="captions"
			src={ item.videoCaptionsUrl }
			srcLang={ item.videoCaptionsLang || undefined }
			label={ item.videoCaptionsLabel || undefined }
		/>
	) : null;
