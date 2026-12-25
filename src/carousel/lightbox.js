/**
 * Opens the ZenLightbox library from the links of a slider on the page.
 *
 * The library is found on the window at the moment of a click. Without it,
 * or when anything goes wrong, the click is left alone and the link opens
 * the image file, as it does with no script at all.
 *
 * What differs per block comes in through the settings: which links open the
 * lightbox, their items, and on which devices it is on.
 */

/**
 * Attribute of a link that opens the lightbox, in the markup posts hold.
 * It names the library that came first; this is the one place it is written.
 */
export const LEGACY_GROUP_ATTRIBUTE = 'data-fslightbox';

/** Attribute of a wrapper with the translated labels, as JSON. */
export const LABELS_ATTRIBUTE = 'data-gslider-lightbox-labels';

/** Attribute of a wrapper that stays with the earlier lightbox. */
export const LEGACY_FLAG_ATTRIBUTE = 'data-gslider-legacy-lightbox';

/** Who holds the motion of a slider while its lightbox is open. */
const HOLD_REASON = 'lightbox';

/** Wrappers that have their listener. */
const boundWrappers = new WeakSet();

/**
 * The library, when this page can use it. Call it at click time: its script
 * is deferred, and no view script waits for it.
 *
 * @param {Window} [view] Window of the slider.
 * @return {Object|null} The library, or null.
 */
export const getLightboxLibrary = ( view = window ) => {
	const library = view?.ZenLightbox;
	try {
		return typeof library?.createLightbox === 'function' &&
			typeof library.swiperEngine === 'function' &&
			typeof view.Swiper === 'function' &&
			library.isSupported() === true
			? library
			: null;
	} catch ( error ) {
		return null;
	}
};

/**
 * The translated labels that PHP printed on the wrapper.
 *
 * @param {Element} wrapper Slider wrapper.
 * @return {Object} Texts by label name; empty without a valid attribute.
 */
export const readLightboxLabels = ( wrapper ) => {
	try {
		const labels = JSON.parse( wrapper.getAttribute( LABELS_ATTRIBUTE ) );
		return Array.isArray( labels ) || typeof labels !== 'object'
			? {}
			: Object.fromEntries(
					Object.entries( labels ?? {} ).filter(
						( [ , text ] ) => typeof text === 'string'
					)
			  );
	} catch ( error ) {
		return {};
	}
};

/**
 * Whether two option objects hold the same values.
 *
 * @param {Object} a Options.
 * @param {Object} b Options.
 * @return {boolean} True when every own key has the same value in both.
 */
const isSame = ( a, b ) => {
	const keys = Object.keys( a );
	return (
		keys.length === Object.keys( b ).length &&
		keys.every(
			( key ) =>
				Object.hasOwn( b, key ) && Object.is( a[ key ], b[ key ] )
		)
	);
};

/**
 * Whether the click on a link ended a drag of its slider.
 *
 * `allowClick` alone does not tell: in a slider that cannot be dragged,
 * Swiper sets it to false for any movement while the button is down.
 *
 * @param {Element} link Link.
 * @return {boolean} True after a drag.
 */
const isAfterDrag = ( link ) => {
	const swiper = link.closest( '.swiper' )?.swiper;
	return !! swiper?.allowTouchMove && swiper.allowClick === false;
};

/**
 * Cancel a click and keep it from every other listener.
 *
 * @param {Event} event Click.
 */
const takeClick = ( event ) => {
	event.preventDefault();
	event.stopImmediatePropagation();
};

/**
 * Open the lightbox on a click on a link of the slider.
 *
 * An entry is `{ item, opener, slide }`: an item of the library, the link
 * that opens it, and the slide it belongs to. The callbacks get
 * `{ index, slide, opener }` of the entry that is shown.
 *
 * @param {Element}         wrapper                 Slider wrapper.
 * @param {Object}          settings                What the block passes.
 * @param {string}          [settings.linkSelector] Links that open the lightbox.
 * @param {Function}        settings.getEntries     `( wrapper, link ) => entries`,
 *                                                  called at each click.
 * @param {Function}        [settings.isEnabled]    False leaves the click alone.
 * @param {Object|Function} [settings.options]      Options of the library, or
 *                                                  `( { wrapper, link } ) => options`,
 *                                                  called at each click.
 * @param {Object|null}     [settings.motion]       Motion control of the slider,
 *                                                  held while the lightbox is open.
 * @param {Function}        [settings.onOpen]       After the lightbox opened.
 * @param {Function}        [settings.onChange]     After it moved to another item.
 * @param {Function}        [settings.onClose]      After it closed.
 * @return {{destroy: Function}|null} Null when the wrapper is bound already,
 *                                    stays with the earlier lightbox, or
 *                                    `getEntries` is missing.
 */
