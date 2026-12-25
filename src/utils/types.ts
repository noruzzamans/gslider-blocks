import type { ReactNode } from 'react';

export type Device = 'Desktop' | 'Tablet' | 'Mobile';

export type Responsive< Value > = Record< Device, Value >;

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
