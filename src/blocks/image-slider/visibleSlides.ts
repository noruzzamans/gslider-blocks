import type { SliderImage } from './types';

/**
 * The slides a visitor gets: all but the hidden ones. The only place of this
 * rule in the block; `BlockParser::without_hidden_slides()` has it for the
 * REST API.
 *
 * @param images Slides of the block.
 * @return The shown slides, in their order.
 */
const visibleSlides = ( images: SliderImage[] ): SliderImage[] =>
	images.filter( ( { hidden } ) => hidden !== true );

export default visibleSlides;
