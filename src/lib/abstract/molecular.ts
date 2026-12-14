import { type Design, mix } from './design.js';
import { animate, mark, movingPath, round, tau, transform, xy } from './svg.js';

type Point3 = [number, number, number];
type Orbit = (t: number) => Point3;
const { cos, sin, PI } = Math;

function project([x, y, z]: Point3) {
	const scale = 540 / (540 - z);
	return { position: xy(x * scale, y * scale), scale: Math.round(scale * 100) / 100, z };
}

function pitch(x: number, y: number, z: number, angle: number): Point3 {
	return [x, y * cos(angle) - z * sin(angle), z * cos(angle) + y * sin(angle)];
}

// Build a small graph once. Nodes and the bonds sharing them sample the same orbits.
export function molecular(d: Design, id: string) {
	const { form, body, hot, shade, edge, count, style, collar } = d;
	const atoms: { orbit: Orbit; r: number; c: string }[] = [];
	const bonds: { from: Orbit; to: Orbit; width: number; c: string }[] = [];
	function atom(orbit: Orbit, r: number, c: string) {
		atoms.push({ orbit, r: r * (d.heavy ? 1.1 : 0.88), c });
		return orbit;
	}
	function bond(from: Orbit, to: Orbit, width = 4, c = edge) {
		bonds.push({ from, to, width: width * d.weight, c });
	}
	function ring(
		n: number,
		r: number,
		y: number,
		angle: (t: number) => number,
		tilt: number,
		c: string,
		dx = 0,
		dy = 0
	) {
		const row = Array.from({ length: n }, (_, i) =>
			atom(
				(t) => {
					const h = angle(t) + (tau * i) / n;
					const [x, v, z] = pitch(r * cos(h), y, r * sin(h), tilt);
					return [x + dx, v + dy, z];
				},
				13,
				i === 0 ? hot : c
			)
		);
		row.forEach((v, i) => bond(v, row[(i + 1) % n], 5, c));
		return row;
	}
	switch (form) {
		case 0: {
			const core = atom(() => [0, 0, 0], 30, body),
				n = 3 + count;
			for (const sign of [-1, 1])
				for (let i = 0; i < n; i++) {
					const h = (t: number) => t * sign + (tau * i) / n + (sign > 0 ? 0.92 : 0.17),
						r = 66 + 6 * sin(i * 3);
					const p = atom(
						(t) => pitch(r * cos(h(t)), sign * 41, r * sin(h(t)), 0.35),
						i ? 15 : 20,
						i === 0 ? hot : sign > 0 ? body : shade
					);
					bond(core, p, 6);
					if (i % 2 === 0)
						bond(
							p,
							atom(
								(t) =>
									pitch((r + 13) * cos(h(t) + 0.31), sign * 66, (r + 13) * sin(h(t) + 0.31), 0.35),
								9,
								shade
							)
						);
				}
			break;
		}
		case 1:
		case 8: {
			const n = 9 + 2 * count,
				prev: Orbit[] = [];
			for (let i = 0; i < n; i++) {
				const f = i / (n - 1) - 0.5;
				const pair = [body, hot].map((c, j) => {
					const p = atom(
						(t) => {
							const h = t + f * tau * 1.14 + j * PI;
							return form === 8
								? pitch(46 * sin(f * tau * 1.6) + 32 * (j - 0.5), 162 * f, 36 * cos(h), 0.38)
								: [43 * cos(h), 181 * f, 43 * sin(h)];
						},
						9,
						c
					);
					if (i) bond(prev[j], p, 6, c);
					prev[j] = p;
					return p;
				});
				bond(pair[0], pair[1], 3.8, i % 3 === 0 ? hot : edge);
			}
			break;
		}
		case 2: {
			const n = 4 + count;
			const left = ring(n, 74, -46, (t) => t, 0.53, body),
				right = ring(n, 74, 46, (t) => t + PI / n + 0.45 * sin(2 * t), 0.53, shade);
			left.forEach((v, i) => {
				bond(v, right[i]);
				bond(v, right[(i + n - 1) % n]);
			});
			atom(() => [0, 0, 0], 22, hot);
			break;
		}
		case 3: {
			let previous: Orbit | undefined;
			for (let i = 0; i < 4 + count; i++) {
				const s = i % 2 ? 1 : -1,
					y = 142 * (i / (3 + count) - 0.5),
					h = (t: number) => t + i * 1.6;
				const trunk = atom(() => [13 * s, y, 0], 14, body);
				if (previous) bond(previous, trunk, 6);
				previous = trunk;
				const branch = atom((t) => [s * (49 + 13 * cos(h(t))), y - 6, 25 * sin(h(t))], 12, shade);
				bond(trunk, branch);
				for (const dir of [-1, 1])
					bond(
						branch,
						atom((t) => [s * (67 + 8 * cos(h(t))), y + dir * 16, dir * 20 * sin(h(t))], 8, hot),
						3
					);
			}
			break;
		}
		case 4: {
			let last = atom(() => [0, 0, 0], 15, hot);
			const n = 15 + count * 4;
			for (let i = 1; i <= n; i++) {
				const f = i / n,
					r = 9 + 89 * f;
				const p = atom(
					(t) => {
						const h = 1.84 * tau * f + t;
						return [r * cos(h), r * sin(h), 30 * sin(h * 2 + t)];
					},
					7 + 6 * f,
					i % 4 === 0 ? hot : body
				);
				bond(last, p, 5);
				last = p;
			}
			break;
		}
		case 5: {
			let previous: Orbit[] = [];
			for (let i = 0; i < 2 + count; i++) {
				const row = ring(
					4,
					67,
					131 * (i / (1 + count) - 0.5),
					(t) => t + 0.48,
					0.35,
					i % 2 ? shade : body
				);
				if (i) row.forEach((v, j) => bond(v, previous[j]));
				previous = row;
			}
			break;
		}
		case 6:
			for (const s of [-1, 1])
				ring(5 + count, 53, 0, (t) => t * s, 0.93, s > 0 ? body : shade, s * 44, s * 17);
			break;
		case 7:
			atom(() => [0, 0, 0], 28, hot);
			for (let i = 0; i < count + 2; i++) {
				const angle = (i * PI) / (count + 2);
				const orbit: Orbit = (t) => {
					const x = 91 * cos(t + i),
						y = 32 * sin(t + i);
					return [
						x * cos(angle) - y * sin(angle),
						x * sin(angle) + y * cos(angle),
						73 * sin(t + i)
					];
				};
				atom(orbit, 17, hot);
				const loop = Array.from({ length: 32 }, (_, j) => () => orbit((tau * j) / 32));
				loop.forEach((p, j) => bond(p, loop[(j + 1) % loop.length], 2.5, shade));
			}
			break;
		case 9: {
			const center = atom(() => [0, 0, 0], 24, hot),
				n = 5 + count;
			for (let i = 0; i < n; i++) {
				const h = (t: number) => t + (tau * i) / n;
				const p = atom((t) => [55 * cos(h(t)), 55 * sin(h(t)), 22 * sin(t + i)], 13, body);
				bond(center, p, 5);
				for (const s of [-1, 1])
					bond(
						p,
						atom(
							(t) => {
								const angle = h(t) + s * (0.14 + 0.09 * sin(t * 3));
								return [95 * cos(angle), 95 * sin(angle), s * 27 * cos(t + i)];
							},
							10,
							s > 0 ? hot : shade
						)
					);
			}
		}
	}
	const colors = [body, shade, hot];
	const gradient = (c: string) => id + '_atom' + colors.indexOf(c);
	const defs = colors
		.map(
			(c) =>
				`<radialGradient id="${gradient(c)}" fx=".31" fy=".26" r=".56"><stop stop-color="${mix(c, 22, 'white')}"/><stop offset=".5" stop-color="${c}"/><stop offset="1" stop-color="${mix(c, 48)}"/></radialGradient>`
		)
		.join('');
	// Share projections and batch equally styled bonds into one animated path.
	const orbits = new Map<Orbit, ReturnType<typeof project>[]>();
	const steps = 16;
	function samples(orbit: Orbit) {
		let values = orbits.get(orbit);
		if (!values) {
			values = Array.from({ length: steps }, (_, i) => project(orbit((tau * i) / steps)));
			values.push(values[0]);
			orbits.set(orbit, values);
		}
		return values;
	}
	const lines = new Map<string, { c: string; width: number; values: string[] }>();
	for (const { from, to, c, width } of bonds) {
		const key = c + width;
		const line = lines.get(key) ?? { c, width, values: Array<string>(steps + 1).fill('') };
		const a = samples(from),
			b = samples(to);
		line.values.forEach((_, i) => (line.values[i] += `M${a[i].position}L${b[i].position}`));
		lines.set(key, line);
	}
	const rods = Array.from(lines.values(), ({ c, width, values }) =>
		movingPath(values, c, width, 8)
	).join('');
	// Split the front and back passes at the viewing plane so orbiting nodes
	// disappear behind the nucleus and cross in front on the return journey.
	let back = '',
		middle = '',
		front = '';
	for (const { orbit, c, r } of atoms) {
		const points = samples(orbit);
		const bead = `<g stroke="${collar ? edge : 'none'}" stroke-width="${round(0.16 * r)}">${mark(style, r, `url(#${gradient(c)})`)}</g>`;
		const art = transform(
			'translate',
			points.map((p) => p.position),
			8,
			transform(
				'scale',
				points.map((p) => String(p.scale)),
				8,
				bead
			)
		);
		if (points.every((p) => p.z === 0)) middle += art;
		else if (points.every((p) => p.z >= 0)) front += art;
		else if (points.every((p) => p.z < 0)) back += art;
		else {
			const visible = points.map((p) => (p.z >= 0 ? '1' : '0'));
			const layer = (values: string[]) =>
				`<g opacity="${values[0]}">${animate('opacity', values.slice(0, -1), 8, true)}${art}</g>`;
			back += layer(visible.map((v) => (v === '1' ? '0' : '1')));
			front += layer(visible);
		}
	}
	return `<defs>${defs}</defs>${rods}${back}${middle}${front}`;
}
