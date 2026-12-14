import hash from 'js-sha512';

export const forms = {
	molecular: [
		'Cluster',
		'Double helix',
		'Cage',
		'Branching chain',
		'Spiral',
		'Crystal lattice',
		'Twin rings',
		'Orbital shell',
		'Folded ribbon',
		'Starburst'
	],
	mechanical: [
		'Planetary gears',
		'Radial press',
		'Cam wave',
		'Gyroscope',
		'Mechanical iris',
		'Kinetic sculpture',
		'Magnetic engine',
		'Belt drive',
		'Scissor lift',
		'Turbine'
	],
	dataflow: [
		'Broadcast',
		'Reduce',
		'Pipeline',
		'Parallel workers',
		'Feedback',
		'Batch',
		'Sort',
		'Filter',
		'Buffer',
		'Shuffle'
	]
} as const;
export type AbstractKind = keyof typeof forms;
export function isAbstract(kind: string): kind is AbstractKind {
	return kind === 'molecular' || kind === 'mechanical' || kind === 'dataflow';
}

// Each preset shows a different form. The other digits select its resting appearance.
const presets = [
	'010202',
	'120336',
	'225156',
	'315839',
	'430174',
	'521490',
	'632687',
	'715222',
	'822117',
	'941245'
];
const hues = [214, 157, 273, 10, 190, 333, 246, 92, 37, 310];
export const ink = '#142034';
export const mix = (color: string, amount: number, other = ink) =>
	`color-mix(in srgb,${color} ${amount}%,${other})`;

export function abstractDesign(value: string, index: number) {
	const digest = value ? hash.sha512(value) : '';
	const preset = presets[Number.isInteger(index) ? index : 0] ?? presets[0];
	// Six independent ten-way choices, using the same chunks as the design gallery.
	const [form, assembly, parts, pose, primary, accent] = Array.from(preset, (digit, i) =>
		digest ? parseInt(digest.slice(11 * i, 11 * i + 11), 16) % 10 : Number(digit)
	);
	const hue = hues[primary];
	const body = `hsl(${hue} 78% ${hue === 92 ? 37 : 48}%)`;
	const hot = `hsl(${(hue + 66 + accent * 25) % 360} 88% 53%)`;
	return {
		form,
		count: assembly % 5,
		heavy: assembly >= 5,
		weight: assembly >= 5 ? 1.22 : 0.81,
		style: parts % 5,
		collar: parts >= 5,
		tilt: ((pose % 5) - 2) * 18,
		depth: pose < 5 ? 1 : 0.73,
		body,
		hot,
		shade: mix(body, 56),
		edge: mix(body, 15),
		base: mix(body, 40),
		steel: mix(body, 26, '#dce4f1'),
		light: mix(body, 12, 'white')
	};
}
export type Design = ReturnType<typeof abstractDesign>;
