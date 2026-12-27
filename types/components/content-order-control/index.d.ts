import type { ReactElement } from 'react';

interface ContentOrderControlProps {
	/** The icon is the name of a Dashicon, or an element. */
	items: { key: string; label: string; icon: string | ReactElement }[];
	/** The keys in their order. */
	order?: string[];
	onChange: ( order: string[] ) => void;
	label?: string;
	help?: string;
}

export default function ContentOrderControl(
	props: ContentOrderControlProps
): ReactElement;
