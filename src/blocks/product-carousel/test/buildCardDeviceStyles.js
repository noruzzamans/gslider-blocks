/**
 * Internal dependencies
 */
import {
	buildCardDeviceStyles,
	buildCardStyles,
} from '../styling/buildCardStyles';
import { baseStyles } from '../presets/baseStyles';
import { presetStyles } from '../preset';

jest.mock(
	'@Carousel/styling/styleHelpers',
	() => ( {
		buildBackgroundStyles: () => '',
		buildTypographyCss: () => '',
	} ),
	{ virtual: true }
);

const W = '.gslider-x.gslider-product-carousel-wrapper';

describe( 'Product Carousel per-device card parts', () => {
	it( 'shows a part with its own display and hides it on the devices that turn it off', () => {
		const attributes = {
			showQuickView: { Desktop: true, Tablet: true, Mobile: false },
			showBuyNow: { Desktop: true, Tablet: true, Mobile: false },
		};
		const desktop = buildCardDeviceStyles( attributes, 'Desktop', W );
		const mobile = buildCardDeviceStyles( attributes, 'Mobile', W );

		expect( desktop ).toContain(
			`${ W } .gslider-product-carousel-quick-view-button { display: inline-block; }`
		);
		expect( desktop ).toContain(
			`${ W } .gslider-product-carousel-buy-now { display: inline-block; }`
		);
		expect( mobile ).toContain(
			`${ W } .gslider-product-carousel-quick-view-button { display: none; }`
		);
	} );

	it( 'keeps the quantity in one line, and gives a lone icon button its text', () => {
		const attributes = {
			addToCartStyle: 'icon',
			showQuantity: { Desktop: true, Tablet: true, Mobile: false },
		};
		const desktop = buildCardDeviceStyles( attributes, 'Desktop', W );
		const mobile = buildCardDeviceStyles( attributes, 'Mobile', W );
		const quantity = `${ W } .gslider-product-carousel-quantity`;

		expect( desktop ).toContain(
			`${ quantity } { display: inline-flex; }`
		);
		expect( desktop ).toContain( '--gslider-pc-lone-text: initial;' );
		expect( mobile ).toContain( `${ quantity } { display: none; }` );
		expect( mobile ).toContain( '--gslider-pc-lone-text: 14px;' );

		const always = {
			...attributes,
			showQuantity: { Desktop: true, Tablet: true, Mobile: true },
		};
		expect( buildCardDeviceStyles( always, 'Mobile', W ) ).not.toContain(
			'--gslider-pc-lone'
		);
	} );

	it( 'shows the text quick view button where the image with the icon is off', () => {
		const attributes = {
			quickViewStyle: 'icon',
			showQuickView: { Desktop: true, Tablet: true, Mobile: true },
			showProductImage: { Desktop: true, Tablet: true, Mobile: false },
		};
		const display = ( value ) =>
			`${ W } .gslider-product-carousel-actions > .gslider-product-carousel-quick-view-button { display: ${ value }; }`;

		expect( buildCardDeviceStyles( attributes, 'Desktop', W ) ).toContain(
			display( 'none' )
		);
		expect( buildCardDeviceStyles( attributes, 'Mobile', W ) ).toContain(
			display( 'inline-block' )
		);
		expect(
			buildCardDeviceStyles(
				{
					...attributes,
					showQuickView: {
						Desktop: true,
						Tablet: true,
						Mobile: false,
					},
				},
				'Mobile',
				W
			)
		).toContain( display( 'none' ) );
		expect(
			buildCardDeviceStyles(
				{ ...attributes, quickViewStyle: 'text' },
				'Mobile',
				W
			)
		).not.toContain( '-actions > .gslider-product-carousel-quick' );
	} );

	it( 'adds no rule for a part shown on every device', () => {
		const css = buildCardDeviceStyles(
			{ showQuickView: { Desktop: true, Tablet: true, Mobile: true } },
			'Desktop',
			W
		);
		expect( css ).not.toContain( 'quick-view-button' );
	} );

	it( 'gives the buttons row the colour of the card text in every preset', () => {
		const ACTIONS = `${ W } .gslider-product-carousel-card .gslider-product-carousel-actions`;
		Object.values( presetStyles ).forEach( ( styles ) => {
			expect( buildCardStyles( styles, W ) ).toContain(
				`${ ACTIONS } { color: ${ styles.productMetaColor }; }`
			);
		} );
		// No colour set: no rule, so the theme decides.
		expect( buildCardStyles( { productMetaColor: '' }, W ) ).not.toContain(
			ACTIONS
		);
	} );

	it( 'gives the dots of a shortened name the colour of the name', () => {
		const NAME = `${ W } .gslider-product-carousel-name.is-clamped`;
		expect(
			buildCardStyles( { productNameColor: '#f1ece0' }, W )
		).toContain( `${ NAME } { color: #f1ece0; }` );
		// The theme's heading colour stays.
		[ 'inherit', '' ].forEach( ( productNameColor ) =>
			expect( buildCardStyles( { productNameColor }, W ) ).not.toContain(
				NAME
			)
		);
	} );

	it( 'gives the cards their own colours in turn only when asked', () => {
		const colors = {
			productCardNormalClassicColor: '#ffffff',
			productCardHoverClassicColor: '#eeeeee',
			cardColorOne: '#ffd9d2',
			cardColorTwo: '',
			cardColorThree: '#ffe9a8',
		};
		const card = `${ W } .gslider-product-carousel-card`;
		const css = buildCardStyles( { ...colors, cardColors: true }, W );
		expect( css ).toContain(
			`${ card }.is-color-1 { background: #ffd9d2; }`
		);
		expect( css ).toContain(
			`${ card }.is-color-3 { background: #ffe9a8; }`
		);
		expect( css ).not.toContain( 'is-color-2' );
		// A hover background still wins.
		expect( css.indexOf( 'is-color-3' ) ).toBeLessThan(
			css.indexOf( '#eeeeee' )
		);
		expect( buildCardStyles( colors, W ) ).not.toContain( 'is-color' );
	} );

	it( 'gives the sale price its own colour only when asked', () => {
		const css = buildCardStyles( { productSalePriceColor: '#c92420' }, W );
		expect( css ).toContain(
			`${ W } .gslider-product-carousel-price ins { color: #c92420; }`
		);
		expect( buildCardStyles( { ...baseStyles }, W ) ).not.toContain(
			'-price ins'
		);
	} );
} );
