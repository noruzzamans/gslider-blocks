/* eslint-disable import/no-unresolved */
/**
 * News Ticker Block - Inspector
 * General (query, content, playback), Styles and Advanced tabs.
 */

import { __ } from '@wordpress/i18n';
import { useState, useCallback, memo } from '@wordpress/element';
import { PanelBody, ToggleControl } from '@wordpress/components';
import InspectorControl from '@Components/inspector-controls';
import QuerySettingsPanel from '@Components/query-settings-panel';
import SwitcherControl from '@Components/switcher-control';
import ResponsiveRangeControl from '@Components/responsive-range-control';
import InputControls from '@Components/input-control';
import ColorControl from '@Components/color-control';
import {
	spacingKeys,
	BoundTypographyControl,
	BoundColorSwitcherControl,
	BoundSpacingControl,
} from '../post-carousel/inspector/sharedControls';
import { syncAllDevices } from '../post-carousel/inspector/deviceIndependent';
import AdvancedTab from '../post-carousel/inspector/advanced/AdvancedTab';

const STYLE_OPTIONS = [
	{ label: __( 'Step', 'gslider-blocks' ), value: 'step' },
	{ label: __( 'Marquee', 'gslider-blocks' ), value: 'marquee' },
	{ label: __( 'Vertical', 'gslider-blocks' ), value: 'vertical' },
	{ label: __( 'Typewriter', 'gslider-blocks' ), value: 'typewriter' },
];

const STYLE_HELP = {
	step: __( 'One headline at a time, sliding or fading.', 'gslider-blocks' ),
	marquee: __(
		'All headlines run as one continuous line. Hovering, keyboard focus and the play/pause button stop it.',
		'gslider-blocks'
	),
	vertical: __( 'One headline at a time, rolling up.', 'gslider-blocks' ),
	typewriter: __(
		'Each headline is typed out, held, then replaced by the next. Screen readers get the whole headline.',
		'gslider-blocks'
	),
};

const EFFECT_OPTIONS = [
	{ label: __( 'Slide', 'gslider-blocks' ), value: 'slide' },
	{ label: __( 'Fade', 'gslider-blocks' ), value: 'fade' },
];

const PLAY_PAUSE_HELP = __(
	'Lets visitors stop the ticker with the keyboard, mouse or touch. Keep it on: headlines that change on their own need a way to pause them.',
	'gslider-blocks'
);

/** Query keys the server reads once per request, from the Desktop value. */
const DEVICE_INDEPENDENT_QUERY_KEYS = [ 'postsPerPage', 'offset' ];

const DEFAULT_OPEN_PANELS = {
	general: 'content',
	styles: 'label',
	advanced: 'layout',
};

/**
 * General tab: query, content and playback.
 *
 * @param {Object}   props               Component properties.
 * @param {Object}   props.attributes    Block attributes.
 * @param {Function} props.setAttributes Attribute setter.
 * @param {string}   props.deviceType    Previewed device.
 * @param {string}   props.openPanel     Open panel key.
 * @param {Function} props.onTogglePanel Panel toggle callback.
 * @return {Element} Tab content.
 */
