/**
 * Versions of a block for saved markup that WordPress filtered.
 *
 * WordPress takes attributes out of what a user without the unfiltered_html
 * capability saves, and which ones depends on the version of WordPress. The
 * editor then finds fewer attributes than save() prints and calls the block
 * invalid, unless a version of the block prints the same.
 */

/**
 * WordPress dependencies
 */
import { createElement, Fragment, isValidElement } from '@wordpress/element';

/**
 * Takes props off an element and off everything inside it. What a component
 * prints is not known here, so a component stays as it is.
 *
 * @param {*}        node  What save() returned, or a part of it.
 * @param {string[]} names Names of the props, as in JSX.
 * @return {*} The same without the props. The input is not changed.
 */
const withoutProps = ( node, names ) => {
	if ( Array.isArray( node ) ) {
		return node.map( ( child ) => withoutProps( child, names ) );
	}
	if (
		! isValidElement( node ) ||
		( typeof node.type !== 'string' && node.type !== Fragment )
	) {
		return node;
	}

	const { children, ...props } = Object.fromEntries(
		Object.entries( node.props ).filter(
			( [ name ] ) => ! names.includes( name )
		)
	);
	if ( node.key !== null ) {
		props.key = node.key;
	}
	// Children given one by one need no key, those in an array keep theirs.
	const inside = withoutProps( children, names );
	return Array.isArray( inside )
		? createElement( node.type, props, ...inside )
		: createElement( node.type, props, inside );
};

/**
 * Makes copies of the versions of a block whose save() leaves attributes out.
 *
 * They belong at the end of the deprecated versions, so content that matches a
 * version as it is, is read as before.
 *
 * @param {Object[]}   versions      Versions of the block, newest first.
 * @param {string[][]} attributeSets The attributes that one filter takes out,
 *                                   as in JSX, one list per filter.
 * @return {Object[]} A copy of each version for each list that is not empty.
 */
export const withoutAttributes = ( versions, attributeSets ) =>
	attributeSets
		.filter( ( names ) => names.length )
		.flatMap( ( names ) =>
			versions.map( ( version ) => ( {
				...version,
				save: ( props ) => withoutProps( version.save( props ), names ),
			} ) )
		);
