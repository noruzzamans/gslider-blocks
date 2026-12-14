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
import presetOverlay, { overlayStyles } from './presets/presetOverlay';
import presetHorizontalSplit, {
	horizontalSplitStyles,
} from './presets/presetHorizontalSplit';
import presetProductHero, {
	productHeroStyles,
} from './presets/presetProductHero';
import presetDealCountdown, {
	dealCountdownStyles,
} from './presets/presetDealCountdown';
import presetHoverActions, {
	hoverActionsStyles,
} from './presets/presetHoverActions';
import presetCartBar, { cartBarStyles } from './presets/presetCartBar';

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
	overlay: overlayStyles,
	'horizontal-split': horizontalSplitStyles,
	'product-hero': productHeroStyles,
	'deal-countdown': dealCountdownStyles,
	'hover-actions': hoverActionsStyles,
	'cart-bar': cartBarStyles,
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
	presetOverlay,
	presetHorizontalSplit,
	presetProductHero,
	presetDealCountdown,
	presetHoverActions,
	presetCartBar,
];
