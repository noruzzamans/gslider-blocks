import { createSvg } from './dom.js';

/** Drawn for this project as outlines to fill, on a grid of 24 by 24. */
export const closeIcon = () =>
	createSvg( '0 0 24 24', [
		'M5.3 6.7 6.7 5.3 12 10.6 17.3 5.3 18.7 6.7 13.4 12 18.7 17.3 17.3 18.7 12 13.4 6.7 18.7 5.3 17.3 10.6 12Z',
	] );

/** A ring, which is two circles in opposite directions, and a mark in it. */
export const errorIcon = () =>
	createSvg( '0 0 24 24', [
		'M12 2A10 10 0 0 0 12 22 10 10 0 0 0 12 2ZM12 4A8 8 0 0 1 12 20 8 8 0 0 1 12 4Z',
		'M11 7H13V13H11ZM11 15H13V17H11Z',
	] );

/** Points to the right. The stylesheet turns it for the other side. */
export const arrowIcon = () =>
	createSvg( '0 0 24 24', [
		'M8 6.7 9.4 5.3 16.1 12 9.4 18.7 8 17.3 13.3 12Z',
	] );
