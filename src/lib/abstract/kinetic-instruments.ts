import { backdrop } from '../background.js';
import {
	animate,
	at,
	circle,
	frames,
	group,
	path,
	repeat,
	round,
	spin,
	tau,
	transform,
	turn,
	xy
} from './svg.js';

const dark = '#0a1120',
	white = '#f8fafc';
// Highlight, anodized midtone, deep reflection and recessed metal.
const alloys = [
	['#a0dbff', '#3579ed', '#19388b', '#17294e'], // cobalt
	['#ffd4ae', '#df783e', '#853528', '#492621'], // copper
	['#a4ffdf', '#16bc83', '#07614e', '#103930'], // emerald
	['#ffc0c1', '#ed3d56', '#951832', '#491c2c'], // ruby
	['#fff3b0', '#edb638', '#916017', '#48351c'], // gold
	['#dec6ff', '#955aff', '#5028a4', '#302052'], // violet
	['#e7ffab', '#9dcc36', '#4a7416', '#27391f'], // peridot
	['#ffcc92', '#ff781b', '#aa3910', '#49271e'], // tangerine
	['#ffb5ef', '#e649ac', '#8a205e', '#451d3a'], // magenta
	['#a4ffff', '#14bccb', '#006578', '#0b3542'] // turquoise
];
// The same alloy can have a cool or warm cast, a pale wash or a smoked finish.
const wheel = [0, 5, 8, 3, 7, 1, 4, 6, 2, 9];
function finishAlloy(primary: number, tint: number) {
	const tone = tint % 5;
	if (tone === 0) return alloys[primary];
	const offset = tone === 1 ? -2 : 2;
	const neighbor = wheel[(wheel.indexOf(primary) + offset + wheel.length) % wheel.length];
	const mix =
		tone === 3
			? [white, white, '#a2b3ca', '#374251']
			: tone === 4
				? [dark, dark, dark, dark]
				: alloys[neighbor];
	const weight = tone < 3 ? 0.42 : 0.34;
	return alloys[primary].map((hex, i) =>
		hex.replace(/[\da-f]{2}/g, (pair, start) => {
			const target = mix[i].slice(start, start + 2);
			return Math.round(parseInt(pair, 16) * (1 - weight) + parseInt(target, 16) * weight)
				.toString(16)
				.padStart(2, '0');
		})
	);
}
// Keep the optic's white reflection while tinting its outer glass.
const lights = [
	['#44ebff', '#006aaa'],
	['#ffbf3d', '#bc4606'],
	['#9aff59', '#178443'],
	['#ff6185', '#ba1646'],
	['#80ffdb', '#03866c'],
	['#ce85ff', '#6624d6'],
	['#fff368', '#c08000'],
	['#78aaff', '#314ce6'],
	['#ff83ee', '#ae2787'],
	['#ff8e52', '#ce340d']
];
const pair = (draw: (s: number) => string) => draw(-1) + draw(1);
const ring = (r: number, stroke: string, width: number) =>
	`<circle r="${round(r)}" fill="none" stroke="${stroke}" stroke-width="${width}"/>`;
const scale = (x: number, y: number, art: string) => group(`scale(${x} ${y})`, art);
const face = (d: string, fill: string, stroke = dark) =>
	`<path d="${d}" fill="${fill}" stroke="${stroke}"/>`;

