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
			canPan: false,
			isAtEdge: () => false,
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
			{ type: 'pinch', x: 150, y: 100 },
			{ type: 'zoom', factor: 2, x: 200, y: 100 },
			{ type: 'zoom', factor: Math.sqrt( 8 ), x: 200, y: 200 },
			{ type: 'zoom', factor: 0.5, x: 275, y: 100 },
		] );
	} );

	it.each< [ string, string, Step[] ] >( [
		[
			'ignores a third finger, also when it lifts',
			'- pinch - - - zoom',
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
			'- pinch - - zoom',
			[
				...TWO,
				[ 'down', 3, 500, 500 ],
				[ 'cancel', 3 ],
				[ 'move', 1, 50, 100 ],
			],
		],
		[
			'ends when the first finger lifts',
			'- pinch end - -',
			[ ...TWO, [ 'up', 1 ], [ 'move', 2, 400, 100 ], [ 'up', 2 ] ],
		],
		[
			'ends when the second finger lifts',
			'- pinch end - -',
			[ ...TWO, [ 'up', 2 ], [ 'move', 1, 0, 100 ], [ 'up', 1 ] ],
		],
		[
			'ends when one is cancelled, and forgets both',
			'- pinch end - -',
			[ ...TWO, [ 'cancel', 2 ], [ 'move', 1, 0, 100 ], [ 'up', 1 ] ],
		],
		[
			'starts again when a finger is put back',
			'- pinch end pinch zoom',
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
			'- pinch',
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
			'- - pinch - - zoom',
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
			'- pinch end pinch',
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

describe( 'a pan', () => {
	const zoomed = { canPan: true };
	const atEdge = ( ...sides: string[] ) => ( {
		canPan: true,
		isAtEdge: ( side: string ) => sides.includes( side ),
	} );

	it( 'begins after 5 pixels and follows from the first', () => {
		const { effects } = play(
			[ 'down', 1, 100, 100, zoomed ],
			[ 'move', 1, 103, 103, zoomed ],
			[ 'move', 1, 103, 104, zoomed ],
			[ 'move', 1, 110, 90, zoomed ],
			[ 'up', 1, 110, 90, zoomed ]
		);
		expect( effects ).toEqual( [
			null,
			null,
			{ type: 'pan', isFirst: true, x: 3, y: 4 },
			{ type: 'pan', isFirst: false, x: 7, y: -14 },
			{ type: 'end', canGlide: true },
		] );
	} );

	it.each( [ 'mouse', 'pen' ] )( 'works with a %s', ( pointerType ) => {
		const more = { ...zoomed, pointerType, isPrimary: true };
		const { effects } = play(
			[ 'down', 1, 100, 100, more ],
			[ 'move', 1, 120, 100, more ],
			[ 'cancel', 1, 120, 100, more ]
		);
		expect( names( effects ) ).toBe( '- pan end' );
		// Only a hand that let go makes it glide.
		expect( effects.at( -1 ) ).toEqual( { type: 'end', canGlide: false } );
	} );

	it.each( [
		[ 'left, at that edge', -6, 0, [ 'left' ], 'leave' ],
		[ 'right, at that edge', 6, 0, [ 'right' ], 'leave' ],
		[ 'left, at the other edge', -6, 0, [ 'right' ], 'pan' ],
		[ 'right, at the other edge', 6, 0, [ 'left' ], 'pan' ],
		[ 'left, away from an edge', -6, 0, [], 'pan' ],
		[ 'mostly left', -6, 5, [ 'left' ], 'leave' ],
		[ 'up, at every edge', 0, -6, [ 'left', 'right', 'up' ], 'pan' ],
		[ 'down, at every edge', 0, 6, [ 'left', 'right', 'down' ], 'pan' ],
		[ 'slanted, at every edge', 5, 5, [ 'left', 'right', 'down' ], 'pan' ],
	] )( 'goes %s', ( _name, dx, dy, sides, expected ) => {
		const { effects } = play(
			[ 'down', 1, 100, 100, zoomed ],
			// A hand seldom begins straight.
			[ 'move', 1, 100 - Math.sign( dx ), 101, atEdge( ...sides ) ],
			[ 'move', 1, 100 + dx, 100 + dy, atEdge( ...sides ) ]
		);
		expect( names( effects ) ).toBe( `- - ${ expected }` );
	} );

	it( 'decides once', () => {
		const all = atEdge( 'left', 'right' );
		expect(
			names(
				play(
					[ 'down', 1, 100, 100, zoomed ],
					[ 'move', 1, 90, 100, zoomed ],
					[ 'move', 1, 80, 100, all ],
					[ 'up', 1, 80, 100, all ],
					[ 'down', 1, 100, 100, all ],
					[ 'move', 1, 90, 100, all ],
					[ 'move', 1, 90, 200, zoomed ],
					[ 'up', 1, 90, 200, zoomed ]
				).effects
			)
		).toBe( '- pan pan end - leave - -' );
	} );

	it( 'goes on after a pinch, from where the finger is', () => {
		const { effects } = play(
			...TWO,
			[ 'move', 1, 50, 80 ],
			[ 'up', 2, 200, 100, zoomed ],
			[ 'move', 1, 51, 83, zoomed ],
			// And a new second finger is a pinch again.
			[ 'down', 4, 151, 83, zoomed ],
			[ 'up', 1, 51, 83, zoomed ],
			[ 'up', 4, 151, 83, zoomed ]
		);
		expect( names( effects ) ).toBe( '- pinch zoom - pan pinch - end' );
		expect( effects[ 4 ] ).toEqual( {
			type: 'pan',
			isFirst: false,
			x: 1,
			y: 3,
		} );
	} );

	it( 'does not begin on a fitted image, or one that became it', () => {
		expect(
			names(
				play(
					[ 'down', 1, 100, 100 ],
					[ 'move', 1, 150, 100, zoomed ],
					[ 'up', 1 ],
					[ 'down', 1, 100, 100, zoomed ],
					[ 'move', 1, 150, 100 ],
					[ 'move', 1, 200, 100, zoomed ]
				).effects
			)
		).toBe( '- - - - - -' );
	} );

	it( 'keeps a finger and a mouse apart', () => {
		const mouse = { ...zoomed, pointerType: 'mouse', isPrimary: true };
		const touch = { ...zoomed, isPrimary: true };
		expect(
			names(
				play(
					[ 'down', 1, 100, 100, mouse ],
					[ 'move', 1, 120, 100, mouse ],
					[ 'down', 2, 300, 100, touch ],
					[ 'move', 2, 400, 100, touch ],
					[ 'up', 2, 400, 100, touch ],
					[ 'move', 1, 130, 100, mouse ],
					[ 'up', 1, 130, 100, mouse ]
				).effects
			)
		).toBe( '- pan - - - pan end' );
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
			const place = [
				pick( 500 ),
				pick( 500 ),
				{
					canPan: pick( 4 ) > 0,
					isAtEdge: () => id === 1,
					pointerType: id === 3 ? 'mouse' : 'touch',
				},
			] as const;
			if ( ! down.has( id ) ) {
				down.add( id );
				steps.push( [ 'down', id, ...place ] );
			} else if ( pick( 3 ) ) {
				steps.push( [ 'move', id, ...place ] );
			} else {
				down.delete( id );
				steps.push( [ pick( 4 ) ? 'up' : 'cancel', id, ...place ] );
			}
		}
		down.forEach( ( id ) => steps.push( [ 'up', id ] ) );
		const { state, effects } = play( ...steps );
		expect( state ).toEqual( START );
		// All that begins ends, and nothing else does.
		let isOn = false;
		for ( const effect of effects ) {
			const isEnd = effect?.type === 'end';
			if ( isEnd || effect?.type === 'zoom' ) {
				expect( isOn ).toBe( true );
			}
			if ( effect?.type === 'pan' ) {
				expect( effect.isFirst ).toBe( ! isOn );
			}
			isOn = effect ? ! isEnd && effect.type !== 'leave' : isOn;
		}
		expect( isOn ).toBe( false );
	}
} );
