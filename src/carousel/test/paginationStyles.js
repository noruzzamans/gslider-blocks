/**
 * Internal dependencies
 */
import { applyPaginationStyle, bindScrollbar } from '../paginationStyles';

describe( 'Shared carousel: pagination styles', () => {
	it( 'turns the numbers flag into a renderBullet', () => {
		const settings = applyPaginationStyle( {
			pagination: { type: 'bullets', renderNumbers: true },
		} );
		expect( settings.pagination.renderNumbers ).toBeUndefined();
		expect(
			settings.pagination.renderBullet.call(
				{
					params: {
						a11y: {
							paginationBulletMessage: 'Go to slide {{index}}',
						},
					},
				},
				2,
				'swiper-pagination-bullet'
			)
		).toBe(
			'<span class="swiper-pagination-bullet" role="button" aria-label="Go to slide 3">3</span>'
		);
	} );

	it( 'leaves other settings alone', () => {
		const settings = { pagination: { type: 'fraction' } };
		expect( applyPaginationStyle( settings ) ).toEqual( {
			pagination: { type: 'fraction' },
		} );
		expect( applyPaginationStyle( undefined ) ).toBeUndefined();
	} );

	it( 'makes the scrollbar a named slider the keys move', () => {
		document.body.innerHTML =
			'<div class="swiper"><div class="swiper-scrollbar gslider-carousel-scrollbar" data-label="Carousel position" data-value-text="Slide %1$s of %2$s"></div></div>';
		const track = document.querySelector( '.gslider-carousel-scrollbar' );
		const handlers = {};
		const swiper = {
			scrollbar: { el: track },
			slides: [ 1, 2, 3, 4, 5 ],
			params: { loop: false, direction: 'horizontal' },
			activeIndex: 0,
			realIndex: 0,
			on: ( name, fn ) => ( handlers[ name ] = fn ),
			slideNext: jest.fn(),
			slidePrev: jest.fn(),
			slideTo: jest.fn(),
			slideToLoop: jest.fn(),
		};
		bindScrollbar( swiper );

		expect( track.getAttribute( 'role' ) ).toBe( 'slider' );
		expect( track.getAttribute( 'tabindex' ) ).toBe( '0' );
		expect( track.getAttribute( 'aria-label' ) ).toBe(
			'Carousel position'
		);
		expect( track.getAttribute( 'aria-valuetext' ) ).toBe( 'Slide 1 of 5' );

		const press = ( key ) =>
			track.dispatchEvent(
				new window.KeyboardEvent( 'keydown', { key, bubbles: true } )
			);
		press( 'ArrowRight' );
		press( 'ArrowLeft' );
		press( 'End' );
		press( 'Home' );
		expect( swiper.slideNext ).toHaveBeenCalledTimes( 1 );
		expect( swiper.slidePrev ).toHaveBeenCalledTimes( 1 );
		expect( swiper.slideTo ).toHaveBeenNthCalledWith( 1, 4 );
		expect( swiper.slideTo ).toHaveBeenNthCalledWith( 2, 0 );

		swiper.activeIndex = 2;
		handlers.slideChange();
		expect( track.getAttribute( 'aria-valuenow' ) ).toBe( '3' );
		expect( track.getAttribute( 'aria-valuetext' ) ).toBe( 'Slide 3 of 5' );
	} );

	it( 'ignores a carousel without the scrollbar style', () => {
		expect( () =>
			bindScrollbar( { scrollbar: { el: null } } )
		).not.toThrow();
		expect( () => bindScrollbar( undefined ) ).not.toThrow();
	} );
} );
