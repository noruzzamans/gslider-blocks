/**
 * Internal dependencies
 */
import { bindProductEvents, COLLECTION } from '../view';

jest.mock( '@Carousel/view', () => jest.fn(), { virtual: true } );

const card = ( id ) => `
	<div class="swiper-slide">
		<article class="gslider-product-carousel-card product type-product post-${ id } instock">
			<div class="gslider-product-carousel-image">
				<a class="gslider-product-carousel-image-link" href="/product/${ id }/"><img alt="" /></a>
			</div>
			<div class="gslider-product-carousel-body">
				<h3 class="gslider-product-carousel-name"><a class="gslider-product-carousel-name-link" href="/product/${ id }/">Product ${ id }</a></h3>
				<div class="gslider-product-carousel-price"><span class="price">10.00</span></div>
			</div>
		</article>
	</div>`;

const carousel = ( cards ) => {
	document.body.innerHTML = `<div class="gslider-product-carousel-wrapper"><div class="swiper"><div class="swiper-wrapper">${ cards }</div></div></div>`;
	return document.querySelector( '.gslider-product-carousel-wrapper' );
};

const record = ( name ) => {
	const events = [];
	const listener = ( event ) => events.push( event );
	document.addEventListener( name, listener );
	return {
		events,
		stop: () => document.removeEventListener( name, listener ),
	};
};

describe( 'Product Carousel WooCommerce events', () => {
	afterEach( () => {
		document.body.innerHTML = '';
	} );

	it( 'sends the product list event once, as WooCommerce does', () => {
		const list = record( 'wc-blocks_product_list_rendered' );
		const wrapper = carousel( card( 529 ) + card( 481 ) );

		bindProductEvents( wrapper );
		bindProductEvents( wrapper );

		expect( list.events ).toHaveLength( 1 );
		const [ event ] = list.events;
		expect( event.detail ).toEqual( { collection: COLLECTION } );
		expect( event.target ).toBe( document.body );
		expect( event.bubbles ).toBe( true );
		expect( event.cancelable ).toBe( true );
		list.stop();
	} );

	it( 'sends nothing for a carousel without products', () => {
		const list = record( 'wc-blocks_product_list_rendered' );
		const viewed = record( 'wc-blocks_viewed_product' );
		const wrapper = carousel( '' );
		wrapper.insertAdjacentHTML(
			'beforeend',
			'<a class="gslider-product-carousel-name-link" href="/x/">x</a>'
		);

		bindProductEvents( wrapper );
		wrapper.querySelector( 'a' ).click();

		expect( list.events ).toHaveLength( 0 );
		expect( viewed.events ).toHaveLength( 0 );
		list.stop();
		viewed.stop();
	} );

	it( 'sends the viewed product event for the image and name links', () => {
		const viewed = record( 'wc-blocks_viewed_product' );
		const wrapper = carousel( card( 529 ) + card( 481 ) );
		bindProductEvents( wrapper );

		// Keep jsdom from navigating.
		wrapper.addEventListener( 'click', ( event ) =>
			event.preventDefault()
		);
		wrapper
			.querySelector(
				'.post-481 .gslider-product-carousel-image-link img'
			)
			.click();
		wrapper
			.querySelector( '.post-529 .gslider-product-carousel-name-link' )
			.click();

		expect( viewed.events.map( ( event ) => event.detail ) ).toEqual( [
			{ collection: COLLECTION, productId: 481 },
			{ collection: COLLECTION, productId: 529 },
		] );
		expect( viewed.events[ 0 ].target ).toBe( document.body );
		viewed.stop();
	} );

	it( 'ignores clicks outside the product links', () => {
		const viewed = record( 'wc-blocks_viewed_product' );
		const wrapper = carousel( card( 529 ) );
		bindProductEvents( wrapper );

		wrapper.querySelector( '.price' ).click();
		wrapper.querySelector( '.gslider-product-carousel-card' ).click();

		expect( viewed.events ).toHaveLength( 0 );
		viewed.stop();
	} );
} );
