const { createLightbox, version } = window.ZenLightbox;

document.getElementById( 'version' ).textContent = version;

const items = [ 1, 2, 3, 4 ].map( ( number ) => ( {
	src: `/tests/fixtures/grid-${ number }.png`,
	alt: `Grid ${ number }`,
} ) );

for ( const [ id, labels ] of [
	[ 'open', {} ],
	[ 'open-rtl', { dialog: 'عارض الوسائط', close: 'إغلاق' } ],
] ) {
	const lightbox = createLightbox( { items, labels } );
	const opener = document.getElementById( id );
	opener.addEventListener( 'click', () => lightbox.open( 0, { opener } ) );
}
