/* eslint-disable no-unused-vars, jsdoc/require-param, react-hooks/exhaustive-deps, import/no-unresolved */
import { useState, useCallback, memo } from '@wordpress/element';

/**
 * Internal Dependencies
 */

import './editor.scss';
import InspectorControl from '@Components/inspector-controls';
import useInspectorEffects from './inspector/useInspectorEffects';
import ShowHidePanel from './inspector/general/ShowHidePanel';
import LayoutContentPanel from './inspector/general/LayoutContentPanel';
import CarouselSettingsPanel from './inspector/general/CarouselSettingsPanel';
import HoverEffectPanel from './inspector/general/HoverEffectPanel';
import CarouselEffectPanel from './inspector/general/CarouselEffectPanel';
import PerformancePanel from './inspector/general/PerformancePanel';
import NavigationPanel from './inspector/general/NavigationPanel';
import PaginationPanel from './inspector/general/PaginationPanel';
import LinkSettingsPanel from './inspector/general/LinkSettingsPanel';
import LayoutPanel from './inspector/advanced/LayoutPanel';
import BackgroundPanel from './inspector/advanced/BackgroundPanel';
import BorderShadowPanel from './inspector/advanced/BorderShadowPanel';
import ImageStylePanel from './inspector/styles/ImageStylePanel';
import CaptionStylePanel from './inspector/styles/CaptionStylePanel';
import TooltipStylePanel from './inspector/styles/TooltipStylePanel';
import NavigationStylePanel from './inspector/styles/NavigationStylePanel';
import PaginationStylePanel from './inspector/styles/PaginationStylePanel';

