import { useEffect } from '@wordpress/element';
import type { RefObject } from 'react';
import { initComparison } from './comparison';

/**
 * Lets the author move the divider in a selected block. The first press only
 * selects the block. The position is a preview and is not stored.
 *
 * @param wrapperRef Wrapper of the block.
 * @param isActive   Whether the block is selected and shows a comparison.
 */
const useTryDivider = (
	wrapperRef: RefObject< HTMLElement >,
	isActive: boolean
) => {
	useEffect( () => {
		const wrapper = wrapperRef.current;
		if ( ! isActive || ! wrapper ) {
			return undefined;
		}
		// The editor drags a selected block by its content. Here a drag moves
		// the divider; the block moves with the handle of its toolbar.
		const stopBlockDrag = ( event: DragEvent ) => {
			event.preventDefault();
			event.stopImmediatePropagation();
		};
		wrapper.addEventListener( 'dragstart', stopBlockDrag, true );
		const stopComparison = initComparison( wrapper );
		return () => {
			wrapper.removeEventListener( 'dragstart', stopBlockDrag, true );
			stopComparison();
		};
	}, [ wrapperRef, isActive ] );
};

export default useTryDivider;
