/** The decisions of the touch gestures, without a page. */
import { describe, expect, it } from 'vitest';
import {
	reduceGesture,
	START,
	type GestureEffect,
	type GestureInput,
} from '../../src/zoom/pinch.js';

type Step = [
	type: GestureInput[ 'type' ],
	id: number,
	x?: number,
	y?: number,
	more?: Partial< GestureInput >,
];

/** Plays the steps, and gives the last state and every effect. */
function play( ...steps: Step[] ) {
	let state = START;
	const effects: ( GestureEffect | null )[] = [];
	for ( const [ type, id, x = 0, y = 0, more ] of steps ) {
		const next = reduceGesture( state, {
			type,
			id,
			x,
			y,
			pointerType: 'touch',
			isPrimary: false,
			canZoom: true,
			...more,
		} );
		state = next.state;
		effects.push( next.effect );
	}
	return { state, effects };
}
const names = ( effects: ( GestureEffect | null )[] ) =>
	effects.map( ( effect ) => effect?.type ?? '-' ).join( ' ' );

const TWO: Step[] = [
	[ 'down', 1, 100, 100 ],
	[ 'down', 2, 200, 100 ],
];

describe( 'a pinch', () => {
	it( 'has a factor and a midpoint', () => {
		const { effects } = play(
			...TWO,
			[ 'move', 2, 300, 100 ],
			[ 'move', 1, 100, 300 ],
			[ 'move', 1, 250, 100 ]
		);
		expect( effects ).toEqual( [
			null,
			{ type: 'start', x: 150, y: 100 },
			{ type: 'zoom', factor: 2, x: 200, y: 100 },
			{ type: 'zoom', factor: Math.sqrt( 8 ), x: 200, y: 200 },
			{ type: 'zoom', factor: 0.5, x: 275, y: 100 },
		] );
	} );

	it.each< [ string, string, Step[] ] >( [
		[
			'ignores a third finger, also when it lifts',
			'- start - - - zoom',
			[
				...TWO,
				[ 'down', 3, 500, 500 ],
				[ 'move', 3, 600, 500 ],
				[ 'up', 3 ],
				[ 'move', 1, 50, 100 ],
			],
		],
		[
			'ignores the cancel of a third finger',
			'- start - - zoom',
			[
				...TWO,
				[ 'down', 3, 500, 500 ],
				[ 'cancel', 3 ],
				[ 'move', 1, 50, 100 ],
			],
		],
		[
			'ends when the first finger lifts',
			'- start end - -',
			[ ...TWO, [ 'up', 1 ], [ 'move', 2, 400, 100 ], [ 'up', 2 ] ],
		],
		[
			'ends when the second finger lifts',
			'- start end - -',
			[ ...TWO, [ 'up', 2 ], [ 'move', 1, 0, 100 ], [ 'up', 1 ] ],
		],
		[
			'ends when one is cancelled, and forgets both',
			'- start end - -',
			[ ...TWO, [ 'cancel', 2 ], [ 'move', 1, 0, 100 ], [ 'up', 1 ] ],
		],
		[
			'starts again when a finger is put back',
			'- start end start zoom',
			[
				...TWO,
				[ 'up', 2 ],
				[ 'down', 4, 300, 100 ],
				[ 'move', 4, 500, 100 ],
			],
		],
		[
			'never starts with a mouse or a pen',
			'- - - - -',
			[
				[ 'down', 1, 100, 100 ],
				[ 'down', 2, 200, 100, { pointerType: 'mouse' } ],
				[ 'down', 3, 300, 100, { pointerType: 'pen' } ],
				[ 'move', 1, 0, 0 ],
				[ 'up', 1 ],
			],
		],
		[
			'never starts under the shortest distance',
			'- - -',
			[
				[ 'down', 1, 100, 100 ],
				[ 'down', 2, 109, 100 ],
				[ 'move', 2, 300, 100 ],
			],
		],
		[
			'starts at the shortest distance',
			'- start',
			[
				[ 'down', 1, 100, 100 ],
				[ 'down', 2, 110, 100 ],
			],
		],
		[
			'never starts on what cannot zoom',
			'- - -',
			[
				[ 'down', 1, 100, 100 ],
				[ 'down', 2, 200, 100, { canZoom: false } ],
				[ 'move', 2, 300, 100 ],
			],
		],
		[
			'drops a place that is no number',
			'- - start - - zoom',
			[
				[ 'down', 1, 100, 100 ],
				[ 'down', 2, NaN, 100 ],
				[ 'down', 3, 200, 100 ],
				[ 'move', 3, Infinity, 100 ],
				[ 'move', 1, 100, NaN ],
				[ 'move', 3, 300, 100 ],
			],
		],
		[
			'ends when a first finger lands: the end of the others was not told',
			'- start end start',
			[
				...TWO,
				[ 'down', 5, 100, 100, { isPrimary: true } ],
				[ 'down', 6, 200, 100 ],
			],
		],
	] )( '%s', ( _name, expected, steps ) => {
		expect( names( play( ...steps ).effects ) ).toBe( expected );
	} );
} );

it( 'ends as it began when every finger is up, in any order', () => {
	// The same sequence each time: a small generator with a fixed seed.
	let seed = 7;
	const pick = ( below: number ) => {
		seed = ( seed * 1103515245 + 12345 ) % 2147483648;
		return Math.floor( ( seed / 2147483648 ) * below );
	};
	for ( let round = 0; round < 500; round++ ) {
		const down = new Set< number >();
		const steps: Step[] = [];
		for ( let step = 0; step < 12; step++ ) {
			const id = pick( 4 );
			const place = [ pick( 500 ), pick( 500 ) ] as const;
			if ( ! down.has( id ) ) {
				down.add( id );
				steps.push( [ 'down', id, ...place ] );
			} else if ( pick( 3 ) ) {
				steps.push( [ 'move', id, ...place ] );
			} else {
				down.delete( id );
				steps.push( [ pick( 4 ) ? 'up' : 'cancel', id ] );
			}
		}
		down.forEach( ( id ) => steps.push( [ 'up', id ] ) );
		const { state, effects } = play( ...steps );
		expect( state ).toEqual( START );
		const count = ( type: string ) =>
			effects.filter( ( effect ) => effect?.type === type ).length;
		expect( count( 'start' ) ).toBe( count( 'end' ) );
	}
} );
