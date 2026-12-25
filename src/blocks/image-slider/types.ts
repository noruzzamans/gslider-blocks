import type { ShadowValues } from '@Components/box-shadow-control';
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

/** What the controls save where the default does not tell it. */
interface SavedValues {
	deviceType: Device;
	navigationArrowBoxShadowValues: ShadowValues;
	navigationArrowBoxShadowHoverValues: ShadowValues;
	imageBoxShadowValues: ShadowValues;
	imageBoxShadowHoverValues: ShadowValues;
	globalBoxShadowValues: ShadowValues;
	globalBoxShadowHoverValues: ShadowValues;
	/** `null` once an image is removed. */
	navigationArrowsIconLeftImageUrl: string | null;
	navigationArrowsIconLeftImageAlt: string | null;
	navigationArrowsIconLeftImageID: string | number | null;
	navigationArrowsIconRightImageUrl: string | null;
	navigationArrowsIconRightImageAlt: string | null;
	navigationArrowsIconRightImageID: string | number | null;
	globalNormalBackgroundImageUrl: Responsive< string | null >;
	globalHoverBackgroundImageUrl: Responsive< string | null >;
}

export type ImageSliderAttributes = {
	[ Name in keyof typeof attributes ]: Name extends keyof SavedValues
		? SavedValues[ Name ]
		: AttributeValue< ( typeof attributes )[ Name ] >;
};

export type SetAttributes = (
	attributes: Partial< ImageSliderAttributes >
) => void;

type Tab = 'general' | 'styles' | 'advanced';

/** Props of every panel of the inspector. */
export interface PanelProps {
	attributes: ImageSliderAttributes;
	setAttributes: SetAttributes;
	/** The open panel of each tab. */
	openPanels: Record< Tab, string | null >;
	/** Opens a panel, or closes it when it is open. */
	togglePanel: ( tab: Tab, panel: string ) => void;
}
