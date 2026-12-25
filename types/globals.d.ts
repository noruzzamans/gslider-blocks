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
	/** WooCommerce prints them in the editor, while it is active. */
	wcSettings?: WooCommerceSettings;
	wc?: { wcSettings?: WooCommerceSettings };
	/** The script `assets/js/swiper-bundle.min.js`. */
	Swiper?: import('../src/utils/animation-utils').SwiperConstructor;
	/** Printed by `includes/Assets/AdminAssets.php`, in the editor only. */
	GSliderBlocksData?: {
		pluginUrl?: string;
		iconsUrl?: string;
		iconsVersion?: string;
	};
	/** Shared by the block bundles, see `src/utils/iconLibrary.ts`. */
	gsliderSavedIcons?: import('../src/utils/types').IconLibraryState;
}

interface WooCommerceSettings {
	currency?: { minorUnit?: number };
	CURRENCY?: { minorUnit?: number };
}

declare const wp: Window[ 'wp' ];

/** From the vendored lightbox script, where it is loaded. */
declare const refreshFsLightbox: ( () => void ) | undefined;