const GeneralTab = ( {
	attributes,
	setAttributes,
	deviceType,
	openPanel,
	onTogglePanel,
} ) => {
	const {
		showLabel,
		labelText,
		showDate,
		tickerEffect,
		autoplay,
		autoplayDelay,
		speed,
		pauseOnHover,
		showPlayPause,
		showNavigation,
		allowTouchMove,
		tickerStyle,
		marqueeSpeed,
		typeSpeed,
	} = attributes;
	const style = [ 'marquee', 'vertical', 'typewriter' ].includes(
		tickerStyle
	)
		? tickerStyle
		: 'step';
	const isMarquee = style === 'marquee';
	const isTypewriter = style === 'typewriter';
	// The marquee and the typewriter always move.
	const moves = isMarquee || isTypewriter || autoplay !== false;

	const setQueryAttributes = ( updates ) => {
		const next = { ...updates };
		DEVICE_INDEPENDENT_QUERY_KEYS.forEach( ( key ) => {
			if ( next[ key ] && typeof next[ key ] === 'object' ) {
				next[ key ] = syncAllDevices(
					attributes[ key ],
					next[ key ],
					deviceType
				);
			}
		} );
		setAttributes( next );
	};

	return (
		<>
			<PanelBody
				title={ __( 'Content', 'gslider-blocks' ) }
				opened={ openPanel === 'content' }
				onToggle={ () => onTogglePanel( 'content' ) }
			>
				<ToggleControl
					label={ __( 'Show Label', 'gslider-blocks' ) }
					checked={ showLabel !== false }
					onChange={ ( value ) =>
						setAttributes( { showLabel: value } )
					}
				/>
				{ showLabel !== false && (
					<InputControls
						label={ __( 'Label Text', 'gslider-blocks' ) }
						value={ labelText }
						onChangeValue={ ( value ) =>
							setAttributes( { labelText: value } )
						}
						helpText={ __(
							'Empty shows "Breaking News". The label also names the ticker for screen readers.',
							'gslider-blocks'
						) }
					/>
				) }
				<ToggleControl
					label={ __( 'Show Date', 'gslider-blocks' ) }
					checked={ showDate !== false }
					onChange={ ( value ) =>
						setAttributes( { showDate: value } )
					}
				/>
			</PanelBody>

			<QuerySettingsPanel
				attributes={ attributes }
				setAttributes={ setQueryAttributes }
				opened={ openPanel === 'query-settings' }
				onToggle={ () => onTogglePanel( 'query-settings' ) }
				panelTitle={ __( 'Query Settings', 'gslider-blocks' ) }
				deviceType={ deviceType }
				showRelatedPostsQuery={ true }
			/>

			<PanelBody
				title={ __( 'Playback', 'gslider-blocks' ) }
				opened={ openPanel === 'playback' }
				onToggle={ () => onTogglePanel( 'playback' ) }
			>
				<SwitcherControl
					label={ __( 'Ticker Style', 'gslider-blocks' ) }
					options={ STYLE_OPTIONS }
					value={ style }
					onChange={ ( value ) =>
						setAttributes( { tickerStyle: value } )
					}
					help={ STYLE_HELP[ style ] }
				/>
				{ style === 'step' && (
					<SwitcherControl
						label={ __( 'Transition Effect', 'gslider-blocks' ) }
						options={ EFFECT_OPTIONS }
						value={ tickerEffect || 'slide' }
						onChange={ ( value ) =>
							setAttributes( { tickerEffect: value } )
						}
					/>
				) }
				{ isMarquee ? (
					<ResponsiveRangeControl
						min={ 10 }
						max={ 400 }
						step={ 5 }
						label={ __(
							'Speed (pixels per second)',
							'gslider-blocks'
						) }
						rangeValue={ marqueeSpeed }
						onChangeValue={ ( value ) =>
							setAttributes( { marqueeSpeed: value } )
						}
						deviceType={ deviceType }
						resetFallbackValue={ '60' }
						isRangeUnit={ false }
					/>
				) : null }
				{ isTypewriter && (
					<ResponsiveRangeControl
						min={ 10 }
						max={ 300 }
						step={ 5 }
						label={ __(
							'Typing Speed (ms per letter)',
							'gslider-blocks'
						) }
						rangeValue={ typeSpeed }
						onChangeValue={ ( value ) =>
							setAttributes( { typeSpeed: value } )
						}
						deviceType={ deviceType }
						resetFallbackValue={ '50' }
						isRangeUnit={ false }
					/>
				) }
				{ ! isMarquee && ! isTypewriter && (
					<ToggleControl
						label={ __( 'Autoplay', 'gslider-blocks' ) }
						checked={ autoplay !== false }
						onChange={ ( value ) =>
							setAttributes( { autoplay: value } )
						}
					/>
				) }
				{ ! isMarquee && moves && (
					<ResponsiveRangeControl
						min={ 1000 }
						max={ 30000 }
						step={ 500 }
						label={ __( 'Delay (ms)', 'gslider-blocks' ) }
						rangeValue={ autoplayDelay }
						onChangeValue={ ( value ) =>
							setAttributes( { autoplayDelay: value } )
						}
						deviceType={ deviceType }
						resetFallbackValue={ '4000' }
						isRangeUnit={ false }
					/>
				) }
				{ moves && (
					<>
						<ToggleControl
							label={ __( 'Pause on Hover', 'gslider-blocks' ) }
							checked={ pauseOnHover !== false }
							onChange={ ( value ) =>
								setAttributes( { pauseOnHover: value } )
							}
						/>
						<ToggleControl
							label={ __(
								'Play/Pause Button',
								'gslider-blocks'
							) }
							help={ PLAY_PAUSE_HELP }
							checked={ showPlayPause !== false }
							onChange={ ( value ) =>
								setAttributes( { showPlayPause: value } )
							}
						/>
					</>
				) }
				{ ! isMarquee && ! isTypewriter && (
					<ResponsiveRangeControl
						min={ 0 }
						max={ 5000 }
						step={ 50 }
						label={ __(
							'Transition Speed (ms)',
							'gslider-blocks'
						) }
						rangeValue={ speed }
						onChangeValue={ ( value ) =>
							setAttributes( { speed: value } )
						}
						deviceType={ deviceType }
						resetFallbackValue={ '600' }
						isRangeUnit={ false }
					/>
				) }
				{ ! isMarquee && (
					<ToggleControl
						label={ __(
							'Previous and Next Buttons',
							'gslider-blocks'
						) }
						checked={ showNavigation !== false }
						onChange={ ( value ) =>
							setAttributes( { showNavigation: value } )
						}
					/>
				) }
				{ ! isMarquee && ! isTypewriter && (
					<ToggleControl
						label={ __( 'Touch Swipe Control', 'gslider-blocks' ) }
						checked={ allowTouchMove !== false }
						onChange={ ( value ) =>
							setAttributes( { allowTouchMove: value } )
						}
					/>
				) }
			</PanelBody>
		</>
	);
};

