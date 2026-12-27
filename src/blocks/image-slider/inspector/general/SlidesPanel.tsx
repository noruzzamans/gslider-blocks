/* eslint-disable import/no-unresolved */
import { __, sprintf } from '@wordpress/i18n';
import { PanelBody } from '@wordpress/components';
import { useRef } from '@wordpress/element';
import type { SyntheticEvent } from 'react';
import ContentOrderControl from '@Components/content-order-control';
import reorderImages from '../../components/reorderImages';
import { isFileVideo } from '../../videoFile';
import type { PanelProps, ReorderSlides, SliderImage } from '../../types';

interface SlidesPanelProps
	extends Omit< PanelProps, 'attributes' | 'setAttributes' > {
	images: SliderImage[];
	onReorder: ReorderSlides;
}

const hasVideo = ( slide: SliderImage ) =>
	isFileVideo( slide ) ||
	( ( slide.videoSource === 'youtube' || slide.videoSource === 'vimeo' ) &&
		!! slide.videoExternalId );

/**
 * The picture of a slide in its row, with a play mark for a video.
 *
 * @param props       Component properties.
 * @param props.slide The slide.
 * @return The picture.
 */
const SlideIcon = ( { slide }: { slide: SliderImage } ) => (
	<span
		className={ `gslider-slide-order-icon${
			hasVideo( slide ) ? ' has-video' : ''
		}` }
	>
		<img src={ slide.url } alt="" />
	</span>
);

/**
 * What a row says: the place and the name of its slide.
 *
 * @param slide The slide.
 * @param place Its place, from 1.
 * @return The label.
 */
const labelOf = ( slide: SliderImage, place: number ) => {
	const name =
		slide.alt?.trim() ||
		slide.caption?.trim() ||
		__( 'Slide', 'gslider-blocks' );
	return slide.hidden === true
		? sprintf(
				/* translators: 1: place of a slide. 2: its alt text or caption. */
				__( '%1$d. %2$s (hidden)', 'gslider-blocks' ),
				place,
				name
		  )
		: sprintf(
				/* translators: 1: place of a slide. 2: its alt text or caption. */
				__( '%1$d. %2$s', 'gslider-blocks' ),
				place,
				name
		  );
};

/**
 * General tab: the panel that puts the slides in another order.
 *
 * A row is known by its place. A slide can have no ID, or the ID of another
 * one, and the drag library reads the key of a row to a screen reader.
 *
 * @param props             Component properties.
 * @param props.images      The slides.
 * @param props.onReorder   Saves the slides in their new order.
 * @param props.openPanels  The open panel of each tab.
 * @param props.togglePanel Opens or closes a panel.
 * @return The panel.
 */
const SlidesPanel = ( {
	images,
	onReorder,
	openPanels,
	togglePanel,
}: SlidesPanelProps ) => {
	const places = images.map( ( _image, index ) => String( index + 1 ) );

	// The control tells the new order and not which row was moved: with two
	// neighbours it could be either.
	const pressedRef = useRef( '' );
	const rememberRow = ( { target }: SyntheticEvent ) => {
		const row = ( target as Element ).closest( 'li' );
		if ( row ) {
			const rows = [ ...row.parentElement!.children ];
			pressedRef.current = String( rows.indexOf( row ) + 1 );
		}
	};

	const handleChange = ( order: string[] ) => {
		const reordered = reorderImages( images, order );
		if ( reordered !== images ) {
			onReorder( reordered, {
				index: Math.max( 0, order.indexOf( pressedRef.current ) ),
			} );
		}
	};

	return (
		<PanelBody
			title={ __( 'Slides', 'gslider-blocks' ) }
			opened={ openPanels.general === 'slides' }
			onToggle={ () => togglePanel( 'general', 'slides' ) }
		>
			<div
				className="gslider-slide-order"
				role="presentation"
				onPointerDownCapture={ rememberRow }
				onKeyDownCapture={ rememberRow }
			>
				<ContentOrderControl
					label={ __( 'Slide Order', 'gslider-blocks' ) }
					help={ __(
						'Drag a slide to change its position',
						'gslider-blocks'
					) }
					items={ images.map( ( slide, index ) => ( {
						key: places[ index ],
						label: labelOf( slide, index + 1 ),
						icon: <SlideIcon slide={ slide } />,
					} ) ) }
					order={ places }
					onChange={ handleChange }
				/>
			</div>
		</PanelBody>
	);
};

export default SlidesPanel;
