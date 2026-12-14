import { backdrop } from '../background.js';
import { designDigits, type LightKind } from './design.js';
import {
	animate,
	at,
	circle,
	path,
	polygon,
	repeat,
	round,
	spin,
	tau,
	transform,
	turn,
	xy,
	type Point
} from './svg.js';

// All six digits describe visible features of the resting image. Timing and seasonal
// decorations are independent of the combination count.
const presets = [
	'042000',
	'135123',
	'287254',
	'354317',
	'461475',
	'518546',
	'673668',
	'726781',
	'890839',
	'909992'
];
const layouts = [
	[1, 1],
	[2, 1],
	[3, 1],
	[4, 1],
	[1, 2],
	[1, 3],
	[1, 4],
	[2, 2],
	[3, 3],
	[4, 4]
];
const palettes = {
	'holographic-core': {
		background: '#05152a',
		primary: [188, 199, 170, 212, 182, 224, 160, 193, 236, 206],
		accent: [37, 12, 324, 52, 5, 280, 69, 26, 307, 347]
	},
	bioluminescence: {
		background: '#0d0927',
		primary: [169, 192, 209, 152, 181, 227, 140, 200, 246, 161],
		accent: [327, 265, 14, 300, 350, 44, 316, 283, 337, 23]
	},
	'signal-scope': {
		background: '#041811',
		primary: [135, 158, 103, 179, 125, 195, 149, 91, 170, 114],
		accent: [49, 29, 60, 16, 75, 336, 39, 7, 299, 25]
	}
};

// Each row sets the lit hue, shadow hue and edge lightness. Orange shadows
// cross red at 0°, so use -18° to interpolate along the short arc.
const latticeSurfaces = [
	[187, 230, 67],
	[23, -18, 64],
	[149, 194, 63],
	[212, 260, 70],
	[83, 156, 62],
	[268, 225, 73],
	[355, 313, 69],
	[322, 267, 67],
	[47, 8, 61],
	[240, 216, 91]
];
// The second color digit sets the accent's distance around the color wheel
// and the background. Keep the two signals distinct where their paths meet.
const latticeAccents = [
	[-163, '#040e24'],
	[-141, '#220b1e'],
	[-67, '#051a21'],
	[-96, '#031b19'],
	[143, '#150927'],
	[92, '#24091b'],
	[-115, '#160b21'],
	[169, '#210c12'],
	[68, '#081628'],
	[118, '#0f0b29']
] as const;
function lightColors(kind: LightKind, primary: number, accent: number) {
	if (kind === 'light-lattice') {
		const [hue, shadowHue, edgeLightness] = latticeSurfaces[primary];
		const [offset, background] = latticeAccents[accent];
		return { hue, shadowHue, edgeLightness, background, accentHue: (hue + offset + 360) % 360 };
	}
	const palette = palettes[kind];
	const hue = palette.primary[primary];
	return {
		hue,
		shadowHue: hue,
		edgeLightness: 67,
		background: palette.background,
		accentHue: palette.accent[accent]
	};
}

export function lightDesign(kind: LightKind, digits: number[], id: string) {
	const [form, density, layout, core, primary, accent] = digits;
	const { hue, shadowHue, edgeLightness, accentHue, background } = lightColors(
		kind,
		primary,
		accent
	);
	const [inputs, outputs] = layouts[layout];
	return {
		kind,
		form,
		density,
		layout,
		core,
		inputs,
		outputs,
		id,
		background,
		hue,
		shadowHue,
		accentHue,
		body: `hsl(${hue} 94% var(--rh-body,${edgeLightness}%))`,
		hot: `hsl(${accentHue} 100% var(--rh-accent,69%))`,
		glow: `hsl(${hue} 94% ${edgeLightness}%)`,
		hotGlow: `hsl(${accentHue} 100% 69%)`
	};
}
export type Light = ReturnType<typeof lightDesign>;
export const fade = (alpha: number, art: string) => `<g opacity="${alpha}">${art}</g>`;
export const ring = (r: number, c: string, w = 1) =>
	`<circle r="${round(r)}" fill="none" stroke="${c}" stroke-width="${w}"/>`;
export const curve = (n: number, sample: (t: number) => Point) =>
	'M' + repeat(n + 1, (i) => xy(...sample(i / n)) + ' ');
