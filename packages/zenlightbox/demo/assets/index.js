const { createLightbox, version } = window.ZenLightbox;

document.getElementById( 'version' ).textContent = version;

const items = [ 1, 2, 3, 4 ].map( ( number ) => ( {
	src: `/tests/fixtures/grid-${ number }.png`,
	alt: `Grid ${ number }`,
} ) );

for ( const [ id, labels, scrollLock ] of [
	[ 'open', {} ],
	[ 'open-root', {}, 'root' ],
	[ 'open-rtl', { dialog: 'عارض الوسائط', close: 'إغلاق' } ],
] ) {
	const lightbox = createLightbox( { items, labels, scrollLock } );
	const opener = document.getElementById( id );
	opener.addEventListener( 'click', () => lightbox.open( 0, { opener } ) );
}

// Its button is gone when the lightbox closes: focus goes to the part around it.
const removed = document.getElementById( 'open-removed' );
const withFallback = createLightbox( {
	items,
	focusFallback: document.getElementById( 'fallback' ),
	on: { open: () => removed.remove() },
} );
removed.addEventListener( 'click', () =>
	withFallback.open( 0, { opener: removed } )
);

// Without a lightbox the link opens its file.
const link = document.getElementById( 'image-link' );
const fromLink = createLightbox( { items } );
link.addEventListener( 'click', ( event ) => {
	if ( fromLink.open( 0, { opener: link } ) ) {
		event.preventDefault();
	}
} );

const count = document.getElementById( 'count' );
let clicks = 0;
count.addEventListener( 'click', () => {
	clicks++;
	count.textContent = `Clicked ${ clicks } times`;
} );
