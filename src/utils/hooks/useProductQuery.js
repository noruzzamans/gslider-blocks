/**
 * WordPress dependencies
 */
import apiFetch from '@wordpress/api-fetch';
import { useEffect, useState } from '@wordpress/element';
import { addQueryArgs } from '@wordpress/url';

/**
 * Internal dependencies
 */
import {
	CORE_PRODUCTS_PATH,
	getProductIdArgs,
	getProductQueryArgs,
	narrowToIds,
	STORE_PRODUCTS_PATH,
} from '../getProductQueryArgs';

/**
 * Fetch the preview's products: from the Store API, after the core REST
 * route has found the products of the chosen authors or with the custom
 * field when either filter is set.
 *
 * @param {Object}      args   Store API arguments.
 * @param {string|null} idPath Core REST request of the author and custom field filters.
 * @param {AbortSignal} signal Abort signal.
 * @return {Promise<Array>} Store API products.
 */
const fetchProducts = async ( args, idPath, signal ) => {
	if ( ! idPath ) {
		return apiFetch( {
			path: addQueryArgs( STORE_PRODUCTS_PATH, args ),
			signal,
		} );
	}
	const rows = await apiFetch( { path: idPath, signal } );
	const next = narrowToIds(
		args,
		( Array.isArray( rows ) ? rows : [] ).map( ( row ) => row?.id )
	);
	return next
		? apiFetch( {
				path: addQueryArgs( STORE_PRODUCTS_PATH, next ),
				signal,
		  } )
		: [];
};

/** Responses kept for the editor session, so a repeated query is instant. */
const cache = new Map();

/** Most responses kept; the oldest goes first. */
const MAX_CACHED = 50;

/**
 * Remember a response for a request path.
 *
 * @param {string} path     Request path with its query string.
 * @param {Array}  products Store API products.
 */
const remember = ( path, products ) => {
	cache.delete( path );
	cache.set( path, products );
	if ( cache.size > MAX_CACHED ) {
		cache.delete( cache.keys().next().value );
	}
};

/**
 * The state for a request path before it is fetched.
 *
 * @param {string|null} path Request path, or null when no product can match.
 * @return {Object} Hook state.
 */
const initialState = ( path ) => {
	if ( ! path ) {
		return { products: [], isLoading: false, error: null };
	}
	if ( cache.has( path ) ) {
		return { products: cache.get( path ), isLoading: false, error: null };
	}
	return { products: [], isLoading: true, error: null };
};

/**
 * Products of the Product Carousel editor preview, read from the public
 * Store API (`GET /wc/store/v1/products`), which returns the price HTML,
 * images, sale state, rating and stock that the core REST record lacks. It
 * needs no WooCommerce capability, so every user who can edit the post sees
 * the preview.
 *
 * The request follows the block's query attributes through
 * getProductQueryArgs(); a source with nothing chosen makes no request and
 * returns no products. Only the query attributes count, so a style change
 * does not fetch again.
 *
 * @param {Object} attributes       Block attributes.
 * @param {number} currentProductId ID of the product being edited, 0 when it is not a product.
 * @param {Object} taxonomies       The store's taxonomies, from useProductTaxonomies().
 * @return {{products: Array, isLoading: boolean, error: (Error|null)}} Products, loading state and the request error.
 */
export const useProductQuery = (
	attributes = {},
	currentProductId = 0,
	taxonomies = null
) => {
	const args = getProductQueryArgs(
		attributes,
		currentProductId,
		taxonomies
	);
	const idArgs = args ? getProductIdArgs( attributes ) : null;
	const idPath = idArgs ? addQueryArgs( CORE_PRODUCTS_PATH, idArgs ) : null;
	// One key for both requests, so the cache and the state follow either.
	const path = args
		? [ idPath, addQueryArgs( STORE_PRODUCTS_PATH, args ) ]
				.filter( Boolean )
				.join( ' then ' )
		: null;
	// The state remembers the request it belongs to: after a query change it
	// is not shown for the new query, which starts loading at once.
	const [ state, setState ] = useState( () => ( {
		path,
		...initialState( path ),
	} ) );

	useEffect( () => {
		const start = initialState( path );
		setState( { path, ...start } );
		if ( ! start.isLoading ) {
			return;
		}

		let active = true;
		const controller =
			typeof AbortController === 'undefined'
				? null
				: new AbortController();

		fetchProducts( args, idPath, controller?.signal )
			.then( ( products ) => {
				const list = Array.isArray( products ) ? products : [];
				remember( path, list );
				if ( active ) {
					setState( {
						path,
						products: list,
						isLoading: false,
						error: null,
					} );
				}
			} )
			.catch( ( error ) => {
				if ( active && error?.name !== 'AbortError' ) {
					setState( { path, products: [], isLoading: false, error } );
				}
			} );

		return () => {
			active = false;
			controller?.abort();
		};
		// `path` is built from `args` and `idPath`, so it changes whenever they do.
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [ path ] );

	if ( state.path !== path ) {
		return initialState( path );
	}
	const { products, isLoading, error } = state;
	return { products, isLoading, error };
};

export default useProductQuery;
