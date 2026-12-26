/**
 * Internal dependencies
 */
import { presetStyles } from '../../preset';

const DEVICES = [ 'Desktop', 'Tablet', 'Mobile' ];

const isBox = ( value ) => value && typeof value === 'object' && 'top' in value;

/**
 * Apply a preset the way the picker does: its values replace those of the
 * block, and it writes the string of each spacing box.
 *
 * @param {Object} current Block attributes.
 * @param {string} slug    Preset slug.
 * @return {Object} Attributes after the preset.
 */
const applyPreset = ( current, slug ) => {
	const next = { ...current, ...presetStyles[ slug ] };
	Object.entries( presetStyles[ slug ] ).forEach( ( [ name, box ] ) => {
		if ( isBox( box ) ) {
			const device = DEVICES.find( ( item ) => name.includes( item ) );
			const { [ device ]: unit } =
				next[ `${ name.replace( device, '' ) }Units` ];
			const sides = [ box.top, box.right, box.bottom, box.left ];
			next[ `${ name }CssStyle` ] = sides.some( Boolean )
				? sides.map( ( side ) => `${ side || 0 }${ unit }` ).join( ' ' )
				: '';
		}
	} );
	return next;
};

export default applyPreset;
