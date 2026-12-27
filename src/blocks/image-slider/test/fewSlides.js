/**
 * Where few slides stand in the middle of the slider.
 */

/**
 * Internal dependencies
 */
import attributes from '../attributes';
import metadata from '../block.json';
import { canCenterFewSlides, centersFewSlides } from '../fewSlides';
import save from '../save';
import {
	registerForTest,
	serializedBlock,
} from '../../../test/helpers/savedContent';

const devices = ( Desktop, Tablet = Desktop, Mobile = Tablet ) => ( {
	Desktop,
	Tablet,
	Mobile,
} );

const few = {
	...Object.fromEntries(
		Object.entries( attributes ).map( ( [ name, value ] ) => [
			name,
			value.default,
		] )
	),
	centerFewSlides: true,
	infiniteLoop: false,
	carouselPerColumn: devices( 3, 2, 1.2 ),
};

beforeAll( () => registerForTest( { metadata, attributes, save } ) );

const wrapperWith = ( settings ) => {
	const element = document.createElement( 'div' );
	element.innerHTML = serializedBlock( metadata.name, {
		...few,
		images: [ { id: 1, url: 'https://example.com/1.jpg' } ],
		...settings,
	} );
	return element.firstElementChild;
};

const isPrinted = ( settings ) => {
	const { classList, dataset } = wrapperWith( settings );
	const { centerInsufficientSlides } = JSON.parse( dataset.swiperSettings );
	expect( classList.contains( 'has-few-centered' ) ).toBe(
		centerInsufficientSlides === true
	);
	return centerInsufficientSlides === true;
};

it.each( [
	[ 'columns', {} ],
	[ 'natural width', { carouselAutoWidth: devices( true ) } ],
	[ 'a vertical slider', { carouselDirection: 'vertical' } ],
	[ 'rewind', { rewind: true } ],
	[ 'coverflow', { carouselEffect: 'coverflow' } ],
	[ 'an effect that needs one column', { carouselEffect: 'fade' } ],
	[
		'that effect with natural width on one device',
		{
			carouselEffect: 'fade',
			carouselPerColumn: devices( 1 ),
			carouselAutoWidth: devices( false, false, true ),
		},
	],
] )( 'centers few slides with %s', ( name, settings ) => {
	expect( canCenterFewSlides( { ...few, ...settings } ) ).toBe( true );
	expect( isPrinted( settings ) ).toBe( true );
} );

it.each( [
	[ 'Infinite Loop', { infiniteLoop: true } ],
	[ 'the active slide in the middle', { centeredSlides: true } ],
	[ 'a marquee', { carouselMode: 'marquee' } ],
	[ 'rows on one device', { carouselRows: devices( 1, 1, 2 ) } ],
	[
		'one slide at a time',
		{ carouselEffect: 'fade', carouselPerColumn: devices( 1 ) },
	],
] )( 'leaves them with %s', ( name, settings ) => {
	expect( canCenterFewSlides( { ...few, ...settings } ) ).toBe( false );
	expect( isPrinted( settings ) ).toBe( false );
} );

it.each( [ false, undefined, 'true' ] )(
	'leaves them with the switch at %j',
	( centerFewSlides ) => {
		expect( centersFewSlides( { ...few, centerFewSlides } ) ).toBe( false );
		expect( isPrinted( { centerFewSlides } ) ).toBe( false );
	}
);
