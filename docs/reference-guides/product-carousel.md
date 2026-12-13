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

## Adding to the cart

The card's add to cart button for products WooCommerce would add by AJAX (a buyable simple product, with **Enable AJAX add to cart buttons on archives** on) is handled by the block's cart module, `src/blocks/product-carousel/cart.js`, instead of WooCommerce's `add-to-cart.js`.

- **Cached pages:** the module adds through the Store API (`POST /wc/store/v1/cart/add-item`). It fetches a nonce from `GET /wc/store/v1/cart` at the first click, reuses the nonce each response returns, and fetches a fresh one once when the Store API rejects it. The page HTML carries no nonce and nothing about the visitor, so a page from a full-page cache works.
- **After an add:** it dispatches WooCommerce's documented `wc-blocks_added_to_cart` event on `document.body`, so Mini-Cart and Cart blocks refresh. When jQuery is on the page, it also triggers `wc_fragment_refresh`, so classic cart widgets refresh.
- **Button states:** `loading` while adding, `added` afterwards with a **View cart** link, and the Store API's error message on failure. Each state is written in the `role="status"` element after the button, and focus stays on the button.
- **Store settings:** with **Redirect to the cart page after successful addition** on, the module opens the cart after an add. With AJAX add to cart off, the button keeps WooCommerce's normal link.
- **Without JavaScript:** the button is still WooCommerce's `?add-to-cart=` link.

Other buttons (variable, grouped and external products, and products that cannot be bought) keep WooCommerce's own behaviour.

## Quick view

With **Show Quick View Button** on, each card gets a **Quick view** button. It opens the product in a native modal `<dialog>`: the gallery, name, rating, price, short description, the variation chooser, the quantity field, the add to cart button and a link to the product page.

**Loading:** the content loads only when a visitor opens the dialog, from a read-only route:

```
GET /wp-json/gslider/v1/product-quick-view/<id>
```

**Response:** `{ "html": "…" }`, built by `ProductQuickView::render()`.

**Who can read it:** the route returns only what the shop page shows anyone: published products that are visible in the catalog, are not variations and have no password. Any other product gives a `404` (`gslider_quick_view_not_found`). The route reads nothing about the visitor, so its answers can be cached.

**Shared code:** the dialog uses the card's code for buying, `ProductCardBuilder::purchase_html()`, so the variation chooser, quantity field and cart module behave the same as on the card.

**Keyboard and screen readers:**
- the dialog is named with the product;
- focus moves in and stays inside, Escape closes it, and focus returns to the button on close;
- clicking the backdrop also closes it.

**The page behind:** the carousel's autoplay holds while the dialog is open. Nothing locks the page's scrolling or changes its size, so nothing behind it moves.

**When there is no dialog:** without JavaScript, or in a browser without native dialogs, the button stays hidden and the cards keep their links.

## Accessibility

Product cards carry links and buttons in every slide, so the block meets these requirements on top of the shared carousel behaviour (pause on focus, off-screen slides out of the tab order).

**Names:**
- **The region:** the slider is a `region`, named by the block's **Name for Screen Readers** (Products panel). Left empty, it is named by the source: "Latest products", "On sale products", "Related products", "You may also like" and so on. The name never says "carousel": the region role already does.
- **The arrows:** they are named by what they do, "Previous products" and "Next products". The same names are passed to Swiper's accessibility module (`a11y.prevSlideMessage`, `a11y.nextSlideMessage`), so Swiper does not rename them when it starts.

**Moving without dragging (WCAG 2.5.7):** on a device where the arrows and the pagination are both off while another device has one of them, the page keeps the pagination there. Phones then always have tappable bullets, also at 400% zoom (a 320px viewport). Turned off on every device, they stay off. The inspector says so under Show / Hide Elements.

**Focus rings (WCAG 2.4.11):** the slider clips its slides 6px further above and below, and sideways by half the card gap (at least 4px while a control has keyboard focus). The ring of a link or button in the first or last card in view is therefore not cut off. The wrapper clips sideways, so slides out of view never widen the page.

