import { type Light, curve, dashed, fade, ring, spark } from './light.js';
import {
	animate,
	at,
	circle,
	frames,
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
const { cos, sin, exp, PI } = Math;

export function signalScope(d: Light) {
	const { body, hot, density } = d;
	const n = density + 5;
	const crosshair = fade(
		0.38,
		repeat(2, (i) =>
			turn(i * 90, path('M-180 0H180' + repeat(61, (j) => `M${j * 6 - 180} -3v6`), body, 1))
		)
	);
	function trace(line: string, c: string) {
		return (
			fade(0.18, path(line, c, 7)) +
			path(line, c, 1.8) +
			dashed(path(line, '#eeffeb', 2.6), '8 92', -200, 4)
		);
	}
	function portrait() {
		const phase = (angle: number) =>
			curve(90, (f) => {
				const a = f * tau;
				return [(100 + 2 * density) * sin(3 * a + angle), 111 * sin(2 * a - angle)];
			});
		const values = frames((h) => phase(h + 0.38), 20);
		return (
			ring(158, body, 0.8) +
			spin(
				25,
				fade(
					0.31,
					repeat(4, (i) => path(phase(0.17 * i), body, 1))
				) +
					movingPath(values, body, 2.4, 9) +
					dashed(movingPath(values, hot, 3, 9), '14 116', -390, 6)
			)
		);
	}
	function waterfall() {
		return repeat(16 + density, (i) => {
			const z = i / (15 + density);
			const wave = curve(55, (t) => {
				const u = t * 2 - 1,
					x = u * (94 + z * 28) + 56 * (0.5 - z);
				const peak =
					exp(-((u - 0.38 * sin(z * tau)) ** 2) * 13) * (88 + 33 * cos(z * 2 * tau)) +
					35 * exp(-((u + 0.58) ** 2) * 44);
				return [x, 114 * z - 14 + u * 24 - peak * (0.84 + 0.16 * cos(u * 21 + z * 12))];
			});
			return transform(
				'translate',
				frames((a) => xy(0, 12 * sin(a - z * tau)), 8),
				5,
				path(wave, i % 5 ? body : hot, i % 5 ? 1.4 : 2.5)
			);
		});
	}
	function radial() {
		const bars = repeat(100 + 2 * n, (i) => {
			const a = (tau * i) / (100 + 2 * n),
				r = 98 + 21 * cos(n * a) + 18 * sin(13 * a) + 7 * cos(i * 71);
			return `M${xy(...polar(48, a))}L${xy(...polar(r, a))}`;
		});
		return (
			fade(
				0.48,
				repeat(5, (i) => ring(31 * (i + 1), body))
			) +
			spin(-24, path(bars, body, 2.3)) +
			repeat(n, (i) => turn((i * 360) / n, at(120 + 26 * sin(i), 0, spark(d, 3, true)))) +
			spin(
				4,
				fade(0.21, '<path d="M0 0L108 -108A153 153 0 0 1 153 0Z" fill="' + body + '"/>') +
					path('M0 0H154', body, 2)
			)
		);
	}
	function train() {
		return (
			repeat(5, (i) => {
				const wave = curve(116, (f) => {
					const x = f * 310 - 155,
						a = f * tau;
					const merge = exp((-x * x) / 2800);
					return [
						x,
						46 * (i - 2) * (1 - 0.89 * merge) +
							14 * sin(a * (i + 3)) * sin(PI * f) +
							merge * 53 * sin(a * 7 + i * 0.22)
					];
				});
				return trace(wave, i === 2 ? hot : body);
			}) +
			repeat(2, (i) =>
				turn(
					180 * i,
					repeat(n * 2 + 1, (j) =>
						path(`M${xy((j - n) * 5, 128)}v${round(-18 - 12 * cos(j))}`, body, 3)
					)
				)
			)
		);
	}
	function spectrum() {
		const bars = 2 * n + 5;
		return repeat(bars, (i) => {
			const x = 290 * (i / (bars - 1) - 0.5);
			const values = frames(
				(h) => String(round(0.62 + 0.26 * sin(h + i * 0.61) + 0.11 * cos(3 * h - i * 0.91))),
				12
			);
			return at(
				x,
				0,
				transform(
					'scale',
					values.map((v) => '1 ' + v),
					5,
					`<path stroke="${i % 4 ? body : hot}" stroke-width="${round(178 / bars)}" stroke-linecap="butt" stroke-dasharray="6 3" d="M0 -137V137"/>`
				)
			);
		});
	}
	function echoes() {
		return repeat(2, (i) =>
			turn(
				i * 180,
				at(
					94,
					0,
					spark(d, 5, true) +
						repeat(n, (j) => {
							const r = 15 + (123 * j) / n;
							const line = `M${xy(...polar(r, PI * 0.59))}A${round(r)} ${round(r)} 0 0 1 ${xy(...polar(r, PI * 1.41))}`;
							return transform(
								'scale',
								['1', '.89', '1'],
								3,
								`<g opacity=".6">${path(line, body, 2)}${animate(
									'opacity',
									frames((a) => String(round(0.55 + 0.43 * sin(a - (j * tau) / n))), 12),
									3
								)}</g>`
							);
						})
				)
			)
		);
	}
	function matrix() {
		return (
			repeat(n, (i) => {
				const row = repeat(13, (j) =>
					circle(4 + ((i + j) % 3), j % 5 === 0 ? hot : body, (j - 6) * 21, 0)
				);
				return at(
					0,
					(i / (n - 1) - 0.5) * 246,
					`<g opacity=".8">${animate(
						'opacity',
						frames((a) => String(round(0.58 + 0.42 * cos(a - (i * tau) / n))), 12),
						4
					)}${row}</g>`
				);
			}) + transform('translate', ['-142 0', '142 0', '-142 0'], 6, path('M0 -139V139', hot, 3))
		);
	}
	function oscillator() {
		return spin(
			18,
			repeat(n, (i) => {
				const line = curve(52, (t) => [74 + 57 * cos(t * tau), 26 * sin(2 * t * tau)]);
				return turn((i * 360) / n, trace(line, i % 3 ? body : hot));
			})
		);
	}
	function sweep() {
		const p = curve(158, (f) => {
			const x = 310 * f - 155,
				peak = Math.exp(-((x / 25) ** 2));
			return [x, 16 * sin(f * tau * n) + peak * 118 * sin(x * 0.124)];
		});
		return (
			trace(p, body) +
			repeat(2, (i) =>
				turn(
					i * 180,
					repeat(n, (j) => at((j / (n - 1) - 0.5) * 250, -123, circle(3, hot)))
				)
			) +
			transform(
				'translate',
				['-158 0', '158 0', '-158 0'],
				6,
				fade(0.6, path('M0 -145V145', hot, 3))
			)
		);
	}
	function standing() {
		const harmonics = repeat(n, (i) =>
			curve(64, (f) => [f * 268 - 134, 106 * sin(PI * f * 4) * cos((i * PI) / n)])
		);
		return turn(
			-28,
			transform('scale', ['1 1', '1 .16', '1 1'], 3, fade(0.85, path(harmonics, body, 1.55))) +
				repeat(5, (i) => at(i * 67 - 134, 0, spark(d, 4, true)))
		);
	}
	return (
		crosshair +
		[portrait, waterfall, radial, train, spectrum, echoes, matrix, oscillator, sweep, standing][
			d.form
		]()
	);
}
