/**
 * Opens old content the way the editor does. A site can hold markup of every
 * version since 1.1.6, the first one with an Image Slider.
 *
 * Where the files in fixtures/content come from, see `origin` in its manifest:
 *
 * - `post`: made for this test, no page of a customer. The release from
 *   WordPress.org ran on a new, throwaway WordPress site. The slider was set up
 *   in its block editor and saved once. No later version had opened the page.
 *   The address of that site is replaced by example.com, nothing else.
 * - `pattern`: the slider of a pattern file, as it was in the tag of that
 *   version, with fixed addresses in place of the PHP ones.
 * - `synthetic`: printed once from the save() of a deprecated version. It
 *   protects that version from later edits. It does not prove that a release
 *   wrote it like that.
 *
 * How to add a deprecation:
 *
 * a) Before save.js changes, copy every file of fixtures/save to
 *    fixtures/content as `<label>-<case>.html`, with `savedWith` set to the last
 *    version that prints the old markup. Set `expects` to `deprecated` for these
 *    and for each older entry that still says `current`. The copy may come in
 *    an earlier pull request, with `current`. The change to `deprecated` belongs
 *    to the pull request that changes save.js.
 * b) Add the new version at the front of `versions` in the deprecated file. When
 *    the change gives an attribute another type, the version gets a copy of the
 *    attributes it needs. The copy without icons is added by itself.
 * c) Delete the files in fixtures/save and in fixtures/content/resaved. The
 *    tests write them again from the new save(). Read each change in review.
 * d) Never edit a file of old content, only its entry in the manifest.
 */

/**
 * External dependencies
 */
const fs = require( 'fs' );
const path = require( 'path' );

/**
 * Internal dependencies
 */
import iconLibrary from '../../../../assets/icon-library/font-awesome.json';
import attributes from '../attributes';
import metadata from '../block.json';
import deprecated from '../deprecated';
import save from '../save';
import manifest from './fixtures/content/manifest.json';
import { expectFrozenFile } from '../../../test/helpers/frozenFile';
import {
	openSavedContent,
	registerForTest,
} from '../../../test/helpers/savedContent';

const FOLDER = path.join( __dirname, 'fixtures', 'content' );

const read = ( file ) =>
	fs.readFileSync( path.join( FOLDER, file ), 'utf8' ).trim();

/**
 * The HTML between the comments of a block. A space at the end of a class
 * makes no difference to the editor, and older versions wrote one.
 *
 * @param {string} content A serialized block.
 * @return {string} Its HTML.
 */
const markupOf = ( content ) =>
	content
		.replace( /^<!-- wp:.*? -->\n/, '' )
		.replace( /\n<!-- \/wp:.*? -->$/, '' )
		.replace( /(class="[^"]*?) +"/g, '$1"' );

/**
 * The settings the page starts the slider with.
 *
 * @param {string} content A serialized block.
 * @return {Object} Settings.
 */
const sliderSettingsOf = ( content ) => {
	const element = document.createElement( 'div' );
	element.innerHTML = markupOf( content );
	return JSON.parse( element.firstElementChild.dataset.swiperSettings );
};

describe( 'Old content of the Image Slider', () => {
	beforeAll( () => {
		// Where save() looks for the icons.
		window.gsliderSavedIcons = { library: iconLibrary, hasRequested: true };
		registerForTest( { metadata, attributes, save, deprecated } );
	} );

	afterAll( () => {
		delete window.gsliderSavedIcons;
	} );

	it( 'has an entry for each file', () => {
		expect( manifest.map( ( { file } ) => file ).sort() ).toEqual(
			fs
				.readdirSync( FOLDER )
				.filter( ( file ) => file.endsWith( '.html' ) )
				.sort()
		);
	} );

	it.each( manifest )( 'opens $file', ( { file } ) => {
		const { isValid, issues } = openSavedContent( read( file ) );
		expect( { isValid, issues: isValid ? [] : issues } ).toEqual( {
			isValid: true,
			issues: [],
		} );
	} );

	it.each( manifest.filter( ( { expects } ) => expects === 'current' ) )(
		'prints $file as it is',
		( { file } ) => {
			const content = read( file );
			expect( markupOf( openSavedContent( content ).resaved ) ).toBe(
				markupOf( content )
			);
		}
	);

	const old = manifest.filter( ( { expects } ) => expects === 'deprecated' );

	it.each( old.filter( ( { losesGap } ) => ! losesGap ) )(
		'migrates $file to the frozen content, with the same slider settings',
		( { file } ) => {
			const content = read( file );
			const { resaved } = openSavedContent( content );
			expect( sliderSettingsOf( resaved ) ).toEqual(
				sliderSettingsOf( content )
			);
			expectFrozenFile( path.join( FOLDER, 'resaved', file ), resaved );
		}
	);

	// Up to 1.1.9 a gap of 0, the default, was printed as 20 on desktops and
	// tablets. The version that reads such a slider keeps the 0, so saving it
	// again takes the gap away. What it becomes is not frozen, it is a bug: #1764.
	it.failing.each( old.filter( ( { losesGap } ) => losesGap ) )(
		'keeps the slider settings of $file',
		( { file } ) => {
			const content = read( file );
			expect(
				sliderSettingsOf( openSavedContent( content ).resaved )
			).toEqual( sliderSettingsOf( content ) );
		}
	);

	it.each( [
		[ '1.1.9-lightbox.html', true ],
		[ '1.1.9-lightbox-no-images.html', true ],
		[ '1.1.9-icon-arrows.html', false ],
		[ 'synthetic-no-images-lightbox.html', true ],
		[ 'synthetic-v1_2_1.html', true ],
		[ 'synthetic-v1_2_0.html', false ],
	] )( 'gives %s a lightbox setting for each device', ( file, isOn ) => {
		expect(
			openSavedContent( read( file ) ).attributes.enableLightbox
		).toEqual( { Desktop: isOn, Tablet: isOn, Mobile: isOn } );
	} );
} );
