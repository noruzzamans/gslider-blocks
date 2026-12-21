var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// ../../src/blocks/news-ticker/news-ticker-entry.js
var news_ticker_entry_exports = {};
__export(news_ticker_entry_exports, {
  attributes: () => attributes_default,
  deprecated: () => deprecated_default,
  meta: () => block_default,
  presets: () => presets,
  save: () => save,
  styling: () => styling_default
});
module.exports = __toCommonJS(news_ticker_entry_exports);

// ../../src/blocks/news-ticker/block.json
var block_default = {
  $schema: "https://schemas.wp.org/trunk/block.json",
  apiVersion: 3,
  name: "gslider-blocks/news-ticker",
  version: "1.2.3",
  title: "News Ticker",
  category: "gslider-blocks",
  description: "Show the latest headlines one at a time on a single line, after a label such as Breaking News.",
  keywords: [
    "news",
    "ticker",
    "breaking",
    "headline",
    "latest posts",
    "news ticker",
    "breaking news"
  ],
  example: {
    attributes: {
      preview: true
    },
    viewportWidth: 800
  },
  supports: {
    html: false,
    anchor: false,
    customClassName: false,
    align: ["wide", "full"]
  },
  textdomain: "gslider-blocks",
  editorScript: ["file:./index.js", "gslider-blocks-swiper-script"],
  editorStyle: ["file:./index.css", "gslider-blocks-swiper-style"],
  style: ["file:./style-index.css", "gslider-blocks-swiper-style"],
  viewScript: ["file:./view.js", "gslider-blocks-swiper-script"],
  render: "file:./render.php"
};

// ../../src/components/query-settings-panel/query-attributes.js
var queryAttributes = {
  postType: {
    type: "string",
    default: "post"
  },
  postsPerPage: {
    type: "object",
    default: {
      Desktop: 6,
      Tablet: 6,
      Mobile: 6
    }
  },
  categories: {
    type: "array",
    default: []
  },
  categoryFilterType: {
    type: "string",
    default: "include"
  },
  tags: {
    type: "array",
    default: []
  },
  tagFilterType: {
    type: "string",
    default: "include"
  },
  authors: {
    type: "array",
    default: []
  },
  authorFilterType: {
    type: "string",
    default: "include"
  },
  excludePosts: {
    type: "string",
    default: ""
  },
  includePosts: {
    type: "string",
    default: ""
  },
  offset: {
    type: "object",
    default: {
      Desktop: 0,
      Tablet: 0,
      Mobile: 0
    }
  },
  orderBy: {
    type: "string",
    default: "date"
  },
  order: {
    type: "string",
    default: "desc"
  },
  searchQuery: {
    type: "string",
    default: ""
  },
  stickyPosts: {
    type: "string",
    default: "include"
  },
  taxonomyQuery: {
    type: "object",
    default: {}
  },
  taxonomyFilterTypes: {
    type: "object",
    default: {}
  },
  metaKey: {
    type: "string",
    default: ""
  },
  metaValue: {
    type: "string",
    default: ""
  },
  metaCompare: {
    type: "string",
    default: "="
  },
  dateRange: {
    type: "string",
    default: "any"
  },
  excludeCurrentPost: {
    type: "boolean",
    default: false
  }
};

