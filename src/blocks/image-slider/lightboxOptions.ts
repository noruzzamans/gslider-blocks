import type { Device, ImageSliderAttributes } from './types';

/**
 * What an author chooses for the lightbox, for each device. save.tsx prints it
 * on the wrapper, and lightbox.ts reads it there.
 */

/** Name of the setting in the attribute => the block attribute. */
const SETTINGS = {
	caption: 'lightboxCaption',
	counter: 'lightboxCounter',
	thumbnails: 'lightboxThumbnails',
	zoom: 'lightboxZoom',
	fullscreen: 'lightboxFullscreen',
	slideshow: 'lightboxSlideshow',
} as const;

type Setting = keyof typeof SETTINGS;

/** What the lightbox shows on one device. */
interface Choices extends Record< Exclude< Setting, 'caption' >, boolean > {
	/** Empty for the captions the slides show. */
	caption: string;
}

/** Those of every slider without the attribute. A saved one relies on them. */
const DEFAULTS: Choices = {
	caption: '',
	counter: true,
	thumbnails: true,
	zoom: true,
	fullscreen: true,
	slideshow: false,
};

/**
 * Saved only when their own value is not the default: a slider that was saved
 * with the settings before these keeps its markup.
 */
const ADDED_LATER: Setting[] = [ 'fullscreen', 'slideshow' ];

const CAPTION_CHOICES = [ '', 'show', 'hide' ];

const NAMES = Object.keys( SETTINGS ) as Setting[];

const DEVICES: Device[] = [ 'Desktop', 'Tablet', 'Mobile' ];

/**
 * One choice, or its default for a value that cannot be one.
 *
 * @param name  Name of the setting.
 * @param value Stored value.
 * @return The choice.
 */
const choiceOf = ( name: Setting, value: unknown ) => {
	const isValid =
		name === 'caption'
			? CAPTION_CHOICES.includes( value as string )
			: typeof value === 'boolean';
	return isValid ? ( value as string | boolean ) : DEFAULTS[ name ];
};

/**
 * The attribute value with the choices.
 *
 * @param attributes Block attributes.
 * @return JSON with the settings for every device, or an empty string when all
 *         of them are the default.
 */
export const lightboxOptionsToSave = (
	attributes: Pick< ImageSliderAttributes, ( typeof SETTINGS )[ Setting ] >
): string => {
	const choices = NAMES.map( ( name ) => {
		const stored = attributes[ SETTINGS[ name ] ] as
			| Record< string, unknown >
			| undefined;
		return [
			name,
			Object.fromEntries(
				DEVICES.map( ( device ) => [
					device,
					choiceOf( name, stored?.[ device ] ),
				] )
			),
		] as const;
	} );
	const changed = choices
		.filter( ( [ name, devices ] ) =>
			DEVICES.some( ( device ) => devices[ device ] !== DEFAULTS[ name ] )
		)
		.map( ( [ name ] ) => name );
	return changed.length
		? JSON.stringify(
				Object.fromEntries(
					choices.filter(
						( [ name ] ) =>
							! ADDED_LATER.includes( name ) ||
							changed.includes( name )
					)
				)
		  )
		: '';
};

/**
 * Read the choices of one device.
 *
 * @param saved  Value of the attribute, if there is one.
 * @param device Current device.
 * @return The choices, with the default for each one that is missing or wrong.
 */
export const readLightboxOptions = (
	saved: string | undefined,
	device: Device
): Choices => {
	let options: Record< string, Record< string, unknown > | null > | null = {};
	try {
		options = JSON.parse( saved || '{}' );
	} catch ( error ) {
		// The defaults.
	}
	return Object.fromEntries(
		NAMES.map( ( name ) => [
			name,
			choiceOf( name, options?.[ name ]?.[ device ] ),
		] )
	) as unknown as Choices;
};
