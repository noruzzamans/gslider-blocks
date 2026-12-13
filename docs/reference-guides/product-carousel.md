# Product Carousel Block — Reference

> Block name: `gslider-blocks/product-carousel` · planned for plugin `1.2.4` · needs WooCommerce 9.8 or newer

The full reference (attributes, query sources, markup, WooCommerce functions, caching) is added with the block's documentation issue. This page starts with the front-end events.

---

## Front-end events

The carousel sends the same DOM events as WooCommerce's Product Collection block, so analytics extensions that listen for them report the carousel's products too. The events are dispatched on `document.body`, bubble and can be cancelled, and carry the [data WooCommerce documents](https://github.com/woocommerce/woocommerce/blob/trunk/docs/block-development/extensible-blocks/product-collection-block/dom-events.md). The block sends no request of its own and tracks nothing; the events only tell scripts already on the page what the visitor sees.

| Event | When | `detail` |
| --- | --- | --- |
| `wc-blocks_product_list_rendered` | Once per carousel, when the page has loaded and the carousel shows at least one product | `{ collection: 'gslider-blocks/product-carousel' }` |
| `wc-blocks_viewed_product` | When the visitor follows a card's link to the product page (the image or the name) | `{ collection: 'gslider-blocks/product-carousel', productId: <number> }` |

- `collection` is the name WooCommerce gives a custom collection; it is the same for every carousel, whatever its product source.
- `productId` is the ID of the product of the card that was clicked.
- A carousel with no product sends nothing. Without WooCommerce, or with a version older than 9.8, the block prints no carousel, so no event is sent either.
- The editor sends no events.

```javascript
document.addEventListener( 'wc-blocks_viewed_product', ( event ) => {
	const { collection, productId } = event.detail;
	if ( collection === 'gslider-blocks/product-carousel' ) {
		// A product was opened from a GSlider Product Carousel.
	}
} );
```
