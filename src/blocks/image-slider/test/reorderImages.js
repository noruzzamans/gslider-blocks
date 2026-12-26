import reorderImages from '../components/reorderImages';

const images = [
	{ id: 1, url: 'one.jpg', caption: 'One', overlayColor: '#00000080' },
	{ url: 'two.jpg', hidden: true, link: 'https://example.com/' },
	{ id: 1, url: 'three.jpg', videoSource: 'file' },
];

describe( 'reorderImages', () => {
	it( 'returns the same slides in the new order', () => {
		const result = reorderImages( images, [ '3', '1', '2' ] );

		expect( result ).toHaveLength( 3 );
		expect( result[ 0 ] ).toBe( images[ 2 ] );
		expect( result[ 1 ] ).toBe( images[ 0 ] );
		expect( result[ 2 ] ).toBe( images[ 1 ] );
	} );

	it.each( [
		[ 'a missing place', [ '3', '1' ] ],
		[ 'a place too many', [ '3', '1', '2', '1' ] ],
		[ 'a repeated place', [ '3', '3', '1' ] ],
		[ 'an unknown place', [ '3', '1', '4' ] ],
		[ 'another way to write a place', [ '03', '1', '2' ] ],
	] )( 'leaves the slides alone for %s', ( _name, order ) => {
		expect( reorderImages( images, order ) ).toBe( images );
	} );
} );
