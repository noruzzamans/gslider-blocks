/**
 * Before/After Block - The math of the divider.
 */

/** Travel in px after which a press of a finger is no tap any more. */
const SLOP = 8;

/** This near to an edge of the frame, in px, the pointer means the end. */
const REACH = 8;

/** Where the way to the end begins to stretch, in px from the edge. */
const STRETCH = 48;

/** How a handle is held. Its center is seldom hit exactly. */
export interface Hold {
	/** Place of the press in the window, in px from the left. */
	x: number;
	/** Position of the divider at the press, in percent. */
	value: number;
}

/**
 * The way to the edge that is 0. A pointer cannot always go as far as the
 * divider has to, so the last part of its way is stretched, without a jump.
 *
 * @param passed   Place of the pointer from the edge, in px.
 * @param start    Where the stretched part begins, in px from the edge.
 * @param distance From the pointer to the divider before that, in px.
 * @return Place of the divider from the edge, in px.
 */
const towardsEdge = ( passed: number, start: number, distance: number ) => {
	// A handle that is taken right at the edge still has a way to go.
	const end = Math.min( REACH, start / 2 );
	return passed <= end
		? 0
		: ( ( start + distance ) * ( passed - end ) ) / ( start - end );
};

/**
 * Turns the place of a pointer into the share of the before image.
 *
 * @param x           Place from the left edge of the window, in px.
 * @param frame       The frame, as `getBoundingClientRect()` gives it.
 * @param frame.left
 * @param frame.right
 * @param direction   Direction of the frame. In `rtl` its right edge is 0.
 * @param hold        How the handle is held. Without it the divider goes to
 *                    the pointer.
 * @return A number from 0 to 100.
 */
export const pointToValue = (
	x: number,
	{ left, right }: Pick< DOMRect, 'left' | 'right' >,
	direction: string,
	hold?: Hold
) => {
	const width = right - left;
	const fromEdge = ( place: number ) =>
		direction === 'rtl' ? right - place : place - left;
	const passed = fromEdge( x );

	// The stretched parts leave out the place where the handle was taken.
	const stretch = Math.min( STRETCH, width / 2 );
	const held = hold ? fromEdge( hold.x ) : width / 2;
	const distance = hold ? ( hold.value / 100 ) * width - held : 0;
	const start = Math.min( stretch, held );
	const startOfEnd = Math.min( stretch, width - held );

	let place = passed + distance;
	if ( passed < start ) {
		place = towardsEdge( passed, start, distance );
	} else if ( width - passed < startOfEnd ) {
		place = width - towardsEdge( width - passed, startOfEnd, -distance );
	}
	return Math.min( Math.max( ( place / width ) * 100, 0 ), 100 );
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
