/**
 * Internal dependencies
 */
import {
	LABELS_ATTRIBUTE,
	LEGACY_FLAG_ATTRIBUTE,
	LEGACY_GROUP_ATTRIBUTE,
	bindSliderLightbox,
	getLightboxLibrary,
	readLightboxLabels,
} from '../lightbox';

/** Lightboxes the code under test created. */
let created;

/** What open() of the next lightboxes answers. */
let opens;

// A lightbox that records its calls and can emit an event.
const createFakeLightbox = ( options ) => {
	const listeners = [];
	const lightbox = {
		options,
		on: jest.fn( ( type, handler ) => {
			listeners.push( [ type, handler ] );
		} ),
		setItems: jest.fn(),
		open: jest.fn( () => opens ),
		destroy: jest.fn(),
		// As the library: a listener that throws does not stop the next one.
		emit( type, detail ) {
			listeners
				.filter( ( [ name ] ) => name === type )
				.forEach( ( [ , handler ] ) => {
					try {
						handler( { type, detail } );
					} catch ( error ) {}
				} );
		},
	};
	created.push( lightbox );
	return lightbox;
};

const createFakeLibrary = () => ( {
	createLightbox: jest.fn( createFakeLightbox ),
	swiperEngine: jest.fn( ( options ) => ( { name: 'engine', ...options } ) ),
	isSupported: jest.fn( () => true ),
} );

/** A slider with three linked images, and what its block would pass. */
const createSlider = () => {
	document.body.innerHTML = `
		<button id="outside">Outside</button>
		<div id="wrapper">
			<div class="swiper"><div class="swiper-wrapper">
				${ [ 1, 2, 3 ]
					.map(
						( number ) => `<div class="swiper-slide">
							<a href="#${ number }" ${ LEGACY_GROUP_ATTRIBUTE }="a">
								<img src="${ number }.jpg" alt="">
							</a>
						</div>`
					)
					.join( '' ) }
			</div></div>
			<a id="plain" href="#plain">A link of its own</a>
		</div>
		<a id="stray" href="#stray" ${ LEGACY_GROUP_ATTRIBUTE }="a">Stray</a>`;
	const wrapper = document.getElementById( 'wrapper' );
	const links = [
		...wrapper.querySelectorAll( `[${ LEGACY_GROUP_ATTRIBUTE }]` ),
	];
	const getEntries = jest.fn( () =>
		links.map( ( link, index ) => ( {
			item: { src: `${ index + 1 }.jpg` },
			opener: link,
			slide: index + 10,
		} ) )
	);
	return {
		wrapper,
		links,
		getEntries,
		swiperEl: wrapper.querySelector( '.swiper' ),
	};
};

/**
 * Click an element, with a listener on the element itself that stands for
 * the handler of another script.
 *
 * @param {Element} element Element, such as the image in a link.
 * @param {Object}  [init]  Fields of the click.
 * @return {Object} Whether the click was cancelled and whether it arrived.
 */
const click = ( element, init = {} ) => {
	const target = element.closest( 'a' ) || element;
	const arrives = jest.fn();
	target.addEventListener( 'click', arrives );
	const event = new window.MouseEvent( 'click', {
		bubbles: true,
		cancelable: true,
		...init,
	} );
	element.dispatchEvent( event );
	target.removeEventListener( 'click', arrives );
	return {
		isPrevented: event.defaultPrevented,
		hasArrived: arrives.mock.calls.length === 1,
	};
};

const UNTOUCHED = { isPrevented: false, hasArrived: true };
const TAKEN = { isPrevented: true, hasArrived: false };

beforeEach( () => {
	created = [];
	opens = true;
	window.ZenLightbox = createFakeLibrary();
	window.Swiper = function Swiper() {};
} );

afterEach( () => {
	delete window.ZenLightbox;
	delete window.Swiper;
	document.body.innerHTML = '';
} );

