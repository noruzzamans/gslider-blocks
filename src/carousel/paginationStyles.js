/**
 * Pagination styles drawn on top of Swiper's own types (see
 * SwiperSettingsBuilder::pagination_style()): numbered bullets, short lines
 * (styles only) and a draggable scrollbar that the keyboard can move.
 */

/**
 * Numbered bullets: the settings carry `pagination.renderNumbers`, which
 * becomes Swiper's `renderBullet`. Swiper's a11y module keeps each bullet a
 * labelled, focusable button ("Go to slide N").
 *
 * @param {Object} settings Swiper settings, changed in place.
 * @return {Object} The settings.
 */
export const applyPaginationStyle = ( settings ) => {
	if ( settings?.pagination?.renderNumbers ) {
		delete settings.pagination.renderNumbers;
		settings.pagination.renderBullet = ( index, className ) =>
			`<span class="${ className }">${ index + 1 }</span>`;
	}
	return settings;
};

/**
 * Format "Slide %1$s of %2$s" with the current slide and the count.
 *
 * @param {string} pattern Pattern from the markup.
 * @param {number} current Current slide, from one.
 * @param {number} total   Number of slides.
 * @return {string} Text.
 */
const valueText = ( pattern, current, total ) =>
	String( pattern || '%1$s / %2$s' )
		.replace( '%1$s', String( current ) )
		.replace( '%2$s', String( total ) );

/**
 * The scrollbar as a slider: focusable, named, with the current slide as its
 * value; the arrow keys move one slide, Home and End go to the first and the
 * last. Dragging it is Swiper's own.
 *
 * @param {Object} swiper Swiper instance.
 */
export const bindScrollbar = ( swiper ) => {
	const element = swiper?.scrollbar?.el;
	const track = Array.isArray( element ) ? element[ 0 ] : element;
	if (
		! track ||
		! track.classList?.contains( 'gslider-carousel-scrollbar' )
	) {
		return;
	}
	const total = () => swiper.slides.length;
	const current = () =>
		( swiper.params.loop ? swiper.realIndex : swiper.activeIndex ) + 1;
	const update = () => {
		track.setAttribute( 'aria-valuemax', String( total() ) );
		track.setAttribute( 'aria-valuenow', String( current() ) );
		track.setAttribute(
			'aria-valuetext',
			valueText( track.dataset.valueText, current(), total() )
		);
	};

	track.setAttribute( 'role', 'slider' );
	track.setAttribute( 'tabindex', '0' );
	track.setAttribute( 'aria-label', track.dataset.label || '' );
	track.setAttribute( 'aria-valuemin', '1' );
	track.setAttribute(
		'aria-orientation',
		swiper.params.direction === 'vertical' ? 'vertical' : 'horizontal'
	);
	update();
	swiper.on( 'slideChange', update );

	if ( track.dataset.gsliderScrollbar === 'true' ) {
		return;
	}
	track.dataset.gsliderScrollbar = 'true';
	track.addEventListener( 'keydown', ( event ) => {
		const live = track.closest( '.swiper' )?.swiper || swiper;
		const last = live.slides.length - 1;
		const goTo = ( index ) =>
			live.params.loop
				? live.slideToLoop( index )
				: live.slideTo( index );
		const actions = {
			ArrowRight: () => live.slideNext(),
			ArrowDown: () => live.slideNext(),
			ArrowLeft: () => live.slidePrev(),
			ArrowUp: () => live.slidePrev(),
			Home: () => goTo( 0 ),
			End: () => goTo( last ),
		};
		if ( actions[ event.key ] ) {
			event.preventDefault();
			actions[ event.key ]();
		}
	} );
};
