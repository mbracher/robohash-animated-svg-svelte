import { polar, repeat, tau, xy, type Point } from './svg.js';

const { abs, sin, cos, PI, sqrt } = Math;
const pair = (draw: (side: number) => string) => draw(-1) + draw(1);

// A closed section always traverses the second edge backwards. Preserve its point
// order and count through the turn so SMIL can interpolate the silhouette.
function loop(n: number, point: (angle: number) => Point) {
	return 'M' + repeat(n, (i) => xy(...point((i * tau) / n)) + ' ') + 'Z';
}
function strip(n: number, point: (t: number, side: number) => Point) {
	return (
		'M' +
		repeat(n + 1, (i) => xy(...point(i / n, 1)) + ' ') +
		repeat(n + 1, (i) => xy(...point((n - i) / n, -1)) + ' ') +
		'Z'
	);
}

function mass(build: number, phase: number) {
	const lobes = 2 + (build % 5);
	const faceted = build >= 5;
	const depth = [29, 21, 32, 16, 12, 19, 26, 22, 12, 26][build];
	return loop(faceted ? 2 * lobes + 2 : 60, (a) => {
		const wave = faceted ? cos((lobes + 1) * a) : cos(lobes * a - phase);
		const r = 99 - depth + depth * wave + 7 * sin(3 * a + phase);
		const [x, y] = polar(r, faceted ? a + phase : a);
		return [x, y * (faceted ? 0.76 + 0.2 * cos(phase) : 1)];
	});
}

function chambers(build: number, phase: number) {
	// Pods, crescents, turbines, diamonds and waisted lobes. The second bank
	// has a channel passing through each chamber.
	const profile = build % 5;
	return pair((s) => {
		const shift = 17 * sin(phase + s * 1.7);
		const wall = (t: number, side: number, core: boolean): Point => {
			const v = (2 * t - 1) * (core ? 0.52 : 1);
			const a = phase + s * v * 2;
			const bow = [-8 * v, 36 * v * v - 14, 14 * sin(3 * v + phase), 11 * v, 0][profile];
			const width = [
				39 * sqrt(1 - v * v),
				29 * (1 - v * v),
				27 * (1 - 0.28 * v),
				43 * (1 - abs(v)),
				(15 + 31 * sin(PI * v) ** 2) * sqrt(1 - v * v)
			][profile];
			const x = 53 + bow + 5 * sin(a) + side * width * (core ? 0.46 : 1);
			return [s * x, v * 78 + shift];
		};
		const shell = strip(16, (t, side) => wall(t, side, false));
		return build < 5 ? shell : shell + strip(10, (t, side) => wall(t, side, true));
	});
}

// Project the plane of a turning rim or coil. The normal tips towards
// the viewer and away again without ever collapsing the opening.
function project(radius: number, angle: number, tilt: number): Point {
	const [x, y] = polar(radius, angle);
	return [x, y * cos(tilt)];
}

function vent(build: number, phase: number) {
	const tilt =
		[0.78, 0.1, 0.24, 0.46, 0.12, 0.4, 0.65, 0.25, 0.07, 0.72][build] + 0.25 * sin(phase);
	if (build < 5) {
		const vertices = [56, 3, 56, 5, 64][build];
		const rim = pair((s) =>
			loop(vertices, (a) => {
				if (vertices < 6) return project(s === 1 ? 103 : 52, a + phase, tilt);
				const r =
					66 +
					10 * sin((build + 2) * a + phase) +
					s * ((build === 4 ? 13 : 23) + 6 * cos(3 * a - phase));
				return project(r, a, tilt);
			})
		);
		if (build !== 4) return rim;
		return rim + pair((s) => loop(32, (a) => project(24 + 6 * s, a, tilt)));
	}
	const sections = build - 3;
	const gap = build % 2 ? 0.14 : 0.29;
	return repeat(sections, (i) =>
		strip(build === 7 ? 2 : 10, (t, s) => {
			const a = ((i + gap / 2 + (1 - gap) * t) * tau) / sections + phase;
			const thickness = build === 8 ? 11 + 23 * sin(PI * t) : 17 + 14 * t;
			return project(66 + s * thickness + 6 * sin(phase + i), a + (s * 0.65) / sections, tilt);
		})
	);
}

function updraft(build: number, phase: number) {
	const count = 3 + (build % 5),
		pitch = 190 / count;
	return repeat(count, (j) => {
		const lane = j / (count - 1) - 0.5;
		const height = 106 + 62 * sin(j * 2.15 + phase);
		const base = build % 2 ? 80 - 50 * lane * lane : 81;
		const flow = (t: number, side: number): Point => {
			const y = base - t * height;
			const width = build < 5 ? 0.38 : 0.46 - 0.38 * t;
			const drift = 6 * sin(phase + y / 28);
			const x = pitch * (lane * (count - 1) + side * width);
			const fan = build % 2 ? 0.82 - 0.002 * y : 1;
			return [x * fan + drift, y];
		};
		if (build < 5) return strip(9, flow);
		return strip(6, (t, s) => flow(t * 0.62, s)) + strip(5, (t, s) => flow(0.69 + t * 0.31, s));
	});
}

