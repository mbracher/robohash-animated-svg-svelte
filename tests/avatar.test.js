import { URL } from 'node:url';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { registerHooks } from 'node:module';
import { compile } from 'svelte/compiler';
import { render } from 'svelte/server';
import { createSvgSet } from 'robohash-animated-svg-svelte/svg-set';

registerHooks({
	load(url, context, next) {
		if (!url.endsWith('.svelte')) return next(url, context);
		const component = readFileSync(new URL(url), 'utf8');
		return {
			format: 'module',
			shortCircuit: true,
			source: compile(component, { generate: 'server' }).js.code
		};
	}
});
const { RobohashAnimatedSvg } = await import('robohash-animated-svg-svelte');
function svg(props) {
	return render(RobohashAnimatedSvg, { props: { controlId: 'preview', ...props } }).body;
}

test('a map of SVG files sorts by path and groups alternatives by folder', () => {
	const circle = '<svg><circle r="50"/></svg>';
	const square = '<svg><rect width="100" height="100"/></svg>';
	const eyes = '<svg><ellipse rx="10" ry="5"/></svg>';
	const folders = createSvgSet({
		'./art/02-eyes/round.svg': eyes,
		'./art/01-body/square.svg': square,
		'./art/01-body/circle.svg': circle
	});
	const ordered = createSvgSet([[circle, square], [eyes]]);
	for (const props of [{ index: 0 }, { index: 1 }, { value: 'sample' }]) {
		assert.equal(svg({ kind: folders, ...props }), svg({ kind: ordered, ...props }));
	}
	assert.throws(() => createSvgSet({}), /layer/);
	assert.throws(() => createSvgSet({ 'art/broken.svg': '<svg>' }), /art\/broken\.svg/);
});

test('Svelte renders a configured set directly, including linked layers and scoped IDs', () => {
	const kind = createSvgSet(
		{
			'first.svg': '<svg data-pigment="#abc"><path id="dot" fill="#000"/></svg>',
			'second.svg': '<svg data-pigment="#123"><circle id="dot" fill="#000"/></svg>'
		},
		{
			version: 1,
			files: ['first.svg', 'second.svg'],
			layers: [
				{
					name: 'Left',
					hashByte: 1,
					bindings: [{ from: 'data-pigment', attribute: 'fill', match: '#000' }]
				},
				{ name: 'Right', hashByte: 1 }
			]
		}
	);
	const value = 'orbit';
	const ink = createHash('sha512').update(value).digest()[1] % 2 ? '#123' : '#abc';
	const html = svg({ kind, value });
	for (const i of [0, 1]) assert.ok(html.includes(`id="preview_layer${i}_dot" fill="${ink}"`));
});

test('custom sets hash each layer independently in drawing order', () => {
	const layer = (name, count) =>
		Array.from({ length: count }, (_, i) => `<svg data-part="${name}${i}"/>`);
	const kind = createSvgSet([layer('face', 2), layer('eyes', 3), layer('hat', 13)]);
	const parts = (props) =>
		Array.from(svg({ kind, ...props }).matchAll(/data-part="([^"]+)"/g), (match) => match[1]);
	assert.deepEqual(parts({ value: 'worker-01' }), ['face1', 'eyes1', 'hat12']);
	assert.deepEqual(parts({ value: 'hello', index: 4 }), ['face0', 'eyes1', 'hat4']);
	assert.deepEqual(parts({ index: 12 }), ['face0', 'eyes0', 'hat12']);
	for (const index of [-1, 0.1, '1', NaN])
		assert.deepEqual(parts({ index }), ['face0', 'eyes0', 'hat0']);
	const value = '<script>test</script>';
	assert.equal(svg({ kind, value }), svg({ avatarStyle: kind, value, index: 7 }));
	assert.doesNotMatch(svg({ kind, value, season: 'spring' }), /<script>|data-season|robot_body/);
	assert.match(svg({ kind, background: 'light' }), /--rh-panel:/);
	const many = createSvgSet(Array.from({ length: 14 }, (_, i) => layer(i + '-', 100)));
	const choices = parts({ kind: many, value });
	assert.equal(choices.length, 14);
	assert.notEqual(choices[11].split('-')[1], choices[0].split('-')[1]);
});

