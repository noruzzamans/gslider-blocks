/**
 * The normal form of markup, for a test that compares what JavaScript prints
 * with what PHP prints. The PHP test of a block builds the same form, so a
 * change of a rule here needs the same change there.
 *
 * - One tag or text per line. An element that cannot have content has no end tag.
 * - Attributes in alphabetical order, names in lower case, values in double quotes.
 * - `class` with one space between names, `style` with trimmed declarations
 *   joined by `;`. Both keep their order.
 * - Text trimmed, each run of white space as one space, empty text dropped.
 *   A no-break space is not white space here.
 */

const VOID_TAGS = [
	'area',
	'base',
	'br',
	'col',
	'embed',
	'hr',
	'img',
	'input',
	'link',
	'meta',
	'source',
	'track',
	'wbr',
];

const ENTITIES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' };

const escaped = ( text ) =>
	text.replace( /[&<>"]/g, ( sign ) => ENTITIES[ sign ] );

const singleSpaced = ( text ) =>
	text.replace( /[ \t\n\f\r]+/g, ' ' ).replace( /^ | $/g, '' );

const valueOf = ( name, value ) => {
	if ( name === 'class' ) {
		return singleSpaced( value );
	}
	if ( name === 'style' ) {
		return value
			.split( ';' )
			.map( singleSpaced )
			.filter( Boolean )
			.join( ';' );
	}
	return value;
};

const linesOf = ( node, leftOut ) => {
	if ( node.nodeType === node.TEXT_NODE ) {
		const text = singleSpaced( node.data );
		return text ? [ escaped( text ) ] : [];
	}
	if ( node.nodeType !== node.ELEMENT_NODE ) {
		return [];
	}
	const tag = node.nodeName.toLowerCase();
	const attributes = [ ...node.attributes ]
		.map( ( { name, value } ) => [ name.toLowerCase(), value ] )
		.filter( ( [ name ] ) => ! leftOut[ tag ]?.includes( name ) )
		.sort( ( [ a ], [ b ] ) => ( a < b ? -1 : 1 ) )
		.map(
			( [ name, value ] ) =>
				` ${ name }="${ escaped( valueOf( name, value ) ) }"`
		);
	return [
		`<${ tag }${ attributes.join( '' ) }>`,
		...[ ...node.childNodes ].flatMap( ( child ) =>
			linesOf( child, leftOut )
		),
		...( VOID_TAGS.includes( tag ) ? [] : [ `</${ tag }>` ] ),
	];
};

/**
 * Brings markup into the normal form.
 *
 * @param {string}                   html      Markup.
 * @param {Object<string, string[]>} [leftOut] Per tag name, the attributes that only one side knows.
 * @return {string} The normal form, with a line break at the end.
 */
export const markupForm = ( html, leftOut = {} ) => {
	const { body } = document.implementation.createHTMLDocument();
	body.innerHTML = html;
	return [ ...body.childNodes ]
		.flatMap( ( node ) => linesOf( node, leftOut ) )
		.map( ( line ) => `${ line }\n` )
		.join( '' );
};
