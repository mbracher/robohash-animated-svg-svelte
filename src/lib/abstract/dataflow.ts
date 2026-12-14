import { type Design, mix } from './design.js';
import {
	animate,
	at,
	circle,
	frames,
	group,
	movingPath,
	path,
	polar,
	polygon,
	repeat,
	round,
	spin,
	tau,
	transform,
	xy,
	type Point
} from './svg.js';

const { cos, sin, PI, min, max } = Math;
const between = (a: Point, b: Point, f: number): Point => [
	a[0] + (b[0] - a[0]) * f,
	a[1] + (b[1] - a[1]) * f
];
const route = (points: Point[]) => 'M' + points.map((p) => xy(...p)).join('L');

export function dataflow(d: Design) {
	const { body, shade, edge, hot, base, light, steel, count, weight, style, collar } = d;
	const sides = [4, 6, 3, 8, 16][style];
	function rail(points: Point[]) {
		const track = route(points);
		return (
			at(0, 3, path(track, edge, 8 * weight)) +
			path(track, steel, 7 * weight) +
			path(track, light, 2)
		);
	}
	// Project the cap and the visible side faces of one extruded polygon.
	function block(r: number, height: number, color: string, h = 0) {
		const points = Array.from({ length: sides }, (_, i): Point => {
			const [x, y] = polar(r, h + (i * tau) / sides);
			return [x, y * 0.54 - height / 2];
		});
		const faces = repeat(sides, (i) => {
			const a = points[i],
				b = points[(i + 1) % sides];
			if (a[0] <= b[0]) return '';
			const fill = mix(color, round(68 - 24 * cos(h + ((i + 0.5) * tau) / sides)));
			return `<path fill="${fill}" d="${route([a, b, [b[0], b[1] + height], [a[0], a[1] + height]])}Z"/>`;
		});
		return (
			faces +
			`<path fill="${mix(color, 79, 'white')}" stroke="${mix(color, 49, 'white')}" stroke-width=".8" d="${route(points)}Z"/>`
		);
	}
	function chip(p: Point, r: number, c: string, h = 0) {
		r *= d.heavy ? 1.06 : 0.92;
		const cap = group(
			'scale(1 .54)',
			spin(
				6,
				`<path d="${polygon(sides, 0.57 * r, h)}" fill="${c}"/>` + circle(0.13 * r, light, 0.32 * r)
			)
		);
		return at(
			...p,
			block(r, r * 0.46, base, h) +
				at(0, -0.23 * r, block(0.89 * r, 0.33 * r, light, h)) +
				at(0, -0.4 * r, block(0.62 * r, 0.46 * r, c, h)) +
				at(0, -0.64 * r, cap + (collar ? circle(0.19 * r, edge) : ''))
		);
	}
	function packet(c: string, r = 9) {
		const size = r * weight;
		return (
			block(size, size, c, 0.23) +
			(collar ? at(0, -size * 0.52, block(r * 0.45, r * 0.21, edge, 0.23)) : '')
		);
	}
	// A stopped transfer rests along the edge. Once running it repeats from the source.
	function transfer(from: Point, to: Point, c: string, f = 0.5, duration = 3) {
		return `<g transform="translate(${xy(...between(from, to, f))})"><animateTransform attributeName="transform" type="translate" values="${xy(...from)};${xy(...to)}" dur="${duration}s" repeatCount="indefinite"/>${packet(c)}</g>`;
	}
	function broadcast() {
		const n = count + 4;
		const rays = repeat(n, (i) => {
			const h = (i * tau) / n - 0.5,
				p: Point = [95 * cos(h), 85 * sin(h) + 4];
			return rail([[0, 4], p]) + transfer([0, 4], p, hot) + chip(p, 17, body, h);
		});
		return rays + chip([0, 5], 40, shade) + at(0, -20, packet(hot, 14));
	}
	function reduce() {
		function ring(y: number, r: number, i: number, front: boolean) {
			const arc = `M${r} 0A${r} ${round(0.34 * r)} 0 0 ${front ? 1 : 0} -${r} 0`;
			const length = i === 1 ? 80 : -80;
			return at(
				0,
				y,
				at(0, 7, path(arc, edge, 10 * weight)) +
					path(arc, [body, shade, mix(hot, 65)][i], 10 * weight) +
					`<g stroke-dasharray="6 14">${path(arc, light, 6, animate('stroke-dashoffset', ['0', String(front ? length : -length)], 4))}</g>`
			);
		}
		return (
			transfer([0, 57], [0, 102], hot) +
			repeat(3, (i) => {
				const r = 89 - i * 29,
					y = -52 + i * 53,
					n = 4 + count - i;
				const incoming = repeat(n, (j) => {
					const h = (j * tau) / n;
					const orbit = Array.from({ length: 13 }, (_, k) => {
						const angle = h + ((i === 1 ? -1 : 1) * tau * k) / 12,
							R = (r - 16) * (1 - (0.53 * k) / 12);
						return xy(R * cos(angle), y - 23 + (53 * k) / 12 + R * 0.32 * sin(angle));
					});
					return transform(
						'translate',
						orbit,
						4,
						packet(i === 2 ? hot : j % 2 ? shade : body, 9 + i * 1.6)
					);
				});
				return ring(y, r, i, false) + incoming + ring(y, r, i, true);
			})
		);
	}
	function pipeline() {
		const a: Point = [86, -44],
			b: Point = [-86, 44];
		const stations: Point[] = [
			[-87, -40],
			[0, -83],
			a,
			...Array.from({ length: count }, (_, i) => between(a, b, (i + 1) / (count + 1))),
			b,
			[0, 83],
			[87, 40]
		];
		const transfers = stations
			.slice(1)
			.map((p, i) => transfer(stations[i], p, i < 2 ? body : hot))
			.join('');
		return (
			rail(stations) +
			transfers +
			stations
				.map((p, i) =>
					chip(
						p,
						i > 2 && i < stations.length - 3 ? 14 : 19,
						i < 2 ? body : i < stations.length - 2 ? shade : hot
					)
				)
				.join('')
		);
	}
	function parallel() {
		const n = count + 2,
			top: Point = [0, -84],
			end: Point = [0, 85];
		return (
			repeat(n, (i) => {
				const p: Point = [-76 + (152 * i) / (n - 1), 0];
				const data = `<g transform="translate(${xy(...between(top, p, 0.54))})"><animateTransform attributeName="transform" type="translate" values="${xy(...top)};${xy(...p)};${xy(...p)};${xy(...end)}" keyTimes="0;.44;.56;1" dur="4s" repeatCount="indefinite"/>${packet(hot, 10)}</g>`;
				return rail([top, p, end]) + data + chip(p, min(29, 78 / n), i % 2 ? shade : body);
			}) +
			chip(top, 30, body, PI / 6) +
			chip(end, 30, hot, PI / 6)
		);
	}
	function feedback() {
		const point = (h: number): Point => [93 * cos(h), 55 * sin(2 * h) + 26 * cos(h)];
		const n = count + 2;
		return (
			rail(Array.from({ length: 81 }, (_, i) => point((i * tau) / 80))) +
			repeat(n * 2, (i) =>
				transform(
					'translate',
					frames((t) => xy(...point(t + ((i + 0.32) * PI) / n - PI / 2)), 32),
					12,
					packet(i < n ? body : hot, 10)
				)
			) +
			chip([0, 0], 32, hot) +
			chip(point(0), 18, body) +
			chip(point(PI), 18, hot)
		);
	}
	function batch() {
		const n = count + 2;
		let links = rail([
				[0, 25],
				[76, 65]
			]),
			stack = '';
		for (let i = 0; i < n; i++) {
			const p: Point = [-72, -56 + (108 * i) / (n - 1)],
				target: Point = [0, 12 - (70 * i) / n],
				c = i % 2 ? hot : body;
			links += rail([p, target]) + chip(p, min(20, 73 / n), c);
			const start = (0.43 * i) / (n - 1);
			const times = Array.from({ length: 21 }, (_, j) => j / 20);
			const amount = (t: number) => min(1, max(0, (t - start) / 0.27));
			const positions = times.map((t) => {
				const [x, y] = between(p, target, amount(t)),
					out = max(0, (t - 0.72) / 0.28);
				return xy(x + 72 * out, y + 40 * out);
			});
			const layer = block(29, 55 / n, c);
			stack += `<g transform="translate(${xy(...target)})"><animateTransform attributeName="transform" type="translate" values="${positions.join(';')}" dur="4s" repeatCount="indefinite"/><g><animateTransform attributeName="transform" type="scale" values="${times.map((t) => round(0.45 + 0.55 * amount(t))).join(';')}" dur="4s" repeatCount="indefinite"/>${layer}</g></g>`;
		}
		return links + chip([0, 26], 46, base) + stack;
	}
	function sort() {
		const n = 3 + count;
		return repeat(n, (i) => {
			const x = -76 + (152 * i) / (n - 1),
				r = 70 / n;
			const y = (t: number) => 70 - (32 + 94 * ((1 + cos(t)) * 0.5 - (i / (n - 1)) * cos(t)));
			const rod = frames((t) => `M0 70V${round(y(t))}`);
			return at(
				x,
				0,
				rail([
					[0, -76],
					[0, 70]
				]) +
					movingPath(rod, i % 2 ? body : hot, r * 1.3, 4) +
					transform(
						'translate',
						frames((t) => xy(0, y(t))),
						4,
						chip([0, 0], r * 0.95, i % 2 ? hot : body)
					)
			);
		});
	}
	function filter() {
		const n = 3 + count;
		return repeat(n, (i) => {
			const x = -74 + (148 * i) / (n - 1),
				pass = i % 2 === 0;
			const a: Point = [x, -80],
				b: Point = [x, pass ? 86 : 3];
			return (
				rail([a, b]) +
				transfer(a, b, pass ? body : hot, 0.2 + i * 0.09, pass ? 4 : 2) +
				chip([x, 0], min(24, 78 / n), pass ? body : hot)
			);
		});
	}
	function buffer() {
		const n = count + 3;
		const blocks = repeat(n, (i) => {
			const position = (t: number) => ((i + 0.38 + (t / tau) * n) % n) / n;
			const offsets = frames((t) => xy(0, -90 + 180 * position(t)), n * 8);
			const scales = frames((t) => String(round(0.36 + 0.64 * sin(PI * position(t)))), n * 8);
			const opacity = frames((t) => (position(t) < 0.06 || position(t) > 0.94 ? '0' : '1'), n * 8);
			const c = i === 0 ? hot : body;
			return `<g opacity="${opacity[0]}">${animate('opacity', opacity, 10)}${transform('translate', offsets, 10, transform('scale', scales, 10, block(51, 14, c) + (collar ? at(0, -7, block(32, 6, edge)) : '')))}</g>`;
		});
		return (
			rail([
				[0, -99],
				[0, 99]
			]) +
			blocks +
			chip([0, -90], 21, hot) +
			chip([0, 94], 21, body)
		);
	}
	function shuffle() {
		const n = count + 3;
		return (
			repeat(n, (i) => {
				const x = -67 + (134 * i) / (n - 1),
					a: Point = [x, -67],
					b: Point = [-x, 67];
				return (
					rail([a, b]) +
					transfer(a, b, i % 2 ? body : hot, (0.57 + i / n) % 1, 2.4 + i * 0.38) +
					chip(a, 63 / n, body) +
					chip(b, 63 / n, hot)
				);
			}) + chip([0, 0], 29, hot)
		);
	}
	return [broadcast, reduce, pipeline, parallel, feedback, batch, sort, filter, buffer, shuffle][
		d.form
	]();
}
