import { stringLights, fireworks } from './seasonal-lights.js';
import hash from 'js-sha512';
import type { AvatarKind } from './avatar.js';
import type { Season } from './season.js';
import { withTiming } from './timing.js';

function motion(type: string, values: string, seconds: number) {
	return `<animateTransform attributeName="transform" type="${type}" values="${values}" dur="${seconds}s" repeatCount="indefinite"/>`;
}

const wings = motion('scale', '1 1;.55 1;1 1', 0.65);
const eyes = '<path d="M-7 0v2M7 0v2" stroke-width="4"/>';
const details = {
	christmas: [
		`<g>${motion('rotate', '0;60', 6)}${[0, 60, 120, 180, 240, 300].map((angle) => `<path transform="rotate(${angle})" stroke="#28688c" d="M0 0V-24M-7-17L0-10 7-17"/>`).join('')}<circle r="6" fill="#eaffff"/></g>`,
		`<g>${motion('rotate', '-8;8;-8', 3)}<path fill="#ff5573" d="M-18-6H18V19H-18Z"/><path fill="#ffdf68" d="M-4-10C-30-13-13-34 0-11C13-34 30-13 4-10ZM-4-8H4V19H-4Z"/><rect x="-21" y="-10" width="42" height="10" rx="3" fill="#29bf88"/><path stroke="#ffdf68" stroke-width="6" d="M0-8V-2"/></g>`,
		`<g>${motion('scale', '1;.85;1', 2.4)}<path fill="#ffce39" d="M0-24L7-8 24-6 11 6 15 23 0 14-15 23-11 6-24-6-7-8Z"/>${eyes}<path d="M-3 5Q0 9 3 5"/></g>`
	],
	'new-year': [
		`<g>${motion('scale', '.65;1;.65', 2)}${Array.from({ length: 8 }, (_, i) => `<path transform="rotate(${45 * i})" fill="${i % 2 ? '#ff6796' : '#42dbc4'}" d="M0-9Q-8-26 0-26T0-9Z"/>`).join('')}<circle r="6" fill="#ffce39"/></g>`,
		`<g>${motion('rotate', '-12;8;-12', 3)}<ellipse fill="#ff6592" cy="-7" rx="17" ry="20"/><path fill="#ff6592" d="M0 13L-4 19H4Z"/><path d="M0 19Q8 24 0 30T1 42"/><path stroke="white" d="M-10-10Q-10-16-5-18"/></g>`,
		`<circle r="22" fill="#ffca55"/><circle r="17" fill="#253368"/><path stroke="white" d="M0 0L-6-10"/><g>${motion('rotate', '0;360', 8)}<path stroke="#ffdf68" d="M0 0V-13"/></g><circle r="3" fill="white"/>`
	],
	spring: [
		`<g transform="rotate(-22)"><g>${wings}<path fill="#b08aff" d="M0 0C-34-41-34 2-15 3C-29 22-4 26 0 6C4 26 29 22 15 3C34 2 34-41 0 0Z"/><path stroke="#fff1bc" stroke-width="6" d="M-14-6h1M13-6h1"/></g><path d="M-6-14L0-5 6-14M0-5V10"/></g>`,
		`<g transform="rotate(-15)"><g>${wings}<path fill="#e0fbff" d="M0-4C-32-22 0-35 0-4C0-35 32-22 0-4Z"/></g><path d="M16 4H24"/><ellipse cy="4" rx="18" ry="13" fill="#ffcf45"/><path stroke-width="5" d="M2-8Q8 4 2 16M11-5Q16 4 11 13"/><circle fill="#241f34" cx="-10" cy="2" r="1.5"/></g>`,
		`<g>${motion('rotate', '-18;14;-18', 3.6)}<circle cy="-12" r="10" fill="#312e41"/><path d="M-5-19L-11-25M5-19L11-25"/><ellipse cy="4" rx="17" ry="18" fill="#ff5265"/><path d="M0-13V21M-8-2h1M7-2h1M-9 9h1M8 9h1" stroke-width="5"/></g>`
	],
	easter: [
		`<g>${motion('rotate', '-8;8;-8', 3.2)}<path fill="#65d687" d="M0-8C-25-16-10-29-3-18C-3-36 12-29 7-17C25-27 21-7 0-8Z"/><path fill="#ff9238" d="M-14-4Q-14-16 0-12Q14-16 14-4Q14 5 0 26Q-14 5-14-4Z"/><path d="M-13-3H-5M11 5H5M-6 15H-2"/></g>`,
		`<g>${motion('translate', '0 0;0 0;0 -8;0 0;0 0', 2.8)}<path fill="white" d="M-13-3C-29-35-9-40-4-6H4C9-40 29-35 13-3C31 24-31 24-13-3Z"/><path stroke="#ff8fad" d="M-13-21L-9-11M13-21L9-11"/>${eyes}<path stroke="#d3517a" d="M-2 6H2L0 8Z"/></g>`,
		`<g>${motion('rotate', '-6;6;-6', 2.2)}<path fill="#ffda50" d="M-18 10Q-22-12-5-15L-9-22L2-17L8-23L7-14Q22-10 18 10Z"/>${eyes}<path fill="#ff9040" d="M-4 5L0 9L4 5Z"/><path fill="#fffdf3" d="M-21 6L-11 13L0 7L11 13L21 6Q19 26 0 26Q-19 26-21 6Z"/></g>`
	]
};

export function seasonalDetail(
	season: Exclude<Season, 'none'>,
	kind: AvatarKind,
	value: string,
	index: number,
	timing: { begin: string; end: string }
) {
	const seed = value
		? parseInt(hash.sha512(value).slice(-4), 16)
		: Number.isInteger(index) && index >= 0 && index < 10
			? index
			: 0;
	const options = details[season];
	const detail = options[seed % options.length];
	const lights =
		kind !== 'robot'
			? ''
			: season === 'christmas'
				? stringLights
				: season === 'new-year'
					? fireworks
					: '';
	// Fit the floating detail between the ninja's headband ties and shoulder.
	const position =
		kind === 'ninja'
			? 'translate(29 173) scale(.75)'
			: season === 'new-year' && kind === 'robot'
				? 'translate(35 163)'
				: 'translate(261 91)';
	const drift = motion(
		'translate',
		season === 'spring' ? '0 0;-9 -10;3 -5;0 0' : '0 0;0 -7;0 0',
		3 + (seed % 5) * 0.4
	);
	return withTiming(
		`${lights}<g transform="${position}" stroke="#241f34" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" fill="none"><g>${drift}${detail}</g></g>`,
		timing.begin,
		timing.end
	);
}
