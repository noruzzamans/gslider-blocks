/** A module of the page in a real dialog. */
import type {} from '../../src/global.js';
import { expect, test } from './helpers/base.js';

test( 'a region is there while open and nowhere after', async ( { page } ) => {
	await page.goto( '/demo/index.html' );
	const seen = await page.evaluate( async () => {
		const counts: number[][] = [];
		const count = ( selector: string ) =>
			document.querySelectorAll( selector ).length;
		const lightbox = window.ZenLightbox.createLightbox( {
			items: [ { src: '/tests/fixtures/grid-1.png' } ],
			modules: [
				{
					name: 'probe',
					options: { probe: { type: 'boolean', default: true } },
					setup( { addRegion, setState } ) {
						const region = document.createElement( 'div' );
						region.className = 'zenlightbox-probe';
						region.textContent = 'A region';
						addRegion( 'caption', region );
						setState( 'caption', true );
					},
				},
			],
		} );
		for ( let round = 0; round < 20; round++ ) {
			lightbox.open();
			const open = count(
				'dialog[open].has-caption > .zenlightbox-wrapper > .zenlightbox-probe'
			);
			const closed = new Promise( ( done ) => {
				lightbox.on( 'close', done );
			} );
			lightbox.close();
			await closed;
			counts.push( [ open, count( '[class*="zenlightbox"]' ) ] );
		}
		return counts;
	} );
	expect( seen ).toEqual( Array( 20 ).fill( [ 1, 0 ] ) );
} );