test('custom SVG files keep their viewBox, local references and isolated playback', () => {
	const file = `<?xml version="1.0"?>
	<svg width="48px" height="24" aria-labelledby="title">
		<title id="title">One &amp; two</title>
		<defs><linearGradient id="ink"/><circle id="dot" fill="url('#ink')" r="5"/></defs>
		<use href="#dot"><animate
			attributeName="x" values="0;4;0" dur="1s" begin="2s" end="4s" restart="always"/>
		</use>
	</svg>`;
	const kind = createSvgSet([[file], [file]]);
	const options = { kind, clickable: true, startOnLoad: true };
	const html = svg(options);
	for (const layer of ['preview_layer0_', 'preview_layer1_']) {
		assert.ok(html.includes(`aria-labelledby="${layer}title"`));
		assert.ok(html.includes(`id="${layer}ink"`));
		assert.ok(html.includes(`fill="url(#${layer}ink)"`));
		assert.ok(html.includes(`href="#${layer}dot"`));
	}
	assert.match(html, /width="300" height="300"[^>]+viewBox="0 0 48 24"/);
	assert.match(html, /One &amp; two/);
	assert.doesNotMatch(html, /<\?xml|begin="2s"|end="4s"|restart="always"/);
	assert.equal(
		html.match(
			/<animate begin="-1ms;preview.robotstart;preview_play.click" end="preview.robotstop;preview_stop.click" restart="whenNotActive"/g
		)?.length,
		2
	);
	assert.equal(html.replaceAll('preview', 'other'), svg({ ...options, controlId: 'other' }));
	assert.throws(() => svg({ kind, controlId: 'bad-id' }), /controlId/);
});

test('custom sets require nonempty layers of self-contained SVG documents', () => {
	assert.throws(() => createSvgSet([]), /layer/);
	assert.throws(() => createSvgSet([[]]), /layer 1/);
	for (const bad of [
		'',
		'/file.svg',
		'<path/>',
		'<svg>',
		'<svg onload="bad()"/>',
		'<svg><script/></svg>'
	]) {
		assert.throws(() => createSvgSet([['<svg/>', bad]]), /layer 1, file 2/);
	}
	const kind = createSvgSet([['<svg viewBox="0 0 10 10"/>', '<svg viewBox="0 0 16 16"/>']]);
	const html = svg({ kind, index: 1 });
	assert.match(html, /viewBox="0 0 16 16"/);
	assert.doesNotMatch(html, /viewBox="0 0 10 10"/);
});

test('avatar colors and paths match pre-migration artwork', () => {
	for (const [value, color, expected] of [
		['', '#a6a8ab', '54dd70a012e0ae42'],
		['hello', '#f6921e', '78196bed11d4dd35'],
		['🤖', '#a6a8ab', '55001ac838679bfd'],
		['<b>hello</b>', '#27a8e0', 'a35b4c3b61b380a7'],
		['worker-01', '#ed1d24', 'a370a9d2729f9c22']
	]) {
		const html = svg({ value });
		assert.ok(html.includes('color="' + color + '"'));
		assert.ok(!html.includes('<b>'));
		const paths = Array.from(html.matchAll(/ d="([^"]*)"/g), (m) => m[1]).join('');
		assert.equal(createHash('sha256').update(paths).digest('hex').slice(0, 16), expected, value);
	}
});
test('invalid indexes use the fallback and malformed IDs are rejected', () => {
	for (const index of [1.5, -1, 10, NaN, '2']) assert.equal(svg({ index }), svg({}));
	for (const controlId of ['bad-id', '', null, 42, ['valid']])
		assert.throws(() => svg({ controlId }), /controlId/);
});
for (const kind of ['robot', 'knight', 'market-maker', 'ninja'])
	test(`all ten ${kind} variants use isolated SMIL timing`, () => {
		for (let index = 0; index < 10; index++) {
			const html = svg({ kind, index, clickable: true, startOnLoad: true });
			const animations = html.match(/<(?:animateTransform|animate|set)\b[^>]*>/g);
			assert.ok(animations.length >= (kind === 'market-maker' ? 4 : 7));
			for (const tag of animations) {
				assert.ok(tag.includes('begin="0s;preview.robotstart;preview_play.click"'));
				assert.ok(tag.includes('end="preview.robotstop;preview_stop.click"'));
				assert.ok(tag.includes('restart="whenNotActive"'));
			}
		}
	});

