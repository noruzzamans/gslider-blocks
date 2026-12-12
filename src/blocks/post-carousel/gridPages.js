import { Children } from '@wordpress/element';

/**
 * Overlay Grid pages for the editor canvas.
 *
 * Mirrors PostCarouselRenderer::render_grid_pages(): cards are grouped into
 * Swiper slides of up to five, one large tile and four small ones. Each page
 * carries `has-{n}-posts`, so a last page with fewer posts has no empty cells.
 */

/** Posts on one Overlay Grid page. */
export const GRID_PAGE_SIZE = 5;

/**
 * Group rendered cards into Overlay Grid pages.
 *
 * @param {Element[]} cards One rendered card per post.
 * @return {Element[]} One slide element per page.
 */
export const groupGridPages = ( cards ) => {
	const pages = [];
	for ( let index = 0; index < cards.length; index += GRID_PAGE_SIZE ) {
		const page = cards.slice( index, index + GRID_PAGE_SIZE );
		pages.push(
			<div
				className={ `swiper-slide gslider-post-grid-page has-${ page.length }-posts` }
				key={ page.map( ( card ) => card.key ).join( '-' ) }
			>
				<div className="gslider-post-grid">{ page }</div>
			</div>
		);
	}
	return pages;
};

/**
 * The `.swiper-wrapper` of the editor canvas. With the Overlay Grid layout
 * its cards are grouped into pages; otherwise they are its slides.
 *
 * @param {Object}  props              Component properties.
 * @param {boolean} props.isGridLayout Whether the block uses the Overlay Grid layout.
 * @param {Element} props.children     One rendered card per post.
 * @return {Element} The swiper wrapper element.
 */
const GridSwiperWrapper = ( { isGridLayout, children } ) => (
	<div className="swiper-wrapper">
		{ isGridLayout
			? groupGridPages( Children.toArray( children ) )
			: children }
	</div>
);

export default GridSwiperWrapper;
