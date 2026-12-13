/**
 * Query attributes of the Product Carousel.
 *
 * Read on the server by `GSlider\Query\ProductQueryBuilder`, where a missing
 * or unknown value means its default. `postsPerPage`-style per-device maps
 * follow Post Carousel; only the desktop value is used.
 */
const queryAttributes = {
	/** latest, featured, on_sale, category, tag or picked. */
	productSource: {
		type: 'string',
		default: 'latest',
	},
	productsPerPage: {
		type: 'object',
		default: {
			Desktop: 6,
			Tablet: 6,
			Mobile: 6,
		},
	},
	offset: {
		type: 'object',
		default: {
			Desktop: 0,
			Tablet: 0,
			Mobile: 0,
		},
	},
	/** date, title or rand. */
	orderBy: {
		type: 'string',
		default: 'date',
	},
	order: {
		type: 'string',
		default: 'desc',
	},
	productCategories: {
		type: 'array',
		default: [],
	},
	productTags: {
		type: 'array',
		default: [],
	},
	/** Comma-separated product IDs, shown in this order. */
	includeProducts: {
		type: 'string',
		default: '',
	},
	hideOutOfStock: {
		type: 'boolean',
		default: false,
	},
};

export default queryAttributes;
