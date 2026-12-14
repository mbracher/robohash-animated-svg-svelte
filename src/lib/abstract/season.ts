import type { Season } from '../season.js';
import { withTiming } from '../timing.js';
import { designDigits, type AbstractKind, ink, isSciFi } from './design.js';
import { at, mark, repeat, spin, transform, turn } from './svg.js';

const colors = {
	christmas: ['#db2853', '#27b77d', '#ffcb43'],
	'new-year': ['#ffac1d', '#b56cff', '#28cce4'],
	spring: ['#6ec445', '#ff7899', '#ffe462'],
	easter: ['#bd9bff', '#5de4c8', '#ffa0c4']
};

// Keep the center clear. A pair of small corner motifs can be replaced
// without interrupting the underlying avatar's timeline.
export function abstractSeason(
	season: Exclude<Season, 'none'>,
	kind: AbstractKind,
	value: string,
	index: number,
	timing: { begin: string; end: string }
) {
	const [form] = designDigits(value, index);
	const palette = colors[season];
	const profile = {
		'pigment-drift': 0,
		molecular: 0,
		mechanical: 2,
		dataflow: 1,
		'holographic-core': 2,
		bioluminescence: 0,
		'signal-scope': 1,
		'light-lattice': 2,
		'echo-stack': 2,
		'heat-field': 2,
		'kinetic-instruments': 2,
		'grain-flow': 3
	}[kind];
	const motif =
		repeat(3, (i) => {
			const c = palette[(form + i) % 3];
			switch (season) {
				case 'christmas':
					return turn(
						120 * i,
						`<path d="M0 -22V22M-5 -17L0 -12L5 -17M-5 17L0 12L5 17" stroke="#3479b7" fill="none" stroke-width="2.5"/>` +
							at(0, -21, mark(profile, 5, c))
					);
				case 'new-year':
					return turn(
						i * 120,
						repeat(3, (j) =>
							turn(
								40 * j,
								`<path d="M0 -8V-19" stroke="${c}" stroke-width="4"/>` +
									at(0, -22, mark(profile, 3, c))
							)
						)
					);
				case 'spring':
					return turn(
						i * 120,
						`<ellipse fill="${c}" cy="-12" rx="7" ry="11"/>` + at(0, 12, mark(profile, 6, c))
					);
				case 'easter':
					return turn(
						i * 120,
						`<ellipse fill="${c}" cy="-13" rx="7" ry="10"/><path d="M-6 -15L0 -11L6 -15" fill="none"/>`
					);
			}
		}) + mark(profile, 6, palette[form % 3]);
	const framed = isSciFi(kind);
	const corner = framed ? 21 : 36;
	const detail = framed ? `<g transform="scale(.62)">${motif}</g>` : motif;
	const art =
		at(300 - corner, corner, spin(12, detail)) +
		at(corner, 300 - corner, transform('scale', ['1', '.72', '1'], 3, detail));
	return withTiming(
		`<g stroke="${ink}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">${art}</g>`,
		timing.begin,
		timing.end
	);
}
