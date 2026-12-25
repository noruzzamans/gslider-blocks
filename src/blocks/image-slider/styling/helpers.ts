/**
 * Image Slider Block - helpers of the style files
 */

const resolveGradient = (
	customEnabled: boolean,
	customValue: string,
	gradient: string,
	classic: string
) => {
	if ( customEnabled && customValue ) {
		return customValue;
	}
	if ( gradient ) {
		return gradient;
	}
	return classic;
};

export { resolveGradient };