**Target size (WCAG 2.5.8):**
- each pagination bullet has an invisible 24 by 24 CSS pixel tap area, with 24px between the dots' centres, so their look and colours stay;
- the arrows are at least 24 by 24 CSS pixels;
- the pause button is 36 by 36.

**Order and markup:** the pause button comes before the slides. Product images and image links carry no `title` attribute.

## Transforms

**Into Product Carousel:** from the WooCommerce Product Collection block, its older product grid blocks, and a Post Carousel whose post type is `product`. The query maps onto the carousel's own sources:

| From | Mapping |
| --- | --- |
| Product Collection | The collection picks the source (featured, on sale, best sellers, top rated, hand-picked, related, upsells, cross-sells, by category, by tag, new arrivals, catalog). Without a collection, the query picks it. Count, offset, order (date or title), categories, tags, hand-picked products, "hide out of stock" and the desktop columns carry over. |
| Newest, On Sale, Best Selling, Top Rated, Hand-picked, Category and Tag grid blocks | Columns × rows become the count. Date or title order, categories (where the source uses them), tags, picked products and the hidden card parts carry over. |
| Post Carousel of products | Count, offset, order, product categories or tags, hand-picked posts, and every carousel setting both blocks share. |

**What is dropped without an error:** settings with no equivalent here, such as a price order, a new-arrivals time frame or a price range. Hand-picked products keep the order they were picked in.

**Back to Product Collection:** the transform uses the collection WooCommerce registers for the source, with its product template, then the count, order, terms, picked products, stock rule and columns.

## Recently viewed and In the cart

Two sources are filled in by the visitor's browser after the page loads. Nothing about the visitor is rendered on the server and the block sets no cookie, so cached pages keep working.

- **Recently Viewed:** the products the visitor viewed in this browser, most recent first, never the product of the page.
  - On a product page, a few lines of inline script put the product first in `localStorage` (`gslider_recently_viewed`, up to 30 IDs).
  - This runs only once a carousel with this source has been shown on the site; rendering one sets the option `gslider_recently_viewed_in_use`.
- **In the Cart:** the products in the visitor's cart, in cart order; a chosen variation shows as its product.
  - The browser reads `GET /wp-json/wc/store/v1/cart` with the cart session cookie.
  - The carousel follows the cart. On `wc-blocks_added_to_cart`, `wc-blocks_removed_from_cart` and the classic cart's jQuery events, it is built again from the page's copy, so no old Swiper or listener stays behind.

### The page

The server renders the carousel with the fallback source (**With No History, Show** or **With an Empty Cart, Show**). With no fallback, it renders an empty carousel that stays hidden.

Either way the wrapper carries `data-client-products`, with:
- the source;
- the cards route and the Store API cart address;
- the block's card settings, signed with `wp_hash()`;
- the number of products;
- the product of the page.

Neither source prints a thumbnail strip or ItemList schema.

### Filling it

The block's script sends the product IDs with the signed settings to `POST /wp-json/gslider/v1/product-cards`, without cookies. The route (`ProductCardsRoute`):
- refuses settings it did not sign;
- renders the same cards as the server (or the theme's card), in the order of the IDs, up to the number of products;
- returns only products anyone may see; sold-out products are left out when the block hides them.

The script then puts the cards in, shows the carousel and starts it. Without products, or when a request fails, the fallback stays, or the block stays hidden.

## Variations as cards

**Variable Products** (`variationCards`) shows a variable product as one card per variation (`variations`), or as its own card followed by its variations (`both`). It applies to the category, tag, brand, taxonomy, picked and on-sale sources; ranked sources and a product's own lists keep one card per product.

**Store rules:**
- disabled variations and variations without a price never show (`variation_is_visible()`);
- sold-out variations stay out when the block or the store hides sold-out products;
- the on-sale source shows only variations on sale.

**The number of products counts cards.** Picked products show every pick, up to 30 cards.

**What each variation card has:**
- its own image, price and link (with its attributes);
- a name such as "Hoodie - Red". A variation that WooCommerce names only by the product gets its values after a dash;
- an add to cart button that adds the variation through the cart module. A variation with an attribute left open ("any") keeps WooCommerce's link instead;
- a quick view that opens the product.

**Editor preview:** it loads the variations from the Store API and shows them in the product's order, with the same names.