/**
 * Styles tab: label, headline, date and buttons.
 *
 * @param {Object}   props               Component properties.
 * @param {Object}   props.attributes    Block attributes.
 * @param {Function} props.setAttributes Attribute setter.
 * @param {string}   props.deviceType    Previewed device.
 * @param {string}   props.openPanel     Open panel key.
 * @param {Function} props.onTogglePanel Panel toggle callback.
 * @return {Element} Tab content.
 */
const StylesTab = ( {
	attributes,
	setAttributes,
	deviceType,
	openPanel,
	onTogglePanel,
} ) => (
	<>
		<PanelBody
			title={ __( 'Label', 'gslider-blocks' ) }
			opened={ openPanel === 'label' }
			onToggle={ () => onTogglePanel( 'label' ) }
		>
			<ColorControl
				label={ __( 'Text Color', 'gslider-blocks' ) }
				color={ attributes.labelColor }
				onChangeColor={ ( value ) =>
					setAttributes( { labelColor: value } )
				}
				defaultColor=""
			/>
			<ColorControl
				label={ __( 'Background Color', 'gslider-blocks' ) }
				color={ attributes.labelBackgroundColor }
				onChangeColor={ ( value ) =>
					setAttributes( { labelBackgroundColor: value } )
				}
				defaultColor=""
			/>
			<BoundTypographyControl
				prefix="label"
				deviceType={ deviceType }
				attributes={ attributes }
				setAttributes={ setAttributes }
			/>
			<BoundSpacingControl
				label={ __( 'Padding', 'gslider-blocks' ) }
				deviceType={ deviceType }
				attributes={ attributes }
				setAttributes={ setAttributes }
				keys={ spacingKeys( 'label', 'Padding', true ) }
			/>
		</PanelBody>

		<PanelBody
			title={ __( 'Headline', 'gslider-blocks' ) }
			opened={ openPanel === 'headline' }
			onToggle={ () => onTogglePanel( 'headline' ) }
		>
			<BoundTypographyControl
				prefix="headline"
				deviceType={ deviceType }
				attributes={ attributes }
				setAttributes={ setAttributes }
			/>
			<BoundColorSwitcherControl
				label={ __( 'Color', 'gslider-blocks' ) }
				attributes={ attributes }
				setAttributes={ setAttributes }
				switcherKey="headlineColorSwitcher"
				normalKey="headlineColor"
				hoverKey="headlineColorHover"
				defaultColor=""
			/>
		</PanelBody>

		<PanelBody
			title={ __( 'Date', 'gslider-blocks' ) }
			opened={ openPanel === 'date' }
			onToggle={ () => onTogglePanel( 'date' ) }
		>
			<BoundTypographyControl
				prefix="date"
				deviceType={ deviceType }
				attributes={ attributes }
				setAttributes={ setAttributes }
			/>
			<BoundColorSwitcherControl
				label={ __( 'Color', 'gslider-blocks' ) }
				attributes={ attributes }
				setAttributes={ setAttributes }
				switcherKey="dateColorSwitcher"
				normalKey="dateColor"
				hoverKey="dateColorHover"
				defaultColor=""
			/>
		</PanelBody>

		<PanelBody
			title={ __( 'Buttons', 'gslider-blocks' ) }
			opened={ openPanel === 'controls' }
			onToggle={ () => onTogglePanel( 'controls' ) }
		>
			<BoundColorSwitcherControl
				label={ __( 'Color', 'gslider-blocks' ) }
				attributes={ attributes }
				setAttributes={ setAttributes }
				switcherKey="controlsColorSwitcher"
				normalKey="controlsColor"
				hoverKey="controlsColorHover"
				defaultColor=""
			/>
		</PanelBody>
	</>
);

