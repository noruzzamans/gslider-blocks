import { test } from '@playwright/test';

const say = ( name: string, value: unknown ) =>
	console.log(
		`PROBE ${ test.info().project.name } ${ name }`,
		JSON.stringify( value )
	);

for ( const css of [ '', 'content-visibility: auto' ] ) {
	test( `body that scrolls, ${ css }`, async ( { page } ) => {
		await page.goto( '/demo/index.html' );
		await page.addStyleTag( {
			content: `html, body { height: 100% } body { overflow: auto; ${ css } }`,
		} );
		const top = () =>
			page.evaluate( () => [
				scrollY,
				document.body.scrollTop,
				document.documentElement.scrollTop,
				document.scrollingElement?.localName,
			] );
		await page.mouse.move( 640, 450 );
		await page.mouse.wheel( 0, 400 );
		await page.waitForTimeout( 600 );
		const wheel = await top();
		await page.evaluate( () => {
			document.body.scrollTop = 300;
		} );
		const script = await top();
		await page.evaluate( () => {
			const lightbox = window.ZenLightbox.createLightbox( {
				items: [ { src: '/tests/fixtures/grid-1.png' } ],
				scrollLock: 'root',
			} );
			lightbox.open();
		} );
		await page.waitForTimeout( 500 );
		const open = await top();
		await page.keyboard.press( 'Escape' );
		await page.waitForTimeout( 600 );
		say( `scroll ${ css }`, { wheel, script, open, closed: await top() } );
	} );
}

test( 'a mouse that rests', async ( { page } ) => {
	for ( let round = 0; round < 3; round++ ) {
		await page.goto( '/demo/index.html' );
		await page.mouse.move( 640, 450 );
		say(
			`rest ${ round }`,
			await page.evaluate( async () => {
				const log: unknown[] = [];
				const start = performance.now();
				addEventListener(
					'pointerover',
					( { target } ) =>
						log.push( [
							'pointerover',
							Math.round( performance.now() - start ),
							( target as Element ).className,
						] ),
					true
				);
				const dialog = document.createElement( 'dialog' );
				dialog.style.cssText =
					'inset:0;width:100%;height:100%;max-width:none;max-height:none';
				document.body.append( dialog );
				dialog.showModal();
				for ( const wait of [ 0, 20, 50, 100, 300, 600 ] ) {
					await new Promise( ( done ) => setTimeout( done, wait ) );
					log.push( [
						Math.round( performance.now() - start ),
						dialog.matches( ':hover' ),
					] );
				}
				return log;
			} )
		);
	}
} );
