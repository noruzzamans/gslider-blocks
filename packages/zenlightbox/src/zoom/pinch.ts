import { PINCH_MIN_DISTANCE } from '../core/constants.js';
import type { Point, ZoomController } from '../engines/engine.js';
import { FITTED } from './math.js';

/** What a pointer on the stage did, in viewport pixels. */
export interface GestureInput extends Point {
	/** `cancel` when the browser has taken the pointer away. */
	readonly type: 'down' | 'move' | 'up' | 'cancel';
	readonly id: number;
	readonly pointerType: string;
	/** True for the first finger of those on the screen. */
	readonly isPrimary: boolean;
	/** Whether the current item can zoom. */
	readonly canZoom: boolean;
}

interface Finger extends Point {
	readonly id: number;
}

export interface GestureState {
	/** The first two on the stage. No other one counts. */
	readonly fingers: readonly Finger[];
	/** How far apart the two were when the pinch began, or 0 without one. */
	readonly distance: number;
}

/** What is to be done. The point is the middle between the two fingers. */
export type GestureEffect =
	| ( Point & { readonly type: 'start' } )
	/** `factor` is counted from the start of the pinch. */
	| ( Point & { readonly type: 'zoom'; readonly factor: number } )
	| { readonly type: 'end' };

export const START: GestureState = { fingers: [], distance: 0 };

const measure = ( [ a, b ]: readonly Finger[] ) =>
	a && b ? Math.hypot( a.x - b.x, a.y - b.y ) : 0;
const middle = ( [ a, b ]: readonly Finger[] ): Point => ( {
	x: ( a!.x + b!.x ) / 2,
	y: ( a!.y + b!.y ) / 2,
} );

/** Decides what a gesture is. It keeps nothing and touches nothing. */
export function reduceGesture(
	state: GestureState,
	input: GestureInput
): { state: GestureState; effect: GestureEffect | null } {
	const { type, id, x, y } = input;
	const { fingers, distance } = state;
	const same = { state, effect: null };
	const isKnown = fingers.some( ( finger ) => finger.id === id );
	const isPlace = Number.isFinite( x ) && Number.isFinite( y );
	if ( input.pointerType !== 'touch' ) {
		return same;
	}
	if ( type === 'down' ) {
		if ( ! isPlace ) {
			return same;
		}
		if ( input.isPrimary || isKnown ) {
			// The end of the others was not told.
			return {
				state: { fingers: [ { id, x, y } ], distance: 0 },
				effect: distance ? { type: 'end' } : null,
			};
		}
		if ( fingers.length > 1 ) {
			return same;
		}
		const next = [ ...fingers, { id, x, y } ];
		const apart = measure( next );
		return input.canZoom && apart >= PINCH_MIN_DISTANCE
			? {
					state: { fingers: next, distance: apart },
					effect: { type: 'start', ...middle( next ) },
			  }
			: { state: { fingers: next, distance: 0 }, effect: null };
	}
	if ( ! isKnown ) {
		return same;
	}
	if ( type === 'move' ) {
		if ( ! isPlace ) {
			return same;
		}
		const next = fingers.map( ( finger ) =>
			finger.id === id ? { id, x, y } : finger
		);
		return {
			state: { fingers: next, distance },
			effect: distance
				? {
						type: 'zoom',
						factor: measure( next ) / distance,
						...middle( next ),
				  }
				: null,
		};
	}
	return {
		state: {
			fingers:
				type === 'up'
					? fingers.filter( ( finger ) => finger.id !== id )
					: [],
			distance: 0,
		},
		effect: distance ? { type: 'end' } : null,
	};
}

const TYPES: Record< string, GestureInput[ 'type' ] > = {
	pointerdown: 'down',
	pointermove: 'move',
	pointerup: 'up',
	pointercancel: 'cancel',
	lostpointercapture: 'cancel',
};

/** Zooms with two fingers on the stage, once in each frame. */
export function createPinchRecognizer( {
	stage,
	controller,
	signal,
	onStart,
	onEnd,
	onRelease,
}: {
	stage: HTMLElement;
	controller: ZoomController;
	signal: AbortSignal;
	onStart: () => void;
	/** The ratio stays as it is. `isCut` when it was not the fingers. */
	onEnd: ( isCut: boolean ) => void;
	/** After a pinch no finger is on the stage any more. */
	onRelease: () => void;
} ) {
	let state = START;
	let image = FITTED;
	/** The image and the point between the fingers when the pinch began. */
	let from = { image, point: { x: 0, y: 0 } };
	let isActive = false;
	/** From the start of a pinch until the last finger is up. */
	let isHeld = false;
	let write: ( () => void ) | null = null;
	let frame = 0;

	controller.on( 'change', ( next ) => ( image = next ) );

	function flush() {
		cancelAnimationFrame( frame );
		const run = write;
		write = null;
		run?.();
	}

	/**
	 * What was between the fingers at the start goes where their middle is now.
	 * It is counted from the start and not from the last frame: near the fitted
	 * size the image is held in the centre, and it has to come back from there.
	 */
	function zoom( factor: number, point: Point ) {
		const { ratio } = from.image;
		// Two fingers on one place have the factor 0.
		controller.zoomTo( Math.max( 1, ratio * factor ), point );
		const { left, top, width, height } = stage.getBoundingClientRect();
		const scale = controller.ratio / ratio;
		const place = ( now: number, then: number, was: number, at: number ) =>
			now - at - ( then - at - was ) * scale;
		controller.pan(
			place( point.x, from.point.x, from.image.x, left + width / 2 ) -
				image.x,
			place( point.y, from.point.y, from.image.y, top + height / 2 ) -
				image.y
		);
	}

	/** Ends the pinch, and the fingers do nothing until the next one. */
	function stop( isCut = true ) {
		if ( isActive ) {
			isActive = false;
			cancelAnimationFrame( frame );
			write = null;
			onEnd( isCut );
		}
	}

	function handle( event: PointerEvent ) {
		const { type, pointerId: id, pointerType, isPrimary } = event;
		// A finger is held by the element under it. That one loses it when the
		// stage takes it.
		if ( type === 'lostpointercapture' && event.target !== stage ) {
			return;
		}
		const next = reduceGesture( state, {
			type: TYPES[ type ]!,
			id,
			pointerType,
			isPrimary,
			x: event.clientX,
			y: event.clientY,
			canZoom: controller.maxRatio > 1,
		} );
		state = next.state;
		const { effect } = next;
		if ( effect?.type === 'start' ) {
			for ( const finger of state.fingers ) {
				try {
					// Not before: a tap would hit the stage and not the image.
					stage.setPointerCapture( finger.id );
				} catch {
					// The finger is up already.
				}
			}
			isHeld = true;
			onStart();
			isActive = true;
			from = { image, point: { x: effect.x, y: effect.y } };
		} else if ( effect?.type === 'zoom' && isActive ) {
			if ( ! write ) {
				frame = requestAnimationFrame( flush );
			}
			write = () => zoom( effect.factor, effect );
		} else if ( effect?.type === 'end' ) {
			flush();
			stop( false );
		}
		if ( isHeld && ! state.fingers.length ) {
			isHeld = false;
			onRelease();
		}
	}

	for ( const type of Object.keys( TYPES ) ) {
		stage.addEventListener( type, handle as EventListener, {
			capture: true,
			signal,
		} );
	}

	return {
		stop,
		get isActive() {
			return isActive;
		},
		get isHeld() {
			return isHeld;
		},
	};
}