export function kineticInstruments(digits: number[], id: string) {
	const [
		form,
		assembly,
		profile,
		pose,
		primary,
		accent,
		frame = 0,
		tool = 0,
		tint = 0,
		finish = 0
	] = digits;
	const color = alloys[primary][1];
	const [glint, enamel, shade, shadow] = finishAlloy(primary, tint);
	const [light, glass] = lights[accent];
	// Only markings seen against the page need darker ink on pale backgrounds.
	// Keep the same luminous glass and reflections on the metal itself.
	const marker = `color-mix(in srgb,${light} var(--rh-accent,100%),${dark})`;
	const tick = `color-mix(in srgb,${glint} var(--rh-body,100%),${dark})`;
	// Five layouts per instrument, each with a light and reinforced build.
	const layout = assembly % 5;
	const mount = frame % 5,
		head = tool % 5,
		reversed = frame >= 5,
		broad = tool >= 5;
	const n = 4 + layout,
		heavy = assembly >= 5;
	const depth = (heavy ? 13 : 8) + (broad ? 3 : 0),
		grooves = 3 + profile;
	const seconds = round(5.2 + 0.22 * assembly + 0.14 * accent + 0.12 * tool);
	const phase = (pose * tau) / 10;
	const paint = (key: string) => `url(#${id}_${key})`;
	const chrome = paint('chrome'),
		shaft = paint('shaft'),
		silver = paint('silver'),
		steel = paint('steel'),
		edge = paint('edge'),
		graphite = paint('satin'),
		ceramic = paint('ceramic');
	// Distribute the finishes across physical parts, including the moving ones.
	const [body, trim, panel] = [
		[ceramic, silver, graphite],
		[silver, steel, ceramic],
		[steel, graphite, silver],
		[graphite, ceramic, steel],
		[ceramic, steel, chrome]
	][finish % 5];
	const gradient = (key: string, colors: string[], axis: string) =>
		`<linearGradient id="${id}_${key}" ${axis}>${colors.map((c, i) => `<stop offset="${(i / (colors.length - 1)).toFixed(3)}" stop-color="${c}"/>`).join('')}</linearGradient>`;
	// Polished shafts have narrow reflections across their diameter.
	// Brushed faces catch a broader highlight.
	const warm = finish >= 5;
	const polished = warm
		? ['#68605c', white, '#f2e7d8', '#aba094', '#493f3b', '#a69a87', '#fff8ec', '#8d7f76']
		: ['#546273', white, '#c4d2e1', '#8591a2', '#394351', '#788899', '#ecf4ff', '#687888'];
	const brushed = warm
		? ['#a39182', '#f3e7dd', white, '#c6b8aa', '#897a72']
		: ['#8594a8', '#dbe4ef', white, '#adbbce', '#788799'];
	const matte = tint >= 5;
	const defs =
		`<defs>` +
		gradient('chrome', polished, 'x2=".10" y2="1"') +
		gradient('shaft', polished, 'x2="1"') +
		gradient('silver', brushed, 'x2=".58" y2=".88"') +
		gradient('cut', ['#202733', '#8090a2', '#374253', '#101721', '#546175', '#1f2531'], 'x2="1"') +
		gradient(
			'steel',
			matte
				? [glint, enamel, shade, color, shadow]
				: [white, glint, enamel, shade, color, glint, shade],
			'x2=".18" y2="1"'
		) +
		gradient('edge', [dark, shade, shadow, dark, shade, shadow], 'x2="1"') +
		gradient('satin', [dark, shadow, shade, shadow, dark], 'x2=".83" y2=".47"') +
		gradient(
			'ceramic',
			matte ? [glint, enamel, shade, shadow] : [white, glint, enamel, enamel, shade],
			'x2=".72" y2=".84"'
		) +
		`<radialGradient id="${id}_lens" cx=".4" cy=".35" r=".65"><stop stop-color="white"/><stop offset=".24" stop-color="${light}"/><stop offset=".65" stop-color="${glass}"/><stop offset="1" stop-color="#080c1a"/></radialGradient>
 <radialGradient id="${id}_field"><stop stop-color="${shadow}"/><stop offset="1" stop-color="var(--rh-panel,#0b0e16)"/></radialGradient></defs>`;
	const cycle = (sample: (h: number) => string) =>
		frames((h) => sample(phase + (heavy !== reversed ? -h : h)), 24);
	const swing = (base: number, arc: number, offset: number, art: string) =>
		transform(
			'rotate',
			cycle((h) => String(round(base + arc * Math.sin(h + offset)))),
			seconds,
			art
		);
	const slide = (x: number, y: number, offset: number, art: string) =>
		transform(
			'translate',
			cycle((h) => xy(x * Math.sin(h + offset), y * Math.sin(h + offset))),
			seconds,
			art
		);
	// Project a rigid plane tilted around its horizontal axle. Offsetting a second
	// plane along its normal exposes the side wall as the face turns edge-on.
	function plane(pitch: (h: number) => number, z: number, art: string) {
		return transform(
			'translate',
			cycle((h) => xy(0, z * Math.sin(pitch(h)))),
			seconds,
			transform(
				'scale',
				cycle((h) => `1 ${Math.cos(pitch(h)).toFixed(3)}`),
				seconds,
				art
			)
		);
	}
	// The exposed side of a part carries the same finish as its face.
	const side = (fill: string) =>
		fill === chrome || fill === shaft || fill === silver ? paint('cut') : edge;
	function block(w: number, h: number, fill = ceramic, d = depth) {
		const x = w / 2,
			y = h / 2,
			b = Math.min(x, y) * (0.09 + 0.047 * profile);
		const outline = `M${xy(b - x, -y)}H${round(x - b)}l${xy(b, b)}V${round(y - b)}l${xy(-b, b)}H${round(b - x)}l${xy(-b, -b)}V${round(b - y)}Z`;
		const wall = `M${xy(-x, y - b)}l${xy(b, b)}h${round(w - 2 * b)}l${xy(b, -b)}v${d}l${xy(-b, b)}h-${round(w - 2 * b)}l${xy(-b, -b)}Z`;
		return (
			face(wall, side(fill)) +
			face(outline, fill) +
			path(`M${xy(b - x, 1 - y)}h${round(w - 2 * b)}`, fill === graphite ? glint : white, 1.4)
		);
	}
	function vents(w: number, count = n) {
		return path(
			repeat(count, (i) => `M${xy((i / (count - 1) - 0.5) * w - 1, 3)}l2 -6`),
			dark,
			2.4
		);
	}
	function disc(r: number, d: number, fill = steel, rim = side(fill)) {
		return (
			face(`M-${r} 0v${d}a${r} ${r} 0 0 0 ${2 * r} 0V0Z`, rim) +
			circle(r, fill) +
			ring(r, dark, 1.4)
		);
	}
	// Housings and optics vary even within the same alloy and light pairing.
	function bearing(r: number) {
		const shell = (primary + mount) % 5;
		const housing = [
			() => disc(r, heavy ? 6 : 3, chrome),
			() => turn(45, block(r * 1.65, r * 1.65, silver, 4)),
			() => block(r * 2.15, r * 1.68, silver, 4),
			() =>
				disc(r, 5, chrome) + pair((s) => at(s * r * 0.91, 0, block(r * 0.42, r * 1.1, ceramic, 3))),
			() => disc(r, 5, silver) + ring(r * 0.87, dark, 2)
		][shell]();
		const lens = (size: number) =>
			circle(size, paint('lens')) + circle(size * 0.27, white, -size * 0.24, -size * 0.25);
		const optic = [
			() => lens(0.48 * r),
			() => pair((s) => at(s * 0.28 * r, 0, lens(0.25 * r))),
			() => lens(0.34 * r) + ring(r * 0.52, light, 2),
			() => repeat(3, (i) => turn(i * 120, at(0, -0.31 * r, lens(r * 0.22)))),
			() => lens(0.46 * r) + path(`M${-0.45 * r} 0h${0.9 * r}`, light, 2)
		][(accent + head) % 5]();
		return (
			housing +
			repeat(grooves, (i) =>
				turn((i * 360) / grooves, path(`M0 -${round(0.89 * r)}v${round(0.12 * r)}`, dark, 1.9))
			) +
			circle(r * 0.75, dark) +
			ring(r * 0.62, primary < 5 ? glint : light, 1.5) +
			turn(accent < 5 ? 0 : 90, optic)
		);
	}
	function dial(r: number, count: number, exposed = false) {
		const minor = exposed ? tick : glint;
		const major = exposed ? marker : light;
		return repeat(count, (i) =>
			turn(
				(i * 360) / count,
				path(`M0 -${r}v${i % 4 ? 4 : 9}`, i % 4 ? minor : major, i % 4 ? 1.6 : 3)
			)
		);
	}
	function rail(w: number) {
		return block(w, 10, chrome, 4) + path(`M-${w / 2 - 5} 0h${w - 10}`, dark, 2);
	}
	function caliper() {
		// Leave room for both sets of tips as the opposing jaws open.
		const jaw = 66 + profile * (layout === 2 ? 3.5 : 5);
		const tip = [
			() => block(39, 20, trim) + path('M-15 -6V6', light, 4),
			() => disc(20, 6, trim) + spin(seconds, dial(17, 12)) + bearing(10),
			() => block(29, 42, trim) + turn(90, vents(24, 5)),
			() => pair((s) => at(-4, s * 11, block(43, 10, trim, 4) + circle(3, light, -16))),
			() => turn(-29, block(53, 18, trim, 5) + at(-17, 0, bearing(9)))
		][head]();
		const finger = at(6, -jaw / 2, block(heavy ? 26 : 16, jaw + 5, body)) + at(-4, -jaw, tip);
		const rods = pair((s) => at(0, s * 15, rail(242)));
		const guide = [
			() => rods,
			() => block(244, 26, chrome) + vents(202, 31),
			() => at(0, 7, block(235, 44, panel) + rail(248)),
			() => rods + pair((s) => at(s * 114, 0, block(19, 70, trim) + bearing(10))),
			() => rail(240) + pair((s) => at(s * 40, 0, turn(45 * s, block(69, 24, trim))))
		][mount]();
		return at(
			0,
			layout === 2 ? jaw * 0.08 : jaw / 3,
			guide +
				at(0, 5, block(66, heavy ? 74 : 48, panel) + bearing(heavy ? 25 : 17)) +
				pair((s) => {
					const jaws = [
						() => finger + at(0, -jaw * 0.58, block(28, 14, graphite, 3)),
						() => finger + at(-13, -jaw + 29, block(44, 13, ceramic, 4)),
						() => finger + scale(1, -0.72, finger),
						() => turn(s === 1 ? 13 : -12, finger),
						() => finger + at(-16, -jaw / 2, block(10, jaw, graphite, 3))
					][layout]();
					return slide(
						21 * s,
						0,
						0,
						at(
							76 * s,
							0,
							scale(
								s,
								1,
								jaws + block(42, 65, body) + at(0, 15, vents(24)) + at(0, -8, bearing(12))
							)
						)
					);
				}) +
				at(0, -jaw, path('M-16 0H16M0 -16V16', marker, 1.5) + ring(10, marker, 1.5))
		);
	}
	function stack() {
		const radii = [
			[98, 98],
			[64, 92, 107],
			[99, 60, 99],
			[73, 94, 94, 73],
			[107, 84, 66, 50]
		][layout];
		const pitch = (h: number) => (broad ? 1.02 : 1.15) + 0.12 * Math.cos(h);
		const axle = [
			() => block(heavy ? 51 : 24, 192, shaft),
			() => pair((s) => at(s * 31, 0, block(14, 201, shaft))),
			() => block(33, 180, shaft) + pair((s) => at(0, s * 93, block(111, 21, trim))),
			() => pair((s) => turn(s * 41, block(26, 217, chrome) + at(0, -97, bearing(22)))),
			() => block(42, 203, shaft) + pair((s) => at(s * 86, 0, block(21, 142, panel)))
		][mount]();
		return (
			axle +
			repeat(radii.length, (j) => {
				const t = j / (radii.length - 1) - 0.5;
				const r = radii[j] + (profile - 5) * 2;
				const weight = [
					(fill: string) => block(Math.min(34, r * 0.52), 21, fill, 3) + path('M-6 0H6', dark, 3),
					(fill: string) => disc(14, 6, fill) + circle(6, dark),
					(fill: string) => turn(24, block(17, 42, fill, 6)),
					(fill: string) => pair((s) => at(s * 7, 0, block(9, 29, fill, 5))),
					(fill: string) => block(26, 27, fill, 7) + vents(14, 3)
				][head];
				return at(
					0,
					119 * t,
					slide(
						0,
						25 * t,
						0,
						plane(
							pitch,
							0,
							disc(r, heavy ? 33 : 22, j % 2 ? panel : body, shaft) +
								ring(r - 5, light, 3) +
								spin(
									j % 2 ? -seconds : seconds,
									repeat(n, (i) =>
										turn((360 * i) / n, at(0, 13 - r, weight(i % 2 ? silver : trim)))
									) + dial(r - 27, 4 * n)
								) +
								bearing(Math.min(25, r * 0.35))
						)
					)
				);
			})
		);
	}
	function sextant() {
		const span = [44, 66, 54, 76, 59][layout] + profile * 1.6;
		const angle = (span * tau) / 360;
		const x = 122 * Math.sin(angle),
			y = 122 * Math.cos(angle);
		const arc = `M${xy(-x, y)}A122 122 0 0 0 ${xy(x, y)}`;
		const brace = [
			() => at(0, y, block(2 * x, 17, panel, 4) + vents(x)),
			() => scale(0.61, 0.61, path(arc, panel, 26) + path(arc, light, 4)),
			() => pair((s) => turn(s * span * 0.55, at(0, 62, block(10, 121, panel)))),
			() => at(0, -29, block(145, 53, panel) + pair((s) => at(s * 46, 0, bearing(22))) + vents(30)),
			() =>
				scale(
					1,
					-0.56,
					path(arc, panel, 28) + pair((s) => turn(s * span, at(0, 62, block(19, 123))))
				)
		][mount]();
		const reader = [
			() => block(47, 32, trim) + bearing(12),
			() => disc(27, 8, trim) + spin(seconds, dial(24, 16)) + bearing(14),
			() => block(27, 49, trim, 5) + pair((s) => at(0, s * 12, bearing(10))),
			() => block(69, 19, trim, 6) + pair((s) => at(s * 24, 0, bearing(11))),
			() => turn(45, block(34, 34, trim, 6)) + bearing(15)
		][head]();
		const arm =
			at(
				0,
				58,
				block(heavy ? 32 : 21, 143, trim, 7) +
					path('M0 -52V52', shadow, 7) +
					path('M0 -48V48', light, 2)
			) + at(0, 116, reader);
		return at(
			0,
			-42,
			brace +
				path(arc, dark, heavy ? 50 : 35) +
				path(arc, body, heavy ? 46 : 30) +
				path(arc, graphite, 18) +
				repeat(n * 6 + 1, (i) =>
					turn(
						-span + (2 * span * i) / (n * 6),
						path(`M0 114v${i % 3 ? 5 : 12}`, i % 3 ? glint : light, 2)
					)
				) +
				pair((s) => turn(s * span, at(0, 62, block(17, 124, shaft)) + at(0, 121, bearing(19)))) +
				swing(0, span - 13, 0, arm) +
				(heavy ? swing(0, span - 13, Math.PI, scale(0.68, 0.68, arm)) : '') +
				bearing(27) +
				swing(0, -120, 0, at(0, -20, path('M-5 0H5', light, 4)))
		);
	}
	function arm() {
		const shoulder = [76, 108, 91, 101, 83][layout] + profile * 2,
			forearm = [174, 182, 169, 180, 185][layout] - shoulder;
		const base = [
			() => block(68, 62, panel) + at(0, 23, block(108, 20, silver)),
			() => block(112, 38, chrome) + vents(84, 16),
			() => disc(44, 9, panel) + spin(-seconds, dial(40, 28)),
			() => pair((s) => turn(s * 57, at(0, 31, block(21, 67, panel) + at(0, 19, bearing(15))))),
			() => block(104, 49, panel) + pair((s) => at(s * 44, -12, block(22, 65, shaft)))
		][mount]();
		const probe = [
			() => at(18, 0, block(42, 43, trim) + bearing(17)),
			() => pair((s) => at(14, s * 17, block(45, 13, trim) + at(15, 0, circle(4, light)))),
			() => at(15, 0, disc(30, 6, trim) + dial(26, 20) + bearing(15)),
			() => at(13, 0, block(27, 65, trim) + pair((s) => at(0, s * 19, bearing(12)))),
			() => at(19, 0, block(42, 24, trim) + at(15, 0, block(12, 46, chrome)))
		][head]();
		const link = (length: number) =>
			at(
				length / 2,
				0,
				(heavy
					? pair((s) => at(0, s * 18, block(length, 12, body, 4)))
					: block(length, broad ? 41 : 29, body)) +
					block(length - 26, 14, graphite, 2) +
					path(`M${16 - length / 2} 0h${length - 32}`, light, 2)
			);
		return at(
			-53,
			70,
			base +
				swing(
					[-84, -74, -90, -71, -80][layout],
					19,
					layout * 1.24,
					link(shoulder) +
						at(
							shoulder,
							0,
							swing(
								[64, 81, 91, 68, 85][layout],
								23,
								layout * 1.24 + 1.15,
								link(forearm) + at(forearm, 0, swing(82, 30, 2, probe + bearing(12)))
							) + bearing(20)
						)
				) +
				bearing(26)
		);
	}
	function gyro() {
		const radius = 57 + profile * 2.5;
		const pitch = (h: number) => h;
		// The near half of the cylindrical rim connects both projected faces.
		const wall = cycle((h) => {
			const r = radius + 11,
				y = Math.max(0.1, round(r * Math.abs(Math.cos(h)))),
				offset = round(depth * Math.abs(Math.sin(h)));
			return `M-${r} ${-offset}a${r} ${y} 0 0 0 ${2 * r} 0v${2 * offset}a${r} ${y} 0 0 1 -${2 * r} 0Z`;
		});
		const cage = [
			() => ring(107, edge, 15) + ring(112, color, 2),
			() => block(209, 197, edge) + ring(93, steel, 9),
			() =>
				pair((s) =>
					turn(
						s * 90,
						path('M-74 -80Q0 -154 74 -80', steel, 19) +
							pair((t) => at(t * 72, -80, block(31, 35) + bearing(12)))
					)
				),
			() => repeat(3, (i) => turn(i * 120, at(0, -103, block(72, 29) + vents(40)))),
			() => turn(45, block(183, 183, graphite)) + ring(94, steel, 6)
		][layout]();
		const yoke = [
			() => at(0, 107, block(69, 24, body) + vents(38)),
			() => pair((s) => at(0, s * 107, block(40, 35, body) + bearing(16))),
			() => pair((s) => turn(45 * s, at(0, 108, block(56, 38, body) + vents(24)))),
			() => pair((s) => at(97 * s, 0, block(29, 151, body) + turn(90, vents(113, 15)))),
			() => at(0, 99, block(134, 27, body) + pair((s) => at(s * 50, 0, bearing(15))))
		][mount]();
		const spokes = head + 2;
		const rotor =
			ring(radius, trim, 22) +
			ring(radius + 8, white, 2) +
			ring(radius - 6, light, 2) +
			dial(radius + 5, 8 * n) +
			repeat(spokes, (i) =>
				turn((360 * i) / spokes, at(radius / 2, 0, block(radius - 5, broad ? 19 : 12, panel, 3)))
			) +
			(heavy ? disc(39, 4, silver) + dial(35, 24) : '') +
			bearing(29);
		return (
			cage +
			spin(-seconds, dial(107, n * 8, layout === 2 || layout === 3)) +
			rail(209) +
			plane(pitch, depth, ring(radius, silver, 21)) +
			`<path d="${wall[0]}" fill="${chrome}">${animate('d', wall, seconds)}</path>` +
			plane(pitch, -depth, rotor) +
			yoke +
			pair((s) => at(s * 105, 0, block(32, 54, body) + bearing(13)))
		);
	}
	function wings() {
		const span = 85 + profile * 7;
		const spine = [
			() => block(heavy ? 71 : 51, layout === 2 ? 204 : 174, body),
			() => block(53, 166, body) + pair((s) => at(0, s * 80, block(89, 29, trim))),
			() => pair((s) => at(19 * s, 0, block(28, 207, body))) + block(84, 105, panel),
			() => block(66, 154, body) + pair((s) => at(0, s * 75, disc(34, 8, body))),
			() => block(35, 183, body) + at(0, -38, block(87, 97, body))
		][mount]();
		const rows = [1, 2, 1, 3, 2][layout];
		const width = span / rows - 5;
		const cells = Math.ceil(n / rows);
		const slats = repeat(rows, (j) =>
			at(
				((j - (rows - 1) / 2) * span) / rows,
				0,
				block(width, 81, panel, 5) +
					repeat(cells, (i) => {
						const step = (width - 4) / cells;
						const w = round(step - 1.5);
						const strip = [
							() =>
								block(w, 63, trim, 2) + path('M0 -24V24', dark, 5) + path('M0 -20V20', light, 1.8),
							() => pair((s) => at(0, s * 19, block(w, 32, trim, 3) + circle(3, light))),
							() => block(w, 72 - (i % 2) * 29, trim, 5) + turn(90, vents(26, 4)),
							() => block(w, 65, trim, 2) + at(0, 15, bearing(Math.min(12, step * 0.41))),
							() => block(w, 50, trim, 3) + pair((s) => at(0, s * 31, block(w, 8, body, 2)))
						][head]();
						return at((i - (cells - 1) / 2) * step, 0, strip);
					})
			)
		);
		return (
			pair((s) =>
				at(
					0,
					layout === 4 ? s * 28 : layout === 0 ? -24 : 0,
					turn(
						-s * 90,
						at(
							0,
							29,
							plane(
								(h) => 0.64 + 0.57 * Math.sin(h + s * 0.5 + layout * 1.22),
								0,
								at(0, 41, slats)
							) + block(span + 10, 12, chrome, 3)
						)
					)
				)
			) +
			spine +
			at(0, -62, vents(31)) +
			at(0, 60, block(38, 40, graphite, 4) + path('M0 -12V12', light, 5)) +
			(heavy ? pair((s) => at(0, s * 25, bearing(25))) : bearing(34))
		);
	}
	function carousel() {
		const pitch = (h: number) => 0.67 + 0.26 * Math.cos(h);
		const count = layout + 2;
		const radius = round((30 + profile * 1.7) * [1.13, 1, 0.96, 0.89, 0.76][layout]);
		const base = [
			() => disc(86, 45, silver) + circle(76, dark) + ring(68, light, 4),
			() => block(164, 129, panel, 42) + ring(56, light, 4),
			() => pair((s) => at(s * 48, 0, block(45, 154, panel, 28))) + disc(59, 24, shaft),
			() =>
				disc(74, 31, panel) + repeat(3, (i) => turn(120 * i, at(0, 80, block(65, 36, chrome, 20)))),
			() => block(203, 54, panel, 31) + pair((s) => at(s * 80, 0, bearing(25)))
		][mount]();
		const socket = [
			() => disc(radius, depth, body),
			() => block(1.86 * radius, 1.86 * radius, body),
			() => turn(45, block(1.55 * radius, 1.55 * radius, body)),
			() => disc(radius, depth, body) + pair((s) => at(s * radius, 0, block(14, radius, trim))),
			() => disc(radius, depth, body) + at(0, -radius, block(radius, 15, trim, 5))
		][head]();
		const platform =
			(heavy ? disc(84, depth, edge) + ring(68, light, 4) : '') +
			repeat(count, (i) =>
				turn(
					(i * 360) / count,
					at(0, -40, block(heavy ? 59 : 31, 85, shaft, 4) + block(18, 83, trim, 3))
				)
			) +
			repeat(count, (i) =>
				turn(
					(i * 360) / count,
					at(
						0,
						-78,
						socket +
							circle(radius - 6, trim) +
							circle(radius - 11, graphite) +
							spin(-seconds, dial(radius - 9, 4 * n)) +
							bearing(radius * 0.44)
					)
				)
			) +
			bearing(25);
		return (
			at(0, 26, scale(1, 0.55, base)) +
			at(0, -12, plane(pitch, 0, turn(pose * 13, spin(seconds, platform))))
		);
	}
	function press() {
		const closed = layout === 1 || layout === 4;
		const column = [
			() => block(heavy ? 44 : 28, 194, silver) + turn(90, vents(131, n * 3)),
			() => pair((s) => at(s * 13, 0, block(14, 180, shaft))),
			() => block(40, 196, panel) + turn(90, rail(173)),
			() => block(20, 184, shaft) + repeat(5, (i) => at(0, (i - 2) * 21, block(41, 12, trim, 5))),
			() => block(47, 197, panel) + pair((s) => at(0, s * 28, bearing(19)))
		][mount]();
		const count = [1, 1, 2, 1, 3][layout];
		const width = closed ? 204 : 166;
		const center = closed ? 0 : 26;
		const shoe = [
			() => block(50 + profile * 4, 28, trim) + path('M-18 4H18', light, 4),
			() => block(81, 18, trim, 6) + pair((s) => at(s * 29, 9, block(18, 24, shaft, 4))),
			() => disc(22, 6, trim) + spin(-seconds, dial(18, 16)) + bearing(11),
			() => block(43, 41, trim, 7) + vents(25, 4),
			() => block(68, 34, trim, 4) + at(0, 14, block(86, 12, chrome, 4))
		][head]();
		const ram = block(18 + profile * 3, 102, shaft, 4) + at(0, 53, shoe);
		return at(
			closed ? 0 : -11,
			0,
			(closed ? pair((s) => at(s * 85, 0, column)) : at(-60, 0, column)) +
				at(0, 87, block(width, 35, body) + at(center, -19, block(104, 16, chrome))) +
				repeat(count, (i) =>
					at(
						center + ((i - (count - 1) / 2) * 112) / count,
						-37,
						slide(0, 22, (tau * i) / count, scale(count === 1 ? 1 : 1.2 / count, 1, ram))
					)
				) +
				at(
					0,
					-85,
					block(width, 53, body) +
						at(-44, 0, bearing(19) + spin(seconds, at(0, -14, circle(3, light)))) +
						at(27, 0, vents(53))
				) +
				at(center, -54, block(105, 21, steel, 4) + path('M-35 0H35', dark, 4)) +
				(layout === 3 ? at(-68, 0, disc(36, 7) + spin(-seconds, dial(33, 24)) + bearing(18)) : '')
		);
	}
	function drum() {
		const facets = n + 6;
		const radius = [45, 62, 54, 68, 49][layout] + profile * 2;
		const drumHeight = [1, 0.85, 1, 0.92, 1][layout];
		const banks = [[1], [0.48, 0.48], [0.3, 0.66], [0.3, 0.32, 0.3], [0.66, 0.3]][layout];
		const journal = [
			() => block(15, heavy ? 102 : 51, steel),
			() => disc(24, 6, panel) + spin(seconds, dial(21, 16)),
			() => pair((s) => at(0, s * radius * 0.58, block(27, 24, trim, 4) + bearing(10))),
			() => block(26, radius * 1.65, panel) + turn(90, vents(radius, 10)),
			() => block(13, radius * 2.15, trim, 6) + block(27, 53, chrome, 6)
		][mount]();
		const insert = [
			() => at(-47, 0, vents(31, 4)) + at(26, 0, block(76, 11, graphite, 1)),
			() => pair((s) => at(s * 37, 0, block(58, 12, panel, 2))),
			() => block(118, 13, graphite, 1) + vents(96, 13),
			() => pair((s) => at(s * 55, 0, block(25, 16, panel, 2) + circle(4, light))),
			() => block(64, 15, panel, 2) + pair((s) => at(s * 54, 0, vents(21, 4)))
		][head]();
		const height = round(2 * radius * Math.sin(Math.PI / facets) - 2);
		const slats = [trim, body].map(
			(fill, i) =>
				block(157, height, fill, 3) +
				insert +
				path(head === 0 ? 'M-3 0H48' : 'M-17 0H17', i ? glint : light, 3)
		);
		let start = -80;
		const spools = banks
			.map((fraction, j) => {
				const center = start + 80 * fraction;
				start += 160 * fraction + 6;
				return at(
					center,
					0,
					scale(
						fraction,
						layout === 4 && j === 1 ? 0.63 : layout === 2 && j === 0 ? 0.73 : drumHeight,
						repeat(facets, (i) => {
							const angle = (h: number) => (j % 2 ? -h : h) + j * 0.34 + (tau * i) / facets;
							const visibility = cycle((h) =>
								String(round(Math.min(1, Math.max(0, 6 * Math.cos(angle(h))))))
							);
							return `<g opacity="${visibility[0]}">${animate('opacity', visibility, seconds)}${transform(
								'translate',
								cycle((h) => xy(0, radius * Math.sin(angle(h)))),
								seconds,
								transform(
									'scale',
									cycle((h) => `1 ${Math.max(0.01, Math.cos(angle(h))).toFixed(3)}`),
									seconds,
									slats[i % 3 ? 1 : 0]
								)
							)}</g>`;
						})
					)
				);
			})
			.join('');
		return (
			block(174, round(2 * radius * drumHeight + 6), graphite) +
			(heavy ? pair((s) => at(0, s * (radius + 7), rail(186))) : '') +
			spools +
			pair((s) =>
				at(
					s * 94,
					0,
					block(28, 2 * radius + 20, shaft) +
						block(13, 2 * radius - 6, graphite, 2) +
						path(`M0 -${radius - 10}V${radius - 10}`, light, 3) +
						at(16 * s, 0, journal) +
						(heavy ? bearing(19) : '')
				)
			)
		);
	}
	function scanner() {
		const pitch = (h: number) => [0.61, 0.89, 0.53, 0.72, 0.95][layout] + 0.16 * Math.sin(h);
		const surface = [
			() =>
				repeat(n, (i) =>
					at(
						0,
						((i - (n - 1) / 2) * 161) / n,
						block(123, round(161 / n - 4), edge, 3) + vents(76, 12)
					)
				),
			() => pair((s) => at(s * 41, 0, block(46, 189, steel) + turn(90, vents(155, 24)))),
			() => disc(78, 8) + circle(67, dark) + spin(-seconds, dial(60, n * 8)) + bearing(35),
			() =>
				repeat(3, (j) => pair((s) => at(s * 34, (j - 1) * 63, block(59, 55, edge) + bearing(19)))),
			() => pair((s) => turn(s * 32, block(21, 190, steel) + turn(90, vents(145, 19))))
		][layout]();
		const guide = [
			() => turn(90, rail(219)),
			() => block(24, 191, body) + turn(90, vents(140, 21)),
			() => pair((s) => at(s * 10, 0, block(11, 207, shaft))),
			() => block(19, 186, shaft) + pair((s) => at(0, s * 93, block(39, 38, panel) + bearing(14))),
			() => block(41, 143, body) + turn(90, rail(205))
		][mount]();
		const bed =
			(layout % 2 === 0 && layout !== 4
				? block(159, 197, graphite)
				: pair((s) => at(0, s * 92, block(161, 20)))) +
			surface +
			pair((s) => at(s * 79, 0, guide)) +
			slide(0, 82, 0, path('M-67 0H67', light, 4));
		const reader = [
			() => block(44, heavy ? 67 : 44, body) + bearing(heavy ? 21 : 17),
			() => disc(26, depth, body) + spin(seconds, dial(24, 18)) + bearing(15),
			() => block(30, 75, body) + pair((s) => at(0, s * 21, bearing(13))),
			() => turn(45, block(39, 39, body)) + bearing(17),
			() => block(43, 62, body) + at(0, 9, bearing(16)) + at(0, -16, vents(23, 4))
		][head]();
		const bridge =
			block(188, 24, trim) +
			at(
				0,
				3,
				slide(
					45 - profile * 2,
					0,
					Math.PI / 2,
					profile < 5 ? reader : pair((s) => at(s * 26, 0, reader))
				)
			);
		return (
			plane(pitch, 0, bed) +
			pair((s) =>
				plane(
					pitch,
					-15,
					slide(0, 82, 0, at(s * 82, 0, block(27, 52, graphite, 29) + vents(15, 3)))
				)
			) +
			plane(pitch, -41, slide(0, 82, 0, bridge))
		);
	}
	const draw = [caliper, stack, sextant, arm, gyro, wings, carousel, press, drum, scanner][form];
	const tilt = [-14, 0, 5, -4, 18, 0, 0, 7, 23, -25][form] + (pose - 4.5) * 2.7;
	// Vary proportions even for seeds sharing a layout and resting pose.
	const angle = reversed ? [90, -28, 180, 0, 60, 90, 28, -25, 90, 60][form] : 0;
	const width = (broad ? 0.88 : 0.79) + 0.02 * (primary % 5);
	const height = (broad ? 0.8 : 0.89) + 0.02 * (accent % 5);
	const art = turn(tilt + angle, scale(reversed && form === 3 ? -width : width, height, draw()));
	// The shared panel spans 400 units. The instruments use the native 300-unit viewBox.
	const halo = `<circle r="200" fill="${paint('field')}" opacity="var(--rh-halo,1)"/>`;
	const panelArt = group('scale(.75)', backdrop('#0b0e16', halo));
	return { color, markup: defs + panelArt + art };
}
