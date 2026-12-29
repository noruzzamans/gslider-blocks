/**
 * Internal dependencies
 */
import { markupForm } from './helpers/markupForm';

describe( 'markupForm', () => {
	it( 'puts each tag and each text on a line of its own', () => {
		expect(
			markupForm( '<p>One <b>two</b><br/>three</p><!-- note --><hr>' )
		).toBe( '<p>\nOne\n<b>\ntwo\n</b>\n<br>\nthree\n</p>\n<hr>\n' );
	} );

	it( 'sorts the attributes and writes names in lower case', () => {
		const form = '<svg aria-hidden="true" viewbox="0 0 1 1">\n</svg>\n';
		expect(
			markupForm( '<svg viewBox="0 0 1 1" aria-hidden="true"></svg>' )
		).toBe( form );
		expect(
			markupForm( "<svg ARIA-HIDDEN='true' viewBox='0 0 1 1' />" )
		).toBe( form );
	} );

	it( 'writes &, <, > and " as entities, in values and in text', () => {
		expect(
			markupForm( `<i title='"a" &#38; <b>'>"a" &amp; &lt;b&gt; 'c'</i>` )
		).toBe(
			'<i title="&quot;a&quot; &amp; &lt;b&gt;">\n&quot;a&quot; &amp; &lt;b&gt; \'c\'\n</i>\n'
		);
	} );

	it( 'keeps the order of classes and declarations and cleans the space', () => {
		expect(
			markupForm(
				'<i class=" b  a\n" style=" --b: 1px ; --a:2px; "></i>'
			)
		).toBe( '<i class="b a" style="--b: 1px;--a:2px">\n</i>\n' );
	} );

	it( 'keeps other values as they are', () => {
		expect( markupForm( '<i title=" a  b "></i>' ) ).toBe(
			'<i title=" a  b ">\n</i>\n'
		);
	} );

	it( 'trims text and drops empty text, but keeps a no-break space', () => {
		expect( markupForm( '<i> \n a \t b </i> <b>\u00a0</b>' ) ).toBe(
			'<i>\na b\n</i>\n<b>\n\u00a0\n</b>\n'
		);
	} );

	it( 'leaves out the named attributes of the named tag only', () => {
		expect(
			markupForm( '<img width="1" alt=""><hr width="1">', {
				img: [ 'width' ],
			} )
		).toBe( '<img alt="">\n<hr width="1">\n' );
	} );
} );