const Inspector = ( { attributes, setAttributes } ) => {
	const {
		blockId,
		deviceType,
		blockStyle,
		carouselPerColumn,
		carouselPerColumnGap,
		speed,
		autoplay,
		autoplayDelay,
		infiniteLoop,
		allowTouchMove,
		pauseOnHover,
		stopOnLastSlide,
		reverseDirection,
		enableLazyLoad,
		verticalAlign,
		carouselEffect,
		mousewheelControl,
		keyboardNavigation,
		paginationType,
		dynamicBullets,

		images,
		showCaption,

		/** Start Show/Hide Elements */
		paginationPositionType,
		showNavigation,
		showPagination,
		/** End Show/Hide Elements */

		/** Start image Link Settings */
		enableimageLinks,
		enableLightbox,
		showTooltip,
		imageLinkTarget,
		imageLinkRel,
		imageLinkHoverEffect,
		imageLinkHoverOpacity,
		imageLinkHoverScale,
		imageLinkHoverLift,
		imageLinkHoverLiftUnits,
		imageLinkTransitionDuration,
		/** End image Link Settings */

		/** Start Layout & Content Setting */
		layoutHeight,
		layoutHeightUnits,
		/** End Layout & Content Setting */

		/** Start image Max Width */
		imageMaxWidth,
		imageMaxWidthUnits,
		/** End image Max Width */

		/** Start image Padding */
		imagePaddingUnits,
		imagePaddingDesktop,
		imagePaddingDesktopCssStyle,
		imagePaddingTablet,
		imagePaddingTabletCssStyle,
		imagePaddingMobile,
		imagePaddingMobileCssStyle,
		imagePaddingLink,
		/** End image Padding */

		/** Start image Background */
		imageNormalBackgroundType,
		imageNormalClassicColor,
		imageNormalGradientColor,
		imageNormalCustomGradientSwitcher,
		imageNormalCustomGradientInputValue,
		imageHoverBackgroundType,
		imageHoverClassicColor,
		imageHoverGradientColor,
		imageHoverCustomGradientSwitcher,
		imageHoverCustomGradientInputValue,
		/** End image Background */

		/** Start image Border */
		imageBorder,
		imageBorderColorSwitcher,
		imageBorderColor,
		imageBorderHoverColor,
		imageBorderUnits,
		imageBorderDesktop,
		imageBorderDesktopCssStyle,
		imageBorderTablet,
		imageBorderTabletCssStyle,
		imageBorderMobile,
		imageBorderMobileCssStyle,
		imageBorderLink,
		/** End image Border */

		/** Start image Border Radius */
		imageBorderRadiusUnits,
		imageBorderRadiusDesktop,
		imageBorderRadiusDesktopCssStyle,
		imageBorderRadiusTablet,
		imageBorderRadiusTabletCssStyle,
		imageBorderRadiusMobile,
		imageBorderRadiusMobileCssStyle,
		imageBorderRadiusLink,
		/** End image Border Radius */

		/** Start image Box Shadow */
		imageBoxShadowValuesSwitcher,
		imageBoxShadowValues,
		imageBoxShadowCssValue,
		imageBoxShadowHoverValues,
		imageBoxShadowHoverCssValue,
		/** End image Box Shadow */

		/** Start image Caption Typography */
		imageCaptionFontFamily,
		imageCaptionFontSize,
		imageCaptionFontSizeUnits,
		imageCaptionFontWeight,
		imageCaptionFontStyle,
		imageCaptionTextTransform,
		imageCaptionTextDecoration,
		imageCaptionLineHeight,
		imageCaptionLineHeightUnits,
		imageCaptionLetterSpacing,
		imageCaptionLetterSpacingUnits,
		imageCaptionWordSpacing,
		imageCaptionWordSpacingUnits,
		/** End image Caption Typography */

		/** Start image Caption Color */
		imageCaptionColorSwitcher,
		imageCaptionColor,
		imageCaptionColorHover,
		/** End image Caption Color */

		/** Start image Caption Background */
		imageCaptionNormalBackgroundType,
		imageCaptionNormalClassicColor,
		imageCaptionNormalGradientColor,
		imageCaptionNormalCustomGradientSwitcher,
		imageCaptionNormalCustomGradientInputValue,
		imageCaptionHoverBackgroundType,
		imageCaptionHoverClassicColor,
		imageCaptionHoverGradientColor,
		imageCaptionHoverCustomGradientSwitcher,
		imageCaptionHoverCustomGradientInputValue,
		/** End image Caption Background */

		/** Start image Caption Border and color */
		imageCaptionBorder,
		imageCaptionBorderColorSwitcher,
		imageCaptionBorderColor,
		imageCaptionBorderHoverColor,
		/** End image Caption Border and color */

		/** Start image Caption Border */
		imageCaptionBorderUnits,
		imageCaptionBorderDesktop,
		imageCaptionBorderDesktopCssStyle,
		imageCaptionBorderTablet,
		imageCaptionBorderTabletCssStyle,
		imageCaptionBorderMobile,
		imageCaptionBorderMobileCssStyle,
		imageCaptionBorderLink,
		/** End image Caption Border */

		/** Start image Caption Border Radius */
		imageCaptionBorderRadiusUnits,
		imageCaptionBorderRadiusDesktop,
		imageCaptionBorderRadiusDesktopCssStyle,
		imageCaptionBorderRadiusTablet,
		imageCaptionBorderRadiusTabletCssStyle,
		imageCaptionBorderRadiusMobile,
		imageCaptionBorderRadiusMobileCssStyle,
		imageCaptionBorderRadiusLink,
		/** End image Caption Border Radius */

		/** Start image Caption Padding */
		imageCaptionPaddingUnits,
		imageCaptionPaddingDesktop,
		imageCaptionPaddingDesktopCssStyle,
		imageCaptionPaddingTablet,
		imageCaptionPaddingTabletCssStyle,
		imageCaptionPaddingMobile,
		imageCaptionPaddingMobileCssStyle,
		imageCaptionPaddingLink,
		/** End image Caption Padding */

		/** Start image Tooltip Typography */
		imageTooltipFontFamily,
		imageTooltipFontSize,
		imageTooltipFontSizeUnits,
		imageTooltipFontWeight,
		imageTooltipFontStyle,
		imageTooltipTextTransform,
		imageTooltipTextDecoration,
		imageTooltipLineHeight,
		imageTooltipLineHeightUnits,
		imageTooltipLetterSpacing,
		imageTooltipLetterSpacingUnits,
		imageTooltipWordSpacing,
		imageTooltipWordSpacingUnits,
		/** End image Tooltip Typography */

		/** Start image Tooltip Color */
		imageTooltipColor,
		imageTooltipBgColor,
		/** End image Tooltip Color */

		/** Start image Tooltip Border and color */
		imageTooltipBorder,
		imageTooltipBorderColor,
		/** End image Tooltip Border and color */

		/** Start image Tooltip Border */
		imageTooltipBorderUnits,
		imageTooltipBorderDesktop,
		imageTooltipBorderDesktopCssStyle,
		imageTooltipBorderTablet,
		imageTooltipBorderTabletCssStyle,
		imageTooltipBorderMobile,
		imageTooltipBorderMobileCssStyle,
		imageTooltipBorderLink,
		/** End image Tooltip Border */

		/** Start image Tooltip Border Radius */
		imageTooltipBorderRadiusUnits,
		imageTooltipBorderRadiusDesktop,
		imageTooltipBorderRadiusDesktopCssStyle,
		imageTooltipBorderRadiusTablet,
		imageTooltipBorderRadiusTabletCssStyle,
		imageTooltipBorderRadiusMobile,
		imageTooltipBorderRadiusMobileCssStyle,
		imageTooltipBorderRadiusLink,
		/** End image Tooltip Border Radius */

		/** Start image Tooltip Padding */
		imageTooltipPaddingUnits,
		imageTooltipPaddingDesktop,
		imageTooltipPaddingDesktopCssStyle,
		imageTooltipPaddingTablet,
		imageTooltipPaddingTabletCssStyle,
		imageTooltipPaddingMobile,
		imageTooltipPaddingMobileCssStyle,
		imageTooltipPaddingLink,
		/** End image Tooltip Padding */

		/** Start image Tooltip Position */
		imageTooltipTopPosition,
		imageTooltipTopPositionUnits,
		imageTooltipLeftPosition,
		imageTooltipLeftPositionUnits,
		/** End image Tooltip Position */

		/** Start Navigation Custom Arrows */
		navigationArrowsIconSwitcher,
		navigationArrowsIconLeftAlign,
		navigationArrowsIconLeft,
		navigationArrowsIconLeftImageUrl,
		navigationArrowsIconLeftImageAlt,
		navigationArrowsIconLeftImageID,

		navigationArrowsIconRightAlign,
		navigationArrowsIconRight,
		navigationArrowsIconRightImageUrl,
		navigationArrowsIconRightImageAlt,
		navigationArrowsIconRightImageID,
		/** End Navigation Custom Arrows */

		/** Start Arrows Style */
		navigationArrowSize,
		navigationArrowSizeUnits,

		/** Start Arrows Color */
		navigationArrowColorSwitcher,
		navigationArrowColor,
		navigationArrowColorHover,
		/** End Arrows Color */

		/** Start Background */
		navigationArrowNormalBackgroundType,
		navigationArrowNormalClassicColor,
		navigationArrowNormalGradientColor,
		navigationArrowNormalCustomGradientSwitcher,
		navigationArrowNormalCustomGradientInputValue,
		navigationArrowHoverBackgroundType,
		navigationArrowHoverClassicColor,
		navigationArrowHoverGradientColor,
		navigationArrowHoverCustomGradientSwitcher,
		navigationArrowHoverCustomGradientInputValue,
		/** End Background */

		/** Start Arrows Dimensions */
		navigationArrowWidth,
		navigationArrowWidthUnits,
		navigationArrowHeight,
		navigationArrowHeightUnits,
		/** End Arrows Dimensions */

		/** Start Border */
		navigationArrowBorder,
		navigationArrowBorderColorSwitcher,
		navigationArrowBorderColor,
		navigationArrowBorderHoverColor,
		navigationArrowBorderUnits,
		navigationArrowDesktopBorder,
		navigationArrowDesktopBorderCssStyle,
		navigationArrowTabletBorder,
		navigationArrowTabletBorderCssStyle,
		navigationArrowMobileBorder,
		navigationArrowMobileBorderCssStyle,
		navigationArrowBorderLink,
		/** End Border */

		/** Start Border Radius */
		navigationArrowBorderRadiusUnits,
		navigationArrowDesktopBorderRadius,
		navigationArrowDesktopBorderRadiusCssStyle,
		navigationArrowTabletBorderRadius,
		navigationArrowTabletBorderRadiusCssStyle,
		navigationArrowMobileBorderRadius,
		navigationArrowMobileBorderRadiusCssStyle,
		navigationArrowBorderRadiusLink,
		/** End Border Radius */

		/** Start Box Shadow */
		navigationArrowBoxShadowValuesSwitcher,
		navigationArrowBoxShadowValues,
		navigationArrowBoxShadowCssValue,
		navigationArrowBoxShadowHoverValues,
		navigationArrowBoxShadowHoverCssValue,
		/** End Box Shadow */

		/** Start Position */
		navigationArrowPositionType,
		navigationArrowPosition,
		navigationArrowDirection,

		navigationArrowPositionTopOffset,
		navigationArrowPositionTopOffsetUnits,
		navigationArrowPositionLeftOffset,
		navigationArrowPositionLeftOffsetUnits,
		navigationArrowPositionRightOffset,
		navigationArrowPositionRightOffsetUnits,
		navigationArrowPositionBottomOffset,
		navigationArrowPositionBottomOffsetUnits,

		navigationArrowGap,
		navigationArrowGapUnits,

		navigationArrowPositionOutsidePadding,
		navigationArrowPositionOutsidePaddingUnits,
		/** End Position */

		/** Start Dots Margin */
		paginationDotsMarginUnits,
		paginationDotsDesktopMargin,
		paginationDotsDesktopMarginCssStyle,
		paginationDotsTabletMargin,
		paginationDotsTabletMarginCssStyle,
		paginationDotsMobileMargin,
		paginationDotsMobileMarginCssStyle,
		paginationDotsMarginLink,
		/** End Dots Margin */

		/** Start Dots Position */
		paginationDotsPosition,
		paginationDotsPositionUnits,
		paginationProgressbarPosition,
		paginationProgressbarPositionUnits,
		/** End Dots Position */

		/** Start Pagination Outside Offset */
		paginationOutsideOffset,
		paginationOutsideOffsetUnits,
		/** End Pagination Outside Offset */

		/** Start Dots Style */
		paginationDotsSwitcher,
		paginationNormalDotsBgColor,
		paginationActiveDotsBgColor,
		paginationNormalDotsWidth,
		paginationNormalDotsWidthUnits,
		paginationNormalDotsHeight,
		paginationNormalDotsHeightUnits,
		/** End Dots Style */

		/** Start Dots Border */
		paginationNormalDotsBorder,
		paginationNormalDotsBorderColorSwitcher,
		paginationNormalDotsBorderColor,
		paginationNormalDotsBorderHoverColor,
		paginationNormalDotsBorderUnits,
		paginationNormalDotsDesktopBorder,
		paginationNormalDotsDesktopBorderCssStyle,
		paginationNormalDotsTabletBorder,
		paginationNormalDotsTabletBorderCssStyle,
		paginationNormalDotsMobileBorder,
		paginationNormalDotsMobileBorderCssStyle,
		paginationNormalDotsBorderLink,
		/** End Dots Border */

		/** Start Dots Border Radius */
		paginationNormalDotsBorderRadius,
		paginationNormalDotsBorderRadiusUnits,
		paginationNormalDotsDesktopBorderRadius,
		paginationNormalDotsDesktopBorderRadiusCssStyle,
		paginationNormalDotsTabletBorderRadius,
		paginationNormalDotsTabletBorderRadiusCssStyle,
		paginationNormalDotsMobileBorderRadius,
		paginationNormalDotsMobileBorderRadiusCssStyle,
		paginationNormalDotsBorderRadiusLink,
		/** End Dots Border Radius */

		/** Start Active Dots */
		paginationActiveDotsWidth,
		paginationActiveDotsWidthUnits,
		paginationActiveDotsHeight,
		paginationActiveDotsHeightUnits,
		/** End Active Dots */

		/** Start Active Dots Border */
		paginationActiveDotsBorder,
		paginationActiveDotsBorderColorSwitcher,
		paginationActiveDotsBorderColor,
		paginationActiveDotsBorderHoverColor,
		/** End Active Dots Border */

		/** Start Active Dots Border */
		paginationActiveDotsBorderUnits,
		paginationActiveDotsDesktopBorder,
		paginationActiveDotsDesktopBorderCssStyle,
		paginationActiveDotsTabletBorder,
		paginationActiveDotsTabletBorderCssStyle,
		paginationActiveDotsMobileBorder,
		paginationActiveDotsMobileBorderCssStyle,
		paginationActiveDotsBorderLink,
		/** End Active Dots Border */

		/** Start Active Dots Border Radius */
		paginationActiveDotsBorderRadiusUnits,
		paginationActiveDotsDesktopBorderRadius,
		paginationActiveDotsDesktopBorderRadiusCssStyle,
		paginationActiveDotsTabletBorderRadius,
		paginationActiveDotsTabletBorderRadiusCssStyle,
		paginationActiveDotsMobileBorderRadius,
		paginationActiveDotsMobileBorderRadiusCssStyle,
		paginationActiveDotsBorderRadiusLink,
		/** End Active Dots Border Radius */

		/** start Fraction Typography and Color */
		paginationFractionFontFamily,
		paginationFractionFontSize,
		paginationFractionFontSizeUnits,
		paginationFractionFontWeight,
		paginationFractionFontStyle,
		paginationFractionTextTransform,
		paginationFractionTextDecoration,
		paginationFractionLineHeight,
		paginationFractionLineHeightUnits,
		paginationFractionLetterSpacing,
		paginationFractionLetterSpacingUnits,
		paginationFractionWordSpacing,
		paginationFractionWordSpacingUnits,
		paginationFractionColorSwitcher,
		paginationFractionColor,
		paginationFractionColorHover,
		/** End Fraction Typography and Color */

		/** start pagination Progressbar Color */
		paginationProgressbarBGColorSwitcher,
		paginationProgressbarBGColor,
		paginationProgressbarBGActiveColor,
		paginationProgressbarHeight,
		paginationProgressbarHeightUnits,
		/** End pagination Progressbar Color */

		/** Global Settings */

		/** Start Global Margin */
		globalMarginUnits,
		globalMarginDesktop,
		globalMarginDesktopCssStyle,
		globalMarginTablet,
		globalMarginTabletCssStyle,
		globalMarginMobile,
		globalMarginMobileCssStyle,
		globalMarginLink,
		/** End Global Margin */

		/** Start Global Padding */
		globalPaddingUnits,
		globalPaddingDesktop,
		globalPaddingDesktopCssStyle,
		globalPaddingTablet,
		globalPaddingTabletCssStyle,
		globalPaddingMobile,
		globalPaddingMobileCssStyle,
		globalPaddingLink,
		/** End Global Padding */

		/** Start Global Z-Index */
		globalZIndex,
		globalID,
		globalClass,
		/** End Global Z-Index */

		/** Start Global Background */
		globalNormalBackgroundType,
		globalNormalClassicColor,
		globalNormalGradientColor,
		globalNormalCustomGradientSwitcher,
		globalNormalCustomGradientInputValue,
		globalNormalBackgroundImageUrl,
		globalNormalBackgroundImagePosition,
		globalNormalBackgroundImageAttachment,
		globalNormalBackgroundImageRepeat,
		globalNormalBackgroundImageSize,

		globalHoverBackgroundType,
		globalHoverClassicColor,
		globalHoverGradientColor,
		globalHoverCustomGradientSwitcher,
		globalHoverCustomGradientInputValue,
		globalHoverBackgroundImageUrl,
		globalHoverBackgroundImagePosition,
		globalHoverBackgroundImageAttachment,
		globalHoverBackgroundImageRepeat,
		globalHoverBackgroundImageSize,
		/** End Global Setting */

		/** Start Global Border */
		globalBorder,
		globalBorderColorSwitcher,
		globalBorderColor,
		globalBorderHoverColor,

		globalBorderUnits,
		globalBorderDesktop,
		globalBorderDesktopCssStyle,
		globalBorderTablet,
		globalBorderTabletCssStyle,
		globalBorderMobile,
		globalBorderMobileCssStyle,
		globalBorderLink,
		/** End Global Border */

		/** Start Global Border Radius */
		globalBorderRadiusUnits,
		globalBorderRadiusDesktop,
		globalBorderRadiusDesktopCssStyle,
		globalBorderRadiusTablet,
		globalBorderRadiusTabletCssStyle,
		globalBorderRadiusMobile,
		globalBorderRadiusMobileCssStyle,
		globalBorderRadiusLink,
		/** End Global Border Radius */

		/** Start Global Box Shadow */
		globalBoxShadowValuesSwitcher,
		globalBoxShadowValues,
		globalBoxShadowCssValue,
		globalBoxShadowHoverValues,
		globalBoxShadowHoverCssValue,
		/** End Global Box Shadow */
	} = attributes;

	useInspectorEffects( attributes, setAttributes );

	const defaultOpenPanels = {
		general: 'show-hide-elements',
		styles: 'content',
		advanced: 'layout',
	};

	const [ openPanels, setOpenPanels ] = useState( defaultOpenPanels );

	const togglePanel = useCallback( ( tabName, panelKey ) => {
		setOpenPanels( ( prev ) => ( {
			...prev,
			[ tabName ]: prev[ tabName ] === panelKey ? null : panelKey,
		} ) );
	}, [] );

	/**
	 * Inspector General Controls
	 */
	const generalControls = (
		<>
			<ShowHidePanel
				attributes={ attributes }
				setAttributes={ setAttributes }
				openPanels={ openPanels }
				togglePanel={ togglePanel }
			/>
			<LayoutContentPanel
				attributes={ attributes }
				setAttributes={ setAttributes }
				openPanels={ openPanels }
				togglePanel={ togglePanel }
			/>

			<CarouselSettingsPanel
				attributes={ attributes }
				setAttributes={ setAttributes }
				openPanels={ openPanels }
				togglePanel={ togglePanel }
			/>

			<HoverEffectPanel
				attributes={ attributes }
				setAttributes={ setAttributes }
				openPanels={ openPanels }
				togglePanel={ togglePanel }
			/>
			<CarouselEffectPanel
				attributes={ attributes }
				setAttributes={ setAttributes }
				openPanels={ openPanels }
				togglePanel={ togglePanel }
			/>

			{ showNavigation?.[ deviceType ] && (
				<NavigationPanel
					attributes={ attributes }
					setAttributes={ setAttributes }
					openPanels={ openPanels }
					togglePanel={ togglePanel }
				/>
			) }

			{ showPagination?.[ deviceType ] && (
				<PaginationPanel
					attributes={ attributes }
					setAttributes={ setAttributes }
					openPanels={ openPanels }
					togglePanel={ togglePanel }
				/>
			) }

			{ enableimageLinks && (
				<LinkSettingsPanel
					attributes={ attributes }
					setAttributes={ setAttributes }
					openPanels={ openPanels }
					togglePanel={ togglePanel }
				/>
			) }

			<PerformancePanel
				attributes={ attributes }
				setAttributes={ setAttributes }
				openPanels={ openPanels }
				togglePanel={ togglePanel }
			/>
		</>
	);

	/**
	 * Inspector Style Controls
	 */
	const styleControls = (
		<>
			<ImageStylePanel
				attributes={ attributes }
				setAttributes={ setAttributes }
				openPanels={ openPanels }
				togglePanel={ togglePanel }
			/>

			{ showCaption?.[ deviceType ] && (
				<CaptionStylePanel
					attributes={ attributes }
					setAttributes={ setAttributes }
					openPanels={ openPanels }
					togglePanel={ togglePanel }
				/>
			) }

			{ showTooltip && (
				<TooltipStylePanel
					attributes={ attributes }
					setAttributes={ setAttributes }
					openPanels={ openPanels }
					togglePanel={ togglePanel }
				/>
			) }

			{ showNavigation?.[ deviceType ] && (
				<NavigationStylePanel
					attributes={ attributes }
					setAttributes={ setAttributes }
					openPanels={ openPanels }
					togglePanel={ togglePanel }
				/>
			) }

			{ showPagination?.[ deviceType ] && (
				<PaginationStylePanel
					attributes={ attributes }
					setAttributes={ setAttributes }
					openPanels={ openPanels }
					togglePanel={ togglePanel }
				/>
			) }
		</>
	);

	/**
	 * Inspector Advanced Controls
	 */
	const advancedControls = (
		<>
			<LayoutPanel
				attributes={ attributes }
				setAttributes={ setAttributes }
				openPanels={ openPanels }
				togglePanel={ togglePanel }
			/>

			<BackgroundPanel
				attributes={ attributes }
				setAttributes={ setAttributes }
				openPanels={ openPanels }
				togglePanel={ togglePanel }
			/>

			<BorderShadowPanel
				attributes={ attributes }
				setAttributes={ setAttributes }
				openPanels={ openPanels }
				togglePanel={ togglePanel }
			/>
		</>
	);

	return (
		<>
			<InspectorControl
				generalControls={ generalControls }
				styleControls={ styleControls }
				advancedControls={ advancedControls }
			/>
		</>
	);
};
export default memo( Inspector );
