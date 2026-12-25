/** The events: name and what `detail` holds. */
export interface ZenLightboxEventMap {}

/** What a listener receives. */
export interface ZenLightboxEvent< K extends keyof ZenLightboxEventMap > {
	readonly type: K;
	/** Frozen on the first level: an object inside it is not. */
	readonly detail: Readonly< ZenLightboxEventMap[ K ] >;
	readonly lightbox: ZenLightboxInstance;
	readonly cancelable: boolean;
	readonly defaultPrevented: boolean;
	/**
	 * Cancels a cancelable event. Does nothing on any other event, and nothing
	 * after the last listener has returned, so not after an `await`.
	 */
	preventDefault(): void;
}

export interface ZenLightboxInstance {
	/** Adds a listener, the same one only once. Returns what removes it. */
	on< K extends keyof ZenLightboxEventMap >(
		type: K,
		handler: ( event: ZenLightboxEvent< K > ) => void
	): () => void;
	off< K extends keyof ZenLightboxEventMap >(
		type: K,
		handler: ( event: ZenLightboxEvent< K > ) => void
	): void;
}

/** How a module declares one option. */
export type OptionSpec =
	| { readonly type: 'boolean'; readonly default: boolean }
	| {
			readonly type: 'number';
			readonly default: number;
			readonly min?: number;
			readonly max?: number;
	  };

/** A text with placeholders such as `{current}`, or a function that makes one. */
export type Label = string | ( ( values: Record< string, string > ) => string );

/**
 * Every text a visitor can see or hear. A feature adds its own key. #1557 makes
 * this an interface with the first two.
 */
export type ZenLightboxLabels = Record< never, Label >;

/** What an item can be. Found by the library when the item does not say it. */
export type ItemType = 'image' | 'video' | 'youtube' | 'vimeo' | 'element';

interface ItemBase {
	type?: ItemType;
	/** Text alternative. Cut to 1,000 characters. */
	alt?: string;
	/** Always shown as text. Cut to 5,000 characters. */
	caption?: string;
	/** Address of a small image for the thumbnail row. */
	thumb?: string;
	/** Pixels of the largest file, 1 to 100000. */
	width?: number;
	height?: number;
	/** The element on the page that stands for this item. */
	opener?: HTMLElement;
}

export interface ImageItem extends ItemBase {
	type?: 'image';
	src: string;
	/** Used only when every address in it is good. */
	srcset?: string;
	/** Used only with `srcset`. At most 500 characters. */
	sizes?: string;
}

/** #1583 completes and exports it. */
interface VideoItem extends ItemBase {
	type: 'video';
	src: string;
}

/** Known names whose own fields come with #1587 and #1589. */
interface OtherItem extends ItemBase {
	type: 'youtube' | 'vimeo' | 'element';
}

export type ZenLightboxItem = ImageItem | VideoItem | OtherItem;
