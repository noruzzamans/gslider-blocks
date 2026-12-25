import type { ReactNode } from 'react';

export type Device = 'Desktop' | 'Tablet' | 'Mobile';

export type Responsive< Value > = Record< Device, Value >;

/**
 * What an attribute holds, read from its default.
 *
 * The range controls save a number as a string, so a setting with numbers as
 * default may hold either. Without a default the attribute is a string that may
 * be missing.
 */
export type AttributeValue< Definition > = Definition extends {
	default: infer Default;
}
	? Default extends Responsive< number >
		? Responsive< string | number >
		: Default extends never[]
		? unknown[]
		: Default
	: string | undefined;

/** save() of a block, of any version. */
export type Save = ( props: object ) => ReactNode;

export interface IconShape {
	width: number;
	height: number;
	path: string;
}

/** `assets/icon-library/font-awesome.json`: the icons by their name. */
export type IconLibrary = Record<
	string,
	{
		svg: Partial< Record< 'solid' | 'regular' | 'brands', IconShape > >;
	}
>;

export interface IconLibraryState {
	library: IconLibrary | null;
	hasRequested: boolean;
	request: Promise< IconLibrary | null > | null;
	hasFailed: boolean;
}

/** Selectors of the stores `core/edit-site` and `core/edit-post`. */
export interface DeviceTypeSelectors {
	__experimentalGetPreviewDeviceType: () => string;
}

/** Actions of the stores `core/edit-site` and `core/edit-post`. */
export interface DeviceTypeActions {
	__experimentalSetPreviewDeviceType?: ( device: string ) => void;
}

/** One entry of `sizes` in the media library's answer. */
export interface ImageSize {
	url?: string;
	width?: number;
	height?: number;
}
