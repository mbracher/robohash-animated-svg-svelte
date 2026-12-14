import { backdrop } from '../background.js';
import { designDigits } from './design.js';
import { heatSurfaces } from './heat-surfaces.js';
import { animate, circle, frames, path, repeat, round, tau, transform, turn, xy } from './svg.js';

const { sin, cos } = Math;
const presets = [
	'034400',
	'107372',
	'226514',
	'326636',
	'438385',
	'515492',
	'613358',
	'722469',
	'834523',
	'913647'
];

// The first pair reproduces the study. Keep a strong step between the
// middle bands and a white-hot highlight even on near-monochrome pairings.
const cool = [
	'3435aa 3353ff 137fff 088aff 00e6c6',
	'451078 7718d0 a439ff db56ff ff97f5',
	'004055 007375 00ac88 1ae6ab 70ffbb',
	'6f1136 af1545 f02153 ff634c ffa34c',
	'101c67 293cd6 4263ff 6c9cff a2e2ff',
	'194526 298420 64bd1a adea2b e4ff67',
	'632718 a34918 e37820 ffa323 ffd675',
	'5d135c a50d86 e118ab ff4ca1 ff92b2',
	'152d53 21598e 0b98bd 3ce5f8 b7fbff',
	'392765 594599 8d7ddd a3adff d3d9ff'
];
const hot = [
	'c3f647 ffbd25 ff4923 ff1c55 ffeecd',
	'f32b48 ff5568 ff7ca1 ffadc0 fff7fe',
	'ff2861 ff5411 ff991d ffdf58 fffff1',
	'4c30f5 8634ff d740ff ff74cc ffeeff',
	'008e85 00dda3 53ffc1 baffad f5ffe8',
	'5ccb10 acf617 fffa1b ffd943 ffffe5',
	'2352ff 008eff 0aefff 76ffe4 f5ffff',
	'a114ff da24e4 ff30af ff8498 fff4fa',
	'e45919 ffb223 ffdd52 fff2b0 fffff5',
	'3b32f4 616bff 6faaff f4adff fff4ff'
];

const angles = [-70, -45, -26, -12, 0, 9, 21, 36, 60, 90];

// Map the merged luminance of the heat patches to ten discrete RGB bands.
function transfer(colors: string[]) {
	return repeat(3, (i) => {
		const table = colors.map((c) => (parseInt(c.slice(i * 2, i * 2 + 2), 16) / 255).toFixed(3));
		return `<feFunc${'RGB'[i]} type="discrete" tableValues="${table.join(' ')}"/>`;
	});
}

function heatPatches(
	form: number,
	distribution: number,
	phase: number,
	direction: number,
	speed: number,
	gradient: string
): string {
	// Orthographic projection of staggered latitude bands. Compress each patch
	// toward the limb and hide it on the far side of the rotating surface.
	const count = 4 + (distribution % 5);
	const rows = distribution < 5 ? 4 : 3;
	const patches = repeat(rows * count, (i) => {
		const row = Math.floor(i / count),
			lat = ((row - (rows - 1) / 2) * 1.5) / (rows - 1);
		const lon = (a: number) => direction * a + phase + row * 2.4 + (i * tau) / count;
		const position = frames((a) =>
			xy(
				100 * cos(lat) * sin(lon(a)),
				100 * sin(lat) + 16 * cos(lon(a)) * cos(lat) + 10 * sin(i * 7 + a)
			)
		);
		const scale = frames((a) =>
			xy(Math.max(0, cos(lon(a))), (rows === 3 ? 1.14 : 0.68) + 0.26 * sin(a + i))
		);
		return transform(
			'translate',
			position,
			speed,
			transform(
				'scale',
				scale,
				speed,
				turn(
					distribution < 5 ? i * 73 : distribution * 42,
					circle(36 + 62 / count, gradient) +
						circle(30, gradient, 24, 9) +
						circle(21, gradient, -14, 21)
				)
			)
		);
	});
	// Align the moving hot spots with the chimney axes and the vent rim.
	return form === 2
		? transform('rotate', ['0', String(-direction * 360)], speed * 2, patches)
		: form === 3
			? turn(-direction * 90, patches)
			: patches;
}

