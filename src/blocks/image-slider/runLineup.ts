/* eslint-disable import/no-unresolved */
/**
 * The effect Lineup, on the page and in the editor.
 *
 * Swiper counts the slides, moves with the finger and loops. Its row stays where
 * it is. Here each slide is set on the line and cut to its size, so it opens like
 * a window while it comes to the front. _lineup.scss draws the rest.
 */
import { BEHIND } from '@Carousel/focusHold';
import type { Swiper, SwiperOptions } from 'swiper/types';
import announceEnd from './announceEnd';
import {
	LINEUP,
	LINEUP_CLASS,
	lineupFront,
	lineupPlace,
	nearestPlace,
} from './lineup';

/** It has the rounded corners of the settings. */
const BOX = '.gslider-image-slider-content-wrapper';
const PROPERTIES = [ '--gslider-lineup-cut', '--gslider-lineup-shift' ];

const percent = ( part: number ) => `${ ( part * 100 ).toFixed( 3 ) }%`;

/**
 * The settings of a slider that stands on a line. They are not saved.
 *
 * @param settings Swiper settings.
 * @return The same object for any other slider.
 */
export const withRunningLineup = < Settings extends SwiperOptions >(
	settings: Settings
): Settings =>
	( settings.effect as string | undefined ) === LINEUP
		? {
				...settings,
				effect: 'slide',
				// So that each slide has a place of its own, also the last one.
				centeredSlides: true,
				virtualTranslate: true,
				slideToClickedSlide: true,
				maxBackfaceHiddenSlides: 0,
		  }
		: settings;

/**
 * Stand the slides on the line and move them with the Swiper. Call it right after
 * the Swiper is created. It ends with the Swiper.
 *
 * @param swiper Swiper with the settings of withRunningLineup().
 */
export const bindLineup = ( swiper: Swiper ) => {
	const { el, wrapperEl } = swiper;
	if ( ! el.closest( `.${ LINEUP_CLASS }` ) || ! swiper.slides.length ) {
		return;
	}
	const view = el.ownerDocument.defaultView!;
	const places = new Map< HTMLElement, number >();
	let end = () => {};

	const draw = () => {
		const slides = Array.from( swiper.slides ) as HTMLElement[];
		const size = ( swiper.slidesSizesGrid as number[] )[ 0 ];
		if ( ! size ) {
			return;
		}
		const count = slides.length;
		const gap = Number( swiper.params.spaceBetween ) || 0;
		const step = size + gap;
		const direction = swiper.rtlTranslate ? -1 : 1;
		const width = wrapperEl.clientWidth;
		const room = width - size;
		// The place of the front in Swiper's row, which has it in the middle.
		const active = ( direction * -swiper.translate + room / 2 ) / step;
		const loops = !! swiper.params.loop;
		const front = room * lineupFront( active, count, loops );
		const box = slides[ 0 ].querySelector( BOX );
		const radius =
			( box && view.getComputedStyle( box ).borderRadius ) || '0px';

		const set = ( slide: HTMLElement, index: number, at: number ) => {
			const place = lineupPlace( at, size, gap );
			// The slide keeps its size, and its middle shows.
			const side = ( 1 - place.width ) / 2;
			const x = front + place.start - side * size - index * step;
			slide.style.transform = `translate3d(${ ( direction * x ).toFixed(
				2
			) }px, 0, 0)`;
			slide.style.setProperty(
				'--gslider-lineup-cut',
				`inset(${ percent( 1 - place.height ) } ${ percent(
					side
				) } 0% round ${ radius })`
			);
			slide.style.setProperty(
				'--gslider-lineup-shift',
				percent( ( 1 - place.height ) / 2 )
			);
		};

		const next = slides.map( ( slide, index ) => {
			const at = index - active;
			return loops ? nearestPlace( at, count ) : at;
		} );
		// One that goes on at the other end comes in from there, and does not fly
		// across the others.
		const moved = slides.filter( ( slide, index ) => {
			const jump =
				next[ index ] - ( places.get( slide ) ?? next[ index ] );
			if ( Math.abs( jump ) <= count / 2 ) {
				return false;
			}
			slide.classList.add( 'is-lineup-moved' );
			set(
				slide,
				index,
				places.get( slide )! + Math.sign( jump ) * count
			);
			return true;
		} );
		if ( moved.length ) {
			// The browser has to see them there first.
			wrapperEl.getBoundingClientRect();
			moved.forEach( ( slide ) =>
				slide.classList.remove( 'is-lineup-moved' )
			);
		}
		slides.forEach( ( slide, index ) => {
			const at = next[ index ];
			places.set( slide, at );
			set( slide, index, at );
			// Tab and screen readers get the front one alone.
			if ( Math.abs( at ) < 0.5 ) {
				slide.removeAttribute( BEHIND );
			} else {
				slide.setAttribute( BEHIND, 'near' );
			}
		} );
		// The text of the front slide goes on to the edge.
		const resting =
			room * lineupFront( Math.round( active ), count, loops );
		el.style.setProperty(
			'--gslider-lineup-text',
			`${ Math.floor( width - resting ) }px`
		);
	};

	// An older Swiper does not pass itself first.
	const setTime = ( ...args: unknown[] ) => {
		const duration = Number(
			args.find( ( value ) => typeof value === 'number' ) ?? 0
		);
		end();
		wrapperEl.style.setProperty(
			'--gslider-lineup-time',
			`${ duration }ms`
		);
		end = announceEnd( wrapperEl, duration );
	};

	draw();
	swiper.on( 'setTranslate', draw );
	swiper.on( 'loopFix', draw );
	swiper.on( 'setTransition', setTime );
	swiper.on( 'resize', draw );
	view.addEventListener( 'resize', draw );
	swiper.on( 'destroy', () => {
		end();
		view.removeEventListener( 'resize', draw );
		wrapperEl.style.removeProperty( '--gslider-lineup-time' );
		el.style.removeProperty( '--gslider-lineup-text' );
		places.forEach( ( _, slide ) => {
			slide.style.removeProperty( 'transform' );
			PROPERTIES.forEach( ( name ) =>
				slide.style.removeProperty( name )
			);
			slide.removeAttribute( BEHIND );
		} );
	} );
};
