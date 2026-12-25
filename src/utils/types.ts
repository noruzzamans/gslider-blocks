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
