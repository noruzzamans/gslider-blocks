import { applyDeviceImages, isImageUrl } from '../components/slideDeviceImages';
import { imageUrlOn, ownsDeviceImage } from '../deviceImages';

const plain = { id: 1, url: 'wide.jpg', alt: 'One', link: '/a' };
const other = { id: 2, url: 'two.jpg', alt: 'Two' };
const tablet = { url: 'tablet.jpg', id: 11 };
const mobile = { url: 'phone.jpg', id: 12 };

describe( 'applyDeviceImages', () => {
	it( 'sets both images and leaves the rest alone', () => {
		const images = [ plain, other ];
		const changed = applyDeviceImages( images, 0, { tablet, mobile } );
		expect( changed ).toEqual( [
			{
				...plain,
				tabletImageUrl: 'tablet.jpg',
				tabletImageId: 11,
				mobileImageUrl: 'phone.jpg',
				mobileImageId: 12,
			},
			other,
		] );
		expect( changed[ 1 ] ).toBe( other );
	} );

	it( 'sets one image, and no ID it does not know', () => {
		expect(
			applyDeviceImages( [ plain ], 0, {
				tablet: {},
				mobile: { url: 'phone.jpg' },
			} )
		).toEqual( [ { ...plain, mobileImageUrl: 'phone.jpg' } ] );
	} );

	it( 'leaves no key of an image that is removed', () => {
		const both = applyDeviceImages( [ plain ], 0, { tablet, mobile } );
		const one = applyDeviceImages( both, 0, { tablet, mobile: {} } );
		expect( Object.keys( one[ 0 ] ) ).toEqual( [
			...Object.keys( plain ),
			'tabletImageUrl',
			'tabletImageId',
		] );
		const none = applyDeviceImages( one, 0, { tablet: {}, mobile: {} } );
		expect( JSON.stringify( none ) ).toBe( JSON.stringify( [ plain ] ) );
	} );

	it( 'finds the slide by its place, also without an ID', () => {
		const slides = [ { url: 'a.jpg' }, { url: 'b.jpg' } ];
		expect(
			applyDeviceImages( slides, 1, { tablet, mobile: {} } )
		).toEqual( [
			slides[ 0 ],
			{
				url: 'b.jpg',
				tabletImageUrl: 'tablet.jpg',
				tabletImageId: 11,
			},
		] );
	} );
} );

describe( 'isImageUrl', () => {
	it.each( [
		'https://example.com/a.jpg',
		'https://example.com/a.JPEG',
		'/a.png?ver=2',
		'a.gif#top',
		'a.webp',
		'a.avif',
		'a.svg',
	] )( 'takes %s', ( url ) => {
		expect( isImageUrl( url ) ).toBe( true );
	} );

	it.each( [
		'clip.mp4',
		'paper.pdf',
		'https://example.com/file?name=a.jpg',
		'jpg',
		'',
		null,
		undefined,
	] )( 'refuses %s', ( url ) => {
		expect( isImageUrl( url ) ).toBe( false );
	} );
} );

describe( 'imageUrlOn', () => {
	const shown = ( slide ) =>
		[ 'Desktop', 'Tablet', 'Mobile' ].map( ( device ) =>
			imageUrlOn( { url: 'wide', ...slide }, device )
		);

	it.each( [
		[ {}, [ 'wide', 'wide', 'wide' ] ],
		[ { tabletImageUrl: 't' }, [ 'wide', 't', 't' ] ],
		[ { mobileImageUrl: 'm' }, [ 'wide', 'wide', 'm' ] ],
		[ { tabletImageUrl: 't', mobileImageUrl: 'm' }, [ 'wide', 't', 'm' ] ],
		[
			{ tabletImageUrl: ' ', mobileImageUrl: '' },
			[ 'wide', 'wide', 'wide' ],
		],
	] )( 'shows for %j what a visitor sees', ( slide, expected ) => {
		expect( shown( slide ) ).toEqual( expected );
	} );
} );

describe( 'ownsDeviceImage', () => {
	it( 'counts a hidden slide, and no blank address', () => {
		expect( ownsDeviceImage( plain ) ).toBe( false );
		expect( ownsDeviceImage( { ...plain, tabletImageUrl: ' ' } ) ).toBe(
			false
		);
		expect(
			ownsDeviceImage( { ...plain, hidden: true, mobileImageUrl: 'm' } )
		).toBe( true );
	} );
} );
