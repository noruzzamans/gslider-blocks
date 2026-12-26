import type { ImageSliderAttributes } from './types';

/**
 * Whether the image of the active slide zooms slowly. The only place of this
 * rule.
 *
 * @param attributes                Block attributes.
 * @param attributes.kenBurnsEffect `in` or `out`. Any other value is no zoom.
 * @return True when it zooms.
 */
export const hasSlowZoom = ( {
	kenBurnsEffect,
}: Partial< Pick< ImageSliderAttributes, 'kenBurnsEffect' > > ): boolean =>
	kenBurnsEffect === 'in' || kenBurnsEffect === 'out';
