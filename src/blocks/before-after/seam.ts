/**
 * Before/After Block - The seams that are not straight, for the labels, which
 * step aside for them. The stylesheet draws them.
 */

/**
 * How far a seam is from the divider.
 *
 * @param along      Place along the seam, from 0 at the top or the left to 1.
 * @param isMirrored Whether the share counts from the right or from below.
 * @return Percent of the frame, to the right or down.
 */
export type SeamOffset = ( along: number, isMirrored: boolean ) => number;

/**
 * The seam of a frame as it is drawn now.
 *
 * @param style Computed style of the frame.
 * @param value The share of the before image, in percent.
 */
export type Seam = (
	style: CSSStyleDeclaration,
	value: number
) => SeamOffset | undefined;

/** From the divider to the end of a seam that leans, in percent. */
const LEAN = '--gslider-ba-lean';

/** How far a curve bends, as in `_type-curve.scss`. */
const BEND = 6;

/**
 * A seam that leans.
 *
 * @param lean How much further it is at the top, in percent.
 * @return How far it is from the divider, the same for the eye when mirrored.
 */
export const leaning =
	( lean: number ): SeamOffset =>
	( along ) =>
		lean * ( 1 - 2 * along );

export const diagonalSeam: Seam = ( style ) => {
	const lean = parseFloat( style.getPropertyValue( LEAN ) );
	return lean ? leaning( lean ) : undefined;
};

/**
 * From 0 at both ends of a bend to 1 in its middle.
 * @param along
 */
const bow = ( along: number ) => 4 * along * ( 1 - along );

/**
 * The seam of the type Curve.
 *
 * @param wrapper Wrapper of the block.
 * @return The seam, or nothing in a browser that shows a straight one.
 */
export const curveSeam = ( wrapper: HTMLElement ): Seam | undefined => {
	if (
		! window.CSS?.supports?.( 'clip-path', 'shape(from 0 0, line to 0 0)' )
	) {
		return undefined;
	}
	return ( style, value ) => {
		const isArc = wrapper.classList.contains( 'is-curve-arc' );
		const bend = Math.min( BEND, value, 100 - value );
		return ( along, isMirrored ) => {
			let offset;
			if ( isArc ) {
				offset = bow( along ) - 1;
			} else {
				offset = along < 0.5 ? bow( 2 * along ) : -bow( 2 * along - 1 );
			}
			return bend * offset * ( isMirrored ? -1 : 1 );
		};
	};
};
