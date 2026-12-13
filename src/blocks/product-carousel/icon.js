import React from 'react';

/**
 * Block icon: a product card with a shopping bag between carousel arrows.
 *
 * @return {Element} Icon.
 */
const Icon = () => {
	return (
		<svg
			width="24"
			height="24"
			xmlns="http://www.w3.org/2000/svg"
			viewBox="0 0 26 24"
			fill="none"
			className="gslider-editor-icons"
			aria-hidden="true"
			focusable="false"
		>
			<rect
				x="5.5"
				y="4.5"
				width="15"
				height="12"
				rx="2"
				fill="none"
				stroke="#007cba"
				strokeWidth="1.2"
				strokeLinecap="round"
				strokeLinejoin="round"
			/>
			<path
				d="M10.5 9.5H15.5L15 14H11L10.5 9.5Z"
				stroke="#007cba"
				strokeWidth="1.2"
				strokeLinecap="round"
				strokeLinejoin="round"
			/>
			<path
				d="M11.8 9.5V8.6C11.8 7.9 12.3 7.4 13 7.4C13.7 7.4 14.2 7.9 14.2 8.6V9.5"
				stroke="#007cba"
				strokeWidth="1.2"
				strokeLinecap="round"
				strokeLinejoin="round"
			/>
			<circle cx="10" cy="19.5" r="0.6" fill="#007cba" />
			<circle cx="13" cy="19.5" r="0.6" fill="#007cba" />
			<circle cx="16" cy="19.5" r="0.6" fill="#007cba" />
			<path
				d="M2.5 9.7L1.8 10.5L2.5 11.3"
				stroke="#007cba"
				strokeWidth="1.2"
				strokeLinecap="round"
				strokeLinejoin="round"
			/>
			<path
				d="M23.5 11.3L24.2 10.5L23.5 9.7"
				stroke="#007cba"
				strokeWidth="1.2"
				strokeLinecap="round"
				strokeLinejoin="round"
			/>
		</svg>
	);
};

export default Icon;
