/**
 * A random order of the slides, made in the browser of the visitor: a cached
 * page has one order for everyone. Call it before Swiper starts. The styles in
 * styles/_shuffle.scss hide the slides until then.
 */

/**
 * The matching children of a list, without the slides of a slider inside.
 * @param listEl
 * @param itemSelector
 */
const itemsOf = ( listEl: Element, itemSelector: string ) =>
	[ ...listEl.children ].filter( ( child ) => child.matches( itemSelector ) );

/**
 * Put the items of a list in an order. Whole elements are moved, so what is in
 * a slide stays with it. Other children keep their place.
 *
 * @param listEl       List of slides, such as `.swiper-wrapper`.
 * @param order        Old index of each item, in the new order.
 * @param itemSelector Selector of an item.
 */
export const applySlideOrder = (
	listEl: Element,
	order: number[],
	itemSelector: string
) => {
	const items = itemsOf( listEl, itemSelector );
	if ( order.length !== items.length ) {
		return;
	}
	// A mark at the place of each item, so the items can be moved one by one.
	const places = items.map( ( item ) => {
		const place = listEl.ownerDocument.createComment( '' );
		item.before( place );
		return place;
	} );
	places.forEach( ( place, index ) =>
		place.replaceWith( items[ order[ index ] ] )
	);
};

/**
 * Shuffle the items of a list, each order as likely as any other.
 *
 * @param listEl               List of slides, such as `.swiper-wrapper`.
 * @param options              Options.
 * @param options.itemSelector Selector of an item.
 * @param options.random       Returns a number from 0 up to 1, without 1.
 * @return Old index of each item, in the new order, for applySlideOrder().
 */
export const shuffleSlides = (
	listEl: Element,
	{
		itemSelector,
		random = Math.random,
	}: { itemSelector: string; random?: () => number }
) => {
	const order = itemsOf( listEl, itemSelector ).map(
		( item, index ) => index
	);
	for ( let last = order.length - 1; last > 0; last-- ) {
		const other = Math.floor( random() * ( last + 1 ) );
		[ order[ last ], order[ other ] ] = [ order[ other ], order[ last ] ];
	}
	applySlideOrder( listEl, order, itemSelector );
	return order;
};

/**
 * Load the images of the first items at once. The server cannot know which
 * ones these are.
 *
 * @param listEl       List of slides, such as `.swiper-wrapper`.
 * @param count        Number of items.
 * @param itemSelector Selector of an item.
 */
export const loadFirst = (
	listEl: Element,
	count: number,
	itemSelector: string
) => {
	itemsOf( listEl, itemSelector )
		.slice( 0, count )
		.flatMap( ( item ) => [ ...item.querySelectorAll( 'img' ) ] )
		.forEach( ( image ) => {
			if ( image.getAttribute( 'fetchpriority' ) === 'low' ) {
				image.removeAttribute( 'fetchpriority' );
			}
			if ( image.getAttribute( 'loading' ) === 'lazy' ) {
				image.setAttribute( 'loading', 'eager' );
			}
		} );
};
