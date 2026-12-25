import { createElement, setAttr, setUrl } from './dom.js';
import type {
	ImageItem,
	ZenLightboxItem,
	ZenLightboxOptions,
} from './types.js';

/** What a renderer has put into a holder. */
export interface RenderedItem {
	readonly element: HTMLElement;
	/**
	 * Resolves when the item can be shown and rejects with the reason when it
	 * cannot. Never ends after destroy().
	 */
	readonly ready: Promise< void >;
	destroy(): void;
}

interface ImageOptions {
	readonly referrerPolicy: NonNullable<
		ZenLightboxOptions[ 'referrerPolicy' ]
	>;
	readonly allowLocal: boolean;
}

/** Waits for the pixels, so that showing the image holds up no frame. */
async function decode( image: HTMLImageElement ) {
	try {
		await image.decode?.();
	} catch ( error ) {
		// Some browsers refuse a very large image that they can show.
		if ( ! image.complete || ! image.naturalWidth ) {
			throw error;
		}
	}
}

/** Puts an image into its holder and asks for the file. */
export function renderImage(
	item: Readonly< ImageItem >,
	holder: HTMLElement,
	{ referrerPolicy, allowLocal }: ImageOptions
): RenderedItem {
	const { alt = '', width, height, sizes, srcset } = item;
	const element = createElement( 'div', 'zenlightbox-media' );
	const image = createElement( 'img', 'zenlightbox-image' );
	const controller = new AbortController();
	const { signal } = controller;

	/** The stylesheet works out the box from it, also before the file came. */
	function fit( fileWidth: number, fileHeight: number ) {
		const { style } = element;
		style.setProperty(
			'--zenlightbox-media-ratio',
			`${ fileWidth } / ${ fileHeight }`
		);
		style.setProperty( '--zenlightbox-media-width', `${ fileWidth }px` );
	}

	// The browser chooses the file once all of them are there: `src` is last.
	setAttr( image, 'alt', alt );
	setAttr( image, 'decoding', 'async' );
	setAttr( image, 'referrerpolicy', referrerPolicy );
	if ( width && height ) {
		setAttr( image, 'width', width );
		setAttr( image, 'height', height );
		fit( width, height );
	}
	setAttr( image, 'sizes', sizes ?? false );
	setAttr( image, 'srcset', srcset ?? false );

	element.append( image );
	holder.append( element );

	const ready = new Promise< void >( ( resolve, reject ) => {
		const fail = () => ! signal.aborted && reject( 'network' );
		const listener = { once: true, signal };
		image.addEventListener( 'error', fail, listener );
		image.addEventListener(
			'load',
			() => {
				const { naturalWidth, naturalHeight } = image;
				// An SVG file may have a shape and no size, and nobody saw it.
				if ( naturalWidth && naturalHeight && ! element.offsetWidth ) {
					fit( naturalWidth, naturalHeight );
				}
				void decode( image ).then(
					() => ! signal.aborted && resolve(),
					fail
				);
			},
			listener
		);
		if ( ! setUrl( image, 'src', item.src, 'image', { allowLocal } ) ) {
			setAttr( image, 'srcset', false );
			reject( 'invalid' );
		}
	} );

	return {
		element,
		ready,
		destroy() {
			controller.abort();
			// Without an address the browser stops a download that still runs.
			setAttr( image, 'srcset', false );
			image.removeAttribute( 'src' );
			element.remove();
		},
	};
}

/**
 * The items that are kept ready: the current one, then its neighbours, the
 * nearest first and the next before the previous. No index comes twice.
 */
export function windowIndexes(
	index: number,
	count: number,
	preload: number,
	loop: boolean
): number[] {
	const found = new Set( [ index ] );
	for ( let step = 1; step <= preload; step++ ) {
		for ( const at of [ index + step, index - step ] ) {
			const next = loop ? ( ( at % count ) + count ) % count : at;
			if ( next >= 0 && next < count ) {
				found.add( next );
			}
		}
	}
	return [ ...found ];
}

type Item = Readonly< ZenLightboxItem >;

