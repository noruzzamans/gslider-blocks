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
