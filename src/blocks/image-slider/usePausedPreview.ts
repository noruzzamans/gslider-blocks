import { useEffect, useRef, useState } from '@wordpress/element';
import type { RefObject } from 'react';
import type { Swiper } from 'swiper/types';

/**
 * The play/pause button of the preview in the editor.
 *
 * @param swiperRef The Swiper of the preview.
 * @param hasButton Whether the preview shows the button.
 * @return Whether the preview is paused, what a press on the button does, and
 *         what to call when the Swiper is created again, which plays.
 */
const usePausedPreview = (
	swiperRef: RefObject< Swiper | null >,
	hasButton: boolean
) => {
	const [ isPaused, setIsPaused ] = useState( false );
	// Swiper would also start a slider whose autoplay is off or has ended.
	const hasStopped = useRef( false );

	const reset = () => {
		hasStopped.current = false;
		setIsPaused( false );
	};

	const toggle = () => {
		const autoplay = swiperRef.current?.autoplay;
		if ( isPaused ) {
			if ( hasStopped.current ) {
				autoplay?.start();
			}
			reset();
			return;
		}
		if ( autoplay?.running ) {
			autoplay.stop();
			hasStopped.current = true;
		}
		setIsPaused( true );
	};

	// Without the button nothing could start the preview again.
	useEffect( () => {
		if ( ! hasButton && isPaused ) {
			toggle();
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [ hasButton ] );

	return { isPaused, toggle, reset };
};

export default usePausedPreview;
