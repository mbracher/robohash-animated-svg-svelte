import { designDigits } from './design.js';
import { branchDepth, section } from './echo-sections.js';
import { backdrop } from '../background.js';
import { glow, lightGradients, ring } from './light.js';
import {
	animate,
	group,
	mark,
	movingPath,
	circle,
	path,
	repeat,
	round,
	tau,
	transform,
	turn,
	xy,
	type Point
} from './svg.js';

const { cos, sin, abs } = Math;
// Keep the six shared hash positions. Two more chunks select the distribution
// of layers and the shade within a color family.
const presets = [
	'04040004',
	'13042304',
	'28035404',
	'35351704',
	'46047504',
	'51054604',
	'67046804',
	'72438104',
	'89053904',
	'90049204'
];

// The SVG resolves these custom properties in the host. A canvas has no
// inherited style, so the gallery passes the same properties explicitly.
export function echoPalette(hue: number, offset: number, properties?: Record<string, string>) {
	const tone = (key: string, fallback: string) =>
		properties ? properties[key] || fallback : `var(${key},${fallback})`;
	return {
		body: `hsl(${hue} 94% ${tone('--rh-body', '67%')})`,
		hot: `hsl(${(hue + offset + 360) % 360} 100% ${tone('--rh-accent', '69%')})`,
		crest: `hsl(${hue} 100% ${tone('--rh-echo-ink', '81%')})`,
		band: ({ hue, solid }: Band) => ({
			color: `hsl(${hue} 96% ${tone('--rh-echo-ink', '69%')})`,
			fill: solid ? `hsl(${hue} 55% ${tone('--rh-echo-face', '7%')})` : 'none'
		})
	};
}

export function echoDesign(digits: number[], id: string) {
	const [form, density, profile, pose, primary, accent, spacing, shade] = digits;
	const hue =
		([149, 183, 215, 257, 292, 328, 4, 30, 55, 96][primary] + (shade - 4) * 3 + 360) % 360;
	const offset = [30, 57, 90, -101, 143, -32, -58, -77, -137, 174][accent];
	return {
		kind: 'echo-stack' as const,
		id,
		form,
		density,
		profile,
		spacing,
		tilt: [-53, -36, -23, -11, 0, 11, 23, 36, 53, 90][pose],
		hue,
		offset,
		...echoPalette(hue, offset),
		glow: `hsl(${hue} 94% 67%)`,
		hotGlow: `hsl(${(hue + offset + 360) % 360} 100% 69%)`,
		background: `hsl(${hue} 52% 5%)`
	};
}
type Echo = ReturnType<typeof echoDesign>;

// Vary spacing without changing the order of the sections. For groups, compress
// the gaps inside each group and leave a larger gap before the next one.
function depth(i: number, n: number, spacing: number) {
	const u = i / n;
	switch (spacing) {
		case 0:
			return u;
		case 1:
			return 0.25 * u + 0.75 * u ** 1.8;
		case 2:
			return 0.25 * u + 0.75 * (1 - (1 - u) ** 1.8);
		case 3:
			return 0.25 * u + 0.375 * (1 - cos(Math.PI * u));
		case 4:
			return u + 0.1 * sin(tau * u);
		case 5:
		case 6:
		case 7: {
			const size = spacing - 3;
			// Keep jumps below twice the uniform spacing even on long stacks.
			const step = (j: number) => j - (0.95 * (j % size)) / size;
			return step(i) / step(n);
		}
		case 8:
			return u + 0.05 * sin(2 * tau * u);
		default:
			return u - 0.035 * sin(3 * tau * u);
	}
}

// Follow the interpolated rim that SMIL displays. Sampling the continuous
// equation instead would let the packets drift off fast-moving crests.
function trace(samples: Point[][], time: number, v: number): Point {
	const frame = time * samples.length;
	const index = Math.floor(frame);
	function between(a: Point, b: Point, t: number): Point {
		return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
	}
	function rim(points: Point[]) {
		const position = v * (points.length - 1);
		const j = Math.min(Math.floor(position), points.length - 2);
		return between(points[j], points[j + 1], position - j);
	}
	return between(rim(samples[index]), rim(samples[(index + 1) % samples.length]), frame - index);
}

// A single highlight sweeps to the front and back once per turn. Its
// keyframes land on the moving sections, including both ends of the stack.
function sweepIndex(frame: number, n: number, spacing: number) {
	const end = n - 1;
	const start = Math.floor(n * ((0.44 + spacing * 0.37) % 1));
	return Math.abs((((spacing % 2 ? end - start : end + start) + frame) % (2 * end)) - end);
}