test('knights hash text independently of presets and never embed the text', () => {
	const kind = 'knight';
	const value = '<script>alert(1)</script>';
	const knight = svg({ kind, value });
	assert.match(knight, /knight_head/);
	assert.doesNotMatch(knight, /<script>/);
	assert.equal(knight, svg({ kind, value, index: 4 }));
	assert.notEqual(knight, svg({ kind, value: 'hello' }));
	assert.equal(svg({ kind, index: 10 }), svg({ kind }));
	assert.equal(new Set(Array.from({ length: 10 }, (_, index) => svg({ kind, index }))).size, 10);
});

test('each knight preset has distinct geometry even without colors', () => {
	const presets = Array.from({ length: 10 }, (_, index) => svg({ kind: 'knight', index }));
	const groups = ['shoulders', 'breastplate', 'badge', 'plume', 'helmet', 'visor'];
	for (const group of groups) {
		const geometry = presets.map((html) => {
			const section = html.split(`class="knight_${group}"`)[1].split('class="knight_')[0];
			return Array.from(section.matchAll(/ d="([^"]+)"/g), (match) => match[1]).join('');
		});
		assert.ok(geometry.every(Boolean), group);
		assert.equal(new Set(geometry).size, 10, group);
	}
});

test('Market Makers have repeatable jackets and isolated patterns', () => {
	const avatarStyle = 'market-maker';
	const value = '<script>alert(1)</script>';
	const html = svg({ avatarStyle, value });
	assert.equal(html, svg({ kind: avatarStyle, value }));
	assert.equal(html, svg({ avatarStyle, value, index: 2 }));
	assert.doesNotMatch(html, /<script>|robot_head/);
	assert.match(html, /id="preview_fabric"/);
	assert.match(html, /fill="url\(#preview_fabric\)"/);
	assert.notEqual(html, svg({ avatarStyle, value: 'hello' }));
	const fabrics = new Set();
	for (let index = 0; index < 10; index++) {
		const preset = svg({ avatarStyle, index, controlId: 'floor', clickable: true });
		assert.match(preset, /begin="floor.robotstart;floor_play.click"/);
		assert.match(preset, /fill="url\(#floor_fabric\)"/);
		fabrics.add(preset.match(/<pattern.*?<g fill="[^"]+">(.*?)<\/g>/s)[1]);
	}
	assert.equal(fabrics.size, 10);
});

test('Market Maker presets showcase nine frames and one trader without glasses', () => {
	const styles = new Set();
	for (let index = 0; index < 10; index++) {
		const html = svg({ avatarStyle: 'market-maker', index });
		const frame = html.match(/data-frame="([^"]+)"/);
		if (frame) styles.add(frame[1]);
	}
	assert.equal(styles.size, 9);
	assert.doesNotMatch(svg({ avatarStyle: 'market-maker', index: 0 }), /trader_glasses/);
});

test('server rendering defers automatic dates but honors explicit seasons', () => {
	assert.doesNotMatch(svg({}), /data-season=/);
	assert.doesNotMatch(svg({ season: 'none' }), /data-season=/);
	assert.match(svg({ autoSeason: false, season: 'spring' }), /data-season="spring"/);
});

test('Market Makers vary signals, facial hair and badge codes across presets', () => {
	const signals = new Set();
	const facialHair = new Set();
	const codes = new Set();
	for (let index = 0; index < 10; index++) {
		const html = svg({ kind: 'market-maker', index });
		signals.add(html.match(/data-signal="([^"]+)"/)[1]);
		facialHair.add(html.match(/class="trader_facial_hair"[^>]* d="([^"]+)"/)?.[1] ?? 'clean');
		codes.add(html.match(/>([A-Z]{3})<\/text>/)[1]);
		assert.match(html, />[0-9]{3}<\/text>/);
		assert.match(html, /class="trader_sleeves"/);
	}
	assert.equal(signals.size, 5);
	assert.equal(facialHair.size, 6);
	assert.equal(codes.size, 10);
});

