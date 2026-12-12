import { Children } from '@wordpress/element';

import { parsePostIds } from '@Utils/getPostQueryArgs';
import { toAllDevices } from './inspector/deviceIndependent';

/**
 * Overlay Grid pages for the editor canvas.
 *
 * Mirrors PostCarouselRenderer::render_grid_pages(): cards are grouped into
 * Swiper slides of up to five, one large tile and four small ones. Each page
 * carries `has-{n}-posts`, so a last page with fewer posts has no empty cells.
 */

/** Posts on one Overlay Grid page. */
export const GRID_PAGE_SIZE = 5;

/** Most posts the block queries. */
const MAX_POSTS = 30;

/**
 * The post count to store when a block switches to the Overlay Grid.
 *
 * A count one above a full page (6, 11, 16, 21, 26) leaves a last page with a
 * single tile, which is what a freshly inserted block (six posts) would show.
 * Such a count is rounded up to fill the last page (6 becomes 10). Other
 * counts, and hand-picked posts (counted by the picks), stay as they are.
 *
 * @param {Object} attributes Current block attributes.
 * @return {Object} `{ postsPerPage }` to merge into the edit, or an empty object.
 */
export const gridPostCountUpdates = ( attributes = {} ) => {
	const { postsPerPage, includePosts, useRelatedPostsQuery } = attributes;
	if ( ! useRelatedPostsQuery && parsePostIds( includePosts ).length > 0 ) {
		return {};
	}
	const count =
		Number(
			typeof postsPerPage === 'object' && postsPerPage !== null
				? postsPerPage.Desktop
				: postsPerPage
		) || 6;
	if ( count <= GRID_PAGE_SIZE || count % GRID_PAGE_SIZE !== 1 ) {
		return {};
	}
	return {
		postsPerPage: toAllDevices(
			Math.min( MAX_POSTS, count + GRID_PAGE_SIZE - 1 )
		),
	};
};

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
