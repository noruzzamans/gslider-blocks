/**
 * The blocks in the block editor.
 */
const { test, expect } = require( '../slider' );

// One after another: a site that serves two editors at once is slower than one
// that serves them in turn. In CI the workflow sees to that, with one worker, so
// that it can split the file over two machines.
if ( ! process.env.CI ) {
	test.describe.configure( { mode: 'default' } );
}

/** Name of every block a user can insert. */
const BLOCKS = [
	'base',
	'flexi-content',
	'image-slider',
	'logo-carousel',
	'news-ticker',
	'post-carousel',
	'product-carousel',
	'testimonial',
];

const openEditor = async ( page, path ) => {
	// The styles of WooCommerce's own blocks are some 1,400 requests. While
	// they fill the queue, the browser drops others, a save among them.
	await page.route(
		/\/woocommerce\/assets\/client\/blocks\/.*\.css/,
		( route ) => route.fulfill( { contentType: 'text/css', body: '' } )
	);
	await page.goto(
		`/wp-login.php?redirect_to=${ encodeURIComponent( path ) }`
	);
	// The user that tests/e2e/site/seed.php adds.
	await page.locator( '#user_login' ).fill( 'e2e' );
	await page.locator( '#user_pass' ).fill( 'e2e-local-only' );
	await page.locator( '#wp-submit' ).click();
	await editorReady( page );
};

const editorReady = async ( page ) => {
	await page.waitForFunction(
		() =>
			window.wp?.data
				?.select( 'core/editor' )
				?.__unstableIsEditorReady?.() &&
			window.wp.blocks.getBlockType( 'gslider-blocks/base' )
	);
	await page.evaluate( () =>
		window.wp.data
			.dispatch( 'core/preferences' )
			.set( 'core/edit-post', 'welcomeGuide', false )
	);
};

for ( const block of BLOCKS ) {
	test( `${ block } can be added, saved and opened again`, async ( {
		page,
	} ) => {
		await openEditor( page, '/wp-admin/post-new.php?post_type=page' );

		await page.evaluate( ( name ) => {
			const { createBlock } = window.wp.blocks;
			window.wp.data
				.dispatch( 'core/block-editor' )
				.insertBlock( createBlock( `gslider-blocks/${ name }` ) );
		}, block );

		const canvas = page.frameLocator( 'iframe[name="editor-canvas"]' );
		const inCanvas = canvas.locator(
			`[data-type="gslider-blocks/${ block }"]`
		);
		const warning = canvas.locator( '.block-editor-warning' );
		await expect( inCanvas ).toBeVisible();
		await expect( warning ).toHaveCount( 0 );

		const { id, error } = await page.evaluate( async () => {
			const { dispatch, select } = window.wp.data;
			dispatch( 'core/editor' ).editPost( {
				title: 'New slider',
				status: 'publish',
			} );
			await dispatch( 'core/editor' ).savePost();
			const postId = select( 'core/editor' ).getCurrentPostId();
			return {
				id: postId,
				error: select( 'core' ).getLastEntitySaveError(
					'postType',
					'page',
					postId
				)?.message,
			};
		} );
		expect( error, 'the page is saved' ).toBeUndefined();

		await page.goto( `/wp-admin/post.php?post=${ id }&action=edit` );
		await editorReady( page );
		await expect( inCanvas ).toBeVisible();
		await expect( warning ).toHaveCount( 0 );
	} );
}

test( 'saved sliders and patterns are still valid', async ( { page } ) => {
	await openEditor( page, '/wp-admin/post-new.php?post_type=page' );

	const { checked, invalid } = await page.evaluate( async () => {
		const pages = await window.wp.apiFetch( {
			path: '/wp/v2/pages?per_page=100&context=edit&_fields=slug,content',
		} );
		const flatten = ( blocks ) =>
			blocks.flatMap( ( block ) => [
				block,
				...flatten( block.innerBlocks ),
			] );
		const result = { checked: 0, invalid: [] };
		for ( const { slug, content } of pages ) {
			for ( const block of flatten(
				window.wp.blocks.parse( content.raw )
			) ) {
				if ( block.name?.startsWith( 'gslider-blocks/' ) ) {
					result.checked++;
				}
				if ( ! block.isValid ) {
					result.invalid.push( `${ slug }: ${ block.name }` );
				}
			}
		}
		return result;
	} );

	expect( invalid ).toEqual( [] );
	expect( checked ).toBeGreaterThan( 30 );
} );
