import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';

// For the first look only: prints what an engine does, and fails nowhere.

const say = ( name: string, value: unknown ) =>
	console.log(
		`PROBE ${ test.info().project.name } ${ name }`,
		JSON.stringify( value )
	);
const read = ( page: Page ) =>
	page.evaluate( () =>
		( window as unknown as { log: unknown[] } ).log.splice( 0 )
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

test.beforeEach( async ( { page } ) => {
	await page.goto( '/demo/index.html' );
	await page.evaluate( () => {
		const log: unknown[] = [];
		Object.assign( window, { log } );
		addEventListener( 'error', ( event ) =>
			log.push( [ 'error', event.message ] )
		);
	} );
} );

test( 'press', async ( { page } ) => {
	for ( const wait of [ 0, 200, 900 ] ) {
		for ( const isPlain of [ false, true ] ) {
			await page.reload();
			await page.evaluate( () => {
				const log: unknown[] = [];
				Object.assign( window, { log } );
				for ( const type of [
					'pointerdown',
					'pointerup',
					'pointercancel',
					'click',
				] ) {
					addEventListener(
						type,
						( event ) => {
							const { clientX, detail, target } =
								event as MouseEvent;
							log.push( [
								type,
								clientX,
								detail,
								( target as Element ).className,
							] );
						},
						true
					);
				}
			} );
			if ( ! isPlain ) {
				await open( page, '{"zoom":false}' );
			}
			await page.mouse.click( 640, 400 );
			await page.waitForTimeout( wait );
			await page.mouse.click( 30, 700 );
			await page.waitForTimeout( 700 );
			say( `press ${ isPlain ? 'plain' : 'library' } ${ wait }`, [
				await read( page ),
				await page.locator( 'dialog.zenlightbox' ).count(),
			] );
		}
	}
} );

test( 'keys after the button with focus went away', async ( { page } ) => {
	for ( const way of [ 'remove', 'blur' ] ) {
		await page.reload();
		await open( page );
		const index = () =>
			page
				.locator( '.is-current' )
				.getAttribute( 'data-zenlightbox-index' );
		await page.locator( '.zenlightbox-close' ).focus();
		await page
			.locator( '.zenlightbox-close' )
			.evaluate(
				( node, how ) => ( node as HTMLElement )[ how as 'remove' ](),
				way
			);
		await page.waitForTimeout( 300 );
		await page.keyboard.press( 'ArrowRight' );
		await page.waitForTimeout( 700 );
		const after = await index();
		await page.keyboard.press( 'Escape' );
		await page.waitForTimeout( 900 );
		say( `${ way }: index after the arrow, dialogs after Escape`, [
			after,
			await page.locator( 'dialog.zenlightbox' ).count(),
		] );
	}
} );

test( 'size of the stage and errors', async ( { page } ) => {
	await open( page );
	await page
		.locator( '.zenlightbox-stage' )
		.evaluate( ( stage: HTMLElement ) => {
			stage.style.inlineSize = '1000px';
		} );
	await page.waitForTimeout( 500 );
	say( 'size alone', await read( page ) );
	await page.setViewportSize( { width: 900, height: 700 } );
	await page.waitForTimeout( 500 );
	say( 'size of the window', await read( page ) );
	await page
		.locator( '.zenlightbox-stage' )
		.evaluate( ( stage: HTMLElement ) => {
			new ResizeObserver( () =>
				requestAnimationFrame( () =>
					(
						window as unknown as { lightbox: { next: () => void } }
					 ).lightbox.next()
				)
			).observe( stage );
			stage.style.inlineSize = '700px';
		} );
	await page.waitForTimeout( 700 );
	say( 'size and a move in the next frame', await read( page ) );
} );

test( 'a change of the wish', async ( { page } ) => {
	await open( page );
	await page.emulateMedia( { reducedMotion: 'reduce' } );
	for ( const wait of [ 0, 400 ] ) {
		await page.waitForTimeout( wait );
		say(
			`animations of a move, ${ wait } ms after`,
			await page.evaluate( async () => {
				const { lightbox } = window as unknown as {
					lightbox: {
						on: ( n: string, f: ( v: unknown ) => void ) => void;
						next: () => void;
					};
				};
				const changed = new Promise( ( done ) =>
					lightbox.on( 'change', done )
				);
				lightbox.next();
				await changed;
				return document
					.querySelector( 'dialog' )!
					.getAnimations( { subtree: true } )
					.map( ( one ) => [
						( one as CSSTransition ).transitionProperty,
						( ( one.effect as KeyframeEffect ).target as Element )
							.className,
						one.effect!.getTiming().duration,
					] );
			} )
		);
	}
} );

test( 'plain elements', async ( { page } ) => {
	await page.evaluate( () => {
		const box = document.createElement( 'dialog' );
		box.innerHTML =
			'<div id="tall" tabindex="0" style="width:300px;height:500px;overflow:auto"><p style="height:3000px">x</p></div><input id="field" value="ab"><button id="face" style="border:1px solid rgb(1 2 3 / .5);background:rgb(4 5 6 / .5);color:#fff">b</button>';
		document.body.append( box );
		box.showModal();
	} );
	const tall = page.locator( '#tall' );
	for ( const wait of [ 0, 1000 ] ) {
		await tall.evaluate( ( node ) => ( node.scrollTop = 0 ) );
		await tall.focus();
		await page.keyboard.press( 'End' );
		await expect
			.poll( () => tall.evaluate( ( node ) => node.scrollTop ) )
			.toBeGreaterThan( 2000 );
		await page.waitForTimeout( wait );
		await tall.hover();
		await page.mouse.wheel( 0, -5000 );
		await page.waitForTimeout( 1200 );
		say(
			`plain wheel ${ wait } ms after End`,
			await tall.evaluate( ( node ) => node.scrollTop )
		);
	}
	await page.locator( '#field' ).focus();
	say(
		'caret after focus()',
		await page
			.locator( '#field' )
			.evaluate( ( node ) => ( node as HTMLInputElement ).selectionStart )
	);
	await page.emulateMedia( { forcedColors: 'active' } );
	say(
		'plain button under forced colours',
		await page.locator( '#face' ).evaluate( ( node ) => {
			const { color, backgroundColor, borderTopColor } =
				getComputedStyle( node );
			return [ color, backgroundColor, borderTopColor ];
		} )
	);
} );

test( 'plain body that scrolls', async ( { page } ) => {
	await page.addStyleTag( {
		content:
			'html, body { height: 100% } body { overflow: auto; content-visibility: auto }',
	} );
	say(
		'scrollTop of the body, at once and after 300 ms',
		await page.evaluate( async () => {
			const top = () => [
				scrollY,
				document.body.scrollTop,
				document.body.scrollHeight,
				document.body.clientHeight,
			];
			document.body.scrollTop = 400;
			const first = top();
			await new Promise( ( done ) => setTimeout( done, 300 ) );
			return [ first, top() ];
		} )
	);
} );

test( 'plain video', async ( { page } ) => {
	const files: string[] = [];
	page.on( 'request', ( request ) =>
		files.push( `${ request.url().split( '/' ).pop() }` )
	);
	for ( const preload of [ 'none', 'metadata' ] as const ) {
		files.length = 0;
		await page.evaluate( ( value ) => {
			document.querySelector( '#film' )?.remove();
			const video = document.createElement( 'video' );
			video.id = 'film';
			video.controls = true;
			video.preload = value;
			video.poster = '/tests/fixtures/grid-1.png';
			const track = document.createElement( 'track' );
			track.kind = 'captions';
			track.srclang = 'en';
			track.default = true;
			track.src = '/tests/fixtures/captions.vtt';
			video.append( track );
			video.src = '/tests/fixtures/clip.webm';
			document.body.prepend( video );
		}, preload );
		await page.waitForTimeout( 800 );
		const film = page.locator( '#film' );
		const facts = () =>
			film.evaluate( ( node ) => {
				const video = node as HTMLVideoElement;
				return {
					tabIndex: video.tabIndex,
					mode: video.textTracks[ 0 ]?.mode,
					cues: video.textTracks[ 0 ]?.cues?.length,
					paused: video.paused,
					active: document.activeElement === video,
				};
			} );
		say( `video ${ preload }: files`, files );
		await film.focus();
		say( `video ${ preload }: before`, await facts() );
		await page.keyboard.press( 'Space' );
		await page.waitForTimeout( 500 );
		say( `video ${ preload }: after Space`, await facts() );
	}
} );
