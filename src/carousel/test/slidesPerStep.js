/**
 * Internal dependencies
 */
import { stepsOf, slidesPerGroup } from '../slidesPerStep';
import { canLoop, fitGroup, fitBreakpoints, fitLoop } from '../fitColumns';

/* The same cases as SwiperSettingsBuilderTest::test_slides_per_step(). */
describe( 'Shared carousel: slides per step', () => {
	it( 'adds nothing while every device moves one slide', () => {
		expect( stepsOf( undefined ) ).toBe( null );
		expect( stepsOf( { Desktop: 1, Tablet: '1', Mobile: 1 } ) ).toBe(
			null
		);
		expect( stepsOf( 'page' ) ).toBe( null );
	} );

	it( 'reads a number or a full page per device', () => {
		expect( stepsOf( { Desktop: 0, Tablet: 2, Mobile: 'x' } ) ).toEqual( {
			Desktop: 0,
			Tablet: 2,
			Mobile: 1,
		} );
	} );

	it( 'never moves more than the whole slides in view', () => {
		expect( slidesPerGroup( 0, 4 ) ).toBe( 4 );
		expect( slidesPerGroup( 0, 3.6 ) ).toBe( 3 );
		expect( slidesPerGroup( 0, 1.25 ) ).toBe( 1 );
		expect( slidesPerGroup( 5, 2 ) ).toBe( 2 );
		expect( slidesPerGroup( 2, 3 ) ).toBe( 2 );
		expect( slidesPerGroup( -2, 3 ) ).toBe( 1 );
	} );

	it( 'caps the step after the columns are fitted to a narrow container', () => {
		const fitted = fitBreakpoints(
			{ 1025: { slidesPerView: 4, spaceBetween: 24, slidesPerGroup: 4 } },
			640,
			200,
			768
		);
		expect( fitted[ 1025 ].slidesPerView ).toBe( 2 );
		expect( fitted[ 1025 ].slidesPerGroup ).toBe( 2 );
		expect( fitGroup( { slidesPerView: 3 } ) ).toEqual( {
			slidesPerView: 3,
		} );
	} );

	it( 'needs a whole step of spare slides to loop', () => {
		expect( canLoop( 4, 6, {} ) ).toBe( true );
		expect( canLoop( 4, 6, { slidesPerGroup: 4 } ) ).toBe( false );
		expect( canLoop( 4, 8, { slidesPerGroup: 4 } ) ).toBe( true );
	} );

	it( 'goes back to the start instead of looping when the last page is not full', () => {
		expect( canLoop( 2, 7, { slidesPerGroup: 2 } ) ).toBe( false );
		expect( canLoop( 2, 7, { slidesPerGroup: 1 } ) ).toBe( true );

		const fitted = fitLoop(
			{
				0: { slidesPerView: 1 },
				768: { slidesPerView: 2, slidesPerGroup: 2 },
				1025: { slidesPerView: 3, slidesPerGroup: 3 },
			},
			{ loop: true },
			9
		);
		expect( fitted[ 0 ] ).toMatchObject( { loop: true, rewind: false } );
		expect( fitted[ 768 ] ).toMatchObject( { loop: false, rewind: true } );
		expect( fitted[ 1025 ] ).toMatchObject( { loop: true, rewind: false } );
	} );
} );
