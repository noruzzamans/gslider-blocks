/**
 * Internal dependencies
 */
import { buildCardDeviceStyles } from '../styling/buildCardStyles';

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
			`${ W } .gslider-product-carousel-buy-now { display: block; }`
		);
		expect( mobile ).toContain(
			`${ W } .gslider-product-carousel-quick-view-button { display: none; }`
		);
	} );

	it( 'adds no rule for a part shown on every device', () => {
		const css = buildCardDeviceStyles(
			{ showQuickView: { Desktop: true, Tablet: true, Mobile: true } },
			'Desktop',
			W
		);
		expect( css ).not.toContain( 'quick-view-button' );
	} );
} );