// ../../src/carousel/attributes/globalAttributes.js
var globalAttributes = {
  /** Start Global Margin */
  globalMarginUnits: {
    type: "object",
    default: {
      Desktop: "px",
      Tablet: "px",
      Mobile: "px"
    }
  },
  globalMarginDesktop: {
    type: "object",
    default: {
      top: "",
      bottom: "",
      left: "",
      right: ""
    }
  },
  globalMarginDesktopCssStyle: {
    type: "string",
    default: ""
  },
  globalMarginTablet: {
    type: "object",
    default: {
      top: "",
      bottom: "",
      left: "",
      right: ""
    }
  },
  globalMarginTabletCssStyle: {
    type: "string",
    default: ""
  },
  globalMarginMobile: {
    type: "object",
    default: {
      top: "",
      bottom: "",
      left: "",
      right: ""
    }
  },
  globalMarginMobileCssStyle: {
    type: "string",
    default: ""
  },
  globalMarginLink: {
    type: "boolean",
    default: true
  },
  /** End Global Margin */
  /** Start Global Padding */
  globalPaddingUnits: {
    type: "object",
    default: {
      Desktop: "px",
      Tablet: "px",
      Mobile: "px"
    }
  },
  globalPaddingDesktop: {
    type: "object",
    default: {
      top: "",
      bottom: "",
      left: "",
      right: ""
    }
  },
  globalPaddingDesktopCssStyle: {
    type: "string",
    default: ""
  },
  globalPaddingTablet: {
    type: "object",
    default: {
      top: "",
      bottom: "",
      left: "",
      right: ""
    }
  },
  globalPaddingTabletCssStyle: {
    type: "string",
    default: ""
  },
  globalPaddingMobile: {
    type: "object",
    default: {
      top: "",
      bottom: "",
      left: "",
      right: ""
    }
  },
  globalPaddingMobileCssStyle: {
    type: "string",
    default: ""
  },
  globalPaddingLink: {
    type: "boolean",
    default: true
  },
  /** End Global Padding */
  /** Start Global Z-Index */
  globalZIndex: {
    type: "object",
    default: {
      Desktop: "",
      Tablet: "",
      Mobile: ""
    }
  },
  globalID: {
    type: "string",
    default: ""
  },
  globalClass: {
    type: "string",
    default: ""
  },
  /** End Global Z-Index */
  /** Start Global Background */
  globalNormalBackgroundType: {
    type: "string",
    default: "classic"
  },
  globalNormalClassicColor: {
    type: "string",
    default: ""
  },
  globalNormalGradientColor: {
    type: "string",
    default: ""
  },
  globalNormalCustomGradientSwitcher: {
    type: "boolean",
    default: false
  },
  globalNormalCustomGradientInputValue: {
    type: "string",
    default: ""
  },
  globalNormalBackgroundImageUrl: {
    type: "object",
    default: {
      Desktop: "",
      Tablet: "",
      Mobile: ""
    }
  },
  globalNormalBackgroundImagePosition: {
    type: "object",
    default: {
      Desktop: { x: 0.5, y: 0.5 },
      Tablet: { x: 0.5, y: 0.5 },
      Mobile: { x: 0.5, y: 0.5 }
    }
  },
  globalNormalBackgroundImageAttachment: {
    type: "object",
    default: {
      Desktop: "scroll",
      Tablet: "scroll",
      Mobile: "scroll"
    }
  },
  globalNormalBackgroundImageRepeat: {
    type: "object",
    default: {
      Desktop: "no-repeat",
      Tablet: "no-repeat",
      Mobile: "no-repeat"
    }
  },
  globalNormalBackgroundImageSize: {
    type: "object",
    default: {
      Desktop: "cover",
      Tablet: "cover",
      Mobile: "cover"
    }
  },
  globalHoverBackgroundType: {
    type: "string",
    default: "classic"
  },
  globalHoverClassicColor: {
    type: "string",
    default: ""
  },
  globalHoverGradientColor: {
    type: "string",
    default: ""
  },
  globalHoverCustomGradientSwitcher: {
    type: "boolean",
    default: false
  },
  globalHoverCustomGradientInputValue: {
    type: "string",
    default: ""
  },
  globalHoverBackgroundImageUrl: {
    type: "object",
    default: {
      Desktop: "",
      Tablet: "",
      Mobile: ""
    }
  },
  globalHoverBackgroundImagePosition: {
    type: "object",
    default: {
      Desktop: { x: 0.5, y: 0.5 },
      Tablet: { x: 0.5, y: 0.5 },
      Mobile: { x: 0.5, y: 0.5 }
    }
  },
  globalHoverBackgroundImageAttachment: {
    type: "object",
    default: {
      Desktop: "scroll",
      Tablet: "scroll",
      Mobile: "scroll"
    }
  },
  globalHoverBackgroundImageRepeat: {
    type: "object",
    default: {
      Desktop: "no-repeat",
      Tablet: "no-repeat",
      Mobile: "no-repeat"
    }
  },
  globalHoverBackgroundImageSize: {
    type: "object",
    default: {
      Desktop: "cover",
      Tablet: "cover",
      Mobile: "cover"
    }
  },
  /** End Global Background */
  /** Start Global Border */
  globalBorder: {
    type: "string",
    default: "none"
  },
  globalBorderColorSwitcher: {
    type: "string",
    default: "normal"
  },
  globalBorderColor: {
    type: "string"
  },
  globalBorderHoverColor: {
    type: "string"
  },
  globalBorderUnits: {
    type: "object",
    default: {
      Desktop: "px",
      Tablet: "px",
      Mobile: "px"
    }
  },
  globalBorderDesktop: {
    type: "object",
    default: {
      top: "",
      bottom: "",
      left: "",
      right: ""
    }
  },
  globalBorderDesktopCssStyle: {
    type: "string",
    default: ""
  },
  globalBorderTablet: {
    type: "object",
    default: {
      top: "",
      bottom: "",
      left: "",
      right: ""
    }
  },
  globalBorderTabletCssStyle: {
    type: "string",
    default: ""
  },
  globalBorderMobile: {
    type: "object",
    default: {
      top: "",
      bottom: "",
      left: "",
      right: ""
    }
  },
  globalBorderMobileCssStyle: {
    type: "string",
    default: ""
  },
  globalBorderLink: {
    type: "boolean",
    default: true
  },
  globalBorderRadiusUnits: {
    type: "object",
    default: {
      Desktop: "px",
      Tablet: "px",
      Mobile: "px"
    }
  },
  globalBorderRadiusDesktop: {
    type: "object",
    default: {
      top: "",
      bottom: "",
      left: "",
      right: ""
    }
  },
  globalBorderRadiusDesktopCssStyle: {
    type: "string",
    default: ""
  },
  globalBorderRadiusTablet: {
    type: "object",
    default: {
      top: "",
      bottom: "",
      left: "",
      right: ""
    }
  },
  globalBorderRadiusTabletCssStyle: {
    type: "string",
    default: ""
  },
  globalBorderRadiusMobile: {
    type: "object",
    default: {
      top: "",
      bottom: "",
      left: "",
      right: ""
    }
  },
  globalBorderRadiusMobileCssStyle: {
    type: "string",
    default: ""
  },
  globalBorderRadiusLink: {
    type: "boolean",
    default: true
  },
  globalBoxShadowValuesSwitcher: {
    type: "string",
    default: "normal"
  },
  globalBoxShadowValues: {
    type: "array",
    default: []
  },
  globalBoxShadowCssValue: {
    type: "string",
    default: ""
  },
  globalBoxShadowHoverValues: {
    type: "array",
    default: []
  },
  globalBoxShadowHoverCssValue: {
    type: "string",
    default: ""
  },
  /** End Global Border */
  /** Start Global Custom CSS */
  globalCustomCSS: {
    type: "string",
    default: ""
  },
  /** End Global Custom CSS */
  /** Start SEO & Structured Data */
  enableSchemaMarkup: {
    type: "boolean",
    default: true
  }
  /** End SEO & Structured Data */
};
var globalAttributes_default = globalAttributes;

