import { type Light, curve, dashed, fade, glow, ring, spark } from './light.js';
import {
	at,
	frames,
	group,
	movingPath,
	path,
	polar,
	repeat,
	round,
	spin,
	tau,
	transform,
	turn,
	xy
} from './svg.js';

const { sin, cos, PI } = Math;
export function bioluminescence(d: Light) {
	const { body, hot, density } = d;
	const n = density + 5;
	const violet = 'var(--rh-violet,#a884ff)';
	// Fine filaments under a moving chain of bright points.
	function fibre(line: string, c: string, dir = 1) {
		return (
			fade(0.18, path(line, c, 6)) +
			path(line, c, 1) +
			dashed(path(line, c, 3), '1 13', dir * 42, 4)
		);
	}
	function breathe(art: string) {
		return transform(
			'scale',
			['1', '1', '1', '1', '.95', '.78', '.95', '1', '1', '1', '1'],
			6,
			art
		);
	}
	function nucleus() {
		return (
			glow(d, 75, true) +
			spin(
				-12,
				repeat(8, (i) =>
					turn(
						i * 45,
						fade(
							0.7,
							`<ellipse rx="23" ry="38" stroke="${i % 2 ? hot : violet}" stroke-width="1.7" fill="none"/>`
						)
					)
				)
			)
		);
	}
	function anemone() {
		return (
			spin(
				32,
				breathe(
					repeat(2 * n, (i) => {
						const r = 124 + 24 * cos(7 * i) + 12 * sin(i * 3),
							c = [hot, body, violet][i % 3];
						const strand = (s: number) =>
							`M23 0C65 ${round(sin(i) * 39 + s)} ${round(r - 17)} ${-38 - s} ${round(r)} 0`;
						return turn(
							(i * 180) / n,
							transform(
								'rotate',
								['0', String(i % 2 ? -14 : 12), '0'],
								4 + (i % 3),
								fade(
									0.4,
									repeat(4, (j) => path(strand(j * 6 - 12), c, 1))
								) +
									fibre(strand(12), c) +
									at(r, 0, spark(d, 3, i % 3 === 0))
							)
						);
					})
				)
			) + nucleus()
		);
	}
	function jelly() {
		const cap = repeat(n + 8, (i) => {
			const x = (i / (n + 7) - 0.5) * 221;
			return `M0 -133C${round(x * 0.55)} -133 ${round(x)} -78 ${round(x)} ${round(-8 + 23 * cos(x / 74))}`;
		});
		const rim = curve(60, (t) => [
			110 * cos(t * tau),
			-9 + 25 * sin(t * tau) + 6 * sin(8 * tau * t)
		]);
		const tendrils = repeat(n + 6, (i) => {
			const x = (i / (n + 5) - 0.5) * 200,
				y = 107 + 32 * sin(i * 2);
			const line = frames(
				(a) =>
					`M${xy(x, -6)}C${xy(x + 22 * cos(a + i), 63)} ${xy(x * 0.26 + 28 * sin(a + i), y - 44)} ${xy(x * 0.68 + 21 * sin(a + i), y)}`,
				8
			);
			return movingPath(line, i % 2 ? body : hot, 1.5, 6);
		});
		return (
			transform(
				'translate',
				['0 0', '0 -14', '0 0'],
				6,
				fade(0.65, tendrils) +
					transform(
						'scale',
						['1 1', '.87 1.08', '1 1'],
						3,
						at(0, -54, glow(d, 120, true)) +
							fade(0.78, path(cap, body, 1.6)) +
							fade(
								0.42,
								repeat(14, (i) => {
									const a = ((i + 1) * PI) / 28;
									return at(0, -8 - 125 * cos(a), group('scale(1 .26)', ring(110 * sin(a), hot)));
								})
							) +
							fibre(rim, body)
					)
			) + nucleus()
		);
	}
	function branch(level: number, r: number, c: string, angle: number): string {
		const tip = at(r, 0, spark(d, level === 0 ? 2 : 2.8, c === hot));
		if (level === 0) return path(`M0 0H${round(r)}`, c, 1.3) + tip;
		const offshoot = branch(level - 1, r * 0.69, c, angle * 0.82);
		return (
			path(`M0 0H${round(r)}`, c, level + 1) +
			tip +
			at(r, 0, turn(angle, offshoot) + turn(-angle, offshoot))
		);
	}
	function synapse() {
		return (
			repeat(n, (i) => {
				const a = (360 * i) / n + 8 * sin(i);
				return turn(
					a,
					transform(
						'rotate',
						['0', String(i % 2 ? 9 : -9), '0'],
						6,
						at(23, 0, branch(2, 61, [hot, body, violet][i % 3], 32 + (i % 5) * 4))
					)
				);
			}) + nucleus()
		);
	}
	function knot() {
		const ribbon = (offset: number) =>
			curve(105, (t) => {
				const a = t * tau,
					r = 88 + (25 + 2 * density) * cos(a * 3 + offset);
				return [r * cos(2 * a), r * sin(2 * a) * 0.78 + 42 * sin(3 * a + offset)];
			});
		return spin(
			24,
			transform(
				'scale',
				['1 .95', '.93 1', '1 .95'],
				6,
				repeat(16, (i) => {
					const line = ribbon(i * 0.1),
						c = i < 6 ? body : i < 11 ? violet : hot;
					return i % 5 ? fade(0.48, path(line, c, 1.3)) : fibre(line, c);
				})
			)
		);
	}
	function spiral() {
		return (
			spin(
				26,
				repeat(5 * n, (i) => {
					const f = (i + 1) / (5 * n),
						r = 28 + f * 128;
					return turn(
						f * 995,
						at(r, 0, spark(d, 2 + f * 4, i % 3 === 0) + ring(f * 8 + 1, body, 1))
					);
				})
			) + nucleus()
		);
	}
	function kelp() {
		return (
			repeat(n + 3, (i) => {
				const x = (i / (n + 2) - 0.5) * 218;
				const values = frames(
					(h) =>
						`M${xy(0.34 * x, 136)}C${xy(x + 57 * cos(h + i), 51)} ${xy(x - 65 * sin(h + i), -54)} ${xy(x + 27 * sin(h), -134 + 18 * cos(i))}`,
					8
				);
				const c = i % 2 ? body : hot;
				return (
					fade(0.24, movingPath(values, c, 8, 6)) +
					dashed(movingPath(values, c, 2, 6), '12 7', -114, 6)
				);
			}) + nucleus()
		);
	}
	function colony() {
		return (
			spin(
				-36,
				repeat(n, (i) => {
					const r = 28 + 10 * cos(i),
						dist = 102 + 18 * sin(2 * i);
					const cell =
						glow(d, 2 * r, i % 2 === 0) +
						ring(r, i % 2 ? body : hot, 2) +
						at(-r * 0.34, r * 0.32, spark(d, 5, i % 2 === 1));
					return turn(
						(i * 360) / n,
						path(`M20 0H${round(dist - r)}`, violet, 1.5) + at(dist, 0, spin(5 + (i % 3), cell))
					);
				})
			) + nucleus()
		);
	}
	function butterfly() {
		const wing = repeat(n, (i) => {
			const r = 155 - i * 7;
			const line = `M0 0C${r} -235 ${r + 50} -24 75 4C168 81 64 ${r} 0 0`;
			return i % 4 === 0 ? fibre(line, body) : fade(0.72, path(line, i % 2 ? hot : violet, 1.6));
		});
		return (
			transform('scale', ['1 1', '.45 1', '1 1'], 4, wing + group('scale(-1 1)', wing)) + nucleus()
		);
	}
	function fan() {
		return (
			breathe(
				repeat(n + 6, (i) => {
					const a = 142 * (i / (n + 5) - 0.5);
					return turn(a - 90, at(18, 0, branch(2, 63, i % 2 ? body : hot, 17)));
				})
			) +
			repeat(5, (i) => turn(i * 14 + 62, fibre('M0 0Q82 -14 124 8', violet))) +
			nucleus()
		);
	}
	function vortex() {
		return (
			spin(
				-18,
				repeat(n, (i) => {
					const p = curve(51, (t) => polar(26 + t * 131, t * 3.92));
					return turn(
						(360 * i) / n,
						fibre(p, i % 2 ? hot : body, -1) + at(...polar(157, 3.92), spark(d, 4, i % 2 === 0))
					);
				})
			) + nucleus()
		);
	}
	return [anemone, jelly, synapse, knot, spiral, kelp, colony, butterfly, fan, vortex][d.form]();
}
