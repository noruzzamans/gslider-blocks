import type { ImageSliderAttributes } from './types';

/**
 * The class of the chosen preset, for the few rules a preset has of its own. It
 * is saved, always at the very end of the class string.
 *
 * @param attributes             Block attributes.
 * @param attributes.presetStyle Slug, empty without a preset.
 * @return The class with a space before it, or an empty string.
 */
const presetClass = ( {
	presetStyle,
}: Pick< ImageSliderAttributes, 'presetStyle' > ): string =>
	/^[a-z0-9-]+$/.test( presetStyle ?? '' )
		? ` is-preset-${ presetStyle }`
		: '';

export default presetClass;
