import generateFlexiContentItemStyle from '../styling';

const style = ( overlay ) =>
	generateFlexiContentItemStyle( {
		blockId: 'gslider-flexi-content-item-test',
		...overlay,
	} );

describe( 'flexi-content-item overlay CSS', () => {
	it( 'adds no overlay while it is off on every device', () => {
		const css = style( {
			sliderItemOverlaySwitcher: {
				Desktop: false,
				Tablet: false,
				Mobile: false,
			},
		} );
		expect( css ).not.toContain( '::before' );
	} );

	it( 'prints a number for each device opacity', () => {
		const css = style( {
			sliderItemOverlaySwitcher: {
				Desktop: true,
				Tablet: true,
				Mobile: false,
			},
			sliderItemOverlayClassicColor: '#112233',
			sliderItemOverlayOpacity: {
				Desktop: '0.8',
				Tablet: 0.3,
				Mobile: '',
			},
		} );
		expect( css ).toContain( 'background-color: #112233;' );
		expect( css ).toContain( 'display: block; opacity: 0.8;' );
		expect( css ).toContain( 'display: block; opacity: 0.3;' );
		expect( css ).toContain( 'display: none; opacity: 0.5;' );
		expect( css ).not.toContain( '[object Object]' );
	} );
} );