function chamberScales(depths: number[], seconds: number, d: Echo) {
	const ticks = repeat(25, (i) => {
		const len = i % 4 ? 4 : 10;
		return `M109 ${i * 7 - 84}h${len}M-109 ${i * 7 - 84}h-${len}`;
	});
	return (
		path(ticks, `hsl(${d.hue} 80% var(--rh-echo-ink,34%))`, 1.8) +
		transform(
			'translate',
			depths.map((u) => xy(0, 158 * (u - 0.5))),
			seconds,
			path('M-119 0h10M109 0h10', d.body, 3)
		)
	);
}

type Band = {
	frames: number[][];
	hue: number;
	solid: boolean;
	opacity: number;
	width: number;
};

// Keep projection, occlusion, colors and all motion samples identical for the
// SVG and for the demo's batched thumbnail renderer. Each frame contains flat
// (x, y) pairs. A band can have several rims, each with the same vertex count.
export function echoMotion(d: Echo) {
	const { form, density, profile, spacing, tilt } = d;
	const n = (form === 0 ? 8 : form === 7 ? 24 : 14) + density;
	const open = form === 1 || form === 5;
	const seconds = round(7.6 + profile * 0.32 + spacing * 0.12);
	const phase = (angle: number) => (profile < 5 ? 1 : -1) * angle + profile * 0.62 + spacing * 1.7;
	const turnAngle = (tilt * tau) / 360;
	const c = cos(turnAngle),
		s = sin(turnAngle);
	// Bound the entire animation, including intermediate poses. SMIL linearly
	// interpolates point coordinates, so the extrema occur on the keyframes.
	let extent = form === 0 ? 119 * Math.max(abs(c), abs(s)) + 84 * Math.min(abs(c), abs(s)) : 0;
	// Smooth coils need fewer samples than fluted rims or an open wave.
	const count = [36, 40, 20, 36, 20, 24, 24, 16, 16, 24][form];
	const steps = form === 1 || form === 7 || form === 8 ? 16 : 12;
	const points = count + Number(open);
	const bands: Band[] = [];
	// A translucent wireframe can share one path for nearby sections. Keep
	// solid sections separate so each one still occludes the layer behind it.
	const wire = [3, 4, 5, 8].includes(form);
	const bandSize = wire ? Math.ceil(n / 9) : 1;
	const frames = (n: number) => Array.from({ length: n }, (): number[] => []);
	let band = frames(steps);
	const indices = Array.from({ length: 2 * (n - 1) }, (_, i) => sweepIndex(i, n, spacing));
	const dots = frames(open ? steps * 4 : steps * 3);
	const sweep = frames(indices.length);
	const centers: string[] = [];
	function finishBand(u: number) {
		const mix =
			spacing % 3 === 0 ? u : spacing % 3 === 1 ? abs(2 * u - 1) : 0.5 - 0.5 * cos(2 * tau * u);
		const hue = round(d.hue + d.offset * mix);
		const opacity = round(0.53 + 0.1 * u);
		bands.push({ frames: band, hue, solid: !wire, opacity, width: 1.8 });
		band = frames(steps);
	}
	function layer(i: number, u: number, side: number) {
		const samples = Array.from({ length: steps }, (_, frame) => {
			const point = section(form, profile, u, side, phase((frame * tau) / steps));
			const rim = Array.from({ length: points }, (_, j): Point => {
				const [x, y] = point(j / count);
				extent = Math.max(extent, abs(x * c - y * s), abs(x * s + y * c));
				return [round(x), round(y)];
			});
			if (!open) rim.push(rim[0]);
			return rim;
		});
		samples.forEach((rim, j) => {
			for (let k = 0; k < points; k++) band[j].push(...rim[k]);
		});
		if (!wire) finishBand(u);
		// Round caps on short subpaths let all packets share a timeline.
		function position(t: number, j = 0): Point {
			const v = t + u * (0.38 + 0.12 * spacing) + j / 3 + spacing * 0.21;
			const [x, y] = trace(samples, t, open ? 0.5 - 0.5 * cos(v * tau) : v % 1);
			return [Math.round(x), Math.round(y)];
		}
		for (let frame = 0; frame < dots.length; frame++) {
			for (let j = 0; j < (form === 0 ? 3 : 1); j++)
				dots[frame].push(...position(frame / dots.length, j));
		}
		for (let frame = 0; frame < sweep.length; frame++) {
			const index = indices[frame];
			if ((form === 4 && side > 0 ? n - 1 - index : index) !== i) continue;
			const t = frame / sweep.length;
			const rim: number[] = [];
			for (let j = 0; j < points; j++) {
				const [x, y] = trace(samples, t, j / count);
				rim.push(round(x), round(y));
			}
			// Until the fork opens, its branches share the same contour.
			const copies =
				form === 9 && branchDepth(profile, u) === 0 ? (profile === 5 || profile === 6 ? 3 : 2) : 1;
			// Keep the left side first when the Shears sweeps pass each other.
			if (side === -1) {
				for (let j = 0; j < copies; j++) sweep[frame].unshift(...rim);
				centers[frame] = xy(...position(t));
			} else sweep[frame].push(...rim);
		}
	}
	const depths = Array.from({ length: n }, (_, i) => depth(i, form === 8 ? n : n - 1, spacing));
	for (let i = 0; i < n; i++) {
		const u = depths[i];
		const fork = form === 9 && branchDepth(profile, u) > 0;
		layer(i, u, -1);
		if (fork && (profile === 5 || profile === 6)) layer(i, u, 0);
		if (form === 4 || form === 5 || fork) layer(i, u, 1);
		if (wire && ((i + 1) % bandSize === 0 || i === n - 1))
			finishBand((u + depths[i - (i % bandSize)]) / 2);
	}
	const crest: Band = {
		frames: sweep,
		hue: d.hue,
		solid: false,
		opacity: 1,
		width: 3.2
	};
	const scale = Math.min(1.65, 178 / extent).toFixed(3);
	const scalePositions = form === 0 ? indices.concat(indices[0]).map((i) => depths[i]) : [];
	centers.push(centers[0]);
	return { bands, crest, dots, scale, points, open, seconds, centers, scalePositions };
}