describe( 'getLightboxLibrary', () => {
	it( 'gives the library that is on the page', () => {
		expect( getLightboxLibrary() ).toBe( window.ZenLightbox );
		expect( getLightboxLibrary( window ) ).toBe( window.ZenLightbox );
	} );

	it.each( [
		[ 'no global', () => delete window.ZenLightbox ],
		[
			// An element with this ID is a property of the window too.
			'another global',
			() => ( window.ZenLightbox = document.createElement( 'div' ) ),
		],
		[ 'no factory', () => delete window.ZenLightbox.createLightbox ],
		[ 'no engine', () => delete window.ZenLightbox.swiperEngine ],
		[ 'no support test', () => delete window.ZenLightbox.isSupported ],
		[ 'no Swiper', () => delete window.Swiper ],
		[
			'a browser without support',
			() => window.ZenLightbox.isSupported.mockReturnValue( false ),
		],
		[
			'a support test that throws',
			() =>
				window.ZenLightbox.isSupported.mockImplementation( () => {
					throw new Error( 'no' );
				} ),
		],
	] )( 'gives null with %s', ( _, change ) => {
		change();
		expect( getLightboxLibrary() ).toBeNull();
	} );

	it( 'gives null without a window', () => {
		expect( getLightboxLibrary( null ) ).toBeNull();
	} );
} );

describe( 'readLightboxLabels', () => {
	const read = ( value ) => {
		const wrapper = document.createElement( 'div' );
		if ( value !== undefined ) {
			wrapper.setAttribute( LABELS_ATTRIBUTE, value );
		}
		return readLightboxLabels( wrapper );
	};

	it( 'reads the texts and drops what is no text', () => {
		expect(
			read( '{"close":"বন্ধ","next":1,"retry":null,"error":{"a":"b"}}' )
		).toEqual( { close: 'বন্ধ' } );
	} );

	it.each( [
		undefined,
		'',
		'{"close":',
		'["close"]',
		'"close"',
		'7',
		'null',
	] )( 'gives an empty object for %j', ( value ) => {
		expect( read( value ) ).toEqual( {} );
	} );

	it( 'changes no prototype', () => {
		const labels = read( '{"__proto__":{"next":"bad"},"close":"Close"}' );
		expect( Object.getPrototypeOf( labels ) ).toBe( Object.prototype );
		expect( labels.next ).toBeUndefined();
		expect( labels.close ).toBe( 'Close' );

		read( '{"__proto__":"bad"}' );
		expect( Object.getPrototypeOf( {} ) ).toBe( Object.prototype );
	} );
} );

