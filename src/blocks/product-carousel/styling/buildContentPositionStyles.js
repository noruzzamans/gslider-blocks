/**
 * Product Carousel content position: where the name, the price and the
 * button sit relative to the image on each device (`contentPosition`).
 * Kept apart from the other card styles, without aliased imports, so the
 * unit tests can load it.
 */

/**
 * A rule, or nothing when it has no declarations.
 *
 * @param {string} selector     Selector list.
 * @param {string} declarations Declarations.
 * @return {string} CSS rule or an empty string.
 */
const rule = ( selector, declarations ) =>
	declarations.trim() ? `${ selector } { ${ declarations.trim() } }` : '';

/** Content positions, with the card's flex direction for each. */
const CONTENT_DIRECTIONS = {
	below: 'column',
	above: 'column-reverse',
	left: 'row-reverse',
	right: 'row',
	over: 'column',
};

/**
 * Whether the carousel prints the play/pause button: it moves on its own (a
 * marquee or autoplay) and the button is not turned off. Mirrors the
 * renderer's `show_play_pause`.
 *
 * @param {Object} attributes Block attributes.
 * @return {boolean} True when the button shows.
 */
export const showsPlayPause = ( attributes ) =>
	( attributes.carouselMode === 'marquee' ||
		Boolean( attributes.autoplay ) ) &&
	attributes.showPlayPause !== false;

/** Positions that put the name in the top inline-end corner of the card. */
const UNDER_PLAY_PAUSE = [ 'right', 'above' ];

/**
 * Colour of the panel the content sits on over the image: the card's own
 * background colour, so the text colours chosen for the card stay readable.
 * Without one it is the theme's base colour, or white.
 *
 * @param {Object} attributes Block attributes.
 * @return {string} CSS colour.
 */
export const contentPanelColor = ( attributes ) =>
	( attributes.productCardNormalBackgroundType || 'classic' ) === 'classic' &&
	attributes.productCardNormalClassicColor
		? attributes.productCardNormalClassicColor
		: 'var(--wp--preset--color--base, #ffffff)';

/**
 * Where the card content sits on one device. Nothing is added while every
 * device keeps it below the image (the stylesheet's layout). Otherwise each
 * device gets the full set of declarations, so a position set for a wider
 * screen never carries over to a narrower one. Left and right use the row
 * directions, which mirror on right-to-left sites. Over the image, the
 * image and the content share one grid cell, so the card grows to the taller
 * of the two and never cuts the content; the content sits at the bottom on a
 * panel that fades in from the image. On a device that hides the image it
 * stays in the card's flow. The selectors use child combinators only: the
 * style generator drops sibling ones.
 *
 * @param {Object} attributes Block attributes.
 * @param {string} device     `Desktop`, `Tablet` or `Mobile`.
 * @param {string} wrapper    Wrapper selector.
 * @return {string} CSS rules.
 */
export const buildContentPositionStyles = ( attributes, device, wrapper ) => {
	const positionOf = ( each ) =>
		CONTENT_DIRECTIONS[ attributes.contentPosition?.[ each ] ]
			? attributes.contentPosition[ each ]
			: 'below';
	if (
		[ 'Desktop', 'Tablet', 'Mobile' ].every(
			( each ) => positionOf( each ) === 'below'
		)
	) {
		return '';
	}

	const position = positionOf( device );
	const isSide = position === 'left' || position === 'right';
	const isOver =
		position === 'over' &&
		attributes.showProductImage?.[ device ] !== false;
	const card = `${ wrapper } .gslider-product-carousel-card`;
	const image = `${ card } > .gslider-product-carousel-image`;
	const panel = contentPanelColor( attributes );
	const keepClear = ( each ) =>
		showsPlayPause( attributes ) &&
		UNDER_PLAY_PAUSE.includes( positionOf( each ) );

	return [
		rule(
			card,
			[
				`display: ${ isOver ? 'grid' : 'flex' };`,
				`grid-template: ${ isOver ? '1fr / minmax(0, 1fr)' : 'none' };`,
				`flex-direction: ${ CONTENT_DIRECTIONS[ position ] };`,
				`column-gap: ${ isSide ? '16px' : 'normal' };`,
				`overflow: ${ isOver ? 'hidden' : 'visible' };`,
			].join( ' ' )
		),
		rule(
			image,
			[
				`grid-area: ${ isOver ? '1 / 1' : 'auto' };`,
				isSide
					? 'flex: 0 0 40%; width: 40%;'
					: 'flex: 0 1 auto; width: auto;',
			].join( ' ' )
		),
		rule(
			`${ card } > .gslider-product-carousel-body`,
			isOver
				? [
						'grid-area: 1 / 1;',
						'align-self: end;',
						'position: relative;',
						'z-index: 1;',
						'padding: 40px 16px 16px;',
						`background: ${ panel };`,
						`background: linear-gradient(to bottom, color-mix(in srgb, ${ panel } 0%, transparent) 0, color-mix(in srgb, ${ panel } 92%, transparent) 40px);`,
				  ].join( ' ' )
				: 'grid-area: auto; align-self: auto; position: static; z-index: auto; padding: 0; background: none;'
		),
		/* The play/pause button sits in the top inline-end corner: keep the
		   name clear of it where the content starts there. */
		[ 'Desktop', 'Tablet', 'Mobile' ].some( keepClear )
			? rule(
					`${ card } .gslider-product-carousel-name`,
					`padding-inline-end: ${
						keepClear( device ) ? '40px' : '0'
					};`
			  )
			: '',
	].join( ' ' );
};
