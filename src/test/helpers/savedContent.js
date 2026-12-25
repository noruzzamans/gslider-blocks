/**
 * WordPress dependencies
 */
import {
	createBlock,
	registerBlockType,
	serialize,
	unregisterBlockType,
	getBlockType,
} from '@wordpress/blocks';
// Adds the filters behind the alignment and the extra class of a block.
import '@wordpress/block-editor';

/**
 * Registers a block from its parts, so no test has to load its edit().
 *
 * @param {Object}   block            Parts of the block.
 * @param {Object}   block.metadata   Content of its block.json.
 * @param {Object}   block.attributes Its attributes.
 * @param {Function} block.save       Its save().
 * @param {Object[]} block.deprecated Its deprecated versions.
 */
export const registerForTest = ( {
	metadata,
	attributes,
	save,
	deprecated = [],
} ) => {
	// Without the category, which only exists in the editor of a site.
	const { name, category, ...settings } = metadata;
	if ( getBlockType( name ) ) {
		unregisterBlockType( name );
	}
	registerBlockType( name, {
		...settings,
		attributes,
		save,
		deprecated,
		edit: () => null,
	} );
};

/**
 * What the editor writes in the post for a block: the comment and the markup.
 *
 * @param {string} name       Name of a registered block.
 * @param {Object} attributes Attributes that are set.
 * @return {string} The serialized block.
 */
export const serializedBlock = ( name, attributes ) =>
	serialize( createBlock( name, attributes ) );
