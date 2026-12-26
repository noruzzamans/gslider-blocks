import { THUMBNAILS_MIN_HEIGHT } from './constants.js';
import { mediaMatches } from './preferences.js';
import type { ZenLightboxItem } from './types.js';

/** Does not match in a window as low as that of a phone held sideways. */
export const HIGH_WINDOW = `(min-height: ${ THUMBNAILS_MIN_HEIGHT }px)`;

export const isLowWindow = () => ! mediaMatches( HIGH_WINDOW, true );

/** The types whose player has a smallest size. */
const PLAYER_TYPES: readonly unknown[] = [ 'youtube', 'vimeo' ];

/** Whether the player of an item needs the whole stage of a low window. */
export const isTightPlayer = ( item?: Pick< ZenLightboxItem, 'type' > ) =>
	isLowWindow() && PLAYER_TYPES.includes( item?.type );
