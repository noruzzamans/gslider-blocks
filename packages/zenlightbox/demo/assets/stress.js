const { createLightbox } = window.ZenLightbox;

const grid = ( number ) => ( {
	src: `/tests/fixtures/grid-${ number }.png`,
	alt: `Grid ${ number }`,
} );
/** A file that is not there. tests/browser/stress.spec.ts answers for it. */
const source = ( name ) => ( { src: `/demo/sources/${ name }`, alt: name } );
const first = ( name ) => [ source( name ), grid( 2 ), grid( 3 ) ];

// The shortest wait that the option allows.
const loadTimeout = 1000;

/** Options of each gallery, by the text of its button. */
const galleries = {
	'never.png': { items: first( 'never.png' ), loadTimeout },
	'default.png': { items: first( 'default.png' ) },
	'slow.png': { items: first( 'slow.png' ) },
	'missing.png': { items: first( 'missing.png' ) },
	'dropped.png': { items: first( 'dropped.png' ) },
	'page.png': { items: first( 'page.png' ), loadTimeout },
	'cut.png': { items: first( 'cut.png' ), loadTimeout },
	'once.png': { items: first( 'once.png' ) },
	'second.png': { items: [ grid( 1 ), source( 'second.png' ), grid( 3 ) ] },
	'never.mp4': { items: first( 'never.mp4' ), loadTimeout },
	'missing.mp4': { items: first( 'missing.mp4' ) },
	'dropped.mp4': { items: first( 'dropped.mp4' ) },
	'thumb.png': {
		items: [
			{ ...grid( 1 ), thumb: '/demo/sources/thumb.png' },
			grid( 2 ),
			grid( 3 ),
		],
		thumbnails: true,
	},
	refused: {
		items: [
			grid( 1 ),
			{ src: 'ftp://127.0.0.1/refused.png', alt: 'Refused 1' },
			grid( 2 ),
			{ src: 'javascript:void 0', type: 'image', alt: 'Refused 2' },
			grid( 3 ),
		],
	},
};

const log = document.querySelector( '.demo-log' );
const write = ( text ) => {
	const line = document.createElement( 'li' );
	line.textContent = text;
	log.append( line );
};

for ( const [ name, options ] of Object.entries( galleries ) ) {
	const lightbox = createLightbox( {
		// So one item of three is no neighbour, and must not be asked for.
		loop: false,
		...options,
		on: {
			load: ( { detail } ) => write( `load ${ detail.index }` ),
			error: ( { detail } ) =>
				write( `error ${ detail.index } ${ detail.reason }` ),
			change: ( { detail } ) => write( `change ${ detail.index }` ),
			close: ( { detail } ) => write( `close ${ detail.index }` ),
		},
	} );
	const opener = document.createElement( 'button' );
	opener.type = 'button';
	opener.textContent = name;
	opener.addEventListener( 'click', () => {
		log.replaceChildren();
		window.lightbox = lightbox;
		lightbox.open( 0, { opener } );
	} );
	document.getElementById( 'sources' ).append( opener, ' ' );
}
