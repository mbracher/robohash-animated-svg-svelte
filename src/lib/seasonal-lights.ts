// The glow sits over the original glass, so stopping restores the unlit artwork.
const bulbs = [
	[65, 271, 24],
	[94, 261, -8],
	[120, 268, 10],
	[196, 268, -10],
	[222, 261, 8],
	[251, 271, -24]
];
export const stringLights = bulbs
	.map(([x, y, angle], i) => {
		// Shift one peak along the wire per step. Repeat the first frame for a seamless loop.
		const levels = [0.95, 0.48, 0.08, 0, 0.08, 0.48];
		const values = Array.from({ length: 7 }, (_, step) => levels[(step + 6 - i) % 6]).join(';');
		return `<g transform="translate(${x} ${y}) rotate(${angle})" opacity="0">
 <animate attributeName="opacity" values="${values}" dur="3.6s" repeatCount="indefinite"/>
 <circle cy="14" r="15" fill="${i % 2 ? '#62ffc3' : '#ffbb62'}" opacity=".38"/>
 <path d="M-5 5 Q-14 16 0 25 Q14 16 5 5Z" fill="${i % 2 ? '#abffcd' : '#ffbd68'}"/>
 <ellipse cx="-2" cy="12" rx="3" ry="5" fill="#ffffec"/>
 </g>`;
	})
	.join('');

// Keep the rays outlined so their bright cores read against pale backgrounds.
const colors = ['#fa195e', '#0862ff', '#00ceaf', '#a328fa', '#ff6100', '#ed159c'];
const trails = Array.from({ length: 12 }, (_, i) => {
	const color = colors[i % colors.length];
	const length = i % 2 ? 31 : 39;
	const ray = `M0 -10L0 -${length}`;
	return `<g transform="rotate(${i * 30 + 15})" stroke-linecap="round">
 <path d="${ray}" stroke="#351548" stroke-width="7"/>
 <path d="${ray}" stroke="${color}" stroke-width="5"/>
 <path d="M0 -12V-${length - 6}" stroke="#fffbea" stroke-width="1.6"/>
 <circle cy="-${length + 8}" r="3" fill="${color}" stroke="#351548" stroke-width="1.3"/>
 </g>`;
}).join('');

// The spark rises from the nozzle, then the burst opens quickly and
// slows as the embers drift down. The original gold star remains at rest.
export const fireworks = `<g transform="translate(254 56)">
 <circle r="5" fill="#ffffec" stroke="#ff4e19" stroke-width="3" opacity="0">
 <animate attributeName="opacity" values="0;1;1;0;0" keyTimes="0;.04;.21;.27;1" dur="3.6s" repeatCount="indefinite"/>
 <animate attributeName="cy" values="78;38;0;0" keyTimes="0;.1;.23;1" dur="3.6s" repeatCount="indefinite"/>
 <animate attributeName="cx" values="-4;-9;0;0" keyTimes="0;.1;.23;1" dur="3.6s" repeatCount="indefinite"/>
 </circle>
 <g opacity="0">
 <animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes="0;.21;.28;.69;.94;1" dur="3.6s" repeatCount="indefinite"/>
 <animateTransform attributeName="transform" type="translate" values="0 0;0 0;-4 0;-8 14;-8 14" keyTimes="0;.21;.48;.94;1" dur="3.6s" repeatCount="indefinite"/>
 <g>
 <animateTransform attributeName="transform" type="scale" values=".08;.08;.83;.99;1.08;1.08" keyTimes="0;.21;.34;.55;.94;1" dur="3.6s" repeatCount="indefinite"/>
 ${trails}
 </g>
 </g>
 <path d="M0-19L4-5L16-11L7 0L17 7L5 5L0 19L-4 5L-17 10L-7 0L-16-9L-4-5Z" fill="#ffffef" stroke="#ff9417" stroke-width="2.5" opacity="0">
 <animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes="0;.21;.28;.4;.61;1" dur="3.6s" repeatCount="indefinite"/>
 </path>
</g>`;
