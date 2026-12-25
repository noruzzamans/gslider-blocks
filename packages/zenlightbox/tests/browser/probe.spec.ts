import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';

// For the first look only: prints what an engine does, and fails nowhere.

const say = ( name: string, value: unknown ) =>
	console.log(
		`PROBE ${ test.info().project.name } ${ name }`,
		JSON.stringify( value )
	);
const open = async ( page: Page, options = '{}' ) => {
	await page.evaluate( ( given ) => {
		const lightbox = window.ZenLightbox.createLightbox( {
			items: [ 1, 2, 3 ].map( ( n ) => ( {
				src: `/tests/fixtures/grid-${ n }.png`,
			} ) ),
			...JSON.parse( given ),
		} );
		Object.assign( window, { lightbox } );
		lightbox.open();
	}, options );
	await expect(
		page.locator( '.is-open .is-current.is-loaded' )
	).toHaveCount( 1 );
};
test.beforeEach( ( { page } ) => page.goto( '/demo/index.html' ) );

test( 'what a plain dialog does with a button that is lost', async ( {
	page,
} ) => {
	for ( const way of [
		'remove',
		'disabled',
		'hidden',
		'visibility',
		'inert',
	] ) {
		say(
			`lost by ${ way }`,
			await page.evaluate( async ( how ) => {
				const dialog = document.createElement( 'dialog' );
				dialog.innerHTML = '<button>1</button><button>2</button>';
				document.body.append( dialog );
				dialog.showModal();
				const button = dialog.querySelectorAll( 'button' )[ 1 ]!;
				button.focus();
				const log: string[] = [];
				dialog.addEventListener( 'focusout', () =>
					log.push( 'focusout' )
				);
				if ( how === 'remove' ) {
					button.remove();
				} else if ( how === 'visibility' ) {
					button.style.visibility = 'hidden';
				} else {
					button.setAttribute( how, '' );
				}
				const name = () =>
					log.push( document.activeElement?.localName ?? 'null' );
				name();
				await new Promise( ( done ) => setTimeout( done, 300 ) );
				name();
				dialog.remove();
				return log;
			}, way )
		);
	}
} );

for ( const wait of [ -1, 0, 50, 400 ] ) {
	test( `the wish, ${ wait }`, async ( { page } ) => {
		await page.setViewportSize( { width: 640, height: 600 } );
		await page.addStyleTag( {
			content: `@keyframes page-out { to { opacity: 0.5 } }
				.zenlightbox :is(.is-entering, .is-leaving),
				.zenlightbox.is-closing { animation: page-out 1s }`,
		} );
		await open( page );
		await page.emulateMedia( { reducedMotion: 'reduce' } );
		if ( wait >= 0 ) {
			await page.waitForTimeout( wait );
		}
		say(
			`the wish, ${ wait } ms later`,
			await page.evaluate( async () => {
				const { lightbox } = window as unknown as {
					lightbox: {
						on: ( n: string, f: ( v: unknown ) => void ) => void;
						next: () => void;
					};
				};
				const list = () =>
					document
						.querySelector( 'dialog' )!
						.getAnimations( { subtree: true } )
						.map( ( one ) => [
							( one as CSSTransition ).transitionProperty ??
								( one as CSSAnimation ).animationName,
							(
								( one.effect as KeyframeEffect )
									.target as Element
							 ).className,
							one.effect!.getTiming().duration,
							one.playState,
							one.currentTime,
						] );
				const before = list();
				const changed = new Promise( ( done ) =>
					lightbox.on( 'change', done )
				);
				lightbox.next();
				await changed;
				const at = list();
				await new Promise( ( done ) => setTimeout( done, 100 ) );
				return {
					reduced: matchMedia( '(prefers-reduced-motion: reduce)' )
						.matches,
					before,
					at,
					later: list(),
				};
			} )
		);
	} );
}

test( 'a press beside while the zoom runs', async ( { page } ) => {
	for ( let round = 0; round < 3; round++ ) {
		await page.reload();
		await page.evaluate( () => {
			const log: unknown[] = [];
			Object.assign( window, { log } );
			for ( const type of [ 'pointerdown', 'pointerup', 'click' ] ) {
				addEventListener(
					type,
					( event ) => {
						const { clientX, detail, target, timeStamp } =
							event as MouseEvent;
						log.push( [
							type,
							clientX,
							detail,
							( target as Element ).className.slice( 0, 24 ),
							Math.round( timeStamp ),
							Math.round(
								document
									.querySelector(
										'.is-current .zenlightbox-media'
									)
									?.getBoundingClientRect().x ?? -1
							),
						] );
					},
					true
				);
			}
		} );
		await open( page );
		await page.locator( '[data-zenlightbox-index="0"] img' ).click();
		await page.mouse.click( 30, 700 );
		await page.waitForTimeout( 700 );
		say( `press ${ round }`, [
			await page.evaluate(
				() => ( window as unknown as { log: unknown[] } ).log
			),
			await page.locator( 'dialog.zenlightbox' ).count(),
		] );
	}
} );

test( 'the middle of a zoomed image and of a plain box', async ( { page } ) => {
	await page.setViewportSize( { width: 640, height: 480 } );
	await page.emulateMedia( { reducedMotion: 'reduce' } );
	await open( page );
	say(
		'the middle',
		await page.evaluate( () => {
			const media = document.querySelector< HTMLElement >(
				'.is-current .zenlightbox-media'
			)!;
			const read = ( node: Element ) => {
				const { x, y, width, height } = node.getBoundingClientRect();
				return [ x, y, width, height, x + width / 2, y + height / 2 ];
			};
			const before = read( media );
			(
				window as unknown as {
					lightbox: { zoomTo: ( to: number ) => void };
				}
			 ).lightbox.zoomTo( 2 );
			const { transform, translate, scale, transformOrigin } =
				getComputedStyle( media );
			const after = read( media );
			const plain = [ 'matrix(2, 0, 0, 2, 0, 0)', transform ].map(
				( value ) => {
					const box = document.createElement( 'div' );
					const style = getComputedStyle( media );
					box.style.cssText = `position:fixed;margin:0;left:${ before[ 0 ] }px;top:${ before[ 1 ] }px;width:${ style.width };height:${ style.height }`;
					document.querySelector( 'dialog' )!.append( box );
					const still = read( box );
					box.style.transform = value;
					const moved = read( box );
					box.remove();
					return [ value, still, moved ];
				}
			);
			return {
				transform,
				translate,
				scale,
				transformOrigin,
				size: [
					getComputedStyle( media ).width,
					getComputedStyle( media ).height,
				],
				before,
				after,
				plain,
			};
		} )
	);
} );