export function glow(d: Pick<Light, 'id'>, r: number, hot = false) {
	return circle(r, `url(#${d.id}_light${hot ? 1 : 0})`);
}
export function spark(d: Light, r: number, hot = false) {
	return glow(d, r * 5, hot) + circle(r, hot ? d.hot : d.body) + circle(r * 0.48, 'white');
}
export function dashed(art: string, dash: string, distance: number, seconds: number) {
	return `<g stroke-dasharray="${dash}">${animate('stroke-dashoffset', ['0', String(distance)], seconds)}${art}</g>`;
}
export function lightGradients(d: Pick<Light, 'id' | 'glow' | 'hotGlow'>) {
	const defs = [d.glow, d.hotGlow]
		.map(
			(c, i) =>
				`<radialGradient id="${d.id}_light${i}"><stop stop-color="${c}" stop-opacity=".85"/><stop offset=".38" stop-color="${c}" stop-opacity=".23"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`
		)
		.join('');
	return `<defs>${defs}</defs>`;
}
export function lightFrame(d: Light) {
	const grid = repeat(17, (i) => `M-190 ${24 * (i - 8)}h380M${24 * (i - 8)} -190v380`);
	const stars = repeat(100, (i) =>
		circle(
			0.65 + (i % 4) * 0.31,
			i % 3 ? d.body : d.hot,
			183 * Math.sin(i * 81),
			183 * Math.cos(i * 13.8)
		)
	);
	return (
		lightGradients(d) +
		backdrop(
			d.background,
			fade(0.29, glow(d, 198, d.kind === 'bioluminescence')) +
				(d.kind === 'bioluminescence'
					? fade(0.34, stars)
					: fade(0.15, path(grid, d.body, 0.9)) +
						fade(
							0.55,
							path('M-177 -155v-22h22M155 -177h22v22M177 155v22h-22M-155 177h-22v-22', d.body, 1.4)
						))
		)
	);
}

// Pulses move inward for 40% of a cycle, process for 20%, then exit on the right.
export function channels(d: Light) {
	let tracks = '',
		packets = '';
	for (const side of [-1, 1]) {
		const input = side === -1,
			count = input ? d.inputs : d.outputs,
			c = input ? d.body : d.hot;
		for (let j = 0; j < count; j++) {
			const y = count === 1 ? 0 : (j / (count - 1) - 0.5) * 174;
			const route = (t: number): Point => {
				const x = 22 + 156 * t;
				const offset =
					d.kind === 'holographic-core'
						? 0
						: Math.sin(Math.PI * t) *
							Math.sin(t * (d.kind === 'signal-scope' ? 22 : 6) + j) *
							(d.kind === 'signal-scope' ? 12 : 20);
				return [
					side * x,
					d.kind === 'holographic-core' ? y * Math.min(1, t * 1.5) : y * t + offset
				];
			};
			const line = curve(d.kind === 'holographic-core' ? 3 : 42, route);
			tracks += fade(0.49, path(line, c, 1.5)) + at(...route(1), ring(4, c, 1.8));
			const positions = Array.from({ length: 21 }, (_, i) =>
				xy(...route(input ? Math.max(0, 1 - i / 8) : Math.max(0, (i - 12) / 8)))
			);
			const opacity = input
				? ['0', '1', '1', '1', '0', '0', '0', '0', '0', '0', '0']
				: ['0', '0', '0', '0', '0', '0', '0', '1', '1', '1', '0'];
			packets += `<g transform="translate(${xy(...route(0.6))})"><animateTransform attributeName="transform" type="translate" values="${positions.join(';')}" dur="6s" repeatCount="indefinite"/>${animate('opacity', opacity, 6)}${spark(d, count === 1 ? 5 : 3.8, !input)}</g>`;
		}
	}
	return { tracks, packets };
}
export function processor(d: Light) {
	const { body, hot, core } = d;
	const symbol = [
		ring(21, body, 2),
		path(polygon(6, 23), body, 3),
		path(polygon(8, 26, 0, true), hot, 2.4),
		repeat(3, (i) => turn(i * 120, at(0, 12, ring(12, body, 2)))),
		path(polygon(4, 23), hot, 3) + path(polygon(4, 15), body, 1.5),
		ring(18, body, 1.5) + ring(25, hot, 1.5),
		repeat(3, (i) =>
			turn(60 * i, `<ellipse rx="27" ry="9" stroke="${body}" stroke-width="1.5" fill="none"/>`)
		),
		path(polygon(3, 26, -tau / 4), hot, 2.5),
		repeat(4, (i) => turn(90 * i, at(0, 17, circle(5, hot)))),
		repeat(12, (i) => turn(30 * i, path('M0 16V24', body, 3)))
	][core];
	return transform(
		'scale',
		['1', '1', '1', '1', '1.05', '1.48', '1.05', '1', '1', '1', '1'],
		6,
		glow(d, 48) + spin(12, symbol) + spark(d, 7, true)
	);
}

export function lightArtwork(
	kind: LightKind,
	value: string,
	index: number,
	id: string,
	draw: (d: Light) => string
) {
	const d = lightDesign(kind, designDigits(value, index, presets), id);
	// Lattice forms carry their own pulses and occupy the full frame.
	if (kind === 'light-lattice')
		return { color: d.body, form: d.form, markup: lightFrame(d) + draw(d) };
	const { tracks, packets } = channels(d);
	const markup = lightFrame(d) + tracks + draw(d) + packets + processor(d);
	return { color: d.body, form: d.form, markup };
}
