/**
 * Internal dependencies
 */
import {
	buildContentPositionStyles,
	contentPanelColor,
	showsPlayPause,
} from '../styling/buildContentPositionStyles';

const WRAPPER = '.gslider-test.gslider-product-carousel-wrapper';
const CARD = `${ WRAPPER } .gslider-product-carousel-card`;
const at = ( Desktop, Tablet = Desktop, Mobile = Tablet ) => ( {
	contentPosition: { Desktop, Tablet, Mobile },
} );

describe( 'Product Carousel content position', () => {
	it( 'adds nothing while the content stays below the image', () => {
		expect( buildContentPositionStyles( {}, 'Desktop', WRAPPER ) ).toBe(
			''
		);
		expect(
			buildContentPositionStyles( at( 'below' ), 'Mobile', WRAPPER )
		).toBe( '' );
		expect(
			buildContentPositionStyles( at( 'nowhere' ), 'Tablet', WRAPPER )
		).toBe( '' );
	} );

	it( 'sets the card direction for each position', () => {
		const direction = ( position ) =>
			buildContentPositionStyles(
				at( position ),
				'Desktop',
				WRAPPER
			).match( /flex-direction: ([a-z-]+);/ )[ 1 ];

		expect( direction( 'above' ) ).toBe( 'column-reverse' );
		expect( direction( 'left' ) ).toBe( 'row-reverse' );
		expect( direction( 'right' ) ).toBe( 'row' );
	} );

	it( 'gives the image part of the row beside the content', () => {
		const css = buildContentPositionStyles(
			at( 'right' ),
			'Desktop',
			WRAPPER
		);

		expect( css ).toContain(
			`${ CARD } > .gslider-product-carousel-image { grid-area: auto; flex: 0 0 40%; width: 40%; }`
		);
		expect( css ).toContain( 'column-gap: 16px;' );
	} );

	it( 'stacks the content over the image on a panel in the card colour', () => {
		const css = buildContentPositionStyles(
			{
				...at( 'over' ),
				productCardNormalBackgroundType: 'classic',
				productCardNormalClassicColor: '#111c2d',
			},
			'Desktop',
			WRAPPER
		);

		expect( css ).toContain( 'display: grid;' );
		expect( css ).toContain(
			`${ CARD } > .gslider-product-carousel-image { grid-area: 1 / 1;`
		);
		expect( css ).toContain(
			`${ CARD } > .gslider-product-carousel-body { grid-area: 1 / 1; align-self: end;`
		);
		expect( css ).toContain(
			'color-mix(in srgb, #111c2d 92%, transparent) 40px'
		);
	} );

	it( 'resets every rule on a device that keeps the content below', () => {
		const css = buildContentPositionStyles(
			at( 'over', 'over', 'below' ),
			'Mobile',
			WRAPPER
		);

		expect( css ).toContain(
			`${ CARD } { display: flex; grid-template: none; flex-direction: column; column-gap: normal; overflow: visible; }`
		);
		expect( css ).toContain(
			'grid-area: auto; align-self: auto; position: static; z-index: auto; padding: 0; background: none;'
		);
	} );

	it( 'keeps the content in the flow where the image is hidden', () => {
		const css = buildContentPositionStyles(
			{
				...at( 'over' ),
				showProductImage: {
					Desktop: true,
					Tablet: true,
					Mobile: false,
				},
			},
			'Mobile',
			WRAPPER
		);

		expect( css ).not.toContain( 'align-self: end;' );
		expect( css ).toContain( 'display: flex;' );
	} );

	it( 'uses no sibling combinators, which the style generator drops', () => {
		[ 'above', 'left', 'right', 'over' ].forEach( ( position ) =>
			expect(
				buildContentPositionStyles( at( position ), 'Desktop', WRAPPER )
					.match( /[^{}]+(?=\{)/g )
					.join( ' ' )
			).not.toMatch( /[+~]/ )
		);
	} );

	it( 'keeps the name clear of the play/pause button', () => {
		const autoplay = {
			...at( 'right', 'right', 'below' ),
			autoplay: true,
		};

		expect(
			buildContentPositionStyles( autoplay, 'Desktop', WRAPPER )
		).toContain(
			`${ CARD } .gslider-product-carousel-name { padding-inline-end: 40px; }`
		);
		expect(
			buildContentPositionStyles( autoplay, 'Mobile', WRAPPER )
		).toContain( 'padding-inline-end: 0;' );
		expect(
			buildContentPositionStyles( at( 'right' ), 'Desktop', WRAPPER )
		).not.toContain( 'padding-inline-end' );
		expect(
			buildContentPositionStyles(
				{
					...at( 'above' ),
					carouselMode: 'marquee',
					showPlayPause: false,
				},
				'Desktop',
				WRAPPER
			)
		).not.toContain( 'padding-inline-end' );
		expect(
			showsPlayPause( { carouselMode: 'marquee' } ) &&
				! showsPlayPause( {} )
		).toBe( true );
	} );

	it( 'falls back to the theme colour without a card colour', () => {
		expect( contentPanelColor( {} ) ).toBe(
			'var(--wp--preset--color--base, #ffffff)'
		);
		expect(
			contentPanelColor( {
				productCardNormalBackgroundType: 'gradient',
				productCardNormalClassicColor: '#ffffff',
			} )
		).toBe( 'var(--wp--preset--color--base, #ffffff)' );
	} );
} );
