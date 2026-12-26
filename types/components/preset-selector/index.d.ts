import type { ReactNode } from 'react';

interface Preset {
	value: string;
	label: string;
	/** A Dashicon, for a preset without a thumbnail. */
	icon?: string;
	/** The thumbnail. */
	preview?: ReactNode;
	description?: string;
	isDefault?: boolean;
	isPro?: boolean;
	/** `label` is the name of an attribute. */
	attributes?: { label: string; value: unknown }[];
}

/**
 * Thumbnails to choose a preset from.
 *
 * @param props                    Component properties.
 * @param props.label
 * @param props.presets            In the order they are shown.
 * @param props.value              Slug of the chosen one. Without one no card is marked and nothing is written.
 * @param props.onChange           Gets the slug, before `setAttributes` gets the values.
 * @param props.setAttributes      Gets the values of the preset with the `CssStyle` string of each spacing box.
 * @param props.currentAttributes
 * @param props.isProActive
 * @param props.columns            2 without a value.
 * @param props.help
 * @param props.defaultPresetValue What the reset button chooses.
 */
declare const PresetSelector: ( props: {
	label?: string;
	presets?: Preset[];
	value?: string;
	onChange?: ( value: string ) => void;
	setAttributes?: ( attributes: Record< string, any > ) => void;
	currentAttributes?: object;
	isProActive?: boolean;
	columns?: number;
	help?: string;
	defaultPresetValue?: string | null;
} ) => JSX.Element;

export default PresetSelector;
