/* eslint-disable no-console */
/**
 * Writes the icon library the block bundles print custom arrows and the quote
 * icon from. Only what is drawn is kept: names, sizes and paths.
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const packageDir = path.resolve(
	path.dirname( fileURLToPath( import.meta.url ) ),
	'..'
);
const library = JSON.parse(
	fs.readFileSync(
		path.join( packageDir, '../../assets/icon-library/font-awesome.json' ),
		'utf8'
	)
);

const icons = {};
for ( const [ name, icon ] of Object.entries( library ) ) {
	const shape = icon.svg?.brands || icon.svg?.solid;
	if ( shape?.path ) {
		const { width, height, path: drawing } = shape;
		icons[ name ] = { svg: { solid: { width, height, path: drawing } } };
	}
}

const outDir = path.join( packageDir, 'dist/core' );
fs.mkdirSync( outDir, { recursive: true } );
fs.writeFileSync(
	path.join( outDir, 'icons.json' ),
	`${ JSON.stringify( icons ) }\n`
);
console.error( `bundled icons: ${ Object.keys( icons ).length }` );
