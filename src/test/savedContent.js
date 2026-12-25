/**
 * WordPress dependencies
 */
import { useBlockProps } from '@wordpress/block-editor';

/**
 * Internal dependencies
 */
import { registerForTest, serializedBlock } from './helpers/savedContent';

const NAME = 'made-up/note';

const note = {
	metadata: { name: NAME, title: 'Note', category: 'made-up', apiVersion: 3 },
	attributes: { text: { type: 'string', default: 'Hello' } },
	save: ( { attributes } ) => (
		<p { ...useBlockProps.save() }>{ attributes.text }</p>
	),
};

describe( 'serializedBlock', () => {
	beforeEach( () => registerForTest( note ) );

	it( 'leaves a default out of the comment', () => {
		expect( serializedBlock( NAME, { text: 'Hello' } ) ).toBe(
			'<!-- wp:made-up/note -->\n<p class="wp-block-made-up-note">Hello</p>\n<!-- /wp:made-up/note -->'
		);
	} );

	it( 'writes what is set, and the class of the user', () => {
		expect(
			serializedBlock( NAME, { text: 'A & B', className: 'wide' } )
		).toBe(
			'<!-- wp:made-up/note {"text":"A \\u0026 B","className":"wide"} -->\n<p class="wp-block-made-up-note wide">A &amp; B</p>\n<!-- /wp:made-up/note -->'
		);
	} );

	it( 'uses the last registration of a name', () => {
		registerForTest( { ...note, save: () => <hr /> } );
		expect( serializedBlock( NAME, {} ) ).toBe(
			'<!-- wp:made-up/note -->\n<hr/>\n<!-- /wp:made-up/note -->'
		);
	} );
} );
