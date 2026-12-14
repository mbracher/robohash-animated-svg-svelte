import type { Design } from './design.js';
import {
	animate,
	at,
	circle,
	frames,
	group,
	mark,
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

const { cos, sin, PI, sqrt } = Math;
function rect(x: number, y: number, w: number, h: number, c: string, r = 3) {
	return `<rect x="${round(x)}" y="${round(y)}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`;
}

export function mechanical(d: Design) {
	const { body, shade, edge, hot, base, steel, light, count, style, collar, weight } = d;
	function pin(r: number) {
		return (
			circle(r * 1.1, edge) +
			(collar ? circle(r * 0.92, hot) : '') +
			mark(style, r * (collar ? 0.71 : 0.93), light) +
			circle(r * 0.22, base)
		);
	}
	function gears() {
		// 18-tooth sun, 12-tooth planets and a fixed 42-tooth ring.
		// All five planet counts divide 60, keeping the teeth in phase.
		const n = count + 2;
		function gear(teeth: number, c: string) {
			const ring = teeth === 42,
				r = teeth * 2.25;
			const outline =
				'M' +
				repeat(
					teeth,
					(i) =>
						[
							[-0.5, -3.3],
							[-0.32, -3.3],
							[-0.16, 3.1],
							[0.16, 3.1],
							[0.32, -3.3]
						]
							.map(([k, h]) => xy(...polar(r + (ring ? -h : h), (tau * (i + k)) / teeth)))
							.join(' ') + ' '
				) +
				'Z';
			const holes = (teeth === 18 ? 4 : 2) + style;
			return (
				`<path d="${outline}" fill="${c}" stroke="${edge}" stroke-width="1.5"/>` +
				(ring
					? ''
					: repeat(holes, (i) =>
							circle(0.144 * r * weight, base, ...polar(r * 0.55, (tau * i) / holes))
						) + pin(0.31 * r))
			);
		}
		const rim =
			circle(109, edge, 0, 4) +
			circle(108, steel) +
			gear(42, base) +
			repeat(12, (i) => at(...polar(101, (i * tau) / 12), pin(3)));
		const planets = repeat(n, (i) => {
			const angle = (360 * i) / n + 19;
			return at(
				...polar(67.5, (angle * PI) / 180),
				turn(15 + 2.5 * angle - 5 * 19, spin(-8 / 3.5, gear(12, i === 0 ? body : light)))
			);
		});
		return group(
			'scale(1 .86)',
			rim + turn((19 * 60) / 18, spin(2.4, gear(18, hot))) + spin(8, planets)
		);
	}
	function press() {
		const n = count + 3;
		const crank = (t: number) => polar(16, t + 0.38);
		const pistons = repeat(n, (i) => {
			const h = (i * tau) / n - PI / 2;
			// The wrist pin follows a fixed length connecting rod.
			const s = (t: number) => {
				const [x, y] = crank(t - h);
				return x + sqrt(58 ** 2 - y ** 2);
			};
			const link = frames((t) => `M${xy(...crank(t - h))}L${xy(s(t), 0)}`, 24);
			const housing =
				rect(44, -20, 47, 40, edge) +
				rect(46, -17, 44, 34, base) +
				rect(50, -11, 48, 22, edge) +
				repeat(4, (j) => rect(51 + j * 10, -20, 4, 8, light) + rect(51 + j * 10, 12, 4, 8, light));
			const piston =
				rect(0, -9, 32, 18, body) +
				rect(2, -6, 28, 4, light) +
				rect(25, -13, 11, 26, hot) +
				repeat(style + 1, (j) =>
					path(`M27 ${round(-9 + (18 * (j + 1)) / (style + 2))}h6`, edge, 2)
				) +
				pin(8);
			return turn(
				(h * 180) / PI,
				housing +
					movingPath(link, edge, 12 * weight, 4) +
					movingPath(link, steel, 8 * weight, 4) +
					transform(
						'translate',
						frames((t) => xy(s(t), 0), 24),
						4,
						piston
					)
			);
		});
		return group(
			'scale(1 .93)',
			circle(47, edge) +
				circle(42, shade) +
				spin(4, circle(34, steel) + circle(13, base, -15)) +
				pistons +
				transform(
					'translate',
					frames((t) => xy(...crank(t)), 24),
					4,
					pin(11)
				)
		);
	}
	function wave() {
		const n = 3 + count;
		return (
			path('M-83 -6L83 62', edge, 13) +
			path('M-83 -8L83 60', steel, 6) +
			repeat(n, (i) => {
				const u = (i * 150) / (n - 1) - 75,
					h = (i * tau) / n + 0.12;
				const cam = frames((t) => xy(-8 * cos(t + h), 16 * sin(t + h)));
				const y = frames((t) =>
					xy(0, 16 * sin(t + h) - sqrt(26 ** 2 - ((8 * cos(t + h)) / 0.54) ** 2))
				);
				const disc = transform(
					'translate',
					cam,
					4,
					group(
						'scale(.54 1)',
						circle(26, edge, -9, -3) +
							circle(26, i % 2 ? body : shade) +
							turn((-h * 180) / PI, spin(-4, circle(6, hot, -17)))
					)
				);
				const rod =
					path('M0 -4V-51', edge, 10 * weight) +
					path('M-1 -4V-51', steel, 5) +
					circle(6, edge, 0, -4) +
					rect(-10, -59, 20, 10, hot, style) +
					rect(-8, -58, 16, 3, light);
				return at(
					u * 0.81,
					u * 0.33 + 28,
					disc +
						spin(4, pin(10 * weight)) +
						transform('translate', y, 4, rod) +
						rect(-10, -57, 20, 13, base) +
						rect(-9, -56, 18, 4, light)
				);
			}) +
			at(83, 62, pin(8))
		);
	}
	function gyro() {
		const n = 2 + count;
		function rim(i: number, front: boolean) {
			const r = round(101 - (66 * i) / (n - 1)),
				c = i === 0 ? body : i % 2 ? hot : steel;
			const arc = `M${r} 0A${r} ${r} 0 0 ${front ? 1 : 0} -${r} 0`;
			const scales = frames(
				(t) => '1 ' + Math.round((0.22 + 0.72 * Math.abs(cos(t + i * 1.05 + 0.6))) * 100) / 100,
				24
			);
			const ring = transform(
				'scale',
				scales,
				8,
				path(arc, edge, 11 * weight) + path(arc, c, 7 * weight)
			);
			return turn(
				(i * 0.64 * 180) / PI,
				spin(i % 2 ? 12 : -16, ring + (front ? at(r, 0, pin(9)) + at(-r, 0, pin(9)) : ''))
			);
		}
		return (
			repeat(n, (i) => rim(i, false)) +
			circle(25, edge) +
			circle(21, hot) +
			spin(8, pin(16)) +
			repeat(n, (i) => rim(n - 1 - i, true))
		);
	}
	function iris() {
		const n = 5 + count,
			h = tau / n;
		const opening = (t: number) => 34 + 22 * sin(t);
		const twist = (t: number) => 0.16 + style * 0.12 + opening(t) * 0.012;
		const blade = frames((t) => {
			const r = round(opening(t)),
				angle = twist(t);
			return `M87 0A87 87 0 0 1 ${xy(...polar(87, h))} Q${xy(...polar(78, h + 0.8 * angle))} ${xy(...polar(r, h + angle))} A${r} ${r} 0 0 0 ${xy(...polar(r, angle))} Q${xy(...polar(78, 0.8 * angle))} 87 0Z`;
		});
		return (
			circle(105, edge) +
			circle(100, steel) +
			circle(86, light) +
			spin(
				26,
				repeat(n, (i) =>
					turn(
						(i * 360) / n,
						`<path fill="${i % 2 ? shade : body}" stroke="${edge}" stroke-width="${round(2 * weight)}" d="${blade[0]}">${animate('d', blade, 4)}</path>` +
							at(93, 0, pin(8)) +
							transform(
								'translate',
								frames((t) => xy(...polar(opening(t) + 10, twist(t) + 0.1))),
								4,
								mark(style, 5 * weight, hot)
							)
					)
				)
			)
		);
	}
	function sculpture() {
		const n = count + 2;
		const ends =
			path('M-33 0H33', base, 10 * weight) +
			circle(14, edge, -33) +
			circle(14, edge, 33) +
			circle(11, steel, -33) +
			circle(11, hot, 33) +
			pin(15);
		const arms = repeat(n, (i) =>
			turn(
				(i * 360) / n + 14,
				path('M0 0H68', edge, 17 * weight) +
					path('M0 0H68', body, 12 * weight) +
					at(68, 0, turn(i * 105, spin(-8 / 3, ends)))
			)
		);
		return spin(8, arms) + circle(26, base) + spin(8, pin(20));
	}
	function magnetic() {
		const n = count + 3;
		const coil =
			rect(83, -15, 21, 30, edge) +
			rect(80, -12, 16, 24, body) +
			repeat(3, (j) =>
				path(`M${83 + j * 5} -${round(14 * weight)}v${round(28 * weight)}`, light, 3)
			);
		return (
			repeat(n, (i) =>
				turn(
					(360 * i) / n - 90,
					path('M22 0H57', steel, 4) +
						coil +
						transform(
							'translate',
							frames((t) => xy(57 + 16 * sin(t + (i * tau) / n), 0)),
							8 / 3,
							rect(-14, -12, 25, 24, base) + rect(-14, -12, 10, 24, hot) + pin(9)
						)
				)
			) +
			circle(26, edge) +
			circle(22, hot) +
			spin(-8, pin(16))
		);
	}
	function belt() {
		const n = count + 2,
			r = n === 2 ? 40 : 32;
		const points = Array.from({ length: n }, (_, i) => polar(71, (i * tau) / n - 0.35));
		const rim =
			repeat(n, (i) => {
				const [x, y] = points[i],
					h = (i * tau) / n - 0.35;
				const point = (angle: number) => xy(x + r * cos(angle), y + r * sin(angle));
				return `${i ? 'L' : 'M'}${point(h - PI / n)}A${r} ${r} 0 0 1 ${point(h + PI / n)}`;
			}) + 'Z';
		const wheels = repeat(n, (i) =>
			at(
				...points[i],
				circle(r, edge) +
					circle(r - 3, i % 2 ? body : hot) +
					spin(
						-4,
						repeat(3 + style, (j) =>
							turn((j * 360) / (3 + style), at(r * 0.64, 0, mark(style, r * 0.19, edge)))
						) + pin(r * 0.41)
					)
			)
		);
		return (
			path(rim, edge, 10 * weight) +
			`<g stroke-dasharray="6 9">${path(rim, steel, 3, animate('stroke-dashoffset', ['0', '210'], 4))}</g>` +
			wheels
		);
	}
	function lift() {
		const n = count + 2,
			length = 150 / n;
		const step = (t: number) => length * (0.9 + 0.35 * sin(t));
		const point = (t: number, i: number, s: number) =>
			xy(s * sqrt((length * 1.48) ** 2 - step(t) ** 2) * 0.5, (i - n / 2) * step(t));
		const braces = repeat(
			n,
			(i) =>
				[-1, 1]
					.map((s) => {
						const arm = frames((t) => 'M' + point(t, i, s) + 'L' + point(t, i + 1, -s));
						return (
							movingPath(arm, edge, 12 * weight, 4) +
							movingPath(arm, s > 0 ? body : steel, 8 * weight, 4)
						);
					})
					.join('') +
				transform(
					'translate',
					frames((t) => xy(0, (i + 0.5 - n / 2) * step(t))),
					4,
					circle(10, hot) + pin(8)
				)
		);
		const ends = [0, n]
			.map((i) =>
				transform(
					'translate',
					frames((t) => xy(0, (i - n / 2) * step(t))),
					4,
					rect(-69, -9, 138, 18, edge) + rect(-66, -7, 132, 9, body)
				)
			)
			.join('');
		return (
			braces +
			ends +
			repeat(n + 1, (i) =>
				[-1, 1]
					.map((s) =>
						transform(
							'translate',
							frames((t) => point(t, i, s)),
							4,
							pin(7)
						)
					)
					.join('')
			)
		);
	}
	function turbine() {
		const n = count + 4;
		return group(
			'scale(1 .84)',
			circle(109, edge, 0, 6) +
				circle(109, steel) +
				circle(101, base) +
				spin(
					-4,
					repeat(n, (i) =>
						turn(
							(360 * i) / n,
							`<path d="M9 -8Q58 -41 97 -12Q89 17 75 29Q47 3 12 11Z" fill="${i ? body : hot}" stroke="${edge}" stroke-width="${round(3 * weight)}"/><path d="M22 1H85L75 23Z" fill="${i ? shade : base}"/>` +
								at(79, -6, pin(9))
						)
					)
				) +
				circle(32 * weight, edge) +
				circle(28 * weight, hot) +
				spin(8, pin(19 * weight))
		);
	}
	return [gears, press, wave, gyro, iris, sculpture, magnetic, belt, lift, turbine][d.form]();
}
