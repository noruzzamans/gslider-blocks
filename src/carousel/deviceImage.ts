/** The images a slide has for smaller screens. */
interface DeviceImages {
	tabletUrl?: string;
	mobileUrl?: string;
}

/** Widest window of each device, in pixels. */
interface DeviceWidths {
	tabletMax: number;
	mobileMax: number;
}

/** The attributes of a `<source>`. */
export interface ImageSource {
	media: string;
	srcset: string;
}

/**
 * The sources of a `<picture>` whose image is another one on smaller screens.
 * The browser takes the first that matches, so the phone comes first. A phone
 * without an image of its own gets the one of the tablet.
 *
 * What save() prints depends on it and is frozen in posts.
 *
 * @param images           Addresses of the images.
 * @param images.tabletUrl
 * @param images.mobileUrl
 * @param widths           Widest window of each device.
 * @param widths.tabletMax
 * @param widths.mobileMax
 * @return The sources, or an empty list without such an image.
 */
export const deviceImageSources = (
	{ tabletUrl, mobileUrl }: DeviceImages,
	{ tabletMax, mobileMax }: DeviceWidths
): ImageSource[] =>
	(
		[
			[ mobileMax, mobileUrl ],
			[ tabletMax, tabletUrl ],
		] as const
	 ).flatMap( ( [ max, url ] ) => {
		const address = url?.trim();
		return address
			? [
					{
						media: `(max-width: ${ max }px)`,
						// A space would end the address in a `srcset`.
						srcset: address.replace( /\s/g, '%20' ),
					},
			  ]
			: [];
	} );
