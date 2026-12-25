interface Window {
	wp: {
		/** Only on the page of the Customizer. */
		customize?: {
			bind: ( event: string, callback: () => void ) => void;
			previewedDevice: {
				set: ( device: string ) => void;
				bind: ( callback: ( device: string ) => void ) => void;
			};
		};
	};
	/** Printed by `includes/Assets/AdminAssets.php`, in the editor only. */
	GSliderBlocksData?: {
		pluginUrl?: string;
		iconsUrl?: string;
		iconsVersion?: string;
	};
	/** Shared by the block bundles, see `src/utils/iconLibrary.ts`. */
	gsliderSavedIcons?: import('../src/utils/types').IconLibraryState;
}

declare const wp: Window[ 'wp' ];
