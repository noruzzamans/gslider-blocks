import presetClassicCard, {
	classicCardStyles,
} from './presets/presetClassicCard';
import presetMinimal, { minimalStyles } from './presets/presetMinimal';
import presetResponsiveGrid, {
	responsiveGridStyles,
} from './presets/presetResponsiveGrid';
import presetCenterSpotlight, {
	centerSpotlightStyles,
} from './presets/presetCenterSpotlight';
import presetMarqueeRow, { marqueeRowStyles } from './presets/presetMarqueeRow';

/** Preset a new block starts with. */
export const DEFAULT_PRESET = 'classic-card';

/**
 * Product Carousel Block — Preset Styles Data Object
 *
 * Maps preset slugs to their attribute values (read by the MCP schema
 * extraction and its key-set check). Slugs never change.
 */
export const presetStyles = {
	'classic-card': classicCardStyles,
	minimal: minimalStyles,
	'responsive-grid': responsiveGridStyles,
	'center-spotlight': centerSpotlightStyles,
	'marquee-row': marqueeRowStyles,
};

/**
 * Product Carousel Block Presets, in the order the picker shows them. The
 * default comes first.
 */
export const PRODUCT_CAROUSEL_PRESETS = [
	presetClassicCard,
	presetMinimal,
	presetResponsiveGrid,
	presetCenterSpotlight,
	presetMarqueeRow,
];
