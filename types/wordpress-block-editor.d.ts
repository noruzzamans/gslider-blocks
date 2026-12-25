/**
 * The installed version of `@wordpress/block-editor` has no types. These are the
 * parts that TypeScript code uses so far.
 */
declare module '@wordpress/block-editor' {
	import type { ReduxStoreConfig, StoreDescriptor } from '@wordpress/data';

	interface Actions {
		__unstableMarkNextChangeAsNotPersistent: () => { type: string };
	}

	interface Selectors {
		getBlockAttributes: (
			state: unknown,
			clientId: string
		) => Record< string, unknown > | null;
		getBlockName: ( state: unknown, clientId: string ) => string | null;
		getBlockParents: ( state: unknown, clientId: string ) => string[];
		getClientIdsWithDescendants: ( state: unknown ) => string[];
		getSettings: ( state: unknown ) => {
			imageSizes?: { slug: string; name: string }[];
		};
	}

	export const store: StoreDescriptor<
		ReduxStoreConfig< unknown, Actions, Selectors >
	>;
}