// ../../src/blocks/news-ticker/attributes.js
var { enableSchemaMarkup, ...globalAttributes2 } = globalAttributes_default;
var attributes = {
  blockId: { type: "string", default: "" },
  deviceType: { type: "string", default: "Desktop" },
  blockStyle: { type: "string", default: "" },
  preview: { type: "boolean", default: false },
  /** Label */
  showLabel: { type: "boolean", default: true },
  labelText: { type: "string", default: "" },
  labelColor: { type: "string", default: "" },
  labelBackgroundColor: { type: "string", default: "" },
  labelFontFamily: { type: "string", default: "" },
  labelFontSize: {
    type: "object",
    default: { Desktop: "", Tablet: "", Mobile: "" }
  },
  labelFontSizeUnits: {
    type: "object",
    default: { Desktop: "px", Tablet: "px", Mobile: "px" }
  },
  labelFontWeight: { type: "string", default: "700" },
  labelFontStyle: { type: "string", default: "" },
  labelTextTransform: { type: "string", default: "" },
  labelTextDecoration: { type: "string", default: "" },
  labelLineHeight: {
    type: "object",
    default: { Desktop: "", Tablet: "", Mobile: "" }
  },
  labelLineHeightUnits: {
    type: "object",
    default: { Desktop: "px", Tablet: "px", Mobile: "px" }
  },
  labelLetterSpacing: {
    type: "object",
    default: { Desktop: "", Tablet: "", Mobile: "" }
  },
  labelLetterSpacingUnits: {
    type: "object",
    default: { Desktop: "px", Tablet: "px", Mobile: "px" }
  },
  labelWordSpacing: {
    type: "object",
    default: { Desktop: "", Tablet: "", Mobile: "" }
  },
  labelWordSpacingUnits: {
    type: "object",
    default: { Desktop: "px", Tablet: "px", Mobile: "px" }
  },
  labelPaddingUnits: {
    type: "object",
    default: { Desktop: "px", Tablet: "px", Mobile: "px" }
  },
  labelPaddingDesktop: {
    type: "object",
    default: { top: "", right: "", bottom: "", left: "" }
  },
  labelPaddingDesktopCssStyle: { type: "string", default: "" },
  labelPaddingTablet: {
    type: "object",
    default: { top: "", right: "", bottom: "", left: "" }
  },
  labelPaddingTabletCssStyle: { type: "string", default: "" },
  labelPaddingMobile: {
    type: "object",
    default: { top: "", right: "", bottom: "", left: "" }
  },
  labelPaddingMobileCssStyle: { type: "string", default: "" },
  labelPaddingLink: { type: "boolean", default: true },
  /** Headline */
  headlineFontFamily: { type: "string", default: "" },
  headlineFontSize: {
    type: "object",
    default: { Desktop: "", Tablet: "", Mobile: "" }
  },
  headlineFontSizeUnits: {
    type: "object",
    default: { Desktop: "px", Tablet: "px", Mobile: "px" }
  },
  headlineFontWeight: { type: "string", default: "" },
  headlineFontStyle: { type: "string", default: "" },
  headlineTextTransform: { type: "string", default: "" },
  headlineTextDecoration: { type: "string", default: "" },
  headlineLineHeight: {
    type: "object",
    default: { Desktop: "", Tablet: "", Mobile: "" }
  },
  headlineLineHeightUnits: {
    type: "object",
    default: { Desktop: "px", Tablet: "px", Mobile: "px" }
  },
  headlineLetterSpacing: {
    type: "object",
    default: { Desktop: "", Tablet: "", Mobile: "" }
  },
  headlineLetterSpacingUnits: {
    type: "object",
    default: { Desktop: "px", Tablet: "px", Mobile: "px" }
  },
  headlineWordSpacing: {
    type: "object",
    default: { Desktop: "", Tablet: "", Mobile: "" }
  },
  headlineWordSpacingUnits: {
    type: "object",
    default: { Desktop: "px", Tablet: "px", Mobile: "px" }
  },
  headlineColorSwitcher: { type: "string", default: "normal" },
  headlineColor: { type: "string", default: "" },
  headlineColorHover: { type: "string", default: "" },
  /** Date */
  showDate: { type: "boolean", default: true },
  dateFontFamily: { type: "string", default: "" },
  dateFontSize: {
    type: "object",
    default: { Desktop: "", Tablet: "", Mobile: "" }
  },
  dateFontSizeUnits: {
    type: "object",
    default: { Desktop: "px", Tablet: "px", Mobile: "px" }
  },
  dateFontWeight: { type: "string", default: "" },
  dateFontStyle: { type: "string", default: "" },
  dateTextTransform: { type: "string", default: "" },
  dateTextDecoration: { type: "string", default: "" },
  dateLineHeight: {
    type: "object",
    default: { Desktop: "", Tablet: "", Mobile: "" }
  },
  dateLineHeightUnits: {
    type: "object",
    default: { Desktop: "px", Tablet: "px", Mobile: "px" }
  },
  dateLetterSpacing: {
    type: "object",
    default: { Desktop: "", Tablet: "", Mobile: "" }
  },
  dateLetterSpacingUnits: {
    type: "object",
    default: { Desktop: "px", Tablet: "px", Mobile: "px" }
  },
  dateWordSpacing: {
    type: "object",
    default: { Desktop: "", Tablet: "", Mobile: "" }
  },
  dateWordSpacingUnits: {
    type: "object",
    default: { Desktop: "px", Tablet: "px", Mobile: "px" }
  },
  dateColorSwitcher: { type: "string", default: "normal" },
  dateColor: { type: "string", default: "" },
  dateColorHover: { type: "string", default: "" },
  /** Playback */
  tickerStyle: { type: "string", default: "step" },
  tickerEffect: { type: "string", default: "slide" },
  marqueeSpeed: {
    type: "object",
    default: { Desktop: 60, Tablet: 60, Mobile: 60 }
  },
  typeSpeed: {
    type: "object",
    default: { Desktop: 50, Tablet: 50, Mobile: 50 }
  },
  autoplay: { type: "boolean", default: true },
  autoplayDelay: {
    type: "object",
    default: { Desktop: 4e3, Tablet: 4e3, Mobile: 4e3 }
  },
  speed: {
    type: "object",
    default: { Desktop: 600, Tablet: 600, Mobile: 600 }
  },
  pauseOnHover: { type: "boolean", default: true },
  showPlayPause: { type: "boolean", default: true },
  showNavigation: { type: "boolean", default: true },
  allowTouchMove: { type: "boolean", default: true },
  controlsColorSwitcher: { type: "string", default: "normal" },
  controlsColor: { type: "string", default: "" },
  controlsColorHover: { type: "string", default: "" },
  ...globalAttributes2,
  ...queryAttributes
};
var attributes_default = attributes;

