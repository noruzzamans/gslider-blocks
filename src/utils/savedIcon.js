/* eslint-disable import/no-unresolved */
/**
 * Icons printed by a block's save().
 *
 * The editor compares saved content with what save() prints the moment a page
 * opens. renderSVG() reads the icon library from localStorage and, when it is
 * not there yet, starts a request and prints nothing, so a saved block with
 * icons was reported as invalid in every browser that had not loaded the
 * library before. save() and the deprecated versions print their icons through
 * this module instead. The markup is the same as renderSVG() prints.
 */
import renderSVG from '@Components/icon-picker/components/icon-picker/controls/renderIcon';
import parseSVG from '@Components/icon-picker/components/icon-picker/controls/parseIcon';

const STORAGE_KEY = 'iconData';

let library = null;
let hasRequested = false;
let printsIcons = true;

const getLibraryUrl = () =>
	window.GSliderBlocksData?.iconsUrl ||
	'/wp-content/plugins/gslider-blocks/assets/icon-library/font-awesome.json';

const readStoredLibrary = () => {
	try {
		return JSON.parse( window.localStorage.getItem( STORAGE_KEY ) );
	} catch ( error ) {
		return null;
	}
};

/**
 * Loads the icon library before returning.
 *
 * save() cannot wait, so this is a synchronous request. It runs at most once
 * per page, only when a block with icons is saved or checked in a browser that
 * has no stored library. The library is then stored for the next time.
 *
 * @return {Object|null} Icon library, or null when it cannot be loaded.
 */
const requestLibrary = () => {
	if ( hasRequested || typeof window.XMLHttpRequest !== 'function' ) {
		return null;
	}
	hasRequested = true;
	let loaded = null;
	try {
		const request = new window.XMLHttpRequest();
		request.open( 'GET', getLibraryUrl(), false );
		request.send();
		if ( request.status === 200 ) {
			loaded = JSON.parse( request.responseText );
		}
	} catch ( error ) {
		return null;
	}
	if ( loaded ) {
		try {
			window.localStorage.setItem(
				STORAGE_KEY,
				JSON.stringify( loaded )
			);
		} catch ( error ) {
			// Storage is full or blocked: this page keeps the copy in memory.
		}
	}
	return loaded;
};

const getLibrary = () => {
	if ( ! library && typeof window !== 'undefined' ) {
		library = readStoredLibrary() || requestLibrary();
	}
	return library;
};

/**
 * Prints an icon in saved markup.
 *
 * @param {string} icon Icon slug.
 * @return {Element|null|undefined} The same element as renderSVG().
 */
const renderSavedIcon = ( icon ) => {
	if ( ! printsIcons ) {
		return null;
	}
	const name = typeof icon === 'string' ? parseSVG( icon ) : '';
	const svg = name && getLibrary()?.[ name ]?.svg;
	const shape = svg?.brands || svg?.solid;

	// renderSVG() has its own drawings for the align icons.
	if ( ! shape?.path || name.startsWith( 'align-' ) ) {
		return renderSVG( icon );
	}

	return (
		<svg
			xmlns="https://www.w3.org/2000/svg"
			viewBox={ `0 0 ${ shape.width } ${ shape.height }` }
		>
			<path d={ shape.path }></path>
		</svg>
	);
};

const saveWithoutIcons = ( save ) => ( props ) => {
	printsIcons = false;
	try {
		return save( props );
	} finally {
		printsIcons = true;
	}
};

/**
 * Adds the versions of a block that were saved before the icon library had
 * loaded, with nothing inside the icon elements.
 *
 * They come last, so content that matches a version with icons is read exactly
 * as before. A block that matches one of them gets its icons on the next save.
 *
 * @param {Object[]} deprecated Deprecated versions of the block, newest first.
 * @param {Object}   current    Current `attributes`, `supports`, `apiVersion` and `save`.
 * @return {Object[]} Deprecated versions with and without icons.
 */
export const withIconlessVersions = ( deprecated, current ) => [
	...deprecated,
	...[ current, ...deprecated ].map( ( version ) => ( {
		...version,
		save: saveWithoutIcons( version.save ),
	} ) ),
];

export default renderSavedIcon;
