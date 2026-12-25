import type { ZenLightboxModule } from '../core/module.js';
import { caption } from './caption.js';
import { counter } from './counter.js';
import { embed } from './embed.js';
import { fullscreen } from './fullscreen.js';
import { idle } from './idle.js';
import { slideshow } from './slideshow.js';
import { thumbnails } from './thumbnails.js';
import { video } from './video.js';
import { zoom } from './zoom.js';

export { caption, counter, embed, fullscreen, idle, slideshow, thumbnails, video, zoom };

/**
 * Every module of the package, in the order of their set-up. Each file of this
 * folder has its line here and is exported by its name above.
 */
export const allModules: readonly ZenLightboxModule[] = Object.freeze( [
	counter,
	caption,
	fullscreen,
	thumbnails,
	zoom,
	slideshow,
	idle,
	video,
	embed,
] );