describe( 'a click the caller leaves alone', () => {
	it.each( [
		[ 'Ctrl', { ctrlKey: true } ],
		[ 'Cmd', { metaKey: true } ],
		[ 'Shift', { shiftKey: true } ],
		[ 'Alt', { altKey: true } ],
		[ 'another button', { button: 1 } ],
	] )( 'with %s', ( _, init ) => {
		const { wrapper, links, getEntries } = createSlider();
		bindSliderLightbox( wrapper, { getEntries } );
		expect( click( links[ 0 ], init ) ).toEqual( UNTOUCHED );
		expect( created ).toHaveLength( 0 );
	} );

	it( 'on another link, inside or outside', () => {
		const { wrapper, getEntries } = createSlider();
		bindSliderLightbox( wrapper, { getEntries } );
		[ 'plain', 'stray' ].forEach( ( id ) =>
			expect( click( document.getElementById( id ) ) ).toEqual(
				UNTOUCHED
			)
		);
		expect( created ).toHaveLength( 0 );
	} );

	it( 'inside a link that is around the wrapper', () => {
		const { wrapper, getEntries } = createSlider();
		const around = document.getElementById( 'stray' );
		around.append( wrapper );
		bindSliderLightbox( wrapper, { getEntries } );
		expect( click( wrapper.querySelector( '.swiper' ) ) ).toEqual(
			UNTOUCHED
		);
		expect( created ).toHaveLength( 0 );
	} );

	it( 'while isEnabled() is false, asked at each click', () => {
		const { wrapper, links, getEntries } = createSlider();
		let isOn = false;
		bindSliderLightbox( wrapper, { getEntries, isEnabled: () => isOn } );
		expect( click( links[ 0 ] ) ).toEqual( UNTOUCHED );
		expect( created ).toHaveLength( 0 );
		isOn = true;
		expect( click( links[ 0 ] ) ).toEqual( TAKEN );
	} );

	it( 'without the library, also after a drag', () => {
		const { wrapper, links, getEntries, swiperEl } = createSlider();
		const library = window.ZenLightbox;
		delete window.ZenLightbox;
		bindSliderLightbox( wrapper, { getEntries } );
		expect( click( links[ 0 ] ) ).toEqual( UNTOUCHED );

		swiperEl.swiper = { allowTouchMove: true, allowClick: false };
		expect( click( links[ 0 ] ) ).toEqual( UNTOUCHED );
		expect( getEntries ).not.toHaveBeenCalled();

		// The script is deferred: it is looked for at each click.
		delete swiperEl.swiper;
		window.ZenLightbox = library;
		expect( click( links[ 0 ] ) ).toEqual( TAKEN );
	} );

	it( 'on a link that has no entry', () => {
		const { wrapper, links } = createSlider();
		bindSliderLightbox( wrapper, { getEntries: () => [] } );
		expect( click( links[ 0 ] ) ).toEqual( UNTOUCHED );
		expect( created ).toHaveLength( 0 );
	} );

	it( 'when open() returns false', () => {
		const { wrapper, links, getEntries } = createSlider();
		opens = false;
		bindSliderLightbox( wrapper, { getEntries } );
		expect( click( links[ 0 ] ) ).toEqual( UNTOUCHED );
		expect( created[ 0 ].open ).toHaveBeenCalledTimes( 1 );
	} );

	it( 'when something throws, and says so in the console', () => {
		const { wrapper, links } = createSlider();
		const error = new Error( 'broken' );
		bindSliderLightbox( wrapper, {
			getEntries() {
				throw error;
			},
		} );
		expect( click( links[ 0 ] ) ).toEqual( UNTOUCHED );
		expect( console ).toHaveErroredWith(
			'Error opening the lightbox:',
			error
		);
	} );
} );

describe( 'a click that ended a drag', () => {
	it( 'opens nothing, no other script either', () => {
		const { wrapper, links, getEntries, swiperEl } = createSlider();
		swiperEl.swiper = { allowTouchMove: true, allowClick: false };
		bindSliderLightbox( wrapper, { getEntries } );
		expect( click( links[ 0 ].querySelector( 'img' ) ) ).toEqual( TAKEN );
		expect( created ).toHaveLength( 0 );
		expect( getEntries ).not.toHaveBeenCalled();
	} );

	it.each( [
		[ 'cannot be dragged', { allowTouchMove: false, allowClick: false } ],
		[ 'was not dragged', { allowTouchMove: true, allowClick: true } ],
		[ 'has not started', undefined ],
	] )( 'is not one in a slider that %s', ( _, swiper ) => {
		const { wrapper, links, getEntries, swiperEl } = createSlider();
		swiperEl.swiper = swiper;
		bindSliderLightbox( wrapper, { getEntries } );
		expect( click( links[ 0 ] ) ).toEqual( TAKEN );
		expect( created[ 0 ].open ).toHaveBeenCalledTimes( 1 );
	} );

	it( 'looks at the slider the link is in, not at one around it', () => {
		const { wrapper, links, getEntries, swiperEl } = createSlider();
		const outer = document.createElement( 'div' );
		outer.className = 'swiper';
		outer.swiper = { allowTouchMove: true, allowClick: false };
		wrapper.prepend( outer );
		outer.append( swiperEl );
		swiperEl.swiper = { allowTouchMove: true, allowClick: true };
		bindSliderLightbox( wrapper, { getEntries } );
		expect( click( links[ 0 ] ) ).toEqual( TAKEN );
		expect( created ).toHaveLength( 1 );
	} );
} );