export function echoStack(d: Echo) {
	const { profile, tilt } = d;
	const {
		bands,
		crest,
		dots: packets,
		points,
		scale,
		open,
		seconds,
		centers,
		scalePositions
	} = echoMotion(d);
	const scales = scalePositions.length ? chamberScales(scalePositions, seconds, d) : '';
	function paths({ frames }: Band, sweep = false) {
		const values = frames.map((frame) =>
			repeat(frame.length / (2 * points), (i) => {
				const start = 2 * i * points;
				return (
					'M' +
					frame.slice(start, start + points * 2).join(' ') +
					(sweep ? ' ' : '') +
					(open ? '' : 'Z')
				);
			})
		);
		values.push(values[0]);
		return values;
	}
	const rims = bands.map((band) => {
		const { opacity, width } = band;
		const { color, fill } = d.band(band);
		const values = paths(band);
		return `<path d="${values[0]}" fill="${fill}" stroke="${color}" stroke-opacity="${opacity}" stroke-width="${width}">${animate('d', values, seconds)}</path>`;
	});
	const highlight = movingPath(paths(crest, true), d.crest, crest.width, seconds);
	const dots = packets.map((frame) =>
		repeat(frame.length / 2, (i) => `M${frame[i * 2]} ${frame[i * 2 + 1]}h.01`)
	);
	dots.push(dots[0]);
	// Paint the halo and its core from one path and one set of samples.
	const sparks = `<g stroke="${d.hot}" stroke-opacity=".22" stroke-width="10"><path id="${d.id}_packets" d="${dots[0]}" fill="none">${animate('d', dots, seconds)}</path></g><use href="#${d.id}_packets" stroke="${d.hot}" stroke-width="4.8"/>`;
	const beacon = transform(
		'translate',
		centers,
		seconds,
		glow(d, 21, true) +
			(profile >= 5 ? ring(6, d.hot, 1) : '') +
			mark(profile % 5, 4, d.hot) +
			circle(1.7, 'white')
	);
	const stack = `<g class="echo-surfaces">${rims.join('')}${highlight}${sparks}</g>` + beacon;
	return turn(tilt, group(`scale(${scale})`, stack + scales));
}

export function echoSeed(value: string, index: number, id: string) {
	return echoDesign(designDigits(value, index, presets), id);
}

export function echoArtwork(value: string, index: number, id: string) {
	const d = echoSeed(value, index, id);
	const halo = `<circle r="198" fill="url(#${id}_light0)" fill-opacity="var(--rh-halo,.29)"/>`;
	const frame = lightGradients(d) + backdrop(d.background, halo);
	return { color: d.body, form: d.form, markup: frame + echoStack(d) };
}
