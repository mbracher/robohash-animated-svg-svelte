import hash from 'js-sha512';

export const lightForms = {
	'holographic-core': [
		'Orbital lock',
		'Reactor stack',
		'Crystal lattice',
		'Iris',
		'Triangulator',
		'Gyro tunnel',
		'Beacon',
		'Honeycomb',
		'Meridian',
		'Prism'
	],
	bioluminescence: [
		'Anemone',
		'Comb jelly',
		'Synapse',
		'Silk knot',
		'Spore spiral',
		'Kelp forest',
		'Moon colony',
		'Butterfly current',
		'Sea fan',
		'Vortex'
	],
	'light-lattice': [
		'Wire cube',
		'Pulse city',
		'Facet relay',
		'Folded tape',
		'Lightway',
		'Circuit tree',
		'Spiral stair',
		'Sail fan',
		'Wave terrain',
		'Suspension bridge'
	],
	'signal-scope': [
		'Phase portrait',
		'Waterfall',
		'Radial scan',
		'Pulse train',
		'Spectrum',
		'Echo chamber',
		'Pulse matrix',
		'Oscillator',
		'Sweep trace',
		'Standing wave'
	]
} as const;
export type LightKind = keyof typeof lightForms;
export function isLight(kind: string): kind is LightKind {
	return typeof kind === 'string' && Object.hasOwn(lightForms, kind);
}
export type SciFiKind =
	LightKind | 'echo-stack' | 'heat-field' | 'kinetic-instruments' | 'grain-flow';
export function isSciFi(kind: string): kind is SciFiKind {
	return (
		isLight(kind) ||
		kind === 'echo-stack' ||
		kind === 'heat-field' ||
		kind === 'kinetic-instruments' ||
		kind === 'grain-flow'
	);
}

export const forms = {
	...lightForms,
	'echo-stack': [
		'Chamber',
		'Sounding',
		'Accordion',
		'Conduit',
		'Shears',
		'Membrane',
		'Hourglass',
		'Nautilus',
		'Crown',
		'Fork'
	],
	'heat-field': [
		'Thermal mass',
		'Twin chambers',
		'Vent',
		'Updraft',
		'Fault line',
		'Wake',
		'Spiral',
		'Fin stack',
		'Flare crown',
		'Twisted ladder'
	],
	'kinetic-instruments': [
		'Phase caliper',
		'Inertial stack',
		'Arc encoder',
		'Survey arm',
		'Gyroscope',
		'Folding array',
		'Optical carousel',
		'Micro press',
		'Index drum',
		'Surface scanner'
	],
	'pigment-drift': [
		'Tributaries',
		'Knot',
		'Rain script',
		'Confluence',
		'Feather',
		'Rift',
		'Fan',
		'Helix',
		'Bloom',
		'Delta'
	],
	'grain-flow': [
		'Hourglass',
		'Wind ridges',
		'Eclipse',
		'Sandfall',
		'Vortex',
		'Pyramid',
		'Sunburst',
		'Arch',
		'Fountain',
		'Double helix'
	],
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
	return typeof kind === 'string' && Object.hasOwn(forms, kind);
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

export function designDigits(value: string, index: number, defaults = presets) {
	const digest = value ? hash.sha512(value) : '';
	const preset = defaults[Number.isInteger(index) ? index : 0] ?? defaults[0];
	// Each preset digit selects one 44-bit chunk. The first six match the design gallery.
	return Array.from(preset, (digit, i) =>
		digest ? parseInt(digest.slice(11 * i, 11 * i + 11), 16) % 10 : Number(digit)
	);
}

// Keep the shared six choices, then select the frame, tooling and two finishes.
const instrumentPresets = presets.map(
	(base, i) =>
		base + ['1000', '2441', '3162', '4323', '0634', '7385', '5916', '8277', '9558', '6799'][i]
);
export function instrumentDigits(value: string, index: number) {
	return designDigits(value, index, instrumentPresets);
}

export function abstractDesign(value: string, index: number) {
	const [form, assembly, parts, pose, primary, accent] = designDigits(value, index);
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
		edge: mix(body, 15, `var(--rh-edge,${ink})`),
		base: mix(body, 40),
		steel: mix(body, 26, '#dce4f1'),
		light: mix(body, 12, 'white')
	};
}
export type Design = ReturnType<typeof abstractDesign>;