describe( 'opening', () => {
	it( 'keeps the lightbox and reads the entries at each click', () => {
		const { wrapper, links, getEntries } = createSlider();
		bindSliderLightbox( wrapper, { getEntries } );
		expect( getEntries ).not.toHaveBeenCalled();

		expect( click( links[ 1 ].querySelector( 'img' ) ) ).toEqual( TAKEN );
		expect( click( links[ 2 ] ) ).toEqual( TAKEN );

		expect( created ).toHaveLength( 1 );
		expect( getEntries.mock.calls ).toEqual( [
			[ wrapper, links[ 1 ] ],
			[ wrapper, links[ 2 ] ],
		] );
		const [ { setItems, open } ] = created;
		expect( setItems ).toHaveBeenCalledTimes( 2 );
		expect( setItems ).toHaveBeenLastCalledWith( [
			{ src: '1.jpg' },
			{ src: '2.jpg' },
			{ src: '3.jpg' },
		] );
		expect( open.mock.calls ).toEqual( [
			[ 1, { opener: links[ 1 ] } ],
			[ 2, { opener: links[ 2 ] } ],
		] );
		expect( setItems.mock.invocationCallOrder[ 0 ] ).toBeLessThan(
			open.mock.invocationCallOrder[ 0 ]
		);
	} );

	it( 'passes the options, but keeps three of its own', () => {
		const { wrapper, links, getEntries } = createSlider();
		wrapper.setAttribute( LABELS_ATTRIBUTE, '{"close":"Fermer"}' );
		bindSliderLightbox( wrapper, {
			getEntries,
			options: {
				loop: true,
				engine: null,
				labels: { close: 'x' },
				returnFocus: 'opener',
			},
		} );
		click( links[ 0 ] );
		expect( created[ 0 ].options ).toEqual( {
			loop: true,
			engine: { name: 'engine', Swiper: window.Swiper },
			labels: { close: 'Fermer' },
			returnFocus: 'current',
		} );
	} );

	it( 'opens from the links of another selector', () => {
		const { wrapper } = createSlider();
		const link = document.getElementById( 'plain' );
		bindSliderLightbox( wrapper, {
			linkSelector: '#plain',
			getEntries: () => [ { item: {}, opener: link, slide: 0 } ],
		} );
		expect( click( link ) ).toEqual( TAKEN );
	} );

	it( 'opens the first of several items of one link', () => {
		const { wrapper, links } = createSlider();
		bindSliderLightbox( wrapper, {
			getEntries: ( _, link ) =>
				[ 'a.jpg', 'b.jpg' ].map( ( src ) => ( {
					item: { src },
					opener: link,
					slide: 2,
				} ) ),
		} );
		expect( click( links[ 2 ] ) ).toEqual( TAKEN );
		expect( created[ 0 ].open ).toHaveBeenCalledWith( 0, {
			opener: links[ 2 ],
		} );
	} );

	it( 'tries again after a lightbox that could not be made', () => {
		const { wrapper, links, getEntries } = createSlider();
		let speed = 1;
		bindSliderLightbox( wrapper, {
			getEntries,
			options: () => ( { speed } ),
		} );
		click( links[ 0 ] );
		speed = 2;
		window.ZenLightbox.createLightbox.mockImplementationOnce( () => {
			throw new Error( 'broken' );
		} );
		expect( click( links[ 0 ] ) ).toEqual( UNTOUCHED );
		expect( console ).toHaveErrored();
		speed = 1;
		expect( click( links[ 0 ] ) ).toEqual( TAKEN );
		expect( created ).toHaveLength( 2 );
		expect( created[ 1 ].open ).toHaveBeenCalledTimes( 1 );
	} );

	it( 'makes a new lightbox only when an option changed', () => {
		const { wrapper, links, getEntries } = createSlider();
		const values = [
			{ loop: true, speed: NaN },
			{ speed: NaN, loop: true, labels: {} },
			{ loop: false, speed: NaN },
			{ loop: false },
			undefined,
		];
		const options = jest.fn(
			() => values[ options.mock.calls.length - 1 ]
		);
		bindSliderLightbox( wrapper, { getEntries, options } );

		click( links[ 0 ] );
		click( links[ 1 ] );
		expect( created ).toHaveLength( 1 );
		expect( options.mock.calls ).toEqual( [
			[ { wrapper, link: links[ 0 ] } ],
			[ { wrapper, link: links[ 1 ] } ],
		] );

		click( links[ 0 ] );
		expect( created ).toHaveLength( 2 );
		expect( created[ 0 ].destroy ).toHaveBeenCalledTimes( 1 );
		expect( created[ 1 ].options.loop ).toBe( false );
		expect( created[ 1 ].open ).toHaveBeenCalledTimes( 1 );

		click( links[ 0 ] );
		expect( created ).toHaveLength( 3 );
		click( links[ 0 ] );
		expect( created ).toHaveLength( 4 );
		expect( created[ 3 ].destroy ).not.toHaveBeenCalled();
	} );
} );

