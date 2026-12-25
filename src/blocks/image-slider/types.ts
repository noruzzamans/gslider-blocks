import type { ShadowValues } from '@Components/box-shadow-control';
import type { AttributeValue, Device, Responsive } from '@Utils/types';
import type attributes from './attributes';

export type { Device, Responsive };

/** CSS properties and their values. */
export type Styles = Record< string, string | undefined >;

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