/**
 * News Ticker inspector.
 *
 * @param {Object}   props               Component properties.
 * @param {Object}   props.attributes    Block attributes.
 * @param {Function} props.setAttributes Attribute setter.
 * @return {Element} Inspector tabs.
 */
const Inspector = ( { attributes, setAttributes } ) => {
	const { deviceType } = attributes;
	const [ openPanels, setOpenPanels ] = useState( DEFAULT_OPEN_PANELS );
	const togglePanel = useCallback( ( tabName, panelKey ) => {
		setOpenPanels( ( prev ) => ( {
			...prev,
			[ tabName ]: prev[ tabName ] === panelKey ? null : panelKey,
		} ) );
	}, [] );

	return (
		<InspectorControl
			generalControls={
				<GeneralTab
					attributes={ attributes }
					setAttributes={ setAttributes }
					deviceType={ deviceType }
					openPanel={ openPanels.general }
					onTogglePanel={ ( key ) => togglePanel( 'general', key ) }
				/>
			}
			styleControls={
				<StylesTab
					attributes={ attributes }
					setAttributes={ setAttributes }
					deviceType={ deviceType }
					openPanel={ openPanels.styles }
					onTogglePanel={ ( key ) => togglePanel( 'styles', key ) }
				/>
			}
			advancedControls={
				<AdvancedTab
					attributes={ attributes }
					setAttributes={ setAttributes }
					deviceType={ deviceType }
					openPanel={ openPanels.advanced }
					onTogglePanel={ ( key ) => togglePanel( 'advanced', key ) }
				/>
			}
		/>
	);
};

export default memo( Inspector );
