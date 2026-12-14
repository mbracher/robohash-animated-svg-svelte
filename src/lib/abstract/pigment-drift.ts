import { designDigits } from './design.js';
import {
	circle,
	frames,
	movingPath,
	repeat,
	round,
	tau,
	transform,
	xy,
	type Point
} from './svg.js';

const { sin, cos, PI } = Math;
// Body ink, preset wash and splatter. Seeded drawings choose their wash independently.
const inks = [
	['#073fc0', '#007e84', '#673bea'],
	['#a9008e', '#d44000', '#5020cf'],
	['#006541', '#084ad3', '#985700'],
	['#4c0ce0', '#007c9b', '#d10078'],
	['#9c5900', '#004ed5', '#c40c70'],
	['#007577', '#b94d00', '#0069bf'],
	['#c30553', '#5721ca', '#ca4600'],
	['#497000', '#a700b5', '#007766'],
	['#ce3400', '#c90076', '#0068a3'],
	['#0066a1', '#d10c42', '#7c19d4']
] as const;
const washes = [
	'#da2041',
	'#007746',
	'#b85100',
	'#6b16dd',
	'#006bbd',
	'#d00089',
	'#8c6600',
	'#00807c',
	'#2144da',
	'#8e0db0'
];
const signals = [
	'#c40064',
	'#007026',
	'#c63300',
	'#7e08cf',
	'#005ebc',
	'#c01024',
	'#945500',
	'#007669',
	'#3122e3',
	'#ce0050'
];
type Stroke = (u: number, t: number) => [number, number, number?];

export function pigmentDriftArtwork(value: string, index: number) {
	const digits = designDigits(value, index);
	// Display every palette once in the preset gallery.
	if (!value) digits[4] = [0, 3, 5, 6, 7, 9, 8, 2, 1, 4][digits[0]];
	return pigmentDriftDrawing(digits, !value);
}

