/**
 * Internal dependencies
 */
import { addToCart, fetchNonce, bindAddToCart } from '../cart';

const ROOT = 'https://shop.test/wp-json/wc/store/v1/';

const reply = ( status, body, nonce ) => ( {
	ok: status >= 200 && status < 300,
	status,
	headers: { get: ( name ) => ( name === 'Nonce' ? nonce || null : null ) },
	json: () => Promise.resolve( body ),
} );

describe( 'Product Carousel cart module', () => {
	afterEach( () => {
		delete global.fetch;
		document.body.innerHTML = '';
	} );

	it( 'fetches a nonce at the first add and reuses the one each response returns', async () => {
		global.fetch = jest
			.fn()
			.mockResolvedValueOnce( reply( 200, {}, 'n1' ) )
			.mockResolvedValueOnce( reply( 201, { items_count: 1 }, 'n2' ) )
			.mockResolvedValueOnce( reply( 201, { items_count: 2 }, 'n3' ) );

		await fetchNonce( ROOT );
		await addToCart( ROOT, { id: 7, quantity: 2 } );
		await addToCart( ROOT, { id: 8 } );

		const [ cart, first, second ] = global.fetch.mock.calls;
		expect( cart[ 0 ] ).toBe( `${ ROOT }cart` );
		expect( first[ 0 ] ).toBe( `${ ROOT }cart/add-item` );
		expect( first[ 1 ].headers.Nonce ).toBe( 'n1' );
		expect( JSON.parse( first[ 1 ].body ) ).toEqual( {
			id: 7,
			quantity: 2,
		} );
		expect( second[ 1 ].headers.Nonce ).toBe( 'n2' );
		expect( first[ 1 ].credentials ).toBe( 'same-origin' );
	} );

	it( 'fetches a fresh nonce once when the Store API rejects it', async () => {
		global.fetch = jest
			.fn()
			.mockResolvedValueOnce( reply( 200, {}, 'old' ) )
			.mockResolvedValueOnce(
				reply( 403, { code: 'woocommerce_rest_invalid_nonce' } )
			)
			.mockResolvedValueOnce( reply( 200, {}, 'fresh' ) )
			.mockResolvedValueOnce( reply( 201, { items_count: 1 }, 'next' ) );

		await fetchNonce( ROOT );
		await expect( addToCart( ROOT, { id: 7 } ) ).resolves.toEqual( {
			items_count: 1,
		} );
		expect( global.fetch.mock.calls[ 3 ][ 1 ].headers.Nonce ).toBe(
			'fresh'
		);
	} );

	it( 'throws the Store API message as plain text', async () => {
		global.fetch = jest
			.fn()
			.mockResolvedValueOnce( reply( 200, {}, 'n' ) )
			.mockResolvedValueOnce(
				reply( 400, {
					code: 'woocommerce_rest_cart_product_no_stock',
					message: 'You cannot add &quot;Cap&quot; to the cart.',
				} )
			);
		await fetchNonce( ROOT );
		await expect( addToCart( ROOT, { id: 7 } ) ).rejects.toThrow(
			'You cannot add "Cap" to the cart.'
		);
	} );

	it( 'shows the states on the button and tells the page the cart changed', async () => {
		global.fetch = jest
			.fn()
			.mockResolvedValueOnce( reply( 200, {}, 'n' ) )
			.mockResolvedValueOnce( reply( 201, { items_count: 1 }, 'n2' ) );
		await fetchNonce( ROOT );
		document.body.innerHTML = `<div class="gslider-product-carousel-wrapper"><div class="gslider-product-carousel-actions"><a href="?add-to-cart=7" class="button" data-gslider-add-to-cart="true" data-product_id="7" data-quantity="1" data-store-api="${ ROOT }" data-cart-url="/cart/" data-adding-text="Adding" data-added-text="Added" data-view-cart-text="View cart">Add</a><span class="gslider-product-carousel-cart-message" role="status"></span></div></div>`;
		const wrapper = document.querySelector(
			'.gslider-product-carousel-wrapper'
		);
		const events = [];
		document.body.addEventListener( 'wc-blocks_added_to_cart', ( e ) =>
			events.push( e )
		);
		bindAddToCart( wrapper );
		const button = wrapper.querySelector( 'a' );
		button.focus();
		button.click();
		expect( wrapper.querySelector( '[role="status"]' ).textContent ).toBe(
			'Adding'
		);
		await new Promise( ( resolve ) => setTimeout( resolve, 0 ) );
		await new Promise( ( resolve ) => setTimeout( resolve, 0 ) );

		expect( button.classList.contains( 'added' ) ).toBe( true );
		expect( button.classList.contains( 'loading' ) ).toBe( false );
		expect( wrapper.querySelector( '[role="status"]' ).textContent ).toBe(
			'Added'
		);
		expect( wrapper.querySelector( '.added_to_cart' ).textContent ).toBe(
			'View cart'
		);
		expect( events ).toHaveLength( 1 );
		expect( document.activeElement ).toBe( button );
	} );
} );
