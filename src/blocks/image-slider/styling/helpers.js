/**
 * Image Slider Block - helpers of the style files
 */

const resolveGradient = ( customEnabled, customValue, gradient, classic ) => {
	if ( customEnabled && customValue ) {
		return customValue;
	}
	if ( gradient ) {
		return gradient;
	}
	return classic;
};

export { resolveGradient };
