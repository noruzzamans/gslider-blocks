/**
 * Product Carousel "Recently viewed": fills the carousel with the products
 * this browser remembers, as the server renders their cards.
 *
 * Product pages remember their product in local storage (see
 * `RecentlyViewed::print_remember_script()`); nothing is kept in a cookie
 * or sent with the page, so a cached page stays the same for everyone.
 */

/** Local storage key, as RecentlyViewed::STORAGE_KEY. */
export const STORAGE_KEY = 'gslider_recently_viewed';

/** Most products remembered, as RecentlyViewed::MAX_REMEMBERED. */
const MAX_REMEMBERED = 30;

/**
 * The product IDs this browser remembers, most recent first.
 *
 * @param {Storage|undefined} storage Local storage.
 * @return {number[]} Positive, unique IDs.
 */
export const readHistory = ( storage ) => {
	try {
		const list = JSON.parse( storage?.getItem( STORAGE_KEY ) || '[]' );
		if ( ! Array.isArray( list ) ) {
			return [];
		}
		return [
			...new Set(
				list
					.map( Number )
					.filter( ( id ) => Number.isInteger( id ) && id > 0 )
			),
		].slice( 0, MAX_REMEMBERED );
	} catch {
		// Storage can be blocked, full or hold something else.
		return [];
	}
};

/**
 * Fill a recently viewed carousel, then show and start it. Without a
 * history, or when the request fails, the fallback products the page
 * printed stay; without those the block stays hidden.
 *
 * @param {HTMLElement} wrapper Carousel wrapper with `data-recently-viewed`.
 * @param {Function}    onReady Starts the carousel and binds its parts.
 * @return {Promise<void>} Resolves once the carousel is filled or left hidden.
 */
export const loadRecentlyViewed = async ( wrapper, onReady ) => {
	let data;
	try {
		data = JSON.parse( wrapper.dataset.recentlyViewed || '{}' );
	} catch {
		data = {};
	}
	const view = wrapper.ownerDocument.defaultView;
	let storage;
	try {
		storage = view.localStorage;
	} catch {
		storage = undefined;
	}
	const ids = readHistory( storage ).filter(
		( id ) => id !== Number( data.exclude )
	);

	if ( ids.length && data.url && data.settings && data.signature ) {
		try {
			const response = await view.fetch( data.url, {
				method: 'POST',
				// Public cards: the request carries no cookie and no visitor data but the IDs.
				credentials: 'omit',
				headers: {
					'Content-Type': 'application/json',
					Accept: 'application/json',
				},
				body: JSON.stringify( {
					settings: data.settings,
					signature: data.signature,
					ids,
				} ),
			} );
			const json = await response.json();
			if (
				response.ok &&
				json?.count > 0 &&
				typeof json.html === 'string'
			) {
				wrapper.querySelector( '.swiper-wrapper' ).innerHTML =
					json.html;
			}
		} catch {
			// The fallback products, if any, stay.
		}
	}

	if ( wrapper.querySelector( '.swiper-slide' ) ) {
		wrapper.hidden = false;
		onReady( wrapper );
	}
};
