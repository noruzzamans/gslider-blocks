// The page has elements with the names of members of `document`. This script
// asks the prototypes, or it would find those.
{
	const library = window.ZenLightbox;
	const find = ( selector ) =>
		window.Document.prototype.querySelector.call( document, selector );
	const bindings = {};
	for ( const name of [ 'globals', 'inside', 'root' ] ) {
		bindings[ name ] = library.bindGallery( find( `#${ name }` ) );
	}
	try {
		window.ZenLightbox = null;
	} catch {
		// Refused, which is as good.
	}

	// The engine cannot start beside these two, so each comes with a press.
	for ( const name of [ 'addEventListener', 'createElement' ] ) {
		find( `[data-add="${ name }"]` ).onclick = ( { currentTarget } ) => {
			const element = window.Document.prototype.createElement.call(
				document,
				'img'
			);
			element.name = name;
			element.alt = '';
			currentTarget.after( element );
		};
	}
	window.hostile = { bindings };
}
