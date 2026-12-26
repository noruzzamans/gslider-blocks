/**
 * Internal dependencies
 */
import transforms from '../transforms';

jest.mock( '@wordpress/blocks', () => ( {
	createBlock: ( name, attributes ) => ( { name, attributes } ),
} ) );

const allDevices = ( value ) => ( {
	Desktop: value,
	Tablet: value,
	Mobile: value,
} );

const image = ( attributes ) => ( { name: 'core/image', attributes } );

const url = ( name ) => `https://example.com/${ name }.jpg`;

describe( 'Image Slider from a gallery', () => {
	const { isMatch, transform } = transforms.from.find( ( { blocks } ) =>
		blocks.includes( 'core/gallery' )
	);

	it( 'makes a slide of every image, in order', () => {
		const block = transform( {}, [
			image( { id: 7, url: url( 'a' ), alt: 'Alt', title: 'Title' } ),
			image( { id: 3, url: url( 'b' ), title: 'Title' } ),
			image( { id: 5, url: url( 'c' ), href: 'https://example.com/' } ),
		] );
		const slide = { alt: '', caption: '', link: '', tooltipText: '' };

		expect( block ).toEqual( {
			name: 'gslider-blocks/image-slider',
			attributes: {
				globalID: '',
				images: [
					{ ...slide, id: 7, url: url( 'a' ), alt: 'Alt' },
					{ ...slide, id: 3, url: url( 'b' ), alt: 'Title' },
					{
						...slide,
						id: 5,
						url: url( 'c' ),
						link: 'https://example.com/',
					},
				],
				enableimageLinks: true,
				enableLightbox: allDevices( false ),
				showCaption: allDevices( false ),
			},
		} );
	} );

	it( 'takes a caption as plain text and shows it', () => {
		const { attributes } = transform( {}, [
			image( { id: 1, url: url( 'a' ) } ),
			image( {
				id: 2,
				url: url( 'b' ),
				caption: 'Salt &amp; <strong>pepper</strong> ',
			} ),
		] );
		expect( attributes.images.map( ( { caption } ) => caption ) ).toEqual( [
			'',
			'Salt & pepper ',
		] );
		expect( attributes.showCaption ).toEqual( allDevices( true ) );
	} );

	it( 'gives every slide a positive ID of its own', () => {
		const { attributes } = transform( {}, [
			image( { id: 4, url: url( 'a' ) } ),
			image( { id: 4, url: url( 'a' ) } ),
			image( { url: url( 'b' ) } ),
			image( { id: -2, url: url( 'c' ) } ),
			image( { id: 9, url: url( 'd' ) } ),
		] );
		const ids = attributes.images.map( ( { id } ) => id );
		expect( ids[ 0 ] ).toBe( 4 );
		expect( ids[ 4 ] ).toBe( 9 );
		expect( new Set( ids ).size ).toBe( 5 );
		ids.forEach( ( id ) => {
			expect( Number.isInteger( id ) ).toBe( true );
			expect( id ).toBeGreaterThan( 0 );
		} );
	} );

	it( 'leaves out what has no image', () => {
		const { attributes } = transform( {}, [
			image( { id: 1 } ),
			{ name: 'core/video', attributes: { id: 2, url: url( 'b' ) } },
			image( { id: 3, url: url( 'c' ) } ),
		] );
		expect( attributes.images.map( ( { id } ) => id ) ).toEqual( [ 3 ] );
	} );

	it.each( [
		[ 'the gallery opens it', { linkTo: 'lightbox' }, {} ],
		[ 'one image opens it', {}, { lightbox: { enabled: true } } ],
	] )( 'turns the lightbox on when %s', ( name, gallery, second ) => {
		const { attributes } = transform( gallery, [
			image( { id: 1, url: url( 'a' ) } ),
			image( { id: 2, url: url( 'b' ), ...second } ),
		] );
		expect( attributes.enableLightbox ).toEqual( allDevices( true ) );
		expect( attributes.enableimageLinks ).toBe( false );
	} );

	it( 'prefers links to the lightbox', () => {
		const { attributes } = transform( { linkTo: 'lightbox' }, [
			image( { id: 1, url: url( 'a' ), href: 'https://example.com/' } ),
			image( { id: 2, url: url( 'b' ), lightbox: { enabled: true } } ),
		] );
		expect( attributes.enableimageLinks ).toBe( true );
		expect( attributes.enableLightbox ).toEqual( allDevices( false ) );
	} );

	it( 'keeps the anchor', () => {
		const { attributes } = transform( { anchor: 'photos' }, [
			image( { id: 1, url: url( 'a' ) } ),
		] );
		expect( attributes.globalID ).toBe( 'photos' );
	} );

	it( 'is offered for a gallery with an image', () => {
		expect(
			isMatch( {}, { innerBlocks: [ image( { url: url( 'a' ) } ) ] } )
		).toBe( true );
	} );

	const bound = { bindings: { url: { source: 'core/post-meta' } } };

	it.each( [
		[
			'a dynamic gallery',
			{ dynamicContent: { source: 'x' } },
			[ image( { url: url( 'a' ) } ) ],
		],
		[
			'a bound image',
			{},
			[
				image( { url: url( 'a' ) } ),
				image( { url: url( 'b' ), metadata: bound } ),
			],
		],
		[ 'no image with a file', {}, [ image( { id: 1 } ) ] ],
		[ 'nothing in it', {}, [] ],
	] )( 'is not offered for a gallery with %s', ( name, gallery, blocks ) => {
		expect( isMatch( gallery, { innerBlocks: blocks } ) ).toBe( false );
	} );
} );