test('ninjas use the text in preference to presets and keep fabric references local', () => {
	const kind = 'ninja';
	const value = '忍者<script>alert(1)</script>';
	const html = svg({ kind, value });
	assert.equal(html, svg({ avatarStyle: kind, value, index: 9 }));
	assert.doesNotMatch(html, /忍者|<script>|robot_head/);
	assert.notEqual(html, svg({ kind, value: 'hello' }));
	assert.match(html, /id="preview_weave"/);
	assert.match(html, /fill="url\(#preview_weave\)"/);
	assert.equal(html.replaceAll('preview', 'other'), svg({ kind, value, controlId: 'other' }));
	for (const index of [-1, 10, 1.5, '2', NaN])
		assert.equal(svg({ kind, index }), svg({ kind, index: 0 }));
});

test('ninja presets showcase distinct parts that text can recombine independently', () => {
	const geometry = (html, part) => {
		const group = html.split(`class="ninja_${part}"`)[1].split('class="ninja_')[0];
		return Array.from(group.matchAll(/ d="([^"]+)"/g), (match) => match[1]).join('');
	};
	const presets = Array.from({ length: 10 }, (_, index) => svg({ kind: 'ninja', index }));
	for (const part of ['hood', 'eyes', 'band', 'crest', 'mask', 'jacket', 'weapon']) {
		const paths = presets.map((html) => geometry(html, part));
		assert.ok(paths.every(Boolean), part);
		assert.equal(new Set(paths).size, 10, part);
	}
	for (const html of presets) {
		assert.match(html, /class="ninja_arm" visibility="hidden">\s*<set [^>]+to="visible"/);
		assert.match(html, /class="ninja_glove"/);
	}
	const combinations = new Set();
	for (let i = 0; i < 100; i++) {
		const html = svg({ kind: 'ninja', value: String(i) });
		combinations.add(geometry(html, 'hood') + geometry(html, 'mask'));
	}
	assert.ok(combinations.size > 10);
});

const lightForms = {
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
};
const abstractForms = {
	...lightForms,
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
};

