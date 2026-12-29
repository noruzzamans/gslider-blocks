import savedText from '@Carousel/savedText';
import type { ComparisonItem, Side } from './types';

/** What the media library knows about an image. */
export interface LibraryImage {
	url: string;
	alt: string;
	width: number;
	height: number;
}

/** Per attachment ID. An attachment that is not in it shows its stored address. */
export type LibraryImages = Partial< Record< number, LibraryImage > >;

/**
 * Cleans an address as esc_url() does with the schemes `http` and `https`. The
 * page prints it that way, so the canvas shows the same image, or none.
 *
 * @param url Stored or typed address.
 * @return The address, empty when WordPress refuses it.
 */
export const cleanAddress = ( url: string ) => {
	const address = url
		.replace( /^[ \t\n\r\v]+/, '' )
		.replace( / /g, '%20' )
		// The signs that WordPress leaves in an address.
		.replace( /[^a-z\d\-~+_.?#=!&;,/:%@$|*'()[\]\u0080-\uffff]/gi, '' )
		.replace( /%0[ad]/gi, '' )
		.replace( /;\/\//g, '://' );
	if ( ! address || address.startsWith( '/' ) ) {
		return address;
	}
	if ( ! address.includes( ':' ) ) {
		// WordPress takes any other name for one of a site.
		return /^(?:[#?]|[a-z\d-]+\.php)/i.test( address )
			? address
			: `http://${ address }`;
	}
	return /^https?:/i.test( address ) ? address : '';
};

/**
 * Takes the tags out of a text as wp_strip_all_tags() does. A `<` before a
 * space is no tag.
 *
 * @param text Text of the media library.
 * @return Text without tags, trimmed.
 */
const stripTags = ( text: string ) =>
	text
		.replace( /<(script|style)[^>]*>.*?<\/\1>/gis, '' )
		.replace( /<(?!\s)(?:"[^"]*"|'[^']*'|[^>"'])*(?:>|$)/g, '' )
		.trim();

/**
 * The image of one side, as BeforeAfterRenderer::image_of() decides it.
 *
 * @param item  The comparison, with every key.
 * @param side  Which image.
 * @param media What the media library knows.
 * @return Attributes of the image; the address is empty without an image.
 */
const imageOf = ( item: ComparisonItem, side: Side, media: LibraryImages ) => {
	const alt = savedText( item[ `${ side }Alt` ] );
	const library = media[ item[ `${ side }Id` ] ];
	return library
		? {
				src: library.url,
				alt: alt || savedText( stripTags( library.alt ) ),
				// An SVG has no stored size: 0 would hide it.
				width: library.width || undefined,
				height: library.height || undefined,
		  }
		: { src: savedText( cleanAddress( item[ `${ side }Url` ] ) ), alt };
};

export default imageOf;
