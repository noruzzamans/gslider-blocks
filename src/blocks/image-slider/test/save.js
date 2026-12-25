/**
 * The markup a slider leaves in the post. The editor calls a block invalid when
 * save() prints something else for the same attributes, so the markup of
 * settings that exist must not change.
 *
 * The files in fixtures/save are never edited. Before save() changes on
 * purpose, they are copied to the old content the block has to open, and then
 * deleted, so that this test writes them again.
 */

/**
 * External dependencies
 */
const path = require( 'path' );

/**
 * Internal dependencies
 */
import iconLibrary from '../../../../assets/icon-library/font-awesome.json';
import attributes from '../attributes';
import metadata from '../block.json';
import save from '../save';
import { savedCases } from './fixtures/cases';
import { expectFrozenFile } from '../../../test/helpers/frozenFile';
import {
	registerForTest,
	serializedBlock,
} from '../../../test/helpers/savedContent';

describe( 'Image Slider save', () => {
	beforeAll( () => registerForTest( { metadata, attributes, save } ) );

	afterEach( () => {
		delete window.gsliderSavedIcons;
	} );

	// The helper throws when the text differs.
	// eslint-disable-next-line jest/expect-expect
	it.each( savedCases )( 'prints the frozen markup: $name', ( item ) => {
		// Where save() looks for the icons.
		window.gsliderSavedIcons = {
			library: item.hasIconLibrary === false ? null : iconLibrary,
			hasRequested: true,
		};
		expectFrozenFile(
			path.join( __dirname, 'fixtures', 'save', `${ item.name }.html` ),
			serializedBlock( metadata.name, item.attributes )
		);
	} );
} );
