import type { SliderImage } from '../types';

/**
 * Put the slides in the order of a list of their places. Each slide keeps all
 * that is set for it.
 *
 * @param images The slides.
 * @param order  Places of the slides as text, from `"1"`, in the new order.
 * @return The same slide objects in the new order, or the list that came in
 *         when the order does not hold each place once.
 */
const reorderImages = (
	images: SliderImage[],
	order: string[]
): SliderImage[] => {
	const places = new Set( order );
	const isComplete =
		order.length === images.length &&
		images.every( ( _image, index ) => places.has( String( index + 1 ) ) );
	return isComplete
		? order.map( ( place ) => images[ Number( place ) - 1 ] )
		: images;
};

export default reorderImages;