describe( 'while it is open', () => {
	// A bound slider whose second link was clicked.
	const openSecond = ( settings ) => {
		const slider = createSlider();
		const bound = bindSliderLightbox( slider.wrapper, {
			getEntries: slider.getEntries,
			...settings,
		} );
		click( slider.links[ 1 ] );
		return { ...slider, bound, lightbox: created[ 0 ] };
	};

	// A motion control that writes down what happens.
	const createMotion = ( log, { moves = true, holds = true } = {} ) => ( {
		hasMotion: () => moves,
		hold: ( reason ) => {
			log.push( `hold ${ reason }` );
			return holds;
		},
		release: ( reason ) => log.push( `release ${ reason }` ),
	} );

	it( 'tells the block which slide is shown', () => {
		const onOpen = jest.fn();
		const onChange = jest.fn();
		const onClose = jest.fn();
		const { links, lightbox } = openSecond( { onOpen, onChange, onClose } );
		lightbox.emit( 'open', { index: 1 } );
		lightbox.emit( 'change', { index: 2 } );
		lightbox.emit( 'close', { index: 2 } );
		const last = { index: 2, slide: 12, opener: links[ 2 ] };
		expect( onOpen.mock.calls ).toEqual( [
			[ { index: 1, slide: 11, opener: links[ 1 ] } ],
		] );
		expect( onChange.mock.calls ).toEqual( [ [ last ] ] );
		expect( onClose.mock.calls ).toEqual( [ [ last ] ] );
	} );

	it( 'holds the motion after onOpen and releases it at close', () => {
		const log = [];
		const { lightbox } = openSecond( {
			motion: createMotion( log ),
			onOpen: () => log.push( 'onOpen' ),
			onClose: () => log.push( 'onClose' ),
		} );
		expect( log ).toEqual( [] );
		lightbox.emit( 'open', { index: 1 } );
		lightbox.emit( 'close', { index: 1 } );
		expect( log ).toEqual( [
			'onOpen',
			'hold lightbox',
			'onClose',
			'release lightbox',
		] );
	} );

	it( 'holds and releases also when a callback throws', () => {
		const log = [];
		const fail = () => {
			throw new Error( 'broken' );
		};
		const { lightbox } = openSecond( {
			motion: createMotion( log ),
			onOpen: fail,
			onClose: fail,
		} );
		lightbox.emit( 'open', { index: 1 } );
		lightbox.emit( 'close', { index: 1 } );
		expect( log ).toEqual( [ 'hold lightbox', 'release lightbox' ] );
	} );

	it( 'never starts a slider that stood still', () => {
		const log = [];
		const { lightbox, bound } = openSecond( {
			motion: createMotion( log, { moves: false } ),
		} );
		lightbox.emit( 'open', { index: 1 } );
		lightbox.emit( 'close', { index: 1 } );
		bound.destroy();
		expect( log ).toEqual( [] );
	} );

	it( 'releases no hold it did not get', () => {
		const log = [];
		const { lightbox } = openSecond( {
			motion: createMotion( log, { holds: false } ),
		} );
		lightbox.emit( 'open', { index: 1 } );
		lightbox.emit( 'close', { index: 1 } );
		expect( log ).toEqual( [ 'hold lightbox' ] );
	} );

	it( 'gives focus to the clicked link when none is in the slider', () => {
		const { links, lightbox } = openSecond();
		const focus = jest.spyOn( links[ 1 ], 'focus' );
		document.getElementById( 'outside' ).focus();
		lightbox.emit( 'close', { index: 2 } );
		expect( document.activeElement ).toBe( links[ 1 ] );
		expect( focus ).toHaveBeenCalledWith( { preventScroll: true } );
	} );

	it( 'leaves focus that is in the slider', () => {
		const { links, lightbox } = openSecond();
		links[ 2 ].focus();
		lightbox.emit( 'close', { index: 2 } );
		expect( document.activeElement ).toBe( links[ 2 ] );
	} );

	it( 'leaves focus where onClose puts it', () => {
		const { lightbox } = openSecond( {
			onClose: () => document.getElementById( 'outside' ).focus(),
		} );
		lightbox.emit( 'close', { index: 1 } );
		expect( document.activeElement.id ).toBe( 'outside' );
	} );

	it( 'ends with destroy(), once', () => {
		const log = [];
		const { wrapper, links, getEntries, lightbox, bound } = openSecond( {
			motion: createMotion( log ),
		} );
		lightbox.emit( 'open', { index: 1 } );
		bound.destroy();
		expect( lightbox.destroy ).toHaveBeenCalledTimes( 1 );
		expect( log ).toEqual( [ 'hold lightbox', 'release lightbox' ] );
		expect( click( links[ 0 ] ) ).toEqual( UNTOUCHED );

		// A second call must not take the wrapper from the next one.
		expect( bindSliderLightbox( wrapper, { getEntries } ) ).not.toBeNull();
		bound.destroy();
		expect( bindSliderLightbox( wrapper, { getEntries } ) ).toBeNull();
		expect( log ).toHaveLength( 2 );
		expect( click( links[ 0 ] ) ).toEqual( TAKEN );
		expect( created ).toHaveLength( 2 );
	} );
} );

