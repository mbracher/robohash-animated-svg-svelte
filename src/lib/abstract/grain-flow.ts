import { backdrop } from '../background.js';
import { designDigits, ink } from './design.js';
import {
	animate,
	at,
	circle,
	frames,
	group,
	movingPath,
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
import { curve, fade, ring } from './light.js';

const { sin, cos, PI } = Math;

function arc([x, y]: Point, [cx, cy]: Point, [endX, endY]: Point) {
	return (u: number): Point => {
		const v = 1 - u;
		return [v * v * x + 2 * v * u * cx + u * u * endX, v * v * y + 2 * v * u * cy + u * u * endY];
	};
}

// Keep the first six choices stable. A seventh hash chunk selects the construction
// within each form, including its handedness. Presets show the original silhouettes.
const presets = [
	'0375340',
	'1264170',
	'2375430',
	'3165240',
	'4206320',
	'5685510',
	'6792490',
	'7465680',
	'8395160',
	'9272710'
];
// Each pigment pairs an outline and midtone for light surfaces, then for dark ones.
const pigments = [
	['#18347a', '#1264e5', '#4b6dbd', '#428cff'],
	['#801033', '#e92160', '#bc4165', '#ff5386'],
	['#05473e', '#019d75', '#228574', '#20c79b'],
	['#30227d', '#6643da', '#7560c8', '#9676ff'],
	['#701b82', '#c125ce', '#a34ab7', '#e261eb'],
	['#942710', '#fa5525', '#c3563a', '#ff7b51'],
	['#004466', '#0094ba', '#277fa3', '#22b8df'],
	['#26405d', '#527db0', '#54769e', '#7aa5d9'],
	['#235125', '#51a51d', '#508849', '#7ac948'],
	['#77351b', '#e98111', '#af6639', '#ff9e38']
];
const accents = [
	'#a4e21f',
	'#00d2cb',
	'#fb2187',
	'#14b7fa',
	'#ff753b',
	'#9c55ff',
	'#12cf73',
	'#f02a3f',
	'#672bee',
	'#ffa619'
];

// Use a brighter highlight for similar pigment and accent hues.
const contrast: Record<number, Record<number, string>> = {
	1: { 2: '#faff88', 7: '#62f6ed' },
	3: { 5: '#62f6ed', 8: '#faff88' },
	9: { 4: '#faff88', 9: '#62f6ed' }
};

export function grainFlow(value: string, index: number, id: string) {
	return sandArtwork(designDigits(value, index, presets), id);
}

export function sandArtwork(digits: number[], id: string) {
	const [form, layers, shape, pose, primary, accent, layout = 0] = digits;
	const style = layout % 5;
	const [deep, grain, darkEdge, darkGrain] = pigments[primary];
	const light = contrast[primary]?.[accent] ?? accents[accent];
	const n = 3 + (layers % 5),
		thick = layers >= 5;
	const period = round(8 + shape * 0.4 + accent * 0.23);
	const tilt = (pose - 4.5) * 3.8;
	const url = (key: string) => 'url(#' + id + '_' + key + ')';
	const defs = `<defs>
 <radialGradient id="${id}_halo"><stop stop-color="${light}" stop-opacity=".85"/><stop offset="1" stop-color="${grain}" stop-opacity="0"/></radialGradient>
 <linearGradient id="${id}_sun" x2=".35" y2="1"><stop stop-color="#fff"/><stop offset=".35" stop-color="${light}"/><stop offset="1" stop-color="${grain}"/></linearGradient>
 <linearGradient id="${id}_rock" x2=".25" y2="1"><stop stop-color="${grain}"/><stop offset=".68" stop-color="${deep}"/><stop offset="1" stop-color="${ink}"/></linearGradient>
 </defs>`;
	const glow = (r: number) => circle(r, url('halo'));
	const sun = (r: number) => circle(r + 1.6, deep) + circle(r, url('sun'));
	const spark = (r: number) =>
		glow(r * 3.5) +
		circle(r + 1.3, deep) +
		circle(r, light) +
		circle(0.4 * r, 'white', -r * 0.2, -r * 0.2);
	const sway = (art: string, angle: number) =>
		transform('rotate', ['0', String(angle), '0', String(-angle), '0'], period, art);
	const solid = (d: string, c = url('rock'), edge = deep) =>
		`<path d="${d}" fill="${c}" stroke="${edge}" stroke-width="1.8"/>`;
	let state = Number(digits.join(''));
	const random = () => {
		state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
		return state / 4294967296;
	};

	// Keep the grain texture fixed on each surface. Moving small clusters costs
	// far less than re-dashing every point of a long path on every frame.
	function texture(art: string) {
		const dash = repeat(8, () => '0.3 ' + round(7.7 + Math.floor(random() * 13)) + ' ');
		return `<g stroke-dasharray="${dash.trim()}">${art}</g>`;
	}
	function trail(route: string, seconds: number, reverse = false) {
		const duration = round(seconds * (0.8 + random() * 0.4));
		const direction = reverse ? ' keyPoints="1;0" keyTimes="0;1" calcMode="linear"' : '';
		const motion = `<animateMotion path="${route}" rotate="${reverse ? 'auto-reverse' : 'auto'}"${direction} dur="${duration}s" repeatCount="indefinite"/>`;
		return (
			`<g opacity="0">${animate('opacity', ['0', '1', '1', '1', '1', '0'], duration)}${motion}` +
			path('M0 0h.1M-8 1h.1M-15 -1h.1M-23 2h.1', deep, 6) +
			path('M0 0h.1M-8 1h.1M-15 -1h.1M-23 2h.1', '#fff', 3.6) +
			'</g>'
		);
	}
	// Scatter grains once in path coordinates. Each stream has two shared dot paths,
	// regardless of its length. Only the small bright trails travel along it.
	function flow(
		route: (track: number) => (u: number) => Point,
		tracks: number,
		seconds: number,
		steps: number,
		spread = 7,
		maxTrails = 3
	) {
		const dots = ['', ''];
		const paths = Array.from({ length: tracks }, (_, j) => {
			const sample = route(j);
			let [x, y] = sample(0);
			let distance = random() * 6;
			let color = j % 2;
			let line = 'M' + xy(x, y);
			for (let i = 1; i <= steps; i++) {
				const [a, b] = sample(i / steps);
				const dx = a - x,
					dy = b - y,
					length = Math.hypot(dx, dy);
				while (distance < length) {
					const u = distance / length,
						v = ((random() * 2 - 1) * spread) / length;
					dots[color] += 'M' + xy(x + dx * u + dy * v, y + dy * u - dx * v) + 'h.1';
					color = 1 - color;
					distance += 3 + random() * 7;
				}
				distance -= length;
				[x, y] = [a, b];
				line += ' ' + xy(x, y);
			}
			return line;
		});
		const center = paths.join('');
		const glints = Math.min(maxTrails, tracks);
		return (
			path(center, deep, thick ? 4.4 : 3.2) +
			path(center, grain, thick ? 3 : 1.8) +
			path(dots[0], grain, thick ? 4.5 : 3.4) +
			path(dots[1], light, thick ? 5.3 : 4.2) +
			repeat(glints, (j) =>
				trail(paths[Math.floor((j * tracks) / glints)], Math.abs(seconds), seconds < 0)
			)
		);
	}
	function dust(count: number, sample: (u: number, v: number) => Point) {
		return repeat(2, (i) =>
			path(
				repeat(count, () => 'M' + xy(...sample(random(), random())) + 'h.1'),
				i ? light : grain,
				i ? 2.6 : 1.9
			)
		);
	}

	function hourglass() {
		const w = 60 + shape * 5;
		return (
			repeat(2, (side) => {
				const s = side ? 1 : -1;
				const width = w * (style === 1 && side ? 0.47 : style === 2 && !side ? 0.5 : 1);
				const bend = [0.85, 1.9, -1.1, 2.4, 0.15][style];
				const lines = frames((t) =>
					repeat(n, (j) =>
						curve(6, (u) => {
							const a = t * s + (tau * j) / n + u * bend;
							const f = style === 3 ? Math.sin(u * PI * 0.85) : style === 4 ? u * u : u;
							return [(9 + width * f) * cos(a), s * (5 + 92 * u) + (2 + 19 * f) * sin(a)];
						})
					)
				);
				const ribs =
					movingPath(lines, deep, thick ? 3.2 : 2, period) +
					texture(movingPath(lines, light, 4.2, period));
				const grains = flow(
					(j) => {
						const x = width * (j - 1) * 0.72;
						return arc(
							[0, 0],
							[x * (style === 3 ? 1.5 : 0.2), 55 * s],
							[style === 3 ? x * 0.42 : x, s * 98 + 10 * cos(j * 19)]
						);
					},
					3,
					(s * period) / 7,
					8,
					11
				);
				const cap =
					style === 0 || style === 3
						? ''
						: at(
								0,
								s * 100,
								`<ellipse rx="${width}" ry="12" stroke="${deep}" stroke-width="3" fill="none"/>` +
									at(width * 0.65, 8, spark(4))
							);
				return ribs + sway(grains, s * 6) + cap;
			}) + spark(6)
		);
	}
	function ridges() {
		const r = 26 + shape * 2.4;
		const sky = [
			sun(r),
			sun(r * 0.77) + at(51, -19, sun(r * 0.47)),
			sun(r) + ring(r + 9, deep, 3) + ring(r + 16, grain, 1.8),
			sun(r) + at(8, -6, circle(r * 0.86, deep)),
			sun(r * 0.75) + repeat(10, (i) => turn(i * 36, at(0, r + 4, spark(3))))
		][style];
		return (
			transform(
				'translate',
				['0 0', '23 0', '0 0', '-23 0', '0 0'],
				period * 2,
				at((pose - 5) * 10, -56, sky)
			) +
			repeat(n, (j) => {
				const k = j / (n - 1),
					y = -10 + k * 86,
					w = 125 - 18 * k;
				const ridge = (u: number): Point => {
					const a = tau * u * (0.64 + 0.1 * shape) + 2.83 * j;
					const wave = style === 2 ? Math.abs(sin(a)) * 2 - 1 : sin(a);
					return [
						w * (2 * u - 1),
						y + (23 - k * 9) * wave + 6 * cos(2 * a + j) + 3 * cos(4 * a + 0.65 * j)
					];
				};
				const edge = curve(34, ridge);
				const grit = dust(32, (u, v) => {
					const [x, h] = ridge(u),
						r = v ** 3 * 29;
					return [x + r * 0.23, h + (random() < 0.38 ? -0.75 : 1) * r];
				});
				return transform(
					'translate',
					frames((a) => xy(9 * sin(a + j), 5 * cos(a + j))),
					period,
					solid(
						edge + 'L' + xy(w - 6, 99) + 'Q0 128 ' + xy(-w + 6, 99) + 'Z',
						j % 2 ? url('rock') : j === 0 ? grain : light
					) +
						path(edge, deep, thick ? 5 : 3) +
						grit +
						texture(path(edge, light, 4)) +
						trail(edge, period / (2.4 + j * 0.25))
				);
			})
		);
	}

	function eclipse() {
		const r = 45 + shape * 3;
		const angle = [-23, 20, -42, 0, -12][style];
		const ringHalf = (front: boolean) => {
			const orbit =
				(j: number) =>
				(u: number): Point => {
					const a = PI * (u + (front ? 0 : 1));
					const radius = r + 15 + ((125 - r - 15) * j) / (n - 1);
					return [
						radius * cos(a),
						(0.18 + 0.05 * style) * radius * sin(a) + 7 * sin(2 * a + j * 0.6)
					];
				};
			return flow(orbit, n, period * 0.35, 18);
		};
		const rim = dust(49, (u, v) => [
			(r + v ** 3 * 22) * cos(tau * u),
			(r + v ** 3 * 22) * sin(tau * u)
		]);
		const disc =
			circle(r + 4, light) +
			circle(r, url('rock')) +
			(style === 1
				? at(-r * 0.22, -r * 0.17, sun(r * 0.7))
				: style === 3
					? ring(r * 0.69, grain, 5) + ring(r * 0.47, light, 2)
					: '');
		const satellites =
			style === 2 || style === 4
				? repeat(style === 2 ? 1 : 3, (j) => turn(j * 120, at(0, -r - 28, sun(9 + shape))))
				: '';
		const extra = style === 4 ? turn(78, ringHalf(false)) : '';
		return sway(
			turn(
				angle,
				ringHalf(false) +
					extra +
					disc +
					spin(period * 2, rim + satellites + at(0, -r, spark(5))) +
					ringHalf(true) +
					(style === 4 ? turn(78, ringHalf(true)) : '')
			),
			10
		);
	}
	function sandfall() {
		const step = 194 / (n - 1),
			width = step * (0.54 + 0.022 * shape);
		const top = (j: number): Point => {
			const k = j / (n - 1);
			const slope = [
				k,
				Math.abs(2 * k - 1),
				1 - Math.abs(2 * k - 1),
				(j % 2) * 0.5 + k * 0.45,
				k * k
			][style];
			return [-97 + step * j, -56 + (94 + shape * 2) * slope];
		};
		const ledges = repeat(n, (j) => {
			const [x, y] = top(j),
				w = width / 2;
			const h = style === 4 ? 17 : 108 - y;
			const base = style === 2 || style === 4 ? 'L' + xy(0, h) + 'Z' : 'V' + h + 'H' + -w + 'Z';
			return at(
				x,
				y,
				solid('M' + xy(-w, 0) + 'H' + w + base) +
					solid('M' + xy(-w, 0) + 'l6 -7h' + round(width) + 'l-6 7Z', light) +
					dust(14, (u, v) => [(u - 0.5) * (width + 12), v * v * 18 - 9])
			);
		});
		// Start each arc at its higher ledge, including on the two-sided cascades.
		const streams = flow(
			(j) => {
				const [x, y] = top(j),
					[xx, yy] = top(j + 1),
					dir = y <= yy ? 1 : -1;
				const from = dir > 0 ? x : xx,
					to = dir > 0 ? xx : x;
				return arc(
					[from + dir * width * 0.4, Math.min(y, yy) - 4],
					[(from + to) / 2, Math.min(y, yy) - 30],
					[to, Math.max(y, yy) - 3]
				);
			},
			n - 1,
			period / 9,
			10,
			6,
			n - 1
		);
		const source = (j: number) => {
			const [x, y] = top(j);
			return at(x, y - 48, spark(5) + flow(() => (u) => [0, 46 * u], 1, period / 12, 1));
		};
		return (
			ledges +
			streams +
			source(style === 1 ? Math.floor(n / 2) : 0) +
			(style === 2 ? source(n - 1) : '')
		);
	}
	function vortex() {
		const spiral =
			(j: number) =>
			(u: number): Point => {
				const a = tau * ((1.5 + shape * 0.15) * u + j / n);
				const r =
					10 +
					105 *
						[
							(1 - u) ** 2,
							1 - u,
							Math.sin(PI * (1 - u) * 0.74),
							(0.5 + 0.5 * cos(u * PI * 3)) * (1 - u),
							(1 - u) ** 3
						][style];
				const drift = [0, 24 * sin(tau * u), 0, 0, 56 * u - 10][style];
				return [drift + r * cos(a), -85 + 187 * u + 0.26 * r * sin(a)];
			};
		return flow(spiral, n, period * 0.6, 55) + at(style === 4 ? 46 : 0, 102, spark(6));
	}
	function pyramid() {
		// Project a stack of polygon sections. Each face and its grains use the same
		// moving corners. The sign of the projected area hides the receding faces.
		const w = 91 + shape * 4;
		const sections = [
			[
				[-100, 0],
				[53, 1]
			],
			[
				[-119, 0],
				[0, 0.88],
				[119, 0]
			],
			[
				[-68, 0.43],
				[54, 1]
			],
			[
				[-112, 0],
				[-45, 0.43],
				[-32, 0.32],
				[13, 0.75],
				[25, 0.6],
				[73, 1]
			],
			[
				[-104, 0.86],
				[88, 0]
			]
		][style];
		const vertex = (t: number, [height, scale]: number[]): Point => [
			scale * w * cos(t),
			height + scale * 34 * sin(t)
		];
		const sides = style === 3 ? 4 + (layers % 2) : n;
		const faces = repeat(sections.length - 1, (k) => {
			const top = sections[k],
				bottom = sections[k + 1];
			const band = top[1] > bottom[1] && style === 3;
			return repeat(sides, (j) => {
				const corner = (t: number, row: number, u: number): Point => {
					const a = t + (tau * j) / sides + pose * 0.29;
					const [x, y] = vertex(a, sections[k + row]),
						[xx, yy] = vertex(a + tau / sides, sections[k + row]);
					return [x + (xx - x) * u, y + (yy - y) * u];
				};
				const opacity = frames((t) => {
					const [x, y] = corner(t, 0, 0),
						[a, b] = corner(t, 1, 1);
					const [c, d] = corner(t, 1, 0),
						[e, f] = corner(t, 0, 1);
					return String(
						round(Math.max(0, Math.min(1, ((a - x) * (d - f) - (b - y) * (c - e)) / -950)))
					);
				});
				const face = frames(
					(t) =>
						'M' +
						xy(...corner(t, 0, 0)) +
						' ' +
						xy(...corner(t, 1, 0)) +
						' ' +
						xy(...corner(t, 1, 1)) +
						' ' +
						xy(...corner(t, 0, 1)) +
						'Z'
				);
				const fill = band ? light : j % 2 ? url('rock') : (j + k) % 4 ? grain : url('sun');
				const surface = `<path d="${face[0]}" fill="${fill}" stroke="${deep}" stroke-width="2">${animate('d', face, period)}</path>`;
				let rays = '';
				if (!band) {
					const count = style === 3 ? 3 : 6;
					const strips = Array.from({ length: count }, (_, i) => (i + random()) / count);
					const lines = frames((t) =>
						strips.map((u) => 'M' + xy(...corner(t, 1, u)) + 'L' + xy(...corner(t, 0, u))).join('')
					);
					// The moving cross-section is interpolated in face coordinates.
					const belt = frames((t) => {
						const height = 0.5 - 0.5 * cos(t + (tau * j) / sides);
						return (
							'M' +
							[0, 1]
								.map((u) => {
									const [x, y] = corner(t, 1, u),
										[a, b] = corner(t, 0, u);
									return xy(x + (a - x) * height, y + (b - y) * height);
								})
								.join(' ')
						);
					});
					rays =
						texture(movingPath(lines, light, thick ? 4.6 : 3.6, period)) +
						movingPath(belt, 'white', 2.4, period);
				}
				return fade(Number(opacity[0]), animate('opacity', opacity, period) + surface + rays);
			});
		});
		const crown =
			style === 2
				? at(0, -95, sun(14 + layers))
				: at(0, style === 4 ? 88 : sections[0][0], spark(5));
		let cap = '';
		if (sections[0][1]) {
			const lid = frames(
				(t) =>
					'M' +
					repeat(
						sides,
						(j) => xy(...vertex(t + (tau * j) / sides + pose * 0.29, sections[0])) + ' '
					) +
					'Z'
			);
			cap = `<path d="${lid[0]}" fill="${light}" stroke="${deep}" stroke-width="2">${animate('d', lid, period)}</path>`;
		}
		return cap + faces + crown;
	}

	function sunburst() {
		const r = 21 + shape * 3.1,
			rays = n + 3 + style;
		const ray = (j: number) => {
			const a = (tau * j) / rays,
				end = style === 3 && j % 2 ? 77 : 124;
			const point = (x: number, y: number): Point => [
				x * cos(a) - y * sin(a),
				x * sin(a) + y * cos(a)
			];
			const bend = [25, -37, 0, 11, 45][style];
			return arc(point(0, -r), point(bend, -84), point(0, -end));
		};
		const corona = flow(ray, rays, period / 6, 12, style === 2 ? 12 : 7);
		const tips = repeat(rays, (j) =>
			turn(
				(360 * j) / rays,
				at(
					0,
					style === 3 && j % 2 ? -77 : -124,
					style === 1 ? solid(polygon(4, 11), light) : style === 2 ? '' : spark(3 + layers * 0.45)
				)
			)
		);
		const core = style === 4 ? sun(r) + circle(0.7 * r, deep) + ring(r + 7, grain, 3) : sun(r);
		return spin(period * 2, corona + tips) + core;
	}

	function arch() {
		const w = (style === 3 ? 41 : 60) + shape * 2.4;
		const archway =
			(j: number) =>
			(u: number): Point => {
				const offset = j * 5.6;
				const x = w + offset;
				const side = u < 0.5 ? -1 : 1;
				const t = Math.abs(u - 0.5) * 2;
				if (style === 1)
					return t < 0.5
						? [side * x * t * 2, -111 - offset + (86 + offset) * 2 * t]
						: [side * x, -25 + 118 * (2 * t - 1)];
				if (style === 2)
					return t < 0.5
						? [side * x * t * 2, -77 - offset]
						: [side * x, -77 - offset + (170 + offset) * (2 * t - 1)];
				if (t > 0.75) return [side * x, 17 + 76 * (t - 0.75) * 4];
				const angle = (t * PI) / 1.5;
				const bulge = style === 3 ? 1 + 0.93 * cos(angle) ** 2 : 1;
				return [side * x * sin(angle) * bulge, 17 - (111 + offset) * cos(angle)];
			};
		const door = flow(archway, n, period * 0.48, 32, 6);
		const feet = repeat(2, (j) =>
			at(
				(j ? 1 : -1) * (w + n * 2.5),
				93,
				spark(5) + dust(40, (u, v) => [(u - 0.5) * 53, v * v * 18])
			)
		);
		const center = [
			sun(19 + shape),
			spin(-period, solid(polygon(10, 25 + shape, -PI / 2, true), light)),
			spin(period, solid(polygon(4, 23 + shape), url('sun'))),
			sun(23 + shape) + at(9, -7, circle(20 + shape, deep)),
			sun(19 + shape)
		][style];
		const portal = at(0, 32, center) + door + feet;
		return style === 4
			? repeat(2, (j) => at((j ? 1 : -1) * 62, 23, group('scale(.5 .75)', portal)))
			: portal;
	}

	function fountain() {
		const spray = (track: number) => {
			const s = track < n ? -1 : 1,
				k = track % n,
				u = k / (n - 1),
				x = 24 + u * 94;
			const base = [0, -74, 75, 0, 40][style];
			const peak = [x * 0.27, x * 0.1, -x * 0.55, x * 1.6, x * 0.4][style];
			return arc(
				[s * base, 91],
				[s * peak, -304 + u * (118 + shape * 10)],
				[s * x, 74 + sin(k * 4) * 14]
			);
		};
		const basin = style === 4 ? solid('M-105 50Q0 161 105 50Q0 86 -105 50Z', url('sun')) : '';
		const jets =
			style === 0 || style === 3
				? at(0, 91, spark(7))
				: repeat(2, (j) => at((j ? 1 : -1) * (style === 4 ? 40 : 75), 91, spark(6)));
		return flow(spray, 2 * n, period * 0.26, 22) + basin + jets;
	}

	function helix() {
		const turns = 0.75 + shape * 0.107;
		const strand = (t: number, u: number, s: number): Point => {
			const a = t + u * tau * turns;
			const w =
				(48 + shape * 3) *
				[1, 0.12 + 1.28 * sin(PI * u), 1.38 - 1.25 * u, 0.85 + 0.3 * cos(4 * PI * u), 1][style];
			return [
				s * w * cos(a) + (style === 4 ? 35 * sin(tau * u) : 0),
				218 * u - 109 + s * 12 * sin(a)
			];
		};
		const bridges = texture(
			movingPath(
				frames((t) =>
					repeat(n * 2, (j) => {
						const u = (j + 0.5) / (2 * n);
						return 'M' + xy(...strand(t, u, -1)) + 'L' + xy(...strand(t, u, 1));
					})
				),
				grain,
				thick ? 4 : 2.6,
				period
			)
		);
		return turn(
			style === 3 ? 90 : 0,
			bridges +
				repeat(2, (j) => {
					const s = j ? 1 : -1;
					const lines = frames((t) => curve(23, (u) => strand(t, u, s)));
					return (
						movingPath(lines, deep, thick ? 10 : 7, period) +
						movingPath(lines, j ? grain : light, thick ? 7 : 4.5, period) +
						texture(
							movingPath(
								frames((t) =>
									curve(18, (u) => {
										const [x, y] = strand(t, u, s);
										return [x + s * 8, y + 5 * sin(21 * u)];
									})
								),
								j ? light : grain,
								3.8,
								period
							)
						)
					);
				})
		);
	}
	const draw = [
		hourglass,
		ridges,
		eclipse,
		sandfall,
		vortex,
		pyramid,
		sunburst,
		arch,
		fountain,
		helix
	][form];
	const level = form === 1 || form === 3;
	const body = draw();
	const art = turn(
		level ? tilt * 0.33 : tilt,
		sway(layout >= 5 ? group('scale(-1 1)', body) : body, level ? 1 : 3)
	);
	// Inherit the host's color-scheme without restarting the SVG timeline. Keep
	// the original presentation attributes for viewers that lack light-dark().
	const dark = { [deep]: darkEdge, [grain]: darkGrain, [ink]: '#344560' };
	// A face can have both a themed fill and stroke. SVG permits only one style per tag.
	const markup = (defs + group('scale(1.23)', art)).replace(/<[^>]+>/g, (tag) => {
		const styles = [];
		for (const [, property, color] of tag.matchAll(/ (stroke|fill|stop-color)="(#[0-9a-f]{6})"/g)) {
			if (dark[color]) styles.push(`${property}:light-dark(${color},${dark[color]})`);
		}
		return styles.length ? tag.replace(/\/?>$/, ` style="${styles.join(';')}"$&`) : tag;
	});
	return {
		form,
		color: grain,
		markup:
			backdrop('#121826', '') + `<g style="color-scheme:var(--rh-scheme,inherit)">${markup}</g>`
	};
}
