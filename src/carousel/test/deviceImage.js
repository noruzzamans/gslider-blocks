import { deviceImageSources } from '../deviceImage';

const WIDTHS = { tabletMax: 1024, mobileMax: 767 };
const TABLET = 'https://example.com/tablet.jpg';
const MOBILE = 'https://example.com/phone.jpg';

describe( 'deviceImageSources', () => {
	it( 'gives the phone first', () => {
		expect(
			deviceImageSources(
				{ tabletUrl: TABLET, mobileUrl: MOBILE },
				WIDTHS
			)
		).toEqual( [
			{ media: '(max-width: 767px)', srcset: MOBILE },
			{ media: '(max-width: 1024px)', srcset: TABLET },
		] );
	} );

	it( 'gives one source for one image', () => {
		expect( deviceImageSources( { tabletUrl: TABLET }, WIDTHS ) ).toEqual( [
			{ media: '(max-width: 1024px)', srcset: TABLET },
		] );
		expect( deviceImageSources( { mobileUrl: MOBILE }, WIDTHS ) ).toEqual( [
			{ media: '(max-width: 767px)', srcset: MOBILE },
		] );
	} );

	it.each( [
		[ {} ],
		[ { tabletUrl: '', mobileUrl: '' } ],
		[ { tabletUrl: ' ', mobileUrl: undefined } ],
	] )( 'gives none for %j', ( images ) => {
		expect( deviceImageSources( images, WIDTHS ) ).toEqual( [] );
	} );

	it( 'keeps an address with a space in one piece', () => {
		expect(
			deviceImageSources(
				{ mobileUrl: ' https://example.com/my phone.jpg ' },
				WIDTHS
			)[ 0 ].srcset
		).toBe( 'https://example.com/my%20phone.jpg' );
	} );
} );
