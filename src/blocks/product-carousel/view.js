/**
 * Product Carousel Block - Front-end script.
 * Starts every Product Carousel on the page with the shared carousel code
 * and sends WooCommerce's product list events for it.
 */

import initCarousels from '@Carousel/view';

const WRAPPER_SELECTOR = '.gslider-product-carousel-wrapper';

/**
 * Collection name in the events, as WooCommerce names a custom collection.
 * The product IDs come from the cards the page prints, so the events never
 * carry more than the page shows and nothing leaves the browser.
 */
export const COLLECTION = 'gslider-blocks/product-carousel';

/** Links of a card that open the product page. */
const PRODUCT_LINK_SELECTOR =
	'.gslider-product-carousel-image-link, .gslider-product-carousel-name-link';

/**
 * Dispatch an event the way WooCommerce's blocks do: on the document body,
 * bubbling and cancelable, with the data in `detail`.
 *
 * @param {string} name   Event name.
 * @param {Object} detail Event data.
 */
const dispatchWooCommerceEvent = ( name, detail ) => {
	if ( typeof window.CustomEvent !== 'function' || ! document.body ) {
		return;
	}
	document.body.dispatchEvent(
		new window.CustomEvent( name, {
			bubbles: true,
			cancelable: true,
			detail,
		} )
	);
};

/**
 * Product ID of a card, read from the `post-{ID}` class that WooCommerce's
 * wc_get_product_class() gives it.
 *
 * @param {Element} card Card element.
 * @return {number} Product ID, or 0.
 */
const productIdOf = ( card ) => {
	const match = /(?:^|\s)post-(\d+)(?:\s|$)/.exec( card?.className || '' );
	return match ? parseInt( match[ 1 ], 10 ) : 0;
};

/**
 * Send WooCommerce's product list events for one carousel:
 * `wc-blocks_product_list_rendered` once its products are on the page, and
 * `wc-blocks_viewed_product` when a card's link to the product is clicked.
 * The data has the shape of WooCommerce's Product Collection block. The
 * block prints no carousel without a WooCommerce version that has these
 * events, so they never fire there.
 *
 * @param {Element} wrapper Carousel wrapper.
 */
export const bindProductEvents = ( wrapper ) => {
	if (
		wrapper.dataset.gsliderProductEvents === 'true' ||
		! wrapper.querySelector( '.gslider-product-carousel-card' )
	) {
		return;
	}
	wrapper.dataset.gsliderProductEvents = 'true';

	dispatchWooCommerceEvent( 'wc-blocks_product_list_rendered', {
		collection: COLLECTION,
	} );

	wrapper.addEventListener( 'click', ( event ) => {
		const link = event.target.closest?.( PRODUCT_LINK_SELECTOR );
		const productId = productIdOf(
			link?.closest( '.gslider-product-carousel-card' )
		);
		if ( ! link || ! wrapper.contains( link ) || ! productId ) {
			return;
		}
		dispatchWooCommerceEvent( 'wc-blocks_viewed_product', {
			collection: COLLECTION,
			productId,
		} );
	} );
};

document.addEventListener( 'DOMContentLoaded', () => {
	initCarousels( WRAPPER_SELECTOR );
	document.querySelectorAll( WRAPPER_SELECTOR ).forEach( bindProductEvents );
} );
