/**
 * Internal dependencies
 */
import { parseVideo, pauseAllEmbedVideos } from '../embedVideo';

/*
 * The same links as tests/phpunit/Carousel/EmbedVideoBuilderTest.php, so
 * the editor preview and the server read a video field the same way.
 */
describe( 'Shared video facade: parseVideo', () => {
	it.each( [
		'https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=42',
		'https://youtube.com/watch?feature=share&v=dQw4w9WgXcQ',
		'https://m.youtube.com/watch?v=dQw4w9WgXcQ',
		'https://youtu.be/dQw4w9WgXcQ?si=abc',
		'https://www.youtube.com/shorts/dQw4w9WgXcQ',
		'https://www.youtube.com/embed/dQw4w9WgXcQ',
		'https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ',
		'  https://www.youtube.com/live/dQw4w9WgXcQ  ',
	] )( 'YouTube: %s', ( link ) => {
		expect( parseVideo( link ) ).toEqual( {
			type: 'youtube',
			id: 'dQw4w9WgXcQ',
		} );
	} );

	it( 'reads Vimeo links with the hash of an unlisted video', () => {
		expect( parseVideo( 'https://vimeo.com/76979871' ) ).toEqual( {
			type: 'vimeo',
			id: '76979871',
		} );
		expect( parseVideo( 'https://vimeo.com/76979871/a1b2c3d4e5' ) ).toEqual(
			{ type: 'vimeo', id: '76979871/a1b2c3d4e5' }
		);
		expect(
			parseVideo(
				'https://player.vimeo.com/video/76979871?h=a1b2c3&badge=0'
			)
		).toEqual( { type: 'vimeo', id: '76979871/a1b2c3' } );
		expect( parseVideo( 'https://vimeo.com/channels/staffpicks' ) ).toBe(
			null
		);
	} );

	it( 'reads video files', () => {
		expect(
			parseVideo( 'https://example.org/wp-content/uploads/demo.mp4' )
		).toEqual( {
			type: 'file',
			id: 'https://example.org/wp-content/uploads/demo.mp4',
		} );
		expect( parseVideo( 'http://example.org/clip.WEBM?v=2' )?.type ).toBe(
			'file'
		);
		expect( parseVideo( 'https://example.org/photo.jpg' ) ).toBe( null );
	} );

	it.each( [
		'',
		'not a link',
		'/clip.mp4',
		'javascript:alert(1)//x.mp4',
		'ftp://example.org/clip.mp4',
		'https://example.org/page',
		'https://www.youtube.com/watch?v=short',
	] )( 'gives nothing for "%s"', ( link ) => {
		expect( parseVideo( link ) ).toBe( null );
	} );
} );

describe( 'Shared video facade: pauseAllEmbedVideos', () => {
	const slide = ( type, player ) =>
		`<div class="swiper-slide"><div class="gslider-embed-video" data-embed-type="${ type }"><img class="gslider-embed-video-poster" alt="" hidden /><button class="gslider-embed-video-play" hidden></button>${ player }</div></div>`;
	const createSwiper = ( slides, autoplay = false ) => {
		document.body.innerHTML = `<div class="swiper">${ slides }</div>`;
		const el = document.querySelector( '.swiper' );
		return {
			el,
			slides: [ ...el.querySelectorAll( '.swiper-slide' ) ],
			activeIndex: 0,
			params: { autoplay },
			autoplay: { start: jest.fn() },
		};
	};
	const READY = '<iframe data-loaded="true" data-ready="true"></iframe>';

	it( 'pauses a file and both players, also in view', () => {
		const swiper = createSwiper(
			slide( 'file', '<video></video>' ) +
				slide( 'youtube', READY ) +
				slide( 'vimeo', READY )
		);
		const pause = jest.fn();
		document.querySelector( 'video' ).pause = pause;
		const posts = [ ...document.querySelectorAll( 'iframe' ) ].map(
			( { contentWindow } ) =>
				jest
					.spyOn( contentWindow, 'postMessage' )
					.mockImplementation( () => {} )
		);
		pauseAllEmbedVideos( swiper );
		expect( pause ).toHaveBeenCalledTimes( 1 );
		expect( posts[ 0 ].mock.calls ).toEqual( [
			[
				expect.stringContaining( 'pauseVideo' ),
				'https://www.youtube-nocookie.com',
			],
		] );
		expect( posts[ 1 ].mock.calls ).toEqual( [
			[ expect.stringContaining( 'pause' ), 'https://player.vimeo.com' ],
		] );
	} );

	it( 'puts the play button back for a player that is not ready', () => {
		const swiper = createSwiper( slide( 'youtube', '<iframe></iframe>' ) );
		pauseAllEmbedVideos( swiper );
		expect( document.querySelector( 'iframe' ) ).toBe( null );
		expect( document.querySelector( 'button' ).hidden ).toBe( false );
		expect( document.querySelector( 'img' ).hidden ).toBe( false );
	} );

	it.each( [
		[ 'starts autoplay that a video stopped', true, true, 1 ],
		[ 'starts none where it is off', false, true, 0 ],
		[ 'leaves autoplay that no video stopped', true, false, 0 ],
	] )( '%s', ( name, autoplay, isStopped, times ) => {
		const swiper = createSwiper( slide( 'youtube', READY ), autoplay );
		if ( isStopped ) {
			swiper.el.dataset.embedAutoplayStopped = 'true';
		}
		pauseAllEmbedVideos( swiper );
		expect( swiper.autoplay.start ).toHaveBeenCalledTimes( times );
		expect( swiper.el.dataset.embedAutoplayStopped ).toBe( undefined );
	} );
} );
