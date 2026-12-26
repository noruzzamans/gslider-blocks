/**
 * External dependencies
 */
import { act, createElement } from 'react';
import { createRoot } from 'react-dom/client';

/**
 * Internal dependencies
 */
import usePausedPreview from '../usePausedPreview';

/** What the hook returned last. */
let preview;
let swiperRef;
let root;

const Block = ( { hasButton } ) => {
	preview = usePausedPreview( swiperRef, hasButton );
	return null;
};
const render = ( hasButton = true ) =>
	act( () => root.render( createElement( Block, { hasButton } ) ) );
const press = () => act( () => preview.toggle() );

const newSwiper = ( running ) => {
	const autoplay = {
		running,
		start: jest.fn( () => ( autoplay.running = true ) ),
		stop: jest.fn( () => ( autoplay.running = false ) ),
	};
	return { autoplay };
};

beforeEach( () => {
	global.IS_REACT_ACT_ENVIRONMENT = true;
	swiperRef = { current: newSwiper( true ) };
	root = createRoot( document.createElement( 'div' ) );
	render();
} );

afterEach( () => {
	act( () => root.unmount() );
	delete global.IS_REACT_ACT_ENVIRONMENT;
} );

describe( 'the play/pause button in the editor', () => {
	it( 'stops the preview and starts it again', () => {
		const { autoplay } = swiperRef.current;
		press();
		expect( preview.isPaused ).toBe( true );
		expect( autoplay.running ).toBe( false );
		press();
		expect( preview.isPaused ).toBe( false );
		expect( autoplay.running ).toBe( true );
	} );

	it( 'starts no slider that did not move', () => {
		swiperRef.current = newSwiper( false );
		const { autoplay } = swiperRef.current;
		press();
		expect( preview.isPaused ).toBe( true );
		press();
		expect( preview.isPaused ).toBe( false );
		expect( autoplay.stop ).not.toHaveBeenCalled();
		expect( autoplay.start ).not.toHaveBeenCalled();
	} );

	it( 'plays again when the slider is created again', () => {
		press();
		swiperRef.current = newSwiper( true );
		act( () => preview.reset() );
		expect( preview.isPaused ).toBe( false );
		press();
		expect( swiperRef.current.autoplay.running ).toBe( false );
	} );

	it( 'plays again when the button is turned off', () => {
		press();
		render( false );
		expect( preview.isPaused ).toBe( false );
		expect( swiperRef.current.autoplay.running ).toBe( true );
	} );

	it( 'works without a slider', () => {
		swiperRef.current = null;
		press();
		press();
		expect( preview.isPaused ).toBe( false );
	} );
} );
