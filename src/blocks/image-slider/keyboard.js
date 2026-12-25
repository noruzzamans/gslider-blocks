/**
 * Keyboard details of the slider that the shared focus code leaves to a block.
 */

/**
 * Let Tab go through all slides in view of a loop.
 *
 * With Tab on a link of the first or last image, Swiper makes every other
 * slide inert for a moment, so that the focus leaves the slider. A loop can
 * show that image before others, which would be skipped. It is not needed
 * here: links of slides out of view are not in the tab order.
 *
 * @param {HTMLElement} sliderContainer Block wrapper.
 * @param {HTMLElement} swiperEl        The `.swiper` element.
 * @param {Function}    reachAll        Called with the Swiper. Returns true
 *                                      while Tab must reach every slide.
 */
export const letTabThrough = ( sliderContainer, swiperEl, reachAll ) => {
	let inert = [];
	const getInert = () => [
		...swiperEl.querySelectorAll( '.swiper-slide[inert]' ),
	];

	// Before and after Swiper, which listens on the `.swiper` element.
	sliderContainer.addEventListener(
		'keydown',
		( { key } ) => {
			inert = key === 'Tab' ? getInert() : [];
		},
		true
	);
	swiperEl.addEventListener( 'keydown', ( { key } ) => {
		if ( key === 'Tab' && ! reachAll( swiperEl.swiper ) ) {
			getInert()
				.filter( ( slide ) => ! inert.includes( slide ) )
				.forEach( ( slide ) => slide.removeAttribute( 'inert' ) );
		}
	} );
};

const focused = new WeakSet();

const tell = ( type, target ) =>
	target.dispatchEvent( new window.FocusEvent( type, { bubbles: true } ) );

/**
 * Remember whether the focus is inside a slider, for endLostFocus().
 *
 * @param {HTMLElement} sliderContainer Block wrapper.
 */
export const watchFocus = ( sliderContainer ) => {
	sliderContainer.addEventListener( 'focusin', () =>
		focused.add( sliderContainer )
	);
	sliderContainer.addEventListener( 'focusout', ( { relatedTarget } ) => {
		if ( ! sliderContainer.contains( relatedTarget ) ) {
			focused.delete( sliderContainer );
		}
	} );
};

/**
 * End the hold of focus that is gone. A loop moves slides in the page, which
 * takes the focus from a link in them, and not every browser sends an event.
 *
 * @param {HTMLElement} sliderContainer Block wrapper.
 */
export const endLostFocus = ( sliderContainer ) => {
	if (
		focused.has( sliderContainer ) &&
		! sliderContainer.contains(
			sliderContainer.ownerDocument.activeElement
		)
	) {
		tell( 'focusout', sliderContainer );
	}
};

/**
 * Hold a slider for focus that was there before it moved. The focus code
 * looks only when the focus arrives, and reduced motion kept the slider still.
 *
 * @param {HTMLElement} sliderContainer Block wrapper.
 */
export const announceFocus = ( sliderContainer ) => {
	const { activeElement } = sliderContainer.ownerDocument;
	if ( sliderContainer.contains( activeElement ) ) {
		tell( 'focusin', activeElement );
	}
};
