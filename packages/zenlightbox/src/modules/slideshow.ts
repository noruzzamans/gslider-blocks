import { MIN_SLIDESHOW_INTERVAL } from '../core/constants.js';
import { drawIcon, type Icons } from '../core/icons.js';
import type { ZenLightboxModule } from '../core/module.js';

/** What uses Space itself, or is a place to type. */
const OWN_SPACE =
	'button, a, summary, input, select, textarea, [contenteditable], video, audio, iframe, [tabindex="0"], .zenlightbox-no-drag';

/** Asks the prototype: a form named `hidden` hides the member of `document`. */
const isHidden = () =>
	Reflect.get( Document.prototype, 'hidden', document ) === true;

/** Whether a key is meant for something inside the dialog, or for the browser. */
function isTaken( event: KeyboardEvent ) {
	const path = event.composedPath();
	return (
		event.defaultPrevented ||
		event.altKey ||
		event.ctrlKey ||
		event.metaKey ||
		event.shiftKey ||
		// What the page has around the dialog does not count.
		path
			.slice( 0, path.indexOf( event.currentTarget! ) )
			.some(
				( node ) => node instanceof Element && node.matches( OWN_SPACE )
			)
	);
}

/**
 * A button that shows one item after the other. Nothing moves before the visitor
 * presses it.
 */
export const slideshow: ZenLightboxModule = Object.freeze( {
	name: 'slideshow',
	options: Object.freeze( {
		slideshow: { type: 'boolean', default: false },
		slideshowInterval: {
			type: 'number',
			default: 4000,
			min: MIN_SLIDESHOW_INTERVAL,
			max: 60000,
		},
	} ),
	setup( {
		addButton,
		emit,
		getSlide,
		label,
		lightbox,
		navigate,
		on,
		onKey,
		options,
		provide,
		setState,
		signal,
	} ) {
		let isPlaying = false;
		/** Whether a `change` waits for its `settle`. */
		let isMoving = false;
		/** The only one. */
		let timer: ReturnType< typeof setTimeout > | undefined;

		const isSingle = () => lightbox.items.length < 2;
		/** Whether nothing comes after the current item. */
		const isAtEnd = () =>
			isSingle() ||
			( ! options.loop && lightbox.index === lightbox.items.length - 1 );

		/**
		 * Starts the full interval of the current item, once it can be seen. What
		 * is missing for that calls this again when it comes.
		 */
		function count() {
			clearTimeout( timer );
			if (
				isPlaying &&
				! isMoving &&
				! isHidden() &&
				! getSlide( lightbox.index )?.holder.classList.contains(
					'is-loading'
				)
			) {
				timer = setTimeout( () => {
					navigate( 'next', 'slideshow' );
					// An engine may drop the move. Then there is no `settle`.
					count();
				}, options.slideshowInterval as number );
			}
		}

		const describe = () => {
			const isOn = isPlaying;
			return {
				label: label( isOn ? 'pauseSlideshow' : 'playSlideshow' ),
				icon: drawIcon(
					isOn ? 'pause' : 'play',
					options.icons as Icons
				),
			};
		};
		const button = addButton( {
			id: 'slideshow',
			...describe(),
			onClick: () => void toggle(),
		} );

		/** Returns whether the state changed. */
		function toggle( force?: unknown ) {
			const isWanted = typeof force === 'boolean' ? force : ! isPlaying;
			if ( isWanted === isPlaying || ( isWanted && isSingle() ) ) {
				return false;
			}
			isPlaying = isWanted;
			const { label: name, icon } = describe();
			button.setLabel( name );
			button.setIcon( icon );
			setState( 'playing', isPlaying );
			count();
			emit( 'slideshow', { playing: isPlaying } );
			// A listener may have stopped it.
			if ( isWanted && isPlaying && isAtEnd() ) {
				navigate( 0, 'slideshow' );
			}
			return true;
		}
		provide( 'toggleSlideshow', toggle );

		on( 'change', () => {
			isMoving = true;
			count();
		} );
		on( 'settle', () => {
			isMoving = false;
			if ( isAtEnd() ) {
				toggle( false );
			}
			count();
		} );
		for ( const type of [ 'load', 'error' ] as const ) {
			on( type, ( { detail } ) => {
				if ( detail.index === lightbox.index ) {
					count();
				}
			} );
		}
		// Nobody looks at a hidden tab. The item has its full time afterwards.
		EventTarget.prototype.addEventListener.call(
			document,
			'visibilitychange',
			count,
			{ signal }
		);

		onKey( ( event ) => {
			if (
				event.key !== ' ' ||
				options.shortcuts === false ||
				isTaken( event )
			) {
				return false;
			}
			event.preventDefault();
			// Once for a key that stays down.
			if ( ! event.repeat ) {
				toggle();
			}
			return true;
		} );

		return () => void toggle( false );
	},
} satisfies ZenLightboxModule );
