// The build and the unit tests put the version of the manifest here.
declare const __ZENLIGHTBOX_VERSION__: string;

/** The version of the package. */
export const version: string = __ZENLIGHTBOX_VERSION__;

export type {
	ImageItem,
	ItemType,
	OptionSpec,
	ZenLightboxEvent,
	ZenLightboxEventMap,
	ZenLightboxInstance,
	ZenLightboxItem,
	ZenLightboxLabels,
} from './core/types.js';
