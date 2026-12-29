/**
 * Before/After Block - The math of the divider.
 */

/** Travel in px after which a press of a finger is no tap any more. */
const SLOP = 8;

/**
 * Turns a point into the share of the before image.
 *
 * @param x           Place from the left edge of the window, in px.
 * @param frame       The frame, as `getBoundingClientRect()` gives it.
 * @param frame.left
 * @param frame.right
 * @param direction   Direction of the frame. In `rtl` its right edge is 0.
 * @return A number from 0 to 100.
 */
export const pointToValue = (
	x: number,
	{ left, right }: Pick< DOMRect, 'left' | 'right' >,
	direction: string
) => {
	const passed = direction === 'rtl' ? right - x : x - left;
	return Math.min( Math.max( ( passed / ( right - left ) ) * 100, 0 ), 100 );
};

/**
 * Tells where a press is going: along the way of the divider, or across it, as
 * a page scroll does.
 *
 * @param sideways Travel to the side since the press, in px.
 * @param down     Travel up or down since the press, in px.
 * @return `null` while it can still be a tap.
 */
export const directionOfTravel = ( sideways: number, down: number ) => {
	if ( Math.hypot( sideways, down ) < SLOP ) {
		return null;
	}
	return Math.abs( sideways ) > Math.abs( down ) ? 'along' : 'across';
};
