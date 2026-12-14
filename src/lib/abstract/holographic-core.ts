import { type Light, dashed, fade, glow, ring, spark } from './light.js';
import {
	at,
	circle,
	frames,
	movingPath,
	path,
	polar,
	polygon,
	repeat,
	round,
	spin,
	tau,
	transform,
	turn,
	xy
} from './svg.js';

const { sin, cos, PI } = Math;

export function holographicCore(d: Light) {
	const { density, body, hot } = d;
	const n = 5 + density;
	function dial(radius: number) {
		const ticks = repeat(8 * n, (i) => {
			const h = (i * tau) / (8 * n);
			return `M${xy(...polar(radius, h))}L${xy(...polar(radius + (i % 4 ? 4 : 11), h))}`;
		});
		return (
			spin(-36, fade(0.72, path(ticks, body, 1.3))) +
			fade(0.45, ring(radius - 4, body)) +
			spin(
				18,
				`<g stroke-dasharray="48 9 2 7 3 6">${ring(radius - 11, body, 2.4)}</g>` +
					at(radius - 11, 0, spark(d, 3, true))
			)
		);
	}
	function band(r: number, angle: number, scale: number, speed: number) {
		const ellipse = `<ellipse rx="${r}" ry="${round(r * scale)}" fill="none" stroke="${body}" stroke-width="2.6"/>`;
		return turn(
			angle,
			fade(0.34, ellipse) + dashed(ellipse, '22 11', speed * 33, 6) + at(r, 0, spark(d, 3, true))
		);
	}
	function orbital() {
		return (
			dial(150) +
			glow(d, 92) +
			repeat(3, (i) =>
				spin(i === 1 ? -15 : 18, band(122 - i * 10, i * 60, 0.32 + 0.1 * i, i === 1 ? -3 : 3))
			) +
			spin(
				-9,
				repeat(n, (i) =>
					turn(
						(i * 180) / n,
						fade(
							0.54,
							`<ellipse rx="23" ry="59" stroke="${body}" stroke-dasharray="1 9" stroke-width="2.6" fill="none"/>`
						)
					)
				)
			)
		);
	}
	function stack() {
		return (
			path('M0 -132V132', body, 2) +
			repeat(4, (i) => {
				const y = [-112, -60, 60, 112][i],
					r = i === 0 || i === 3 ? 92 : 117;
				return transform(
					'translate',
					[0, 0, 0, 0, 0.1, 0.38, 0.1, 0, 0, 0, 0].map((f) => xy(0, y * (1 - f))),
					6,
					band(r, 0, 0.25, i % 2 ? 4 : -4) +
						at(0, 6, band(r - 14, 0, 0.25, i % 2 ? -4 : 4)) +
						glow(d, 59)
				);
			}) +
			spin(
				13,
				path(polygon(4, 51), hot, 1.7) +
					path(polygon(n, 36), body, 1.4) +
					repeat(n, (i) => turn((i * 360) / n, path('M0 27V38', hot, 2)))
			)
		);
	}
	function lattice() {
		// Project both cubes about the same axis. Matching path commands let SMIL
		// interpolate edges and keep their endpoints on the rotating vertices.
		const edges = frames((h) => {
			const vertex = (i: number, r: number) => {
				const x = i & 1 ? r : -r,
					y = i & 2 ? r : -r,
					z = i & 4 ? r : -r;
				const a = h + 0.46,
					b = 0.45 + 0.21 * cos(h),
					u = z * cos(a) - x * sin(a);
				const scale = 740 / (740 - u * cos(b) - y * sin(b));
				return xy((x * cos(a) + z * sin(a)) * scale, (y * cos(b) - u * sin(b)) * scale);
			};
			return repeat(8, (i) => {
				const inside = vertex(i, 30 + density * 2),
					outside = vertex(i, 83);
				return (
					'M' +
					inside +
					'L' +
					outside +
					[1, 2, 4]
						.map((bit) =>
							i & bit
								? ''
								: 'M' +
									inside +
									'L' +
									vertex(i | bit, 30 + density * 2) +
									'M' +
									outside +
									'L' +
									vertex(i | bit, 83)
						)
						.join('')
				);
			});
		}, 16);
		return dial(164) + turn(10, movingPath(edges, body, 1.6, 14)) + glow(d, 70, true);
	}
	function iris() {
		const a = tau / n;
		const blades = [61, 61, 61, 61, 51, 29, 51, 61, 61, 61, 61].map((r) => {
			const twist = 0.25 + r * 0.011;
			return `M133 0A133 133 0 0 1 ${xy(...polar(133, a))}Q${xy(...polar(107, a + 0.55))} ${xy(...polar(r, a + twist))}A${r} ${r} 0 0 0 ${xy(...polar(r, twist))}Q${xy(...polar(107, 0.55))} 133 0Z`;
		});
		return (
			dial(158) +
			spin(
				-26,
				repeat(n, (i) =>
					turn(
						(i * 360) / n,
						movingPath(blades, i % 2 ? body : hot, 1.8, 6) + at(120, 12, spark(d, 3))
					)
				)
			)
		);
	}
	function triangles() {
		return (
			repeat(3, (i) =>
				spin(
					[18, -23, 14][i],
					turn(
						19 * i,
						path(polygon(3, 154 - i * 28), i === 1 ? hot : body, 2) +
							repeat(3, (k) => turn(k * 120, at(154 - i * 28, 0, spark(d, 4, i === 1))))
					)
				)
			) +
			spin(
				-12,
				repeat(n, (i) => turn((i * 360) / n, path('M42 0H63', body, 3)))
			)
		);
	}
	function tunnel() {
		return spin(
			24,
			repeat(n, (i) => {
				const t = i / n;
				return turn(
					t * 114,
					at(
						34 * sin(t * tau),
						0,
						transform(
							'scale',
							['1', '.89', '1'],
							3 + t,
							path(polygon(6, 42 + t * 107), i % 4 === 0 ? hot : body, 1.7)
						)
					)
				);
			})
		);
	}
	function beacon() {
		const fan = repeat(n, (i) =>
			turn(((i - (n - 1) / 2) * 112) / n, path('M0 -42V-147', body, 1.8) + at(0, -147, spark(d, 3)))
		);
		return (
			dial(164) +
			spin(10, fan + turn(180, fan)) +
			repeat(3, (i) =>
				spin(i % 2 ? -7 : 12, dashed(ring(49 + i * 17, i % 2 ? hot : body, 2), '21 8', 58, 5))
			)
		);
	}
	function honeycomb() {
		const size = 34;
		return (
			spin(
				40,
				repeat(6, (i) =>
					turn(
						i * 60,
						at(
							62,
							0,
							path(polygon(6, size, PI / 6), body, 2) +
								spin(-9, path(polygon(6, 24), body, 1) + at(24, 0, spark(d, 3, true)))
						) +
							at(124, 0, path(polygon(6, size, PI / 6), hot, 1) + circle(4, body)) +
							at(93, 54, path(polygon(6, size, PI / 6), body, 1.5))
					)
				)
			) +
			spin(
				-24,
				repeat(n, (i) => turn((i * 360) / n, at(163, 0, spark(d, 3, true))))
			)
		);
	}
	function meridian() {
		return turn(
			-22,
			ring(128, body, 1.8) +
				repeat(n, (i) => {
					const lat = ((i + 1) * PI) / (n + 1);
					const r = 128 * sin(lat);
					return at(
						0,
						128 * cos(lat),
						fade(
							0.66,
							`<ellipse rx="${round(r)}" ry="${round(0.14 * r)}" stroke="${body}" fill="none"/>`
						)
					);
				}) +
				repeat(7, (i) =>
					transform(
						'scale',
						frames((h) => xy(sin(h + (i * PI) / 7), 1)),
						15,
						ring(128, body, 1.4)
					)
				) +
				spin(12, band(155, 30, 0.28, 2))
		);
	}
	function prism() {
		return (
			repeat(2, (side) =>
				turn(
					180 * side,
					repeat(n, (i) => {
						const y = 30 + ((i + 1) * 115) / n,
							r = 110 * (1 - i / n);
						return at(0, y, band(r, 0, 0.2, i % 2 ? 2 : -2));
					})
				)
			) + spin(9, path(polygon(4, 48), hot, 2))
		);
	}
	return [orbital, stack, lattice, iris, triangles, tunnel, beacon, honeycomb, meridian, prism][
		d.form
	]();
}
