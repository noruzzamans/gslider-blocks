import {
	MAX_ALT_LENGTH,
	MAX_CAPTION_LENGTH,
	MAX_ITEMS,
	MAX_SIZES_LENGTH,
} from './constants.js';
import { readKeys, type Resolved } from './options.js';
import { report } from './report.js';
import type { ItemType, ZenLightboxItem } from './types.js';
import { safeSrcset, safeUrl, type UrlOptions } from './url.js';

/** One entry of a list as the library keeps it. */
export interface ItemEntry {
	/** The copy. It has no prototype, so a missing field is always missing. */
	readonly item: Readonly< ZenLightboxItem >;
	/** An invalid item has an empty `src` and keeps its place in the list. */
	readonly error: 'invalid' | null;
}

const SIZE = { type: 'number', min: 1, max: 100000 } as const;

/** A text that is checked or cut below, so any length is let through. */
const TEXT = { type: 'string', max: Infinity } as const;

const FIELDS = {
	type: {
		type: 'enum',
		values: [ 'image', 'video', 'youtube', 'vimeo', 'element' ],
	},
	src: TEXT,
	srcset: TEXT,
	sizes: { type: 'string', max: MAX_SIZES_LENGTH },
	alt: TEXT,
	caption: TEXT,
	thumb: TEXT,
	width: SIZE,
	height: SIZE,
	opener: { type: 'element' },
} as const;

const VIDEO_FILE = /\.(?:mp4|m4v|webm|ogv|ogg|mov)$/i;

/**
 * Finds the type of an item from its fields alone. The address is read for its
 * path only: whether it may be used is asked later, for the type found here.
 */
export function detectType( {
	type,
	src,
}: Pick< Resolved< typeof FIELDS >, 'type' | 'src' > ): ItemType {
	if ( type ) {
		return type;
	}
	const address = safeUrl( src, 'image' );
	return address && VIDEO_FILE.test( new URL( address ).pathname )
		? 'video'
		: 'image';
}

/** Cuts a text, but not between the two halves of one character. */
function cut( text: string | undefined, max: number ) {
	return text?.slice(
		0,
		/^[\ud800-\udbff][\udc00-\udfff]/.test( text.slice( max - 1, max + 1 ) )
			? max - 1
			: max
	);
}

function readItem( input: unknown, options?: UrlOptions ): ItemEntry {
	const refused: string[] = [];
	const given = readKeys( input, FIELDS, refused );
	const isKnown = ! refused.includes( 'type' );
	const type = isKnown ? detectType( given ) : 'image';
	const isFile = type === 'image' || type === 'video';
	const src = isFile && isKnown ? safeUrl( given.src, type, options ) : null;
	const srcset =
		src && type === 'image' ? safeSrcset( given.srcset, options ) : null;
	const fields = {
		type,
		src: isFile ? src ?? '' : null,
		srcset,
		sizes: srcset && given.sizes,
		alt: cut( given.alt, MAX_ALT_LENGTH ),
		caption: cut( given.caption, MAX_CAPTION_LENGTH ),
		thumb: safeUrl( given.thumb, 'thumb', options ),
		width: given.width && Math.round( given.width ),
		height: given.height && Math.round( given.height ),
		opener: given.opener,
	};
	const item = Object.create( null );
	for ( const [ name, value ] of Object.entries( fields ) ) {
		if ( value !== null && value !== undefined ) {
			item[ name ] = value;
		}
	}
	return Object.freeze( {
		item: Object.freeze( item ),
		error: isFile && ! src ? 'invalid' : null,
	} );
}

/**
 * Copies a list of items. Every entry of the list gives one, so no item changes
 * its index. Never throws, and gives an empty list for what is no array.
 */
export function normalizeItems(
	input: unknown,
	options?: UrlOptions
): readonly ItemEntry[] {
	const entries: ItemEntry[] = [];
	let length = 0;
	try {
		// Read by index and up to a length asked for once: the list may be a
		// proxy, and its iterator may never end.
		const given: unknown = Array.isArray( input ) && input.length;
		length = typeof given === 'number' ? given : 0;
	} catch {
		// A revoked proxy.
	}
	for ( let index = 0; index < length && index < MAX_ITEMS; index++ ) {
		let entry: unknown;
		try {
			entry = ( input as unknown[] )[ index ];
		} catch {
			// A getter that throws. The entry is invalid.
		}
		entries.push( readItem( entry, options ) );
	}
	if ( length > MAX_ITEMS ) {
		report( 'warn', 'the list of items is too long. Used:', MAX_ITEMS );
	}
	return Object.freeze( entries );
}
