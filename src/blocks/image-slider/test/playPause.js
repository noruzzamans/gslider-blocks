/**
 * When a slider has a play/pause button.
 */

/**
 * Internal dependencies
 */
import { setStopOnLastSlide } from '../lastSlide';
import { hasPlayPause, setAutoplay, showsPlayPause } from '../playPause';

describe( 'the play/pause button', () => {
	it.each( [
		[ true, true, true ],
		[ true, false, false ],
		[ true, undefined, false ],
		[ false, true, false ],
		[ undefined, true, false ],
	] )(
		'with autoplay %s and the setting %s: %s',
		( autoplay, showPlayPause, expected ) => {
			expect( showsPlayPause( { autoplay, showPlayPause } ) ).toBe(
				expected
			);
		}
	);

	it.each( [
		[ true, true, true ],
		[ true, false, false ],
		[ true, undefined, true ],
		[ false, true, false ],
		[ false, undefined, false ],
	] )(
		'visitors: with autoplay %s and the setting %s: %s',
		( autoplay, showPlayPause, expected ) => {
			expect( hasPlayPause( { autoplay, showPlayPause } ) ).toBe(
				expected
			);
		}
	);

	it.each( [
		[ undefined, true ],
		[ true, true ],
	] )( 'comes with autoplay when the setting is %s', ( before, after ) => {
		expect( setAutoplay( true, before ) ).toEqual( {
			autoplay: true,
			showPlayPause: after,
		} );
		expect( setStopOnLastSlide( true, before ) ).toMatchObject( {
			autoplay: true,
			showPlayPause: after,
		} );
	} );

	it( 'stays off when the author turned it off', () => {
		expect( setAutoplay( true, false ) ).toEqual( { autoplay: true } );
		expect( setStopOnLastSlide( true, false ) ).not.toHaveProperty(
			'showPlayPause'
		);
	} );

	it.each( [ undefined, true, false ] )(
		'keeps the setting %s when autoplay is turned off',
		( before ) => {
			expect( setAutoplay( false, before ) ).toEqual( {
				autoplay: false,
			} );
		}
	);
} );
