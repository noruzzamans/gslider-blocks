/**
 * Internal dependencies
 */
import {
	buildStartStyles,
	startColumns,
	startGap,
	startPagination,
} from '../styling/buildStartStyles';

describe( 'Product Carousel start layout', () => {
	it( 'uses the columns Swiper gets, with peek and the same rounding', () => {
		expect( startColumns( {}, 'Desktop' ) ).toBe( 3 );
		expect( startColumns( {}, 'Tablet' ) ).toBe( 2 );
		expect( startColumns( {}, 'Mobile' ) ).toBe( 1 );
		expect(
			startColumns( { carouselPerColumn: { Desktop: '4' } }, 'Desktop' )
		).toBe( 4 );
		expect(
			startColumns( { carouselPerColumn: { Mobile: 0.5 } }, 'Mobile' )
		).toBe( 1 );
		expect(
			startColumns(
				{
					carouselPerColumn: { Desktop: 3 },
					peekNextProduct: { Desktop: true },
				},
				'Desktop'
			)
		).toBe( 3.25 );
		expect(
			startColumns( { carouselPerColumn: { Tablet: 1.234 } }, 'Tablet' )
		).toBe( 1.23 );
	} );

	it( 'uses the gap Swiper gets', () => {
		expect( startGap( {}, 'Desktop' ) ).toBe( 10 );
		expect(
			startGap( { carouselPerColumnGap: { Mobile: '24' } }, 'Mobile' )
		).toBe( 24 );
	} );

	it( 'keeps room for the pagination only where it takes room', () => {
		expect( startPagination( {}, 'Desktop' ) ).toBe( 1 );
		expect(
			startPagination( { showPagination: { Mobile: false } }, 'Mobile' )
		).toBe( 0 );
		expect( startPagination( { carouselMode: 'marquee' }, 'Tablet' ) ).toBe(
			0
		);
		expect(
			startPagination( { carouselMode: 'mobile-only' }, 'Desktop' )
		).toBe( 0 );
		expect(
			startPagination( { carouselMode: 'mobile-only' }, 'Mobile' )
		).toBe( 1 );
		expect(
			startPagination( { paginationType: 'progressbar' }, 'Desktop' )
		).toBe( 0 );
	} );

	it( 'caps columns by the narrowest card from tablets up only', () => {
		const css = ( device ) =>
			buildStartStyles( {}, device, '.b' ).replace( /\s+/g, ' ' );
		expect( css( 'Desktop' ) ).toContain(
			'--gslider-start-min-card: 200px;'
		);
		expect( css( 'Tablet' ) ).toContain(
			'--gslider-start-min-card: 200px;'
		);
		expect( css( 'Mobile' ) ).toContain( '--gslider-start-min-card: 0px;' );
		expect( css( 'Desktop' ) ).toContain(
			'.b > .swiper { --gslider-start-columns: 3; --gslider-start-gap: 10px;'
		);
	} );
} );
