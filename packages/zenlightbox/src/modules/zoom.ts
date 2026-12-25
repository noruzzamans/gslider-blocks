import { PAN_STEP } from '../core/constants.js';
import { createElement, setAttr } from '../core/dom.js';
import { focusedElement, moveFocus } from '../core/focus.js';
import { drawIcon, type Icons } from '../core/icons.js';
import { isTaken } from '../core/keyboard.js';
import type {
	ModuleApi,
	ProvidedMethod,
	ZenLightboxModule,
} from '../core/module.js';
import type { Point } from '../engines/engine.js';
import { createZoomController } from '../zoom/controller.js';
import { filePixelWidth, itemMaxRatio } from '../zoom/math.js';

/** The buttons that move a zoomed image, and the way it goes on the screen. */
const PAN = [
	[ 'up', 'panUp', 'ArrowUp', 0, -PAN_STEP ],
	[ 'down', 'panDown', 'ArrowDown', 0, PAN_STEP ],
	[ 'left', 'panLeft', 'ArrowLeft', -PAN_STEP, 0 ],
	[ 'right', 'panRight', 'ArrowRight', PAN_STEP, 0 ],
] as const;

/** Keys that the option `shortcuts` turns off. */
const SHORTCUTS = new Map< string, 'in' | 'out' | 'reset' >( [
	[ '+', 'in' ],
	[ '=', 'in' ],
	[ '-', 'out' ],
	[ '0', 'reset' ],
] );

/** The image that can be zoomed now. */
interface Attached {
	readonly index: number;
	readonly holder: HTMLElement;
	readonly media: HTMLElement;
	readonly image: HTMLImageElement;
	readonly width: number;
	readonly height: number;
}

