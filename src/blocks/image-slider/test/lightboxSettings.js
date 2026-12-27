/**
 * The Lightbox panel.
 */

/**
 * External dependencies
 */
import { act, createElement } from 'react';
import { createRoot } from 'react-dom/client';

/**
 * Internal dependencies
 */
import attributes from '../attributes';
import LightboxPanel from '../inspector/general/LightboxPanel';

const defaults = Object.fromEntries(
	Object.entries( attributes ).map( ( [ name, value ] ) => [
		name,
		value.default,
	] )
);
const setAttributes = jest.fn();
let root;
let container;

const show = ( settings ) =>
	act( () =>
		root.render(
			createElement( LightboxPanel, {
				attributes: { ...defaults, ...settings },
				setAttributes,
				openPanels: { general: 'lightbox' },
				togglePanel: () => {},
			} )
		)
	);
const captions = () => [
	...container.querySelectorAll( '.gslider-alignment-single-btn' ),
];
const chosen = () =>
	captions()
		.filter( ( button ) => button.classList.contains( 'active' ) )
		.map( ( button ) => button.textContent );
const switches = () => [
	...container.querySelectorAll( 'input[type="checkbox"]' ),
];

beforeEach( () => {
	global.IS_REACT_ACT_ENVIRONMENT = true;
	setAttributes.mockClear();
	container = document.body.appendChild( document.createElement( 'div' ) );
	root = createRoot( container );
} );

afterEach( () => {
	act( () => root.unmount() );
	container.remove();
	delete global.IS_REACT_ACT_ENVIRONMENT;
} );

it( 'starts with what the lightbox shows without a choice', () => {
	show( {} );
	// The alignment control uses the old button group of WordPress.
	expect( console ).toHaveWarned();
	expect( captions().map( ( { textContent } ) => textContent ) ).toEqual( [
		'Same as slide',
		'Show',
		'Hide',
	] );
	expect( chosen() ).toEqual( [ 'Same as slide' ] );
	expect( switches().map( ( { checked } ) => checked ) ).toEqual( [
		true,
		true,
		true,
		true,
		false,
	] );
	expect( container.textContent ).toContain( 'Nothing plays by itself.' );
} );

it( 'shows and changes the current device only', () => {
	const settings = {
		deviceType: 'Tablet',
		lightboxCaption: { Desktop: 'hide', Tablet: 'show', Mobile: '' },
		lightboxCounter: { Desktop: true, Tablet: false, Mobile: true },
		lightboxThumbnails: { Desktop: false, Tablet: true, Mobile: true },
		lightboxZoom: { Desktop: true, Tablet: false, Mobile: false },
		lightboxFullscreen: { Desktop: true, Tablet: false, Mobile: true },
		lightboxSlideshow: { Desktop: false, Tablet: true, Mobile: false },
	};
	show( settings );
	expect( chosen() ).toEqual( [ 'Show' ] );
	expect( switches().map( ( { checked } ) => checked ) ).toEqual( [
		false,
		true,
		false,
		false,
		true,
	] );

	act( () => captions()[ 2 ].click() );
	expect( setAttributes ).toHaveBeenCalledWith( {
		lightboxCaption: { Desktop: 'hide', Tablet: 'hide', Mobile: '' },
	} );
	[
		'lightboxCounter',
		'lightboxThumbnails',
		'lightboxZoom',
		'lightboxFullscreen',
		'lightboxSlideshow',
	].forEach( ( name, index ) => {
		act( () => switches()[ index ].click() );
		expect( setAttributes ).toHaveBeenCalledWith( {
			[ name ]: {
				...settings[ name ],
				Tablet: ! settings[ name ].Tablet,
			},
		} );
	} );
} );