for (const [kind, forms] of Object.entries(abstractForms)) {
	test(`all ten ${kind} presets are independent animated SVGs`, () => {
		const geometry = new Set();
		for (const [index, name] of forms.entries()) {
			const html = svg({ kind, index, startOnLoad: true, clickable: true });
			assert.ok(html.includes(`class="${kind}" data-form="${name}"`));
			assert.doesNotMatch(html, /NaN|undefined|Infinity|<canvas|<script|<foreignObject|robot_body/);
			const motion = html.match(/<animate(?:Transform|Motion)?\b[^>]*>/g);
			assert.ok(motion?.length);
			for (const tag of motion) {
				assert.match(tag, /begin="0s;preview.robotstart;preview_play.click"/);
				assert.match(tag, /end="preview.robotstop;preview_stop.click"/);
				assert.match(tag, /restart="whenNotActive"/);
			}
			const still = html.replace(/<animate[^>]*>/g, '');
			geometry.add(Array.from(still.matchAll(/ (?:d|transform)="([^"]*)"/g), (m) => m[1]).join(''));
		}
		assert.equal(geometry.size, 10);
		for (const index of [1.5, -1, 10, NaN, '2'])
			assert.equal(svg({ kind, index }), svg({ kind, index: 0 }));
	});
	test(`${kind} respects the gallery seed, aliases and untrusted text`, () => {
		const value = 'worker-01';
		const html = svg({ kind, value });
		// The existing design gallery maps this value to 765203.
		assert.ok(html.includes(`data-form="${forms[7]}"`));
		if (kind === 'pigment-drift') {
			assert.ok(html.includes('#073fc0'));
			assert.ok(html.includes('#7e08cf'));
		} else if (kind === 'kinetic-instruments') {
			assert.match(html, /preview_steel/);
			assert.match(html, /color="#3579ed"/);
			assert.match(html, /#ff6185/);
		} else if (kind === 'heat-field') {
			assert.ok(html.includes('color="#00e6c6"'));
			for (const ref of html.matchAll(/url\(#([^)]+)\)/g)) {
				assert.match(ref[1], /^preview_(shell|bands|heat|halo)$/);
				assert.ok(html.includes('id="' + ref[1] + '"'));
			}
		} else if (kind === 'grain-flow') {
			assert.match(html, /color="#1264e5"/);
			assert.match(html, /stroke="#14b7fa"/);
		} else if (Object.hasOwn(lightForms, kind)) {
			const hues = {
				'holographic-core': [188, 52],
				bioluminescence: [169, 300],
				'light-lattice': [187, 91],
				'echo-stack': [149, 48],
				'signal-scope': [135, 16]
			}[kind];
			assert.ok(html.includes('hsl(' + hues[0] + ' 94% 67%)'));
			assert.ok(html.includes('hsl(' + hues[1] + ' 100% 69%)'));
			for (const ref of html.matchAll(/url\(#([^)]+)\)/g)) {
				assert.match(ref[1], /^preview_light[01]$/);
				assert.ok(html.includes('id="' + ref[1] + '"'));
			}
			assert.equal((html.match(/<radialGradient /g) || []).length, 2);
		} else {
			assert.ok(html.includes('hsl(214 78% 48%)'));
			assert.ok(html.includes('hsl(355 88% 53%)'));
		}
		assert.equal(html, svg({ avatarStyle: kind, value, index: 9 }));
		assert.equal(html, svg({ kind, avatarStyle: 'robot', value }));
		assert.notEqual(html, svg({ kind, value: 'Worker-01' }));
		assert.doesNotMatch(svg({ kind, value: '<script>alert(1)</script>' }), /<script>/);
		for (const season of ['christmas', 'new-year', 'spring', 'easter']) {
			const decorated = svg({ kind, value, season });
			assert.match(decorated, new RegExp(`data-season="${season}"`));
			assert.ok(decorated.includes(`data-form="${forms[7]}"`));
			assert.doesNotMatch(decorated, /<script|NaN|undefined|Infinity/);
		}
	});
}
test('Grain Flow resolves every gradient within its own SVG', () => {
	const gradients = new Set();
	for (const [index] of abstractForms['grain-flow'].entries()) {
		const controlId = 'sand_' + index;
		const html = svg({ kind: 'grain-flow', index, controlId });
		const refs = Array.from(html.matchAll(/url\(#([^)]+)\)/g), (match) => match[1]);
		for (const id of new Set(refs)) {
			assert.ok(id.startsWith(controlId + '_'));
			gradients.add(id.slice(controlId.length + 1));
			assert.ok(html.includes(`id="${id}"`));
		}
	}
	assert.deepEqual(gradients, new Set(['halo', 'rock', 'sun']));
});
test('molecular gradients are local to the avatar', () => {
	const html = svg({ kind: 'molecular', controlId: 'sample', index: 0 });
	for (const ref of html.matchAll(/url\(#([^)]+)\)/g)) {
		assert.match(ref[1], /^sample_atom[0-2]$/);
		assert.ok(html.includes(`id="${ref[1]}"`));
	}
	assert.match(html, /url\(#sample_atom0\)/);
});

test('all styles default to transparent and background changes preserve the seeded SVG', () => {
	const artwork = (html) => html.replace(/ style="--rh-[^"]+"/, '');
	for (const kind of ['robot', 'knight', 'market-maker', 'ninja', ...Object.keys(abstractForms)]) {
		const props = { kind, value: 'Aurora', season: 'spring', clickable: true };
		const original = svg(props);
		const dark = svg({ ...props, background: 'dark' });
		const light = svg({ ...props, background: 'light' });
		const transparent = svg({ ...props, background: 'transparent' });
		const sciFi =
			Object.hasOwn(lightForms, kind) ||
			kind === 'heat-field' ||
			kind === 'kinetic-instruments' ||
			kind === 'grain-flow';
		assert.equal(original, transparent);
		assert.equal(svg({ ...props, background: 'auto' }), dark);
		assert.equal(svg({ ...props, background: '"><script>alert(1)</script>' }), original);
		assert.equal((original.match(/class="avatar-backdrop"/g) ?? []).length, 1);
		assert.match(light, /--rh-panel:#[a-f0-9]{6}/);
		if (sciFi) assert.match(transparent, /--rh-frame:none/);
		else assert.match(dark, /--rh-frame:inline/);
		for (const html of [light, dark]) assert.equal(artwork(html), artwork(original));
	}
});
