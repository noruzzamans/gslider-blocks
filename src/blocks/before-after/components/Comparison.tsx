import { __ } from '@wordpress/i18n';
import { EMPTY_ITEM } from '../items';
import type { BeforeAfterAttributes, ComparisonItem, Side } from '../types';
import { START_POSITION } from '../wrapperProps';

/** What the media library knows about an image. */
export interface LibraryImage {
	url: string;
	alt: string;
	width: number;
	height: number;
}

interface ComparisonProps {
	attributes: Pick< BeforeAfterAttributes, 'items' >;
	/** Per attachment ID. An attachment that is not in it shows its stored address. */
	media?: Partial< Record< number, LibraryImage > >;
}

/**
 * The image of one side, as BeforeAfterRenderer::image_of() decides it.
 *
 * @param item  The comparison.
 * @param side  Which image.
 * @param media What the media library knows.
 * @return Attributes of the image; the address is empty without an image.
 */
const imageOf = (
	item: ComparisonItem,
	side: Side,
	media: NonNullable< ComparisonProps[ 'media' ] >
) => {
	const alt = item[ `${ side }Alt` ];
	const library = media[ item[ `${ side }Id` ] ];
	return library
		? {
				src: library.url,
				alt: alt || library.alt.trim(),
				// An SVG has no stored size: 0 would hide it.
				width: library.width || undefined,
				height: library.height || undefined,
		  }
		: { src: item[ `${ side }Url` ], alt };
};

/**
 * The comparison as the page shows it: the first item that has both images.
 * BeforeAfterRenderer prints the page, and the markup cases check that both
 * print the same. It has no hook, so that a test can print it.
 *
 * @param props            Component properties.
 * @param props.attributes Block attributes.
 * @param props.media      What the media library knows about the images.
 * @return The figure, or nothing without a complete item.
 */
const Comparison = ( { attributes, media = {} }: ComparisonProps ) => {
	const images = attributes.items
		.map( ( stored ) => {
			const item = { ...EMPTY_ITEM, ...stored };
			return {
				before: imageOf( item, 'before', media ),
				after: imageOf( item, 'after', media ),
			};
		} )
		.find( ( { before, after } ) => before.src && after.src );
	if ( ! images ) {
		return null;
	}

	/* translators: {value} is a number from 0 to 100 and stays as it is: how much of the before image shows. */
	const valueText = __( '{value}% before', 'gslider-blocks' );
	const image = ( side: Side ) => (
		<img
			{ ...images[ side ] }
			alt={ images[ side ].alt }
			className={ `gslider-before-after-image is-${ side }` }
			loading="lazy"
			decoding="async"
			draggable={ false }
		/>
	);

	return (
		<figure className="gslider-before-after">
			<div className="gslider-before-after-frame">
				{ image( 'before' ) }
				{ image( 'after' ) }
				<span className="gslider-before-after-label is-before">
					{ __( 'Before', 'gslider-blocks' ) }
				</span>
				<span className="gslider-before-after-label is-after">
					{ __( 'After', 'gslider-blocks' ) }
				</span>
				<input
					type="range"
					className="gslider-before-after-range"
					min="0"
					max="100"
					step="1"
					// Not `value`: the script moves the input, React does not.
					defaultValue={ START_POSITION }
					aria-label={ __(
						'Compare before and after',
						'gslider-blocks'
					) }
					aria-valuetext={ valueText.replace(
						'{value}',
						String( START_POSITION )
					) }
					data-value-text={ valueText }
				/>
				<div
					className="gslider-before-after-divider"
					aria-hidden="true"
				>
					<span className="gslider-before-after-handle"></span>
				</div>
			</div>
		</figure>
	);
};

export default Comparison;