function rasterLines(phase: number, direction: number, speed: number) {
	// Bow the scan lines over the surface and shift their crest as it turns.
	const lines = repeat(80, (i) => {
		const y = 3 * i - 118;
		const bend = round(13 * cos(y * 0.026 + phase));
		return `M-150 ${y}q30 ${bend} 60 0t60 0t60 0t60 0t60 0`;
	});
	return transform(
		'translate',
		frames((a) => xy(28 * sin(phase + direction * a), 0)),
		speed,
		path(lines, '#020724', 1.45)
	);
}

export function heatField(value: string, index: number, id: string) {
	return renderHeat(designDigits(value, index, presets), id);
}

export function renderHeat([form, build, distribution, pose, cold, peak]: number[], id: string) {
	const colors = (cool[cold] + ' ' + hot[peak]).split(' ');
	const phase = distribution * 0.67,
		speed = round(7 + build * 0.36),
		direction = pose < 5 ? 1 : -1;
	const surface = heatSurfaces[form];
	const outlines = frames((a) => surface(build, phase + direction * a), form === 6 ? 24 : 16);
	const scan = frames((a) => xy(0, 76 * sin(a + 0.7 + phase)));
	const sweep = (art: string) => transform('translate', scan, round(6 + 0.32 * distribution), art);
	const refs = (name: string) => 'url(#' + id + '_' + name + ')';
	const defs = `<defs>
 <clipPath id="${id}_shell"><path clip-rule="${form === 9 ? 'nonzero' : 'evenodd'}" d="${outlines[0]}">${animate('d', outlines, speed)}</path></clipPath>
 <filter id="${id}_bands" color-interpolation-filters="sRGB" filterUnits="userSpaceOnUse" x="-120" y="-120" width="240" height="240">
 <feComponentTransfer>${transfer(colors)}</feComponentTransfer></filter>
 <radialGradient id="${id}_heat"><stop stop-color="white" stop-opacity="1"/><stop offset=".34" stop-color="white" stop-opacity=".64"/><stop offset="1" stop-color="white" stop-opacity="0"/></radialGradient>
 <radialGradient id="${id}_halo"><stop stop-color="#${colors[0]}" stop-opacity=".65"/><stop offset="1" stop-color="var(--rh-panel,#070a10)"/></radialGradient>
 </defs>`;
	const ticks = repeat(8, (i) =>
		path(
			`M-110 ${4 * (i - 4)}h-${i === 4 ? 13 : 4}M110 ${4 * (i - 4)}h${i === 4 ? 13 : 4}`,
			'#' + colors[i + 1],
			2
		)
	);

	const heat = heatPatches(form, distribution, phase, direction, speed, refs('heat'));
	const raster = rasterLines(phase, direction, speed);
	const beam = sweep('<rect x="-115" y="-5" width="230" height="10" fill="white" opacity=".32"/>');
	const field = `<g filter="${refs('bands')}"><rect x="-115" y="-115" width="230" height="230" fill="#171717"/>${heat}${beam}</g>`;
	const accent = sweep(path('M-110 0H110', '#fffadd', 1.2));
	const art =
		`<g clip-path="${refs('shell')}">${field}<g opacity=".60">${raster}</g>${accent}</g>` +
		sweep(ticks);
	return {
		form,
		color: '#' + colors[4],
		markup:
			defs +
			backdrop(
				'#070a10',
				`<g opacity="var(--rh-halo,1)" transform="scale(1.34)">${circle(128, refs('halo'))}</g>`
			) +
			'<g transform="scale(1.34)">' +
			turn(angles[pose], art) +
			'</g>'
	};
}
