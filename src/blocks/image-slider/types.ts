import type { Device, Responsive } from '@Utils/types';
import type attributes from './attributes';

export type { Device, Responsive };

/** CSS properties and their values. */
export type Styles = Record< string, string | undefined >;

/**
 * What an attribute holds, read from its default.
 *
 * The range controls save a number as a string, so a setting with numbers as
 * default may hold either. Without a default the attribute is a string that may
 * be missing.
 */
type AttributeValue< Definition > = Definition extends {
	default: infer Default;
}
	? Default extends Responsive< number >
		? Responsive< string | number >
		: Default extends never[]
		? unknown[]
		: Default
	: string | undefined;

export type ImageSliderAttributes = {
	[ Name in keyof typeof attributes ]: AttributeValue<
		( typeof attributes )[ Name ]
	>;
};
