/**
 * Runs once before the tests: waits for the test site and signs in.
 */
const path = require( 'path' );
const { request } = require( '@playwright/test' );

/** The signed-in session, for the tests of the editor. One per test site. */
const SESSION = path.resolve(
	__dirname,
	`../artifacts/session-${ process.env.E2E_PORT || '9400' }.json`
);

/**
 * Waits for the last page that seed.php adds. While WordPress is still being
 * set up, the server answers with a redirect and then with the home page, which
 * Playwright takes for ready.
 *
 * @param {string} baseURL Address of the test site.
 */
const waitForSite = async ( baseURL ) => {
	const end = Date.now() + 240_000;
	while ( Date.now() < end ) {
		const response = await fetch( `${ baseURL }/ready/`, {
			redirect: 'manual',
		} );
		if ( ( await response.text() ).includes( '<title>ready ' ) ) {
			return;
		}
		await new Promise( ( done ) => setTimeout( done, 500 ) );
	}
	throw new Error( `The test site is not ready: ${ baseURL }` );
};

/**
 * Signs in as the user that seed.php adds. Once for all tests: when two of
 * them sign in at the same moment, WordPress loses one of the sessions.
 *
 * @param {string} baseURL Address of the test site.
 */
const signIn = async ( baseURL ) => {
	const context = await request.newContext( { baseURL } );
	// Sets the cookie WordPress looks for when the form is sent.
	await context.get( '/wp-login.php' );
	const response = await context.post( '/wp-login.php', {
		form: {
			log: 'e2e',
			pwd: 'e2e-local-only',
			redirect_to: '/wp-admin/profile.php',
		},
	} );
	if ( ! response.url().endsWith( '/wp-admin/profile.php' ) ) {
		throw new Error( `Could not sign in: ${ response.url() }` );
	}
	await context.storageState( { path: SESSION } );
	await context.dispose();
};

module.exports = async ( config ) => {
	const { baseURL } = config.projects[ 0 ].use;
	await waitForSite( baseURL );
	await signIn( baseURL );
};
module.exports.SESSION = SESSION;
