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
import styling from '../styling';
import cases, { savedCases } from './fixtures/cases';
import { expectFrozenFile } from '../../../test/helpers/frozenFile';
import {
	openSavedContent,
	registerForTest,
	serializedBlock,
} from '../../../test/helpers/savedContent';

const ALL_DEVICES = { Desktop: true, Tablet: true, Mobile: true };

/**
 * The HTML of a slider with one image, as an element.
 *
 * @param {Object} image    The image.
 * @param {Object} settings Attributes of the block.
 * @return {Element} The wrapper.
 */
const wrapperWith = ( image, settings ) => {
	const element = document.createElement( 'div' );
	element.innerHTML = serializedBlock( metadata.name, {
		images: [ { id: 1, url: 'https://example.com/1.jpg', ...image } ],
		...settings,
	} );
	return element.firstElementChild;
};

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

	it.each( [
		[ 'a button that was never set', { autoplay: true }, 0 ],
		[ 'the button off', { autoplay: true, showPlayPause: false }, 0 ],
		[ 'the button on without autoplay', { showPlayPause: true }, 0 ],
		[ 'text', { autoplay: true, showPlayPause: 'true' }, 0 ],
		[ 'both on', { autoplay: true, showPlayPause: true }, 1 ],
	] )(
		'prints a play/pause button with %s: %#',
		( name, settings, count ) => {
			const wrapper = wrapperWith( {}, settings );
			const buttons = wrapper.querySelectorAll( '.gslider-play-pause' );
			expect( buttons ).toHaveLength( count );
			buttons.forEach( ( button ) => {
				const swiper = wrapper.querySelector( '.swiper' );
				expect( swiper.firstElementChild ).toBe( button );
				expect( button.outerHTML ).toBe(
					'<button type="button" class="gslider-play-pause is-unnamed"></button>'
				);
				button.remove();
			} );
			// Nothing else depends on the setting.
			const { showPlayPause, ...others } = settings;
			expect( wrapper.outerHTML ).toBe(
				wrapperWith( {}, others ).outerHTML
			);
		}
	);

	it.each( [
		[ 'a custom link', { enableimageLinks: true } ],
		[ 'the lightbox', { enableLightbox: ALL_DEVICES } ],
	] )(
		'ignores the decorative flag of an image in %s',
		( name, settings ) => {
			const image = { alt: 'Name', link: 'https://example.com/page' };
			const linked = wrapperWith(
				{ ...image, altDecorative: true },
				settings
			);
			expect( linked.querySelector( 'a img' ).alt ).toBe( 'Name' );
			expect( linked.outerHTML ).toBe(
				wrapperWith( image, settings ).outerHTML
			);
		}
	);

	it.each( [ undefined, 'none', '', 'zoom', true ] )(
		'prints the same markup and style with %s as slow zoom',
		( kenBurnsEffect ) => {
			const settings = { showCaption: ALL_DEVICES, globalClass: 'mine' };
			const changed = { ...settings, kenBurnsEffect };
			expect( wrapperWith( {}, changed ).outerHTML ).toBe(
				wrapperWith( {}, settings ).outerHTML
			);
			const style = cases.find( ( { name } ) => name === 'defaults' );
			expect( styling( { ...style.attributes, kenBurnsEffect } ) ).toBe(
				styling( style.attributes )
			);
		}
	);

	it.each( [ 'in', 'out' ] )(
		'adds one class at the end for the slow zoom %s',
		( kenBurnsEffect ) => {
			const settings = { globalClass: 'mine' };
			const plain = wrapperWith( {}, settings );
			const wrapper = wrapperWith( {}, { ...settings, kenBurnsEffect } );
			expect( wrapper.className ).toBe(
				`${ plain.className } has-ken-burns`
			);
			wrapper.className = plain.className;
			expect( wrapper.outerHTML ).toBe( plain.outerHTML );
		}
	);

	it( 'leaves out a hidden slide and counts the others', () => {
		const [ one, two, three ] = [ 1, 2, 3 ].map( ( id ) => ( {
			id,
			url: `https://example.com/${ id }.jpg`,
			alt: '',
			caption: `Caption ${ id }`,
		} ) );
		const settings = {
			showCaption: ALL_DEVICES,
			enableLightbox: ALL_DEVICES,
		};
		const markup = ( ...images ) =>
			wrapperWith( {}, { ...settings, images } ).outerHTML;
		const hidden = markup( one, { ...two, hidden: true }, three );
		expect( hidden ).toBe( markup( one, three ) );
		expect( hidden ).toContain( 'alt="image 1"' );
		expect( hidden ).toContain( 'alt="image 2"' );
		expect( hidden ).not.toContain( 'alt="image 3"' );
		expect( markup( one, { ...two, hidden: false } ) ).toBe(
			markup( one, two )
		);
		expect( markup( { ...one, hidden: true } ) ).toBe( markup() );
		expect( markup() ).toContain( '<div class="swiper-wrapper"></div>' );
	} );

	it( 'has a random order only with a slide to show', () => {
		const image = { id: 1, url: 'https://example.com/1.jpg' };
		const order = ( hidden ) =>
			wrapperWith(
				{},
				{ enableRandomOrder: true, images: [ { ...image, hidden } ] }
			).dataset.randomOrder;
		expect( order( false ) ).toBe( 'true' );
		expect( order( true ) ).toBeUndefined();
	} );

	it( 'has a play/pause button only with a slide to show', () => {
		const image = { id: 1, url: 'https://example.com/1.jpg' };
		const button = ( hidden ) =>
			wrapperWith(
				{},
				{
					autoplay: true,
					showPlayPause: true,
					images: [ { ...image, hidden } ],
				}
			).querySelector( '.gslider-play-pause' );
		expect( button( false ) ).not.toBeNull();
		expect( button( true ) ).toBeNull();
	} );

	it.each( [ '"', "'", '&', '<b>bold</b>', '-->', '😀' ] )(
		'keeps %s in a caption and in an alt text',
		( characters ) => {
			const text = `a ${ characters } b`;
			const image = {
				id: 1,
				url: 'https://example.com/1.jpg',
				alt: text,
				caption: text,
			};
			const content = serializedBlock( metadata.name, {
				images: [ image ],
				showCaption: ALL_DEVICES,
				enableLightbox: ALL_DEVICES,
			} );
			const opened = openSavedContent( content );
			expect( opened.issues ).toEqual( [] );
			expect( opened.isValid ).toBe( true );
			expect( opened.attributes.images ).toEqual( [ image ] );
			expect( opened.resaved ).toBe( content );

			const element = document.createElement( 'div' );
			element.innerHTML = content;
			const caption = element.querySelector(
				'.gslider-image-slider-caption'
			);
			expect( caption.children ).toHaveLength( 0 );
			expect( caption.textContent ).toBe( text );
			expect( element.querySelector( 'a' ).dataset.caption ).toBe( text );
			expect( element.querySelector( 'a img' ).alt ).toBe( text );
		}
	);
} );