function setup( api: ModuleApi ) {
	const { lightbox, engine, options, signal } = api;
	const controller = engine.createZoom?.() ?? createZoomController();
	let attached: Attached | null = null;
	let ratio = 1;
	const icons = options.icons as Icons;

	const addButton = (
		id: string,
		name: 'zoomIn' | 'zoomOut' | 'zoomReset'
	) =>
		api.addButton( {
			id,
			label: api.label( name ),
			icon: drawIcon( name, icons ),
			onClick: () => void lightbox[ name ](),
		} );
	const zoomIn = addButton( 'zoom-in', 'zoomIn' );
	const zoomOut = addButton( 'zoom-out', 'zoomOut' );
	const zoomReset = addButton( 'zoom-reset', 'zoomReset' );

	const pan = createElement( 'div', 'zenlightbox-pan' );
	for ( const [ side, name, , dx, dy ] of PAN ) {
		const button = createElement(
			'button',
			`zenlightbox-pan-button zenlightbox-pan-button--${ side }`
		);
		setAttr( button, 'type', 'button' );
		setAttr( button, 'aria-label', api.label( name ) );
		button.append( drawIcon( 'pan', icons ) );
		button.addEventListener( 'click', () => controller.pan( dx, dy ), {
			signal,
		} );
		pan.append( button );
	}
	api.addRegion( 'overlay', pan );

	/** Disables each button that would do nothing. */
	function fitButtons() {
		zoomIn.setDisabled( controller.ratio >= controller.maxRatio );
		zoomOut.setDisabled( controller.ratio <= 1 );
		zoomReset.setDisabled( controller.ratio <= 1 );
	}
	fitButtons();

	/** False while one image goes and the next one may come. */
	let isSteady = true;
	/** Tells a method whether its call has changed something. */
	let changes = 0;

	const observer =
		typeof ResizeObserver === 'function'
			? new ResizeObserver( () => {
					// It also tells the size that an element starts with.
					if (
						attached &&
						( attached.holder.clientWidth !== attached.width ||
							attached.holder.clientHeight !== attached.height )
					) {
						renew();
					}
			  } )
			: null;

	/** The current item, when it is an image that is there. */
	function findImage() {
		const { index } = lightbox;
		const slide = api.getSlide( index );
		const image = slide?.media?.querySelector( 'img' );
		return slide?.item.type === 'image' &&
			image &&
			slide.holder.classList.contains( 'is-loaded' )
			? { index, holder: slide.holder, media: slide.media!, image }
			: null;
	}

	function leave() {
		if ( attached ) {
			observer?.unobserve( attached.holder );
			isSteady = false;
			controller.detach();
			isSteady = true;
			attached = null;
		}
	}

	/** Goes to the image that is shown now, if it is another one. */
	function follow() {
		const found = findImage();
		if (
			attached &&
			found?.image === attached.image &&
			found.holder === attached.holder
		) {
			return;
		}
		leave();
		if ( ! found ) {
			fitButtons();
			return;
		}
		const { index, holder, media, image } = found;
		const { clientWidth: width, clientHeight: height } = holder;
		attached = { index, holder, media, image, width, height };
		controller.attach( holder, media, {
			step: options.zoomStep as number,
			maxRatio: itemMaxRatio(
				options.zoomMax as number,
				filePixelWidth( image ),
				parseFloat( getComputedStyle( media ).width ),
				window.devicePixelRatio
			),
		} );
		observer?.observe( holder );
		fitButtons();
	}

	/** Back to the fitted image, with a limit from the sizes of now. */
	function renew() {
		leave();
		follow();
	}

	controller.on( 'change', ( state ) => {
		changes++;
		const previousRatio = ratio;
		ratio = state.ratio;
		if ( ratio === previousRatio ) {
			return;
		}
		const isZoomed = ratio > 1;
		// Not between two images: a button that has focus would lose it.
		if ( isSteady ) {
			fitButtons();
		}
		// Before the pan buttons are hidden, or focus would fall out.
		if (
			! isZoomed &&
			pan.contains( focusedElement() ) &&
			! moveFocus( zoomIn.element )
		) {
			moveFocus( api.elements.dialog );
		}
		if ( isZoomed !== previousRatio > 1 ) {
			api.setState( 'zoomed', isZoomed );
			// The track of a single item never follows a drag.
			if ( isZoomed || lightbox.items.length > 1 ) {
				engine.setDragEnabled( ! isZoomed );
			}
		}
		const { index } = attached ?? lightbox;
		// On a change the position of the new item is said after it, and only the
		// last text is heard.
		api.announce(
			api.label( 'zoomLevel', {
				percent: Math.round( ratio * 100 ),
			} )
		);
		api.emit( 'zoom', { index, ratio, previousRatio } );
	} );

	/** Gives a method to the lightbox. It returns whether something changed. */
	function provide(
		method: ProvidedMethod,
		act: ( ...args: never[] ) => void
	) {
		api.provide( method, ( ...args ) => {
			follow();
			const before = changes;
			act( ...args );
			return changes !== before;
		} );
	}
	provide( 'zoomIn', () => controller.in() );
	provide( 'zoomOut', () => controller.out() );
	provide( 'zoomReset', () => controller.reset() );
	provide( 'zoomTo', ( to: number, point?: Point ) =>
		controller.zoomTo( to, point )
	);

	api.onKey( ( event ) => {
		if ( isTaken( event ) ) {
			return false;
		}
		const shortcut = options.shortcuts
			? SHORTCUTS.get( event.key )
			: undefined;
		// With Shift an arrow marks text.
		const way =
			! event.shiftKey &&
			PAN.find( ( [ , , key ] ) => key === event.key );
		if ( shortcut ) {
			follow();
			controller[ shortcut ]();
		} else if ( way && ratio > 1 ) {
			// Also at the edge: the item must not change all of a sudden.
			controller.pan( way[ 3 ], way[ 4 ] );
		} else {
			return false;
		}
		event.preventDefault();
		return true;
	} );
	const stopTaps = engine.on( 'tap', ( { target, x, y, pointerType } ) => {
		// What a finger does is up to the zoom by touch.
		if (
			options.zoomClick &&
			( pointerType === 'mouse' || pointerType === 'pen' ) &&
			attached?.media.contains( target as Node | null )
		) {
			controller.toggle( { x, y } );
		}
	} );

	api.on( 'load', follow );
	api.on( 'change', renew );
	// After a new list the same image may be in another slide.
	api.on( 'settle', follow );
	// The browser may take another file of the `srcset` after a resize.
	api.elements.stage.addEventListener(
		'load',
		( { target } ) => {
			if ( target === attached?.image && ratio === 1 ) {
				renew();
			}
		},
		{ capture: true, signal }
	);

	return () => {
		stopTaps();
		leave();
		observer?.disconnect();
		controller.destroy();
	};
}

/** Zoom of image items, up to where the file has no more detail. */
export const zoom: ZenLightboxModule = Object.freeze( {
	name: 'zoom',
	options: Object.freeze( {
		zoom: { type: 'boolean', default: true },
		zoomStep: { type: 'number', min: 0.1, max: 2, default: 0.5 },
		zoomMax: { type: 'number', min: 1, max: 8, default: 4 },
		zoomClick: { type: 'boolean', default: true },
	} as const ),
	setup,
} );