export function pigmentDriftDrawing(
	[form, structure, nib, pose, pigment, seal]: number[],
	preset = false
) {
	const [base, presetWash, splatter] = inks[pigment];
	// Resolve four colors once on the parent instead of repainting the SVG markup on a theme change.
	const palette = {
		ink: base,
		wash: preset ? presetWash : washes[seal],
		fleck: splatter,
		signal: signals[seal]
	};
	const paint = Object.entries(palette)
		.map(([name, hex]) => `--pd-${name}:color-mix(in srgb,${hex},white var(--rh-pigment-lift,0%))`)
		.join(';');
	const color = 'var(--pd-ink)',
		wash = 'var(--pd-wash)',
		fleck = 'var(--pd-fleck)';
	// Keep the familiar gallery silhouettes. The nib also changes how the stroke splits and folds.
	const style = preset ? 0 : nib % 5;
	// Offset the wave and orientation even when two seeds share their first four digits.
	const phase = preset ? 0 : (pose * tau) / 10 + seal * 0.73;
	const signal = 'var(--pd-signal)';
	const fit = [1.44, 1.44, 1.33, 1.44, 1.34, 1.36, 1.36, 1.44, 1.44, 1.42][form];
	const period = round(8 + structure * 0.38 + nib * 0.17);
	const n = 4 + (structure % 5),
		spread = structure - 4.5;
	const strokes: { sample: Stroke; weight: number; count: number }[] = [];
	function add(sample: Stroke, weight = 1, count = 2) {
		strokes.push({ sample, weight, count });
	}
	const sides = [-1, 1];
	switch (form) {
		case 0: {
			// Each fork inherits its moving junction, then bends in a delayed wave.
			const current = 2.7 + structure * 0.67 + phase + (nib >= 5 ? PI : 0);
			const trunk: Stroke = (u, t) => [
				-99 + (103 + spread * 2) * u,
				54 - 60 * u + 15 * sin(5 * u + 0.5) + 10 * sin(t + current - 5 * u),
				18 * sin(t + current - 3 * u)
			];
			add(trunk, 2.1, 1);
			function fork(
				parent: Stroke,
				at: number,
				x: number,
				y: number,
				bend: number,
				delay: number,
				weight: number
			) {
				const branch: Stroke = (u, t) => {
					const [a, b, z = 0] = parent(at, t);
					const phase = t + current - delay - 3 * u;
					const wave = sin(PI * u) * (bend + 11 * sin(phase));
					return [
						a + (x - a) * u + wave * 0.6 + 9 * u * sin(phase),
						b + (y - b) * u + wave + 12 * u * cos(phase),
						z * (1 - u) + u * 30 * sin(phase)
					];
				};
				add(branch, weight, weight > 0.55 ? 1 : 0);
				return branch;
			}
			const rise = fork(trunk, 0.43 - style * 0.065, -22 + spread * 4, -92, -15, 2, 1.1);
			const reach = fork(trunk, 1, 93, -49, 17, 4, 1.25);
			const fall = fork(trunk, 0.83 - style * 0.12, 70, 69 + spread * 3, -11, 3, 0.89);
			fork(rise, 0.48, -75, -50, 8, 4, 0.48);
			fork(reach, 0.39, 47, -91, 5, 5, 0.64);
			fork(fall, 0.61, 97, 16, 13, 6, 0.46);
			if (structure % 2) fork(rise, 0.72, 4, -69, 11, 5, 0.42);
			if (structure % 3) fork(fall, 0.4, 16, 88, 10, 5, 0.53);
			if (structure >= 5) fork(reach, 0.71, 99, -12, -6, 6, 0.38);
			break;
		}
		case 1:
			add(
				(u, t) => {
					const a = tau * u,
						b = 36 + spread * 3,
						loop = [2, 3, 4, 2, 5][style] * a,
						radius = style === 3 ? 55 + 19 * sin(2 * a + t) : 59;
					return [
						b * sin(a) + radius * sin(loop),
						b * cos(a) - radius * cos(loop),
						36 * sin(loop + a + t)
					];
				},
				1,
				4
			);
			break;
		case 2:
			for (let i = 0; i < n; i++)
				add((u, t) => [
					169 * (i / (n - 1) - 0.5) * [1, 1 - u * 0.72, 0.35 + 0.65 * u, 1, 0.85][style] +
						(u - 0.5) * (12 + spread * 3 + 15 * sin(t + u * 5 + i)) +
						(style >= 3 ? 23 * sin(u * style * 1.6 + t) : 0),
					-78 + 12 * sin(i * 1.4 + t) + (123 + 41 * cos(i * 2.14 + t + phase)) * u,
					14 * sin(i + t)
				]);
			break;
		case 3:
			for (const s of sides)
				add((u, t) => {
					const a =
							u *
								PI *
								([2.5, 1.85, 3.8, 2, 3][style] +
									(style === 1 ? 0.05 : 0.13) * spread +
									0.33 * sin(t + phase)) -
							0.72,
						r = 76 * (1 - u) + 6;
					return [
						s * (53 - r * cos(a)),
						(style === 3 ? 1 : s) * r * sin(a) * (style === 4 ? 0.54 : 1.13) + 6 * s,
						s * 24 * cos(a + t)
					];
				});
			break;
		case 4: {
			const spine: Stroke = (u, t) => [
				166 * u - 83,
				73 - 145 * u + 13 * sin(t + u * 4) + (style === 3 ? 33 * sin(PI * u) : 0),
				0
			];
			add(spine, 1, 1);
			for (let i = 0; i < 2 * n; i++)
				for (const s of sides)
					add(
						(u, t) => {
							const f = 0.07 + (i * 0.81) / (2 * n),
								[x, y] = spine(f, t),
								w =
									(50 + spread * 3) *
									sin(f * PI) *
									(style === 1 ? 1.5 - f : style === 2 ? 0.35 + f : 1);
							if (style === 4 && s < 0) u *= 0.25;
							const twist = t + f * 3;
							return [
								x + u * (s === 1 ? w + 18 : -7 + 9 * sin(t)),
								y - u * (s === 1 ? 10 : w + 17) + 8 * sin(u * 4) * u,
								s * u * 32 * sin(twist)
							];
						},
						0.34,
						i % 3 === 0 ? 1 : 0
					);
			break;
		}
		case 5: {
			// Split the rift into chambers, or let a third thread run through its center.
			const chambers = [1, 2, 3, 1, 2][style];
			for (const s of style >= 3 ? [-1, 0, 1] : sides)
				add((u, t) => [
					230 * u - 115,
					s *
						(10 +
							(38 + spread * 4 + 19 * cos(t + phase)) * sin(u * PI * chambers) ** 2 +
							9 * sin(tau * u * 2 + t * s)) +
						(style === 3 ? 29 : 12) * sin(u * 8 + t + phase),
					s * 22 * sin(t + u * 6)
				]);
			break;
		}
		case 6:
			for (let i = 0; i < n + 2; i++)
				add(
					(u, t) => {
						const a =
							(i / (n + 1) - 0.5) *
								Math.max(
									0.82,
									[1.55, 2.4, 1.08, 1.8, 1.25][style] + 0.48 * cos(t + phase) + 0.07 * spread
								) +
							[0.24, 0.1, 0.46, -0.36, 0.18][style] * sin(4 * u + t + phase);
						if (style === 4 && i % 2) u *= 0.58;
						return [114 * u * sin(a), 62 - 148 * u * cos(a), 42 * u * cos(t + i * 0.7)];
					},
					0.7,
					1
				);
			break;
		case 7:
			for (const s of style === 3 ? [-1, 0, 1] : sides)
				add((u, t) => {
					const a = t + phase + u * PI * ([2.9, 1.7, 4.7, 3, 2.3][style] + spread * 0.21);
					const radius = style === 4 ? 22 + 50 * u : 55;
					return [
						s * radius * cos(a) + (style === 1 ? 33 * sin(t + tau * u) : 0),
						196 * u - 98,
						s * radius * sin(a)
					];
				});
			break;
		case 8:
			for (let i = 0; i < n; i++)
				add(
					(u, t) => {
						const a =
								(tau * i) / n +
								[0.25, 0.48, 0.12, 0.34, 0.15][style] * sin(tau * u) +
								[0.35, 0.12, 0.67, 0.24, -0.37][style] * sin(t + phase + u * 3),
							r =
								(style === 4 ? 36 : 12) +
								(style === 3 && i % 2
									? 40
									: (style === 4 ? 54 : 77) + spread * 2 + 10 * sin(i + t)) *
									sin(PI * u);
						return [r * cos(a), r * sin(a), 35 * sin(t + (tau * i) / n) * sin(PI * u)];
					},
					0.63,
					1
				);
			break;
		case 9:
			for (const s of sides)
				add((u, t) => [
					s * (94 - 83 * u + [0, -35, 16, -20, -35][style] * sin(PI * u)) +
						(style === 3 ? 52 * u : 0),
					-82 + 165 * u + 12 * sin(t + 5 * u) * sin(PI * u),
					s * 41 * cos(t) * sin(PI * u)
				]);
			add((u, t) => [
				188 * u - 94,
				-82 + ([29, 5, 85, 42, 60][style] + spread * 5 + 23 * sin(t)) * sin(PI * u),
				40 * cos(t) * sin(PI * u)
			]);
	}

	// Project each stroke and its attached grains through the same rocking plane.
	function project([x, y, z = 0]: ReturnType<Stroke>, t: number): Point {
		const a = 0.46 * sin(t + pose * 0.48 + phase),
			depth = z * cos(a) - x * sin(a),
			// Leave room for the grain halo when the outer tips swing forward.
			scale = fit / (1 - depth / 540);
		const px = (x * cos(a) + z * sin(a)) * scale,
			py = y * scale;
		// Wider rotations can bring a corner to the edge. Ease the tips into the grain margin.
		const r = Math.hypot(px, py);
		if (preset || r <= 150) return [px, py];
		const inset = (150 + 24 * Math.tanh((r - 150) / 24)) / r;
		return [px * inset, py * inset];
	}
	let state = 1 + structure * 31 + nib * 503 + form * 811;
	function random() {
		state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
		return state / 4294967296;
	}
	let brush = '',
		dots = '';
	const total = strokes.reduce((sum, s) => sum + s.weight, 0);
	strokes.forEach(({ sample, weight, count }, j) => {
		const point = (u: number, t: number) => xy(...project(sample(u, t), t));
		const steps = Math.max(9, Math.ceil((105 * weight) / total));
		const strokeInk = !preset && j % 2 ? wash : color;
		const width = weight * (0.72 + nib * 0.09);
		brush += movingPath(
			frames((t) => 'M' + repeat(steps + 1, (i) => point(i / steps, t) + ' '), 12),
			strokeInk,
			Math.max(2, 0.65 + width * 3.15),
			period
		);
		// Short round-capped marks group dry pigment into tufts, one transform per tuft.
		if (weight > 0.2)
			brush += repeat(steps, (i) => {
				const u = (i + random()) / steps;
				const pressure =
					(form === 1 ? 1 : 0.46 + 0.54 * sin(PI * u)) *
					(1 + 0.35 * sin(24 * u + j) + 0.25 * cos(44 * u + j));
				const size = Math.sqrt(width) * pressure;
				// Let a second ink pool along each stroke, keeping the seed's grain positions.
				const pool = sin(tau * u + j * 2.4) > 0 ? wash : color;
				const grains = repeat(2, (k) => {
					const marks = repeat(k ? 8 : 15, () => {
						const radius = (4.8 * size + 17 * random() ** 6) * Math.sqrt(random()),
							a = tau * random();
						return 'M' + xy(radius * cos(a), radius * sin(a)) + 'h.1';
					});
					return `<path stroke="${k ? pool : fleck}" d="${marks}" stroke-width="${round((k ? 4.7 : 1.9) * size)}"/>`;
				});
				// Front-facing strands gain weight as the helix and knot turn.
				const tuft =
					form === 7 || form === 1
						? transform(
								'scale',
								frames((t) => String(round(1 + (sample(u, t)[2] ?? 0) / 105)), 12),
								period,
								grains
							)
						: grains;
				return transform(
					'translate',
					frames((t) => point(u, t), 12),
					period,
					tuft
				);
			});
		dots += repeat(count, (i) => {
			const offset = (i + 0.28) / count;
			const positions = frames(
				(t) => {
					const phase = t / tau + j * 0.371 + offset;
					// Follow the closed knot continuously. Other signals return along open strokes.
					const u = form === 1 ? phase % 1 : (1 - cos(phase * tau)) / 2;
					return point(u, t);
				},
				form === 1 ? 96 : 48
			);
			return transform(
				'translate',
				positions,
				period,
				circle(6.6, 'var(--rh-panel,white)') + circle(5, signal)
			);
		});
	});
	const art = `<g style="${paint}">${brush}${dots}</g>`;
	const tilt = preset ? (pose - 4.5) * 4 : (pose - 4.5) * 19 + (seal - 4.5) * 7;
	return {
		form,
		color: base,
		markup: transform(
			'rotate',
			frames((t) => String(round(tilt + 6 * sin(t)))),
			period,
			art
		)
	};
}
