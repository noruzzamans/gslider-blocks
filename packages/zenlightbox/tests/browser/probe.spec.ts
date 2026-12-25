import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';

// For the first look only: prints what an engine does, and fails nowhere.

const say = ( name: string, value: unknown ) =>
	console.log(
		`PROBE ${ test.info().project.name } ${ name }`,
		JSON.stringify( value )
	);

const active = ( page: Page ) =>
	page.evaluate( () => {
		const node = document.activeElement;
		return node
			? `${ node.localName }.${ node.className }`.slice( 0, 60 )
			: null;
	} );

test( 'media, fullscreen, video, policies', async ( { page } ) => {
	await page.goto( '/demo/index.html' );
	const query = ( text: string ) =>
		page.evaluate( ( q ) => matchMedia( q ).matches, text );
	await page.emulateMedia( {
		reducedMotion: 'reduce',
		forcedColors: 'active',
	} );
	say( 'reduced motion', await query( '(prefers-reduced-motion: reduce)' ) );
	say( 'forced colours', await query( '(forced-colors: active)' ) );
	await page.emulateMedia( { reducedMotion: null, forcedColors: null } );
	say(
		'facts',
		await page.evaluate( () => ( {
			fullscreen: document.fullscreenEnabled,
			ratio: devicePixelRatio,
			scrollbar: innerWidth - document.documentElement.clientWidth,
			webm: document
				.createElement( 'video' )
				.canPlayType( 'video/webm; codecs="vp8"' ),
			mp4: document
				.createElement( 'video' )
				.canPlayType( 'video/mp4; codecs="avc1.42E01E"' ),
			trustedTypes: 'trustedTypes' in window,
		} ) )
	);
	await page.route( '**/probe-policy', ( route ) =>
		route.fulfill( {
			contentType: 'text/html',
			headers: {
				'Content-Security-Policy': "require-trusted-types-for 'script'",
			},
			body: '<!DOCTYPE html><p>',
		} )
	);
	await page.goto( '/probe-policy' );
	say(
		'innerHTML under require-trusted-types-for',
		await page.evaluate( () => {
			try {
				document.body.innerHTML = '<b>x</b>';
				return 'allowed';
			} catch ( error ) {
				return String( error );
			}
		} )
	);
} );

for ( const width of [ 1280, 390 ] ) {
	test( `wheel at ${ width }`, async ( { page } ) => {
		await page.setViewportSize( { width, height: 800 } );
		await page.goto( '/demo/index.html' );
		await page.evaluate( () =>
			addEventListener( 'wheel', ( event ) => {
				( window as unknown as { seen: unknown } ).seen = [
					event.deltaY,
					event.cancelable,
				];
			} )
		);
		await page.mouse.move( 200, 400 );
		await page.mouse.wheel( 0, 300 );
		await page.waitForTimeout( 400 );
		say(
			`wheel ${ width }`,
			await page.evaluate(
				() => ( window as unknown as { seen: unknown } ).seen ?? null
			)
		);
	} );
}

test( 'Shift and Tab from a dialog, without and with the library', async ( {
	page,
} ) => {
	await page.goto( '/demo/index.html' );
	await page.evaluate( () => {
		const dialog = document.createElement( 'dialog' );
		dialog.className = 'plain';
		dialog.autofocus = true;
		dialog.innerHTML =
			'<button class="one">1</button><button class="two">2</button>';
		document.body.append( dialog );
		dialog.showModal();
	} );
	const walk = async ( key: string, count: number ) => {
		const seen = [ await active( page ) ];
		for ( let step = 0; step < count; step++ ) {
			await page.keyboard.press( key );
			seen.push( await active( page ) );
		}
		return seen;
	};
	say( 'plain back from the dialog', await walk( 'Shift+Tab', 4 ) );
	await page.evaluate( () =>
		document.querySelector< HTMLElement >( '.plain .two' )!.focus()
	);
	say( 'plain back from the last button', await walk( 'Shift+Tab', 4 ) );
	await page.evaluate( () => document.querySelector( '.plain' )!.remove() );
	await page.evaluate( () => {
		window.ZenLightbox.createLightbox( {
			items: [
				{ src: '/tests/fixtures/grid-1.png' },
				{ src: '/tests/fixtures/grid-2.png' },
			],
		} ).open();
	} );
	await expect( page.locator( '.zenlightbox.is-open' ) ).toBeVisible();
	say( 'library back from the dialog', await walk( 'Shift+Tab', 4 ) );
	await page.locator( '.zenlightbox-arrow--next' ).focus();
	say( 'library back from an arrow', await walk( 'Shift+Tab', 4 ) );
	say( 'library on', await walk( 'Tab', 6 ) );
} );

test( 'focus after its button went away, without the library', async ( {
	page,
} ) => {
	await page.goto( '/demo/index.html' );
	await page.evaluate( () => {
		const log: string[] = [];
		Object.assign( window, { log } );
		for ( const type of [ 'focusout', 'blur' ] ) {
			addEventListener(
				type,
				( { target } ) =>
					log.push(
						`${ type } ${
							( target as Element ).className ?? 'window'
						}`
					),
				true
			);
		}
		const dialog = document.createElement( 'dialog' );
		dialog.innerHTML = '<button class="one">1</button>';
		document.body.append( dialog );
		dialog.showModal();
		dialog.querySelector< HTMLElement >( '.one' )!.focus();
		log.length = 0;
		dialog.querySelector( '.one' )!.remove();
	} );
	await page.waitForTimeout( 300 );
	say(
		'events of a removed button',
		await page.evaluate(
			() => ( window as unknown as { log: string[] } ).log
		)
	);
	say( 'focus then', await active( page ) );
} );

test( 'a press beside the image, by time and place', async ( { page } ) => {
	for ( const [ x, y ] of [
		[ 30, 700 ],
		[ 640, 890 ],
	] as const ) {
		for ( const wait of [ 0, 700 ] ) {
			await page.goto( '/demo/index.html' );
			await page.evaluate( () => {
				window.ZenLightbox.createLightbox( {
					items: [
						{ src: '/tests/fixtures/grid-1.png' },
						{ src: '/tests/fixtures/grid-2.png' },
					],
				} ).open();
			} );
			await expect( page.locator( '.is-current.is-loaded' ) ).toHaveCount(
				1
			);
			await page.locator( '.is-current img' ).click();
			await page.waitForTimeout( wait );
			const before = await page.evaluate(
				( [ left, top ] ) => [
					document.querySelector( '.zenlightbox' )?.className,
					document.elementFromPoint( left, top )?.className,
				],
				[ x, y ] as const
			);
			await page.mouse.click( x, y );
			await page.waitForTimeout( 700 );
			say( `press ${ x } ${ y } after ${ wait }`, [
				before,
				await page.locator( 'dialog.zenlightbox' ).count(),
			] );
		}
	}
} );