export interface MediaOptions {
	readonly preload: number;
	readonly loop: boolean;
	/** Gives null for an item that nothing can show. */
	readonly render: ( item: Item, holder: HTMLElement ) => RenderedItem | null;
	/** The slide of an item. */
	readonly getHolder: ( index: number ) => HTMLElement;
	/** The item is ready to be seen. */
	readonly onLoad: ( index: number ) => void;
}

/** An item in its holder. */
interface Shown {
	/** Changes when a new list has the same item at another place. */
	index: number;
	readonly item: Item;
	readonly rendered: RenderedItem | null;
	state: 'loading' | 'loaded' | 'failed';
}

/** Whether two items give the same image element. */
const isSameImage = ( a: Item, b: Item ) =>
	a.type === 'image' &&
	(
		[ 'type', 'src', 'srcset', 'sizes', 'alt', 'width', 'height' ] as const
	 ).every(
		( key ) =>
			( a as Readonly< ImageItem > )[ key ] ===
			( b as Readonly< ImageItem > )[ key ]
	);

/**
 * Keeps the current item and its neighbours in their holders and every other
 * holder empty. The neighbours wait until the current item is there or failed.
 */
export function createMedia( {
	preload,
	loop,
	render,
	getHolder,
	onLoad,
}: MediaOptions ) {
	const shown = new Map< number, Shown >();
	let items: readonly Item[] = [];
	let index = 0;

	const wanted = () => windowIndexes( index, items.length, preload, loop );

	function mark( { index: at, state }: Shown ) {
		const { classList } = getHolder( at );
		classList.toggle( 'is-loading', state === 'loading' );
		classList.toggle( 'is-loaded', state === 'loaded' );
	}

	function end( entry: Shown, state: 'loaded' | 'failed' ) {
		if ( shown.get( entry.index ) !== entry ) {
			return;
		}
		entry.state = state;
		mark( entry );
		if ( state === 'failed' ) {
			entry.rendered?.destroy();
		}
		if ( entry.index === index ) {
			fill();
		}
		if ( state === 'loaded' ) {
			onLoad( entry.index );
		}
	}

	function mount( at: number ) {
		const item = items[ at ]!;
		const rendered = render( item, getHolder( at ) );
		const state = rendered ? 'loading' : 'failed';
		const entry: Shown = { index: at, item, rendered, state };
		shown.set( at, entry );
		mark( entry );
		rendered?.ready.then(
			() => end( entry, 'loaded' ),
			() => end( entry, 'failed' )
		);
	}

	function fill() {
		for ( const at of wanted() ) {
			if ( ! shown.has( at ) ) {
				mount( at );
			}
			if ( shown.get( index )!.state === 'loading' ) {
				return;
			}
		}
	}

	/** Empties the holders outside the window. */
	function drop( isDropped: ( entry: Shown ) => boolean = () => true ) {
		const kept = wanted();
		for ( const [ at, entry ] of shown ) {
			if ( ! kept.includes( at ) && isDropped( entry ) ) {
				shown.delete( at );
				entry.rendered?.destroy();
				getHolder( at ).classList.remove( 'is-loading', 'is-loaded' );
			}
		}
	}

	return {
		/** Another item is the current one. The move there may still run. */
		show( next: number ) {
			index = next;
			// Nobody sees these leave, and a quick run through a long list must
			// not ask for every image on the way.
			drop( ( { state } ) => state === 'loading' );
			fill();
		},

		/** The move is over. */
		settle: () => drop(),

		/**
		 * Shows another list, whose holders are there. An image that is in both
		 * lists moves into its new holder and does not load or fade in again.
		 */
		replace( list: readonly Item[], next: number ) {
			const before = [ ...shown.values() ];
			shown.clear();
			items = list;
			index = next;
			for ( const entry of before ) {
				const at = wanted().find(
					( place ) =>
						entry.state !== 'failed' &&
						! shown.has( place ) &&
						isSameImage( entry.item, list[ place ]! )
				);
				if ( at === undefined ) {
					entry.rendered?.destroy();
				} else {
					entry.index = at;
					shown.set( at, entry );
					getHolder( at ).append( entry.rendered!.element );
					mark( entry );
				}
			}
			fill();
		},

		/** Takes every item away. */
		clear() {
			shown.forEach( ( { rendered } ) => rendered?.destroy() );
			shown.clear();
		},
	};
}
