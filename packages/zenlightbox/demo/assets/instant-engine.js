/**
 * Stands in for an engine on this page until the real one is here: it shows an
 * item at once and knows no drag. It gives every lightbox that names no engine
 * this one. No part of the library.
 */
const instantEngine = () => {
	/** @type {Record<string, Set<Function>>} */
	const handlers = {};
	const emit = ( type, detail ) =>
		[ ...( handlers[ type ] ?? [] ) ].forEach( ( run ) => run( detail ) );
	const listeners = new window.AbortController();
	let options;
	let slides = [];
	let index = 0;

	/** The first slide is on the right when the page runs from right to left. */
	const show = () => {
		const side = options.rtl ? 1 : -1;
		options.track.style.transform = `translateX(${ side * index * 100 }%)`;
	};
	const goTo = ( next ) => {
		const previousIndex = index;
		index = next;
		show();
		if ( index !== previousIndex ) {
			emit( 'change', { index, previousIndex, byUser: false } );
		}
		emit( 'settle', { index } );
	};
	const step = ( by ) => {
		const { length } = slides;
		const next = index + by;
		goTo(
			options.loop
				? ( next + length ) % length
				: Math.max( 0, Math.min( next, length - 1 ) )
		);
	};

	return {
		mount( stage, given ) {
			options = given;
			( { slides, index } = given );
			show();
			stage.addEventListener(
				'click',
				( event ) => {
					const { target, clientX: x, clientY: y } = event;
					// Not the second half of a double click.
					if ( event.detail < 2 && ! event.ctrlKey ) {
						const { pointerType } = event;
						emit( 'tap', { target, x, y, pointerType } );
					}
				},
				{ signal: listeners.signal }
			);
		},
		destroy() {
			listeners.abort();
			options.track.removeAttribute( 'style' );
		},
		goTo,
		next: () => step( 1 ),
		prev: () => step( -1 ),
		get index() {
			return index;
		},
		get count() {
			return slides.length;
		},
		setDragEnabled() {},
		on( type, handler ) {
			( handlers[ type ] ??= new Set() ).add( handler );
			return () => handlers[ type ].delete( handler );
		},
		update( given = {} ) {
			slides = given.slides ?? slides;
			index = given.index ?? index;
			show();
		},
		capabilities: {
			loop: true,
			rtl: true,
			mouseDrag: false,
			touchZoom: false,
		},
	};
};

const { createLightbox: create, ...rest } = window.ZenLightbox;
window.ZenLightbox = Object.freeze( {
	...rest,
	createLightbox: ( options ) =>
		create( { engine: instantEngine, ...options } ),
} );
