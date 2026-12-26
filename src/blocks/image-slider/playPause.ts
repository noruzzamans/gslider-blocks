import type { ImageSliderAttributes } from './types';

/**
 * Whether the slider has a play/pause button: it moves on its own, and the
 * button is on. The only place of this rule.
 *
 * @param attributes               Block attributes.
 * @param attributes.autoplay      Whether the slider moves on its own.
 * @param attributes.showPlayPause Not set in sliders saved before 1.2.5.
 * @return True when it has one.
 */
export const showsPlayPause = ( {
	autoplay,
	showPlayPause,
}: Partial<
	Pick< ImageSliderAttributes, 'autoplay' | 'showPlayPause' >
> ): boolean => autoplay === true && showPlayPause === true;