function fault(build: number, phase: number) {
	const profile = build % 5;
	const plates = build < 5 ? 1 : profile + 2;
	return pair((s) =>
		repeat(plates, (i) => {
			const slide = 8 * s * sin(phase) + 2 * cos(phase + i);
			return strip(plates === 1 ? 32 : 8, (t, side) => {
				const v = (2 * (i + (plates === 1 ? t : 0.095 + 0.81 * t))) / plates - 1;
				const edge = [
					99 - 55 * abs(v),
					94 * sqrt(1 - 0.88 * v * v),
					86 + 10 * cos(v * PI * 3),
					96 - 55 * Math.max(0, abs(v) - 0.4),
					84 + 19 * v * s
				][profile];
				const seam =
					[-14, 0, 0, 34, -42][profile] * v +
					(profile === 1
						? 18 * cos(3 * v + phase) * (1 - v * v)
						: 9 * sin(v * (5 + profile * 2) + phase));
				const gap = [13, 20, 24, 14, 12][profile] + 4 * cos(phase);
				const x = side === 1 ? s * edge : seam + s * gap;
				return [x, 83 * v + slide];
			});
		})
	);
}

function wake(build: number, phase: number) {
	const trails = [1, 1, 1, 2, 3][build % 5];
	const pulses = build < 5 ? 1 : build - 2;
	const samples = Math.ceil(42 / pulses);
	return repeat(trails, (j) =>
		repeat(pulses, (i) =>
			strip(samples, (u, s) => {
				const t = (i + (pulses === 1 ? u : 0.06 + 0.88 * u)) / pulses;
				const x = 210 * t - 105;
				const y = (trails === 1 ? 46 : 28) * sin(x * (0.022 + (build % 5) * 0.011) - phase);
				const spread = trails === 1 ? 0 : (j / (trails - 1) - 0.5) * (60 + 40 * t);
				const halfWidth = trails === 1 ? (13 + 43 * t) * sqrt(sin(PI * t)) : 8 + 11 * t;
				return [x, y + spread + s * halfWidth * (pulses === 1 ? 1 : 0.52 + 0.48 * sin(PI * u))];
			})
		)
	);
}

function spiral(build: number, phase: number) {
	const arms = [1, 1, 2, 3, 4][build % 5];
	const turns = [1.05, 2, 0.81, 0.65, 0.52][build % 5];
	// Leave room between successive coils as the number of arms grows.
	const step = turns * arms;
	const tilt = 0.44 + 0.38 * sin(phase);
	return repeat(arms, (j) =>
		strip(build < 5 ? Math.ceil(turns * 42) : Math.ceil(turns * 5), (t, s) => {
			const r = 17 + 76 * t + (s * (14 + 4 * t)) / step;
			return project(r, phase + tau * (t * turns + j / arms), tilt);
		})
	);
}

function fins(build: number, phase: number) {
	const count = 3 + (build % 5);
	const corners = [4, 6, 4, 3, 5, 20, 4, 16, 3, 6][build];
	return repeat(count, (j) => {
		const t = j / (count - 1);
		const a = phase + j * 0.56;
		const span = build < 5 ? 86 - 17 * sin(j * 1.5 + phase) : 38 + 58 * t;
		const x = build < 5 ? 0 : 24 * cos(a) * (1 - t);
		return loop(corners, (h) => [
			x + cos(h + a) * span,
			(t - 0.5) * 158 + (sin(h + a) * 70) / (count - 1)
		]);
	});
}

function crown(build: number, phase: number) {
	const count = build + 3;
	const blades = build % 2 === 0;
	const tilt = 0.42 + 0.39 * sin(phase);
	return repeat(count, (j) => {
		const a = (j * tau) / count + phase;
		const r = 30 + 9 * cos(phase + j * 2);
		if (blades)
			return strip(8, (t, s) =>
				project(24 + (44 + r) * t, a + (4 * t * t + s * (2.5 - 2 * t)) / count, tilt)
			);
		return loop(16, (h) => project(66 + r * cos(h), a + (2.35 * sin(h)) / count, tilt));
	});
}

function ladder(build: number, phase: number) {
	const steps = 5 + (build % 5);
	const pitch = [0.4, 0.64, 0.43, 0.69, 0.52][build % 5];
	// Project both rails and the rungs with the same radius and depth.
	const radius = (t: number) => (build < 5 ? 74 : 38 + 46 * cos(PI * t + build) ** 2);
	const rails = pair((s) =>
		strip(32, (t, side) => {
			const a = phase + t * steps * pitch;
			return [
				s * radius(t) * cos(a) - side * (build < 5 ? 7 : 10),
				170 * (t - 0.5) + s * 18 * sin(a)
			];
		})
	);
	return (
		rails +
		repeat(steps + 1, (j) => {
			const a = phase + j * pitch;
			const t = j / steps;
			return loop(build < 5 ? 16 : 4, (h) => [
				cos(h) * radius(t) * cos(a) + 13 * sin(h) * sin(a),
				(t - 0.5) * 170 + cos(h) * 18 * sin(a) - 8 * sin(h) * cos(a)
			]);
		})
	);
}

export const heatSurfaces = [
	mass,
	chambers,
	vent,
	updraft,
	fault,
	wake,
	spiral,
	fins,
	crown,
	ladder
];