describe( 'binding', () => {
	it( 'binds a wrapper once', () => {
		const { wrapper, links, getEntries } = createSlider();
		expect( bindSliderLightbox( wrapper, { getEntries } ) ).toEqual( {
			destroy: expect.any( Function ),
		} );
		expect( bindSliderLightbox( wrapper, { getEntries } ) ).toBeNull();
		click( links[ 0 ] );
		expect( getEntries ).toHaveBeenCalledTimes( 1 );
	} );

	it( 'binds no wrapper with the flag of the earlier lightbox', () => {
		const { wrapper, links, getEntries } = createSlider();
		wrapper.setAttribute( LEGACY_FLAG_ATTRIBUTE, '' );
		expect( bindSliderLightbox( wrapper, { getEntries } ) ).toBeNull();
		expect( click( links[ 0 ] ) ).toEqual( UNTOUCHED );
	} );

	it( 'needs getEntries', () => {
		const { wrapper, getEntries } = createSlider();
		expect( bindSliderLightbox( wrapper, {} ) ).toBeNull();
		expect( bindSliderLightbox( wrapper ) ).toBeNull();
		expect( bindSliderLightbox( wrapper, { getEntries } ) ).not.toBeNull();
	} );

	it( 'changes nothing in the markup', () => {
		const { wrapper, links, getEntries } = createSlider();
		const before = document.body.innerHTML;
		bindSliderLightbox( wrapper, { getEntries } );
		click( links[ 0 ] );
		expect( document.body.innerHTML ).toBe( before );
	} );
} );