// ../../src/blocks/news-ticker/save.js
function save() {
  return null;
}

// ../../src/carousel/styling/styleHelpers.js
var styleObjectToString = (styleObj) => Object.entries(styleObj).map(([key, value]) => `${key}: ${value};`).join(" ");
var buildBackgroundStyles = (attributes2, prefix, state = "Normal", { device = "Desktop", withImage = false } = {}) => {
  const bgType = attributes2[`${prefix}${state}BackgroundType`];
  const bgColor = attributes2[`${prefix}${state}ClassicColor`];
  const bgGradient = attributes2[`${prefix}${state}GradientColor`];
  const customGradient = attributes2[`${prefix}${state}CustomGradientInputValue`];
  const customGradientEnabled = attributes2[`${prefix}${state}CustomGradientSwitcher`];
  if (bgType === "gradient") {
    if (customGradientEnabled && customGradient) {
      return styleObjectToString({ background: customGradient });
    }
    if (bgGradient) {
      return styleObjectToString({ background: bgGradient });
    }
    if (bgColor) {
      return styleObjectToString({ background: bgColor });
    }
    return "";
  }
  let styles = bgColor ? { background: bgColor } : {};
  if (withImage) {
    const bgImageUrl = attributes2[`${prefix}${state}BackgroundImageUrl`]?.[device];
    const bgImagePosition = attributes2[`${prefix}${state}BackgroundImagePosition`]?.[device];
    const bgAttachment = attributes2[`${prefix}${state}BackgroundImageAttachment`]?.[device];
    const bgRepeat = attributes2[`${prefix}${state}BackgroundImageRepeat`]?.[device];
    const bgSize = attributes2[`${prefix}${state}BackgroundImageSize`]?.[device];
    if (bgImageUrl) {
      styles = {
        ...styles,
        "background-image": `url(${bgImageUrl})`,
        "background-position": bgImagePosition ? `${bgImagePosition.x * 100}% ${bgImagePosition.y * 100}%` : "50% 50%",
        "background-attachment": bgAttachment || void 0,
        "background-repeat": bgRepeat || void 0,
        "background-size": bgSize || void 0
      };
    }
  }
  return styleObjectToString(styles);
};
var buildTypographyCss = (attributes2, prefix, device = "Desktop", textDecorationImportant = false) => {
  const fontFamily = attributes2[`${prefix}FontFamily`];
  const fontSize = attributes2[`${prefix}FontSize`]?.[device];
  const fontSizeUnit = attributes2[`${prefix}FontSizeUnits`]?.[device];
  const fontWeight = attributes2[`${prefix}FontWeight`];
  const fontStyle = attributes2[`${prefix}FontStyle`];
  const textTransform = attributes2[`${prefix}TextTransform`];
  const textDecoration = attributes2[`${prefix}TextDecoration`];
  const lineHeight = attributes2[`${prefix}LineHeight`]?.[device];
  const lineHeightUnit = attributes2[`${prefix}LineHeightUnits`]?.[device];
  const letterSpacing = attributes2[`${prefix}LetterSpacing`]?.[device];
  const letterSpacingUnit = attributes2[`${prefix}LetterSpacingUnits`]?.[device];
  const wordSpacing = attributes2[`${prefix}WordSpacing`]?.[device];
  const wordSpacingUnit = attributes2[`${prefix}WordSpacingUnits`]?.[device];
  if (device !== "Desktop") {
    return `
			${fontSize && fontSizeUnit ? `font-size: ${fontSize}${fontSizeUnit};` : ""}
			${lineHeight && lineHeightUnit ? `line-height: ${lineHeight}${lineHeightUnit};` : ""}
			${letterSpacing && letterSpacingUnit ? `letter-spacing: ${letterSpacing}${letterSpacingUnit};` : ""}
			${wordSpacing && wordSpacingUnit ? `word-spacing: ${wordSpacing}${wordSpacingUnit};` : ""}
		`;
  }
  const textDecorationSuffix = textDecorationImportant ? " !important" : "";
  return `
		${fontFamily ? `font-family: ${fontFamily};` : ""}
		${fontSize && fontSizeUnit ? `font-size: ${fontSize}${fontSizeUnit};` : ""}
		${fontWeight ? `font-weight: ${fontWeight};` : ""}
		${fontStyle ? `font-style: ${fontStyle};` : ""}
		${textTransform ? `text-transform: ${textTransform};` : ""}
		${textDecoration ? `text-decoration: ${textDecoration}${textDecorationSuffix};` : ""}
		${lineHeight && lineHeightUnit ? `line-height: ${lineHeight}${lineHeightUnit};` : ""}
		${letterSpacing && letterSpacingUnit ? `letter-spacing: ${letterSpacing}${letterSpacingUnit};` : ""}
		${wordSpacing && wordSpacingUnit ? `word-spacing: ${wordSpacing}${wordSpacingUnit};` : ""}
	`;
};

