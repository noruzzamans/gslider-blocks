/**
 * The editor preview's Swiper settings for the previewed device.
 */
jest.mock( '@wordpress/api-fetch', () => jest.fn(), { virtual: true } );
jest.mock( '@Carousel/fitColumns', () => jest.fn(), { virtual: true } );
jest.mock(
	'@Carousel/paginationStyles',
	() => ( { applyPaginationStyle: jest.fn(), bindScrollbar: jest.fn() } ),
	{ virtual: true }
);
jest.mock(
	'@Carousel/adaptiveHeight',
	() => ( { applyAdaptiveHeight: jest.fn() } ),
	{ virtual: true }
);
jest.mock( '@Carousel/editorHold', () => jest.fn(), { virtual: true } );
jest.mock(
	'@Utils/animation-utils',
	() => ( {
		applyReducedMotionSwiperSettings: jest.fn(),
		prefersReducedMotion: () => false,
	} ),
	{ virtual: true }
);

import { previewSettings } from '../components/useEditorSlider';

const settings = {
	loop: true,
	breakpoints: {
		0: { slidesPerView: 1, navigation: { enabled: false } },
		768: { slidesPerView: 2, navigation: { enabled: true } },
		1025: { slidesPerView: 4, navigation: { enabled: true } },
	},
};

describe( 'previewSettings', () => {
	it( 'gives every breakpoint the previewed device’s values', () => {
		const mobile = previewSettings( settings, 'Mobile' );
		expect(
			Object.values( mobile.breakpoints ).map( ( b ) => b.slidesPerView )
		).toEqual( [ 1, 1, 1 ] );
		expect( mobile.breakpoints[ 1025 ].navigation.enabled ).toBe( false );
		expect(
			Object.values(
				previewSettings( settings, 'Tablet' ).breakpoints
			).map( ( b ) => b.slidesPerView )
		).toEqual( [ 2, 2, 2 ] );
		expect(
			previewSettings( settings, 'Desktop' ).breakpoints[ 0 ]
				.slidesPerView
		).toBe( 4 );
	} );

	it( 'keeps the other settings and leaves the server’s object alone', () => {
		const result = previewSettings( settings, 'Mobile' );
		expect( result.loop ).toBe( true );
		expect( settings.breakpoints[ 1025 ].slidesPerView ).toBe( 4 );
		expect( previewSettings( { speed: 300 }, 'Tablet' ) ).toEqual( {
			speed: 300,
		} );
	} );
} );
