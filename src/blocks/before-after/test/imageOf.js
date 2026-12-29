/**
 * Internal dependencies
 */
import imageOf, { cleanAddress } from '../imageOf';
import { completeItem } from '../items';

const addressOf = ( beforeUrl ) =>
	imageOf( completeItem( { beforeUrl } ), 'before', {} ).src;

it( 'decodes an address that WordPress stored with entities', () => {
	expect( addressOf( 'https://example.com/a.jpg?w=1&amp;h=2' ) ).toBe(
		'https://example.com/a.jpg?w=1&h=2'
	);
} );

// What esc_url() of WordPress answered for each, with the schemes http and https.
it.each( [
	[ 'https://example.com/a.jpg' ],
	[ 'HTTP://example.com/a.jpg' ],
	[ '//example.com/a.jpg' ],
	[ '/a.jpg' ],
	[ '?image=1' ],
	[ 'image.php' ],
	[ ' \n https://example.com/a.jpg', 'https://example.com/a.jpg' ],
	[ 'https://example.com/a b.jpg', 'https://example.com/a%20b.jpg' ],
	[ 'example.com/a.jpg', 'http://example.com/a.jpg' ],
	[ 'a.jpg', 'http://a.jpg' ],
	[ 'https;//example.com/a.jpg', 'https://example.com/a.jpg' ],
	[ 'https://example.com/<b>"é.jpg', 'https://example.com/bé.jpg' ],
] )( 'takes %j', ( typed, address = typed ) => {
	expect( cleanAddress( typed ) ).toBe( address );
} );

it.each( [
	'javascript:x',
	'JavaScript:x',
	' javascript:x',
	'\u0001javascript:x',
	'java\tscript:x',
	'java script:x',
	'java&#115;cript:x',
	'\u00a0https://example.com/a.jpg',
	'data:image/png;base64,AAAA',
	'da\tta:image/png;base64,AAAA',
	'blob:https://example.com/1',
	'mailto:a@example.com',
	'ftp://example.com/a.jpg',
	'img/a:b.jpg',
	'photo 1:2.jpg',
	'<>',
	'   ',
	'',
] )( 'refuses %j', ( typed ) => {
	expect( cleanAddress( typed ) ).toBe( '' );
} );
