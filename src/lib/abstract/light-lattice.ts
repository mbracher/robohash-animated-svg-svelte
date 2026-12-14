import { fade, glow, ring, spark, type Light } from './light.js';
import {
	animate,
	at,
	frames,
	mark,
	movingPath,
	path,
	repeat,
	round,
	tau,
	transform,
	turn,
	xy,
	type Point
} from './svg.js';

const { sin, cos } = Math;
const points = (n: number, sample: (i: number) => Point) =>
	Array.from({ length: n }, (_, i) => sample(i));
const line = (p: Point[]) => 'M' + p.map((v) => xy(...v)).join(' ');
type Track = (t: number) => Point;

// Sample each surface and its attached lights on the same closed timeline.
export function lightLattice(d: Light) {
	const { density, layout, core: detail, body, hot } = d;
	// Each of the five structures has two poses. All ten layout values
	// also set the angle and starting phase independently of the palette.
	const profile = layout % 5;
	const phase = layout * 0.57,
		seconds = round(11 - 0.42 * density);
	// Lit faces approach the primary hue. Cooler or warmer shadows give each face depth.
	const shade = (amount: number) =>
		`hsl(${round(d.hue + (d.shadowHue - d.hue) * Math.max(0, 1 - amount / 62))} 80% ${round(10 + amount * 0.55)}%)`;
	const reflected = (lightness: number) => `hsl(${d.accentHue} 65% ${round(lightness)}%)`;
	const node = (r: number, accent = true) =>
		glow(d, r * 4, accent) +
		(detail >= 5 ? ring(r * 1.55, accent ? hot : body, 1.8) : '') +
		mark(detail % 5, r, accent ? hot : body) +
		mark(detail % 5, r * 0.46, 'white');
	const move = (p: Track, art: string) =>
		transform(
			'translate',
			frames((t) => xy(...p(t))),
			seconds,
			art
		);
	const face = (outlines: string[], fill: string | string[], edge: string, width: number) => {
		const colors = typeof fill === 'string' ? [fill] : fill;
		const motion = outlines.length > 1 ? animate('d', outlines, seconds) : '';
		const pulse = colors.length > 1 ? animate('fill', colors, seconds) : '';
		return `<path d="${outlines[0]}" fill="${colors[0]}" stroke="${edge}" stroke-width="${width}">${motion}${pulse}</path>`;
	};
	const surface = (
		sample: (t: number) => Point[],
		fill: string | string[],
		edge = body,
		width = 1.8
	) =>
		face(
			frames((t) => line(sample(t)) + 'Z'),
			fill,
			edge,
			width
		);
	const wire = (sample: (t: number) => Point[], color = body, width = 2) =>
		movingPath(
			frames((t) => line(sample(t))),
			color,
			width,
			seconds
		);
	// Use literal glow colors on the dark surfaces and in SMIL fill samples.
	// Exposed wires and signals follow the panel theme through body and hot.
	const flash = (base: string, i: number, count: number) =>
		frames((t) => (cos(t * 2 - (i * tau) / count + phase) > 0.72 ? d.hotGlow : base), 32);
	const beam = (p: Point[], color: string, i: number) => {
		const route = line(p);
		return (
			fade(0.18, path(route, color, 8)) +
			path(route, color, 2) +
			`<path d="${route}" pathLength="100" fill="none" stroke="white" stroke-width="3" stroke-dasharray="10 90">${animate('stroke-dashoffset', [String(i * 17), String(i * 17 - 100)], round(1.9 - 0.07 * detail))}</path>`
		);
	};

	function cube() {
		const shape = ['pair', 'stack', 'nested', 'steps', 'cross'][profile];
		function positions(): Point[] {
			switch (shape) {
				case 'pair':
					return [
						[-81, 24],
						[81, -24]
					];
				case 'stack':
					return [
						[0, 94],
						[0, 0],
						[0, -94]
					];
				case 'steps':
					return [
						[-94, 79],
						[0, 0],
						[94, -79]
					];
				case 'cross':
					return [
						[0, 0],
						[-105, 0],
						[105, 0],
						[0, -105],
						[0, 105]
					];
				default:
					return points(2 + Math.floor(density / 4), () => [0, 0]);
			}
		}
		const centers = positions();
		// Nested shells turn together. Linked blocks counter-rotate around
		// their individual centers while the connecting wires follow the corners.
		const corner = (i: number, j: number): Track => {
			const [cx, cy] = centers[j];
			const r =
				shape === 'nested'
					? 79 - (j * (43 + detail)) / (centers.length - 1)
					: (shape === 'pair' ? 44 : shape === 'cross' ? 24 : 29) + detail * 0.5;
			const x = i & 1 ? r : -r,
				y = i & 2 ? r : -r,
				z = i & 4 ? r : -r;
			return (t) => {
				const a = (shape !== 'nested' && j % 2 ? -t : t) + 0.48 + phase,
					pitch = 0.48 + 0.2 * sin(t + phase);
				const depth = z * cos(a) - x * sin(a),
					s = 450 / (490 - depth * cos(pitch) - y * sin(pitch));
				return [cx + s * (x * cos(a) + z * sin(a)), cy + s * (y * cos(pitch) - depth * sin(pitch))];
			};
		};
		return (
			repeat(centers.length, (j) =>
				repeat(8, (i) => {
					const p = corner(i, j);
					const inner = shape === 'nested' && j > 0;
					let art = '';
					for (const bit of [1, 2, 4]) {
						if (i & bit) continue;
						const q = corner(i + bit, j);
						art += fade(
							inner ? 0.55 : 0.9,
							wire((t) => [p(t), q(t)], body, 2.1 + density * 0.11)
						);
					}
					if (j && (inner || i === 0 || i === 7)) {
						const q = corner(i, shape === 'cross' ? 0 : j - 1);
						art += wire((t) => [p(t), q(t)], hot, 1.5);
					}
					if (!inner && (shape === 'nested' || i % 3 === 0))
						art += move(p, node(shape === 'nested' ? 5 : 4, false));
					return art;
				})
			) +
			(shape === 'nested'
				? spark(d, 7, true)
				: centers.map(([x, y]) => at(x, y, spark(d, 5, true))).join(''))
		);
	}

	function city() {
		const shape = ['district', 'spire', 'twins', 'ring', 'avenue'][profile];
		// Lay out the foundations first and paint back to front so a rising
		// roof can never cover a closer tower.
		const plots: {
			x: number;
			y: number;
			w: number;
			baseHeight: number;
			delay: number;
			roofPhase?: number;
			beacon: boolean;
		}[] = [];
		if (shape === 'ring' || shape === 'avenue') {
			const count = (shape === 'ring' ? 14 : 8) + density;
			for (let i = 0; i < count; i++) {
				const u = i / (count - 1),
					a = (tau * i) / count;
				const ripple = sin(i * 4 + detail);
				if (shape === 'ring')
					plots.push({
						x: 132 * cos(a),
						y: 42 + 91 * sin(a),
						w: 245 / count,
						baseHeight: 32 + 12 * ripple - 14 * sin(a),
						delay: a,
						beacon: i % 3 === 0
					});
				else
					plots.push({
						x: (u - 0.5) * 283,
						y: 28 + 92 * u,
						w: 220 / count,
						baseHeight: 20 + 120 * u + 15 * ripple,
						delay: u * 5,
						beacon: i % 3 === 0
					});
			}
		} else {
			const size =
				shape === 'spire' ? 3 + 2 * (density % 3) : shape === 'twins' ? 3 : 4 + (density % 5);
			const w = (shape === 'twins' ? 74 : shape === 'spire' ? 139 : 160) / size;
			for (const bank of shape === 'twins' ? [-1, 1] : [0]) {
				for (let column = 0; column < size; column++)
					for (let row = 0; row < size; row++) {
						const diagonal = column + row;
						const distance = Math.max(
							Math.abs(column - (size - 1) / 2),
							Math.abs(row - (size - 1) / 2)
						);
						const block = 35 + 18 * sin(column * 37 + row * 4 + detail) + density * 3;
						const baseHeight =
							shape === 'district'
								? block
								: shape === 'spire'
									? 22 + 135 * (1 - (distance * 2) / size) ** 2 + density * 2
									: distance === 0
										? 123 + bank * 21 + density * 3
										: block * 0.67;
						plots.push({
							x: (column - row) * w + bank * 87,
							y: (diagonal - size + 1) * w * 0.44 + (shape === 'district' ? 43 : 73 + bank * 12),
							w,
							baseHeight,
							delay: diagonal * 1.13 - column * 0.3 + bank * 2,
							roofPhase: diagonal * 0.18 - column * 0.05 + (bank / tau) * 2,
							beacon: shape === 'district' ? (column + row * 2) % 4 === 0 : distance === 0
						});
					}
			}
		}
		return plots
			.sort((a, b) => a.y - b.y)
			.map(({ x, y, w, baseHeight, delay, roofPhase = delay / tau, beacon }) => {
				const height = (t: number) => baseHeight + 32 * (1 + cos(2 * t - delay + phase));
				const roof: Point[] = [
					[-0.88 * w, 0],
					[0, -0.4 * w],
					[0.88 * w, 0],
					[0, 0.4 * w]
				];
				const wall = (side: number, fill: string) =>
					surface(
						(t) => [
							[0, w * 0.4],
							[side * 0.88 * w, 0],
							[side * 0.88 * w, -height(t)],
							[0, w * 0.4 - height(t)]
						],
						fill,
						shade(68),
						1
					);
				const floors = Math.min(10, Math.floor(baseHeight / 9));
				const walls =
					wall(-1, shade(32)) +
					wall(1, reflected(12)) +
					repeat(floors, (i) =>
						wire(
							(t) => {
								const z = (height(t) * (i + 1)) / (floors + 1);
								return [
									[0, w * 0.4 - z],
									[0.88 * w, -z]
								];
							},
							i % 3 ? reflected(37) : d.glow,
							1.3
						)
					);
				const cap = face([line(roof) + 'Z'], flash(shade(63), roofPhase, 1), body, 1.7);
				return at(x, y, walls + move((t) => [0, -height(t)], cap + (beacon ? node(5) : '')));
			})
			.join('');
	}

	function relay() {
		const shape = (['column', 'disc', 'bevel', 'gem', 'twins'] as const)[profile];
		const sides = 6 + (density % 5),
			feeds = (shape === 'disc' ? 6 : 4) + Math.floor(density / 5);
		const signals = repeat(feeds, (i) => {
			const color = i % 2 ? hot : body;
			const route = {
				column: 'M0 -174 C-161 -125 95 -50 0 0',
				disc: 'M0 -174 C-86 -149 -90 -64 0 0',
				gem: `M0 -174 C${i % 2 ? -94 : 94} -172 0 -49 0 0`,
				twins: 'M0 -174 C132 -174 48 -34 0 0',
				bevel: `M0 -174 C${104 + detail * 4} -165 154 -28 0 0`
			}[shape];
			const start = -i * 19;
			// Each pulse travels inward and resets behind the solid shell.
			const pulse = `<path d="${route}" pathLength="100" fill="none" stroke="${color}" stroke-width="8" stroke-dasharray="6 94" stroke-dashoffset="${start}">${animate('stroke-dashoffset', [String(start), String(start - 100 * (3 + (i % 2)))], seconds)}</path>`;
			return turn(
				(360 * i) / feeds + layout * 7,
				fade(0.16, path(route, color, 12)) +
					path(route, color, 2) +
					pulse +
					at(0, -174, node(7, i % 2 === 1))
			);
		});

		// Project horizontal rings about the vertical axis. The bevels face the
		// viewer at different angles, so cull each panel by projected winding.
		const steps = sides * 4,
			pitch = 0.3 + layout * 0.019;
		function volume(radius: number, height: number, cap: number, waist: number, direction = 1) {
			const rings = [
				[radius * cap, -height],
				[radius, -height * waist],
				[radius, height * waist],
				[radius * cap, height]
			];
			const corner = (i: number, j: number, t: number): Point => {
				const [r, y] = rings[j],
					a = direction * t + (tau * i) / sides;
				return [r * cos(a), y * cos(pitch) + r * sin(a) * sin(pitch)];
			};
			const shell = repeat(sides, (i) => {
				return repeat(3, (j) => {
					const panel = (t: number) => [
						corner(i, j, t),
						corner(i + 1, j, t),
						corner(i + 1, j + 1, t),
						corner(i, j + 1, t)
					];
					const outline = frames((t) => line(panel(t)) + 'Z', steps);
					// Discrete SMIL uses one value per interval, without a repeated endpoint.
					const visibility = Array.from({ length: steps }, (_, step) => {
						const [a, b, c] = panel(((step + 0.5) * tau) / steps);
						return (b[0] - a[0]) * (c[1] - a[1]) < (b[1] - a[1]) * (c[0] - a[0]) ? '1' : '0';
					});
					const colors = frames((t) => {
						const light = 19 * cos(direction * t + (tau * (i + 0.5)) / sides - 0.8) + (i % 2) * 9;
						return j === 2 ? reflected(22 + light * 0.65) : shade(36 - j * 10 + light);
					}, steps);
					return `<g opacity="${visibility[0]}">${animate('opacity', visibility, seconds, true)}${face(outline, colors, d.glow, 1.8)}</g>`;
				});
			});
			const lid = frames((t) => line(points(sides, (i) => corner(i, 0, t))) + 'Z', steps);
			return shell + face(lid, shade(54), d.glow, 2) + at(0, -height * cos(pitch), node(10));
		}
		switch (shape) {
			case 'column':
				return signals + volume(48 + detail * 2, 121, 0.8, 0.82);
			case 'disc':
				return signals + volume(130 + detail, 31 + detail, 0.79, 0.32);
			case 'gem':
				return signals + volume(96 + detail, 114, 0.34, 0.12);
			case 'twins':
				return (
					signals +
					at(-54, -49, volume(60 + detail, 49, 0.73, 0.6)) +
					at(54, 49, volume(60 + detail, 49, 0.73, 0.6, -1))
				);
			default:
				return signals + volume(88 + detail * 1.6, 76 - detail * 2, 0.63, 0.48);
		}
	}

	function tape() {
		const shape = ['arch', 'loop', 'coil', 'pleat', 'ribbon'][profile];
		const count = (shape === 'loop' ? 18 : 10) + density;
		const edge =
			(i: number, s: number): Track =>
			(t) => {
				const u = i / count,
					a = u * (7 + 0.45 * detail) + t + phase;
				const wave = t + phase;
				switch (shape) {
					case 'arch': {
						const angle = Math.PI * (u - 1);
						const r = 122 + s * 42 * cos(a);
						return [
							r * cos(angle) + s * 15 * sin(a),
							70 + r * sin(angle) * 1.13 + 16 * sin(wave + u * 5)
						];
					}
					case 'loop': {
						const angle = tau * u;
						const twist = wave + (1 + (detail % 3)) * angle;
						const r = 112 + s * 46 * cos(twist);
						return [r * cos(angle), r * 0.78 * sin(angle) + s * 34 * sin(twist)];
					}
					case 'coil':
						return [(92 + s * 22) * sin(a), (u - 0.5) * 234 + 25 * cos(a) + s * 28];
					case 'pleat':
						return [
							(u - 0.5) * 260 + s * 24 * sin(a),
							82 * cos(2 * tau * u) + s * (38 + 12 * cos(a))
						];
					default:
						return [
							(u - 0.5) * 278 + s * 28 * sin(a),
							44 * sin(t + u * 6 + phase) + s * 72 * cos(a)
						];
				}
			};
		return repeat(count, (i) => {
			const a = edge(i, -1),
				b = edge(i, 1),
				c = edge(i + 1, 1),
				e = edge(i + 1, -1);
			const color = i % 2 ? reflected(22) : shade(49);
			return (
				surface((t) => [a(t), b(t), c(t), e(t)], flash(color, i, count), d.glow, 2) +
				wire((t) => [a(t), c(t)], shade(79), 1.2) +
				(i % 4 ? '' : move(a, node(5)))
			);
		});
	}

	function road() {
		const shape = ['fork', 'road', 'braid', 'hairpin', 'circuit'][profile];
		const divided = shape === 'fork' || shape === 'braid';
		const samples = shape === 'road' ? 14 : 24;
		// The deck, crossbars and traffic use the same coordinates on each strip.
		function strip(side: number, count: number) {
			const lane =
				(u: number, v: number): Track =>
				(t) => {
					const wave = t + phase;
					const bend = (48 + detail * 4) * sin(wave + u * 5) * (1 - u);
					const bank = v * 22 * cos(wave + u * 3) * u;
					switch (shape) {
						case 'fork': {
							const split = Math.max(0, 1 - u * 1.65);
							const w = 10 + u ** 1.8 * 62;
							return [
								side * (w + 102 * split ** 2) + bend * 0.36 + v * w,
								-116 + 235 * u ** 1.25 + bank * 0.4
							];
						}
						case 'braid': {
							const x = 91 * cos(2 * Math.PI * u + 0.32 * sin(wave));
							return [
								side * x + (16 + 36 * u) * v + bend * 0.23,
								-129 + 258 * u + side * 14 * sin(wave + u * 4) + bank * 0.5
							];
						}
						case 'hairpin': {
							const a = (u - 0.5) * Math.PI * 1.38;
							const r = 112 + v * (14 + 32 * u);
							return [r * sin(a), 42 - r * cos(a) + 17 * sin(a * 2 + wave) + bank * 0.3];
						}
						case 'circuit': {
							const a = tau * u,
								r = 127 + v * (32 + 9 * cos(wave + a));
							return [r * cos(a), r * 0.69 * sin(a) + 23 * sin(2 * a + wave)];
						}
						default:
							return [v * (0.07 + 0.93 * u ** 1.8) * 159 + bend, -108 + 226 * u ** 1.45 + bank];
					}
				};
			const rim = (v: number, t: number) => points(samples + 1, (i) => lane(i / samples, v)(t));
			return (
				surface(
					(t) => [...rim(-1, t), ...rim(1, t).reverse()],
					side < 0 ? reflected(16) : shade(15),
					hot,
					4
				) +
				repeat(19, (i) => wire((t) => [lane(i / 19, -1)(t), lane(i / 19, 1)(t)], shade(43), 1.3)) +
				repeat(count, (i) => {
					const v = (2 * (i + 1)) / (count + 1) - 1;
					// Hide the return segment when a light wraps back to the horizon.
					const progress = (t: number) => ((t * 3) / tau + i * 0.37 + (side < 0 ? 0.42 : 0)) % 1;
					const visible = frames(
						(t) => (progress(t) < 0.065 || progress(t) > 0.935 ? '0' : '1'),
						48
					);
					return (
						wire((t) => rim(v, t), i % 2 ? d.glow : d.hotGlow) +
						transform(
							'translate',
							frames((t) => xy(...lane(progress(t), v)(t)), 48),
							seconds,
							`<g opacity="${visible[0]}">${animate('opacity', visible, seconds)}${spark(d, 4, i % 2 === 0)}</g>`
						)
					);
				}) +
				move(lane(0, 0), node(8))
			);
		}
		const count = density + 3;
		return divided
			? strip(-1, Math.floor(count / 2)) + strip(1, Math.ceil(count / 2))
			: strip(0, count);
	}

	function tree() {
		const shape = ['canopy', 'radial', 'spine', 'binary', 'weeping'][profile];
		// Each radial spoke splits into two terminals.
		if (shape === 'radial') {
			const arms = 4 + (density % 5);
			return (
				repeat(arms, (i) => {
					const end = 122 + density * 2 + (i % 2) * 12;
					const fork = 28 + detail;
					return turn(
						(i * 360) / arms,
						beam(
							[
								[0, 0],
								[0, -72]
							],
							body,
							i
						) +
							repeat(2, (j) => {
								const x = (j ? 1 : -1) * fork;
								return (
									beam(
										[
											[0, -72],
											[x, -99],
											[x, -end]
										],
										hot,
										i + j
									) + at(x, -end, node(7))
								);
							})
					);
				}) + node(10)
			);
		}
		if (shape === 'spine') {
			const tiers = 4 + (density % 5);
			return (
				beam(
					[
						[0, 142],
						[0, -134]
					],
					body,
					0
				) +
				at(0, -134, node(9)) +
				repeat(tiers, (i) => {
					const u = i / (tiers - 1),
						y = 112 - u * 184;
					const reach = 147 + density - 95 * u;
					return repeat(2, (j) => {
						const x = (j ? 1 : -1) * reach,
							top = y - 29 - detail * 2;
						return (
							beam(
								[
									[0, y],
									[x * 0.36, y],
									[x * 0.65, top],
									[x, top]
								],
								body,
								i + j
							) +
							beam(
								[
									[x * 0.65, top],
									[x * 0.65, top - 21]
								],
								hot,
								i
							) +
							at(x, top, node(7)) +
							at(x * 0.65, top - 21, node(5, false))
						);
					});
				})
			);
		}
		const levels = 3 + (density % 2);
		const extent = 141 + density * 3;
		function branch(x: number, y: number, j: number): string {
			return repeat(2, (i) => {
				const end = x + ((i ? 1 : -1) * extent) / 2 ** j;
				const leaf = j === levels;
				let top = y - 202 / levels;
				let route: Point[] = [
					[x, y],
					[end, y - (202 / levels) * (0.4 + detail * 0.05)],
					[end, top]
				];
				if (shape === 'canopy') {
					top =
						y - 172 / levels + (leaf ? Math.abs(end) * 0.53 + 13 * sin(end * 0.11 + detail) : 0);
					route = [
						[x, y],
						[end, y - 15],
						[end, top]
					];
				}
				if (shape === 'weeping') {
					top = leaf ? 28 + 77 * Math.abs(sin(end * 0.03 + detail)) : y - 80 / (levels - 1);
					route = [
						[x, y],
						[end, y + (leaf ? 15 : -8)],
						[end, top]
					];
				}
				return (
					beam(route, leaf ? hot : body, i + j * 2) +
					(leaf ? at(end, top, node(8)) : branch(end, top, j + 1))
				);
			});
		}
		const trunk = shape === 'binary' ? 78 : shape === 'canopy' ? 32 : -45;
		return (
			beam(
				[
					[0, 135],
					[0, trunk]
				],
				body,
				0
			) +
			branch(0, trunk, 1) +
			at(0, 135, node(7))
		);
	}

	function stair() {
		const shape = (['cone', 'waist', 'double', 'helix', 'arc'] as const)[profile];
		const count = 14 + density;
		// Keep each rail attached to the outer corners as its steps turn.
		const rails: Track[][] = [[], []];
		const steps = repeat(count, (i) => {
			const u = i / count;
			const radius = {
				cone: 152 - 128 * u,
				waist: 30 + 118 * cos(Math.PI * u) ** 2,
				double: 112,
				helix: 112,
				arc: 65
			}[shape];
			const axis = shape === 'arc' ? -83 + 167 * sin(u * Math.PI) : 0;
			const step = (side: number) => {
				const p =
					(fraction: number, r: number): Track =>
					(t) => {
						const a = t + phase + (i + fraction) * (0.35 + detail * 0.02) + side * Math.PI;
						return [axis + r * cos(a), 132 - (264 * i) / count + r * 0.28 * sin(a)];
					};
				const inner = shape === 'helix' ? 25 : radius * 0.22;
				const tip = p(0.8, radius);
				rails[side].push(tip);
				return (
					surface(
						(t) => [p(0, inner)(t), p(0, radius)(t), tip(t), p(0.8, inner)(t)],
						flash(side || i % 3 === 0 ? reflected(24) : shade(31), i, count),
						side ? hot : body,
						2
					) + move(tip, node(4, !side))
				);
			};
			return step(0) + (shape === 'double' ? step(1) : '');
		});
		if (shape === 'helix') return steps;
		return (
			steps +
			rails
				.map((rail, side) =>
					rail.length ? wire((t) => rail.map((p) => p(t)), side ? body : hot, 1.6) : ''
				)
				.join('')
		);
	}

	function fan() {
		const shape = ['wheel', 'spray', 'wings', 'shell', 'duet'][profile];
		const count = 7 + density;
		const root: Point = shape === 'spray' ? [0, 104] : shape === 'shell' ? [-88, 100] : [0, 0];
		return (
			repeat(count, (i) => {
				const tip =
					(u: number, radius: number): Track =>
					(t) => {
						const f = (i + u) / count,
							wave = t + phase;
						const spread = 1.75 + 0.05 * detail + 0.34 * sin(wave);
						let r = radius;
						let a = (f - 0.5) * spread;
						switch (shape) {
							case 'wheel':
								a = f * tau + wave + (0.38 * r) / 235;
								r *= 0.68;
								break;
							case 'wings':
								a = (i % 2 ? 1 : -1) * (Math.PI / 2 + (f - 0.5) * spread * 0.76);
								r *= 0.71;
								break;
							case 'duet':
								a = (i % 2 ? 0 : Math.PI) + (f - 0.5) * spread * 0.52;
								r *= 0.69;
								break;
							case 'shell':
								a = -0.23 + f * (1.68 + 0.012 * detail + 0.13 * sin(wave));
								r *= 0.6 + 0.43 * f;
								break;
							default:
								return [0.79 * r * sin(a), 104 - r * cos(a)];
						}
						return [root[0] + r * sin(a), root[1] - r * cos(a)];
					};
				const p = tip(0.32, 235 - 38 * (i % 2));
				return (
					surface(
						(t) => [root, tip(0, 171)(t), p(t), tip(0.92, 173)(t)],
						flash(i % 2 ? reflected(24) : shade(46), i, count),
						body,
						2
					) + move(p, node(5))
				);
			}) + at(...root, node(10))
		);
	}

	function terrain() {
		const shape = ['ridge', 'crater', 'isles', 'mesa', 'peaks'][profile];
		const count = 8 + density;
		function mesh(side: number) {
			const vertex = (i: number, j: number, t: number): Point => {
				const u = j / 18,
					v = i / count;
				const wave = u * (10 + detail) + phase + t * 2 + v * 5 + side;
				const x = (u - 0.5) * (236 + 76 * v);
				switch (shape) {
					case 'crater': {
						const a = u * tau;
						const r = 56 + 95 * v + 11 * sin(3 * a + t + phase);
						return [r * cos(a), r * 0.68 * sin(a) + 31 * v - 12 + 9 * sin(5 * a + 2 * t + v * 6)];
					}
					case 'isles': {
						const y = 121 * v - 70 * sin(u * Math.PI) * (1 + 0.4 * sin(wave));
						return [x * 0.48 + 87 * side, y - 28 + side * 24];
					}
					case 'mesa': {
						const lip = Math.min(1, Math.max(0, (0.39 - Math.abs(u - 0.5)) * 9));
						return [x, 13 + 127 * v - lip * (129 + 18 * cos(wave)) + 8 * sin(phase + t + u * 5)];
					}
					case 'peaks': {
						const mountains = Math.max(0, 1 - 7 * Math.abs(u - 0.22), 1 - 8 * Math.abs(u - 0.72));
						return [x, 13 + 114 * v - mountains * (135 + 32 * cos(wave)) + 14 * sin(wave)];
					}
					default:
						return [
							x,
							-42 + 161 * v - sin(u * Math.PI) * (55 + 40 * sin(wave) + 29 * cos(t + v * 8))
						];
				}
			};
			const row = (i: number, t: number) => points(19, (j) => vertex(i, j, t));
			return repeat(
				count,
				(i) =>
					surface(
						(t) => [...row(i, t), ...row(i + 1, t).reverse()],
						i % 4 ? shade(36 - (i * 28) / count) : reflected(21 - (i * 10) / count),
						i % 4 ? d.glow : d.hotGlow,
						1.6
					) + move((t) => vertex(i, ((i * 7) % 17) + 1, t), node(4))
			);
		}
		return shape === 'isles' ? mesh(-1) + mesh(1) : mesh(0);
	}

	function bridge() {
		const shape = ['central', 'arch', 'viaduct', 'stayed', 'twin'][profile];
		const count = 9 + density;
		const towers =
			shape === 'central'
				? [0.5]
				: shape === 'arch'
					? [0, 1]
					: shape === 'viaduct'
						? [0.15, 0.5, 0.85]
						: [0.2, 0.8];
		const deck = (u: number, s: number): Point => [(u - 0.5) * 296 + s * 19, 61 - 42 * u + s * 15];
		const cable =
			(u: number, s: number): Track =>
			(t) => {
				const [x, y] = deck(u, s);
				const sway = 12 * sin(t + phase + u * 6);
				const height = 96 + detail * 5;
				if (shape === 'arch') return [x, y - 8 - (height + 21 + sway) * 4 * u * (1 - u)];
				if (shape === 'viaduct')
					return [x, y - 21 - height * 0.65 * cos(((u - 0.5) * Math.PI) / 0.35) ** 2 - sway];
				if (shape === 'central') return [x, y - 38 - height - sway];
				return [x, y - 26 - height * cos(((u - 0.2) * Math.PI) / 0.6) ** 2 - sway];
			};
		return [-1, 1]
			.map((s) => {
				const stays = shape === 'central' || shape === 'stayed';
				const cables = stays ? '' : wire((t) => points(33, (i) => cable(i / 32, s)(t)), hot, 3);
				const hangers = repeat(count, (i) => {
					const u = i / (count - 1);
					const top = stays ? (u < 0.5 ? towers[0] : towers[towers.length - 1]) : u;
					return wire((t) => [deck(u, s), cable(top, s)(t)], stays && i % 2 ? hot : body, 1.6);
				});
				const supports = towers
					.map(
						(u) =>
							wire((t) => [cable(u, s)(t), [deck(u, s)[0], 131 - 41 * u]], body, 7) +
							move(cable(u, s), node(7))
					)
					.join('');
				return cables + hangers + supports + beam([deck(0, s), deck(1, s)], body, s);
			})
			.join('');
	}

	const art = [cube, city, relay, tape, road, tree, stair, fan, terrain, bridge][d.form]();
	return turn(
		(layout - 4.5) * 2.1,
		transform(
			'rotate',
			frames((t) => String(round(3 * sin(t)))),
			seconds,
			art
		)
	);
}
