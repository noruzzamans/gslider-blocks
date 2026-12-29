import { __ } from '@wordpress/i18n';
import { Notice, PanelBody } from '@wordpress/components';
import { useSelect } from '@wordpress/data';
import { canRelatePosts } from '@Utils/relatedPosts';

interface EditorSelectors {
	getEditedPostAttribute?: (
		name: 'categories' | 'tags'
	) => number[] | undefined;
}

interface RelatedPostsNoteProps {
	/** The `relatedPostsTaxonomy` attribute. */
	relatedPostsTaxonomy?: string;
}

/**
 * Says why normal posts show while related posts are on: the open document is
 * a page or a template, not a post.
 *
 * @param props                      Component properties.
 * @param props.relatedPostsTaxonomy Taxonomy that relates the posts.
 * @return The note, or nothing for a post.
 */
const RelatedPostsNote = ( {
	relatedPostsTaxonomy,
}: RelatedPostsNoteProps ) => {
	const canRelate = useSelect(
		( select ) => {
			const { getEditedPostAttribute } = ( select( 'core/editor' ) ||
				{} ) as EditorSelectors;
			return canRelatePosts(
				relatedPostsTaxonomy,
				getEditedPostAttribute?.( 'categories' ),
				getEditedPostAttribute?.( 'tags' )
			);
		},
		[ relatedPostsTaxonomy ]
	);

	if ( canRelate ) {
		return null;
	}
	return (
		<PanelBody>
			<Notice status="info" isDismissible={ false }>
				{ __(
					'This is not a single post, so the normal posts show here. On a single post, the block shows related posts.',
					'gslider-blocks'
				) }
			</Notice>
		</PanelBody>
	);
};

export default RelatedPostsNote;
