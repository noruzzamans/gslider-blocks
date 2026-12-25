import type { ZenLightboxModule } from '../core/module.js';
import { video } from './video.js';

export { video };

/**
 * Every module of the package, in the order of their set-up. Each file of this
 * folder has its line here and is exported by its name above.
 */
export const allModules: readonly ZenLightboxModule[] = Object.freeze( [
	video,
] );
