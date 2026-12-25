/**
 * Copies the built files of `packages/zenlightbox` to `assets/`, where a
 * release ships them. Nothing else writes the copies.
 *
 *     node scripts/sync-zenlightbox.mjs          copies both files
 *     node scripts/sync-zenlightbox.mjs --check  only compares, exits 1 on a difference
 *
 * It does not build. `npm run zenlightbox:sync` builds first.
 */
/* eslint-disable no-console */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const ROOT = path.resolve(
	path.dirname( fileURLToPath( import.meta.url ) ),
	'..'
);

/** Built file and its copy. */
const FILES = [
	[
		'packages/zenlightbox/dist/zenlightbox.min.js',
		'assets/js/zenlightbox.min.js',
	],
	[
		'packages/zenlightbox/dist/zenlightbox.min.css',
		'assets/css/zenlightbox.min.css',
	],
];

const fail = ( ...lines ) => {
	console.error( lines.join( '\n' ) );
	process.exit( 1 );
};

const options = process.argv.slice( 2 );
const unknown = options.filter( ( option ) => option !== '--check' );
if ( unknown.length ) {
	fail(
		`Unknown option: ${ unknown.join( ' ' ) }. The only one is --check.`
	);
}

const notBuilt = FILES.filter(
	( [ built ] ) => ! existsSync( path.join( ROOT, built ) )
);
if ( notBuilt.length ) {
	fail(
		...notBuilt.map( ( [ built ] ) => `${ built } is missing.` ),
		'Build the package first: npm run zenlightbox:build'
	);
}

if ( options.includes( '--check' ) ) {
	const problems = FILES.flatMap( ( [ built, copy ] ) => {
		const file = path.join( ROOT, copy );
		if ( ! existsSync( file ) ) {
			return [ `${ copy } is missing.` ];
		}
		return readFileSync( file ).equals(
			readFileSync( path.join( ROOT, built ) )
		)
			? []
			: [ `${ copy } differs from ${ built }.` ];
	} );
	if ( problems.length ) {
		fail(
			...problems,
			'Run "npm run zenlightbox:sync" and commit the two copies.'
		);
	}
	console.log( 'The copies in assets/ are the built files.' );
} else {
	for ( const [ built, copy ] of FILES ) {
		const file = path.join( ROOT, copy );
		mkdirSync( path.dirname( file ), { recursive: true } );
		writeFileSync( file, readFileSync( path.join( ROOT, built ) ) );
		console.log( `${ built } -> ${ copy }` );
	}
}