export const bindSliderLightbox = (
	wrapper,
	{
		linkSelector = `a[${ LEGACY_GROUP_ATTRIBUTE }]`,
		getEntries,
		isEnabled = () => true,
		options = {},
		motion = null,
		onOpen,
		onChange,
		onClose,
	} = {}
) => {
	if (
		typeof getEntries !== 'function' ||
		boundWrappers.has( wrapper ) ||
		wrapper.hasAttribute( LEGACY_FLAG_ATTRIBUTE )
	) {
		return null;
	}
	boundWrappers.add( wrapper );

	const view = wrapper.ownerDocument.defaultView;
	let lightbox = null;
	let usedOptions = null;
	let entries = [];
	let openedBy = null;
	let isHolding = false;

	const release = () => {
		if ( isHolding ) {
			isHolding = false;
			motion.release( HOLD_REASON );
		}
	};

	/**
	 * The lightbox of this slider: the one there is, unless an option changed.
	 *
	 * @param {Object} library Library.
	 * @param {Object} given   Options of this open.
	 * @return {Object} Lightbox.
	 */
	const getLightbox = ( library, given ) => {
		// The caller sets these three itself.
		const { engine, labels, returnFocus, ...own } = given ?? {};
		if ( lightbox && isSame( own, usedOptions ) ) {
			return lightbox;
		}
		lightbox?.destroy();
		// createLightbox() may throw: the next click then tries again.
		lightbox = null;
		lightbox = library.createLightbox( {
			...own,
			engine: library.swiperEngine( { Swiper: view.Swiper } ),
			labels: readLightboxLabels( wrapper ),
			// To the link of the item shown last.
			returnFocus: 'current',
		} );
		usedOptions = own;

		// One listener for each step: when a callback of the block throws,
		// the library goes on with the next listener.
		const tell = ( type, callback ) => {
			if ( callback ) {
				lightbox.on( type, ( { detail: { index } } ) => {
					const { slide, opener } = entries[ index ];
					callback( { index, slide, opener } );
				} );
			}
		};
		tell( 'open', onOpen );
		lightbox.on( 'open', () => {
			// After onOpen, which may start the motion again.
			if ( motion?.hasMotion() ) {
				isHolding = motion.hold( HOLD_REASON );
			}
		} );
		tell( 'change', onChange );
		lightbox.on( 'close', () => {
			// The link of the item shown last could not take focus. Before
			// onClose, so that the block has the last word.
			if ( ! wrapper.contains( wrapper.ownerDocument.activeElement ) ) {
				openedBy?.focus( { preventScroll: true } );
			}
		} );
		tell( 'close', onClose );
		lightbox.on( 'close', release );
		return lightbox;
	};

	const openFromClick = ( event ) => {
		if (
			event.button !== 0 ||
			event.ctrlKey ||
			event.metaKey ||
			event.shiftKey ||
			event.altKey
		) {
			return;
		}
		const link = event.target.closest?.( linkSelector );
		if ( ! link || ! wrapper.contains( link ) || ! isEnabled() ) {
			return;
		}
		// Before the drag: without the library no click is touched.
		const library = getLightboxLibrary( view );
		if ( ! library ) {
			return;
		}
		if ( isAfterDrag( link ) ) {
			// Swiper prevents this click too, but it does not always stop it,
			// and a second script on the link may not look at that.
			takeClick( event );
			return;
		}
		const found = getEntries( wrapper, link );
		const index = found.findIndex( ( { opener } ) => opener === link );
		if ( index < 0 ) {
			return;
		}
		const current = getLightbox(
			library,
			typeof options === 'function'
				? options( { wrapper, link } )
				: options
		);
		entries = found;
		openedBy = link;
		current.setItems( entries.map( ( { item } ) => item ) );
		if ( current.open( index, { opener: link } ) === true ) {
			takeClick( event );
		}
	};

	const onClick = ( event ) => {
		try {
			openFromClick( event );
		} catch ( error ) {
			// eslint-disable-next-line no-console
			console.error( 'Error opening the lightbox:', error );
		}
	};

	// Capture on the wrapper runs before the listeners on the link itself.
	wrapper.addEventListener( 'click', onClick, true );

	let isBound = true;
	return {
		destroy() {
			if ( ! isBound ) {
				return;
			}
			isBound = false;
			wrapper.removeEventListener( 'click', onClick, true );
			lightbox?.destroy();
			release();
			boundWrappers.delete( wrapper );
		},
	};
};