// ../../src/blocks/news-ticker/styling.js
var DEVICES = {
  Tablet: "1024px",
  Mobile: "767px"
};
var declare = (property, value) => value !== void 0 && value !== null && value !== "" ? `${property}: ${value};` : "";
var color = (attributes2, prefix, hover = false) => declare(
  "color",
  attributes2[hover ? `${prefix}ColorHover` : `${prefix}Color`]
);
var deviceRules = (attributes2, device) => {
  const { blockId, globalZIndex } = attributes2;
  const wrapper = `.${blockId}.gslider-news-ticker-wrapper`;
  const background = buildBackgroundStyles(attributes2, "global", "Normal", {
    device,
    withImage: true
  });
  return `
        ${wrapper} {
            ${device === "Desktop" ? "" : background}
            ${declare(
    "margin",
    attributes2[`globalMargin${device}CssStyle`]
  )}
            ${declare(
    "padding",
    attributes2[`globalPadding${device}CssStyle`]
  )}
            ${declare(
    "border-width",
    attributes2[`globalBorder${device}CssStyle`]
  )}
            ${declare(
    "border-radius",
    attributes2[`globalBorderRadius${device}CssStyle`]
  )}
            ${declare("z-index", globalZIndex?.[device])}
        }
        ${wrapper} .gslider-news-ticker-label {
            ${declare(
    "padding",
    attributes2[`labelPadding${device}CssStyle`]
  )}
            ${buildTypographyCss(attributes2, "label", device)}
        }
        ${wrapper} .gslider-news-ticker-link {
            ${buildTypographyCss(attributes2, "headline", device)}
        }
        ${wrapper} .gslider-news-ticker-date {
            ${buildTypographyCss(attributes2, "date", device)}
        }
	`;
};
var generateNewsTickerStyle = (attributes2) => {
  const {
    blockId,
    globalBorder,
    globalBorderColor,
    globalBorderHoverColor,
    globalBoxShadowCssValue,
    globalBoxShadowHoverCssValue
  } = attributes2;
  const wrapper = `.${blockId}.gslider-news-ticker-wrapper`;
  const css = `
        ${wrapper} {
            ${buildBackgroundStyles(attributes2, "global", "Normal", {
    device: "Desktop",
    withImage: true
  })}
            ${globalBorder && globalBorder !== "none" ? `border-style: ${globalBorder};` : ""}
            ${declare("border-color", globalBorderColor)}
            ${declare("box-shadow", globalBoxShadowCssValue)}
        }
        ${wrapper}:hover {
            ${buildBackgroundStyles(attributes2, "global", "Hover", {
    device: "Desktop",
    withImage: true
  })}
            ${declare("border-color", globalBorderHoverColor)}
            ${declare("box-shadow", globalBoxShadowHoverCssValue)}
        }
        ${wrapper} .gslider-news-ticker-label {
            ${declare("color", attributes2.labelColor)}
            ${declare("background-color", attributes2.labelBackgroundColor)}
        }
        ${wrapper} .gslider-news-ticker-link {
            ${color(attributes2, "headline")}
        }
        ${wrapper} .gslider-news-ticker-link:hover,
        ${wrapper} .gslider-news-ticker-link:focus-visible {
            ${color(attributes2, "headline", true)}
        }
        ${wrapper} .gslider-news-ticker-date {
            ${color(attributes2, "date")}
        }
        ${wrapper} .gslider-news-ticker-item:hover .gslider-news-ticker-date {
            ${color(attributes2, "date", true)}
        }
        ${wrapper} .gslider-news-ticker-button {
            ${color(attributes2, "controls")}
        }
        ${wrapper} .gslider-news-ticker-button:hover,
        ${wrapper} .gslider-news-ticker-button:focus-visible {
            ${color(attributes2, "controls", true)}
        }
        ${deviceRules(attributes2, "Desktop")}
        ${Object.entries(DEVICES).map(
    ([device, maxWidth]) => `@media only screen and (max-width: ${maxWidth}) { ${deviceRules(
      attributes2,
      device
    )} }`
  ).join("")}
	`;
  return css.replace(/\s+/g, " ").trim();
};
var styling_default = generateNewsTickerStyle;

// ../../src/blocks/news-ticker/deprecated.js
var deprecated = [];
var deprecated_default = deprecated;

// ../../src/blocks/news-ticker/news-ticker-entry.js
var presets = [];
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  attributes,
  deprecated,
  meta,
  presets,
  save,
  styling
});
