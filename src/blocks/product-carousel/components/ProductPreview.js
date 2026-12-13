/* eslint-disable import/no-unresolved */
/**
 * WordPress dependencies
 */
import { __, sprintf } from '@wordpress/i18n';
import { Button } from '@wordpress/components';

/**
 * Internal dependencies
 */
import { useProductQuery } from '@Utils/hooks/useProductQuery';
import {
	getProductQueryArgs,
	parseProductQueryOptions,
} from '@Utils/getProductQueryArgs';
import ProductCard from './ProductCard';

/** Most placeholder cards shown while the products load. */
const MAX_PLACEHOLDERS = 4;

/**
 * What to tell the author when the query shows no product.
 *
 * @param {string}  source        Product source.
 * @param {boolean} nothingChosen Whether the source has no category, tag or product chosen.
 * @return {{title: string, description: string}} Message.
 */
const emptyMessage = ( source, nothingChosen ) => {
	switch ( nothingChosen || source === 'latest' ? source : '' ) {
		case 'category':
			return {
				title: __( 'No product category chosen', 'gslider-blocks' ),
				description: __(
					'Choose at least one product category, or show other products.',
					'gslider-blocks'
				),
			};
		case 'tag':
			return {
				title: __( 'No product tag chosen', 'gslider-blocks' ),
				description: __(
					'Choose at least one product tag, or show other products.',
					'gslider-blocks'
				),
			};
		case 'picked':
			return {
				title: __( 'No product picked', 'gslider-blocks' ),
				description: __(
					'Pick the products to show, or show other products.',
					'gslider-blocks'
				),
			};
		case 'latest':
			return {
				title: __( 'No products to show yet', 'gslider-blocks' ),
				description: __(
					'Publish products in WooCommerce and make sure they are visible in the shop.',
					'gslider-blocks'
				),
			};
		default:
			return {
				title: __(
					'No products match these settings',
					'gslider-blocks'
				),
				description: __(
					'No published product that is visible in the shop matches these settings. Change them, or show other products.',
					'gslider-blocks'
				),
			};
	}
};

/**
 * Placeholder cards while the products load.
 *
 * @param {Object} props       Component props.
 * @param {number} props.count Number of cards.
 * @return {Element} Placeholder cards.
 */
const LoadingCards = ( { count } ) => (
	<div
		className="gslider-product-carousel-preview is-loading"
		aria-busy="true"
	>
		<span className="screen-reader-text">
			{ __( 'Loading products…', 'gslider-blocks' ) }
		</span>
		{ Array.from( { length: count } ).map( ( _, index ) => (
			<div
				key={ index }
				className="gslider-product-carousel-placeholder"
				aria-hidden="true"
			>
				<div className="gslider-product-carousel-placeholder-image" />
				<div className="gslider-product-carousel-placeholder-line" />
				<div className="gslider-product-carousel-placeholder-line is-short" />
			</div>
		) ) }
	</div>
);

/**
 * Editor preview of the products the block shows, read from the Store API
 * with the block's query attributes. The front end renders the same
 * products in PHP.
 *
 * @param {Object}   props               Component props.
 * @param {Object}   props.attributes    Block attributes.
 * @param {Function} props.setAttributes Attribute setter.
 * @return {Element} Preview.
 */
const ProductPreview = ( { attributes, setAttributes } ) => {
	const { products, isLoading, error } = useProductQuery( attributes );
	const { source, count } = parseProductQueryOptions( attributes );

	if ( isLoading ) {
		return <LoadingCards count={ Math.min( count, MAX_PLACEHOLDERS ) } />;
	}

	if ( error ) {
		return (
			<div className="gslider-product-carousel-message" role="status">
				<p className="gslider-product-carousel-message-title">
					{ __(
						'The products could not be loaded',
						'gslider-blocks'
					) }
				</p>
				<p className="gslider-product-carousel-message-description">
					{ sprintf(
						/* translators: %s: error message from the WooCommerce Store API. */
						__( 'WooCommerce answered: %s', 'gslider-blocks' ),
						error.message ||
							error.code ||
							__( 'unknown error', 'gslider-blocks' )
					) }
				</p>
			</div>
		);
	}

	if ( ! products.length ) {
		const message = emptyMessage(
			source,
			getProductQueryArgs( attributes ) === null
		);
		return (
			<div className="gslider-product-carousel-message" role="status">
				<p className="gslider-product-carousel-message-title">
					{ message.title }
				</p>
				<p className="gslider-product-carousel-message-description">
					{ message.description }
				</p>
				{ source !== 'latest' && (
					<Button
						variant="secondary"
						onClick={ () =>
							setAttributes( { productSource: 'latest' } )
						}
					>
						{ __( 'Show the latest products', 'gslider-blocks' ) }
					</Button>
				) }
			</div>
		);
	}

	return (
		<div className="gslider-product-carousel-preview">
			{ products.map( ( product ) => (
				<ProductCard key={ product.id } product={ product } />
			) ) }
		</div>
	);
};

export default ProductPreview;
