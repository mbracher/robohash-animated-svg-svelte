import { test } from 'node:test';
import assert from 'node:assert/strict';
import { echoArtwork, echoDesign, echoStack } from '../dist/abstract/echo-stack.js';

// Compare the actual resting contours without gradients, particle marks,
// timers, labels or IDs. Even rotating or recoloring a copy won't fool this.
function contours(markup) {
	return Array.from(markup.matchAll(/<path d="([^"]+)"[^>]* stroke-opacity=/g), (m) => m[1]).join(
		'|'
	);
}

test('the first 100 Echo stack gallery seeds have distinct surfaces and a broad palette', () => {
	const surfaces = new Set(),
		colors = new Set(),
		pairs = new Set(),
		forms = new Set();
	let timelines = 0;
	for (let seed = 0; seed < 100; seed++) {
		const { markup, form, color } = echoArtwork(String(seed), 0, 'sample');
		assert.doesNotMatch(markup, /NaN|undefined|Infinity/);
		surfaces.add(contours(markup));
		timelines += (markup.match(/<animate(?:Transform)? /g) || []).length;
		assert.doesNotMatch(markup, /attributeName="(?:stroke-width|stroke-opacity)"/);
		forms.add(form);
		colors.add(color);
		pairs.add([...markup.matchAll(/<stop stop-color="([^"]+)"/g)].map((m) => m[1]).join('|'));
	}
	// Guard the work the browser schedules without relying on machine speed.
	assert.ok(timelines < 2200, `${timelines} sample animations`);
	assert.equal(forms.size, 10);
	assert.equal(surfaces.size, 100);
	assert.ok(colors.size >= 60);
	assert.ok(pairs.size >= 90);
});

test('each form has ten profiles and ten spacings with the other choices held fixed', () => {
	for (let form = 0; form < 10; form++) {
		const profiles = new Set(),
			spacings = new Set(),
			tilts = new Set();
		for (let i = 0; i < 10; i++) {
			const design = (profile, spacing, pose = 0) =>
				echoDesign([form, 4, profile, pose, 0, 0, spacing, 4], 'sample');
			profiles.add(contours(echoStack(design(i, 0))));
			spacings.add(contours(echoStack(design(0, i))));
			tilts.add(design(0, 0, i).tilt);
		}
		assert.deepEqual([profiles.size, spacings.size, tilts.size], [10, 10, 10]);
	}
});

test('Echo stack has 100 primary shades and 1,000 distinct color pairs', () => {
	const colors = new Set(),
		pairs = new Set();
	for (let primary = 0; primary < 10; primary++) {
		for (let shade = 0; shade < 10; shade++) {
			for (let accent = 0; accent < 10; accent++) {
				const { body, hot } = echoDesign([0, 0, 0, 0, primary, accent, 0, shade], 'sample');
				colors.add(body);
				pairs.add(body + hot);
			}
		}
	}
	assert.equal(colors.size, 100);
	assert.equal(pairs.size, 1000);
});

test('Echo stack contours close their animation loops and the sweep visits every layer', () => {
	for (let form = 0; form < 10; form++) {
		for (let density = 0; density < 10; density++) {
			const art = echoStack(echoDesign([form, density, density, 0, 0, 0, density, 4], 'sample'));
			const layers = [...art.matchAll(/<animate attributeName="d" values="([^"]+)"/g)];
			const n = (form === 0 ? 8 : form === 7 ? 24 : 14) + density;
			for (const [, values] of layers) {
				const frames = values.split(';');
				assert.equal(frames[0], frames.at(-1));
				assert.ok(new Set(frames).size > 1);
				// A different subpath count makes SMIL jump at the fork or shear crossing.
				const commands = frames.map((frame) => frame.replace(/[ 0-9.-]/g, ''));
				assert.equal(new Set(commands).size, 1);
			}
			const sweep = layers.at(-2)[1].split(';');
			assert.equal(sweep.length, 2 * (n - 1) + 1);
			const rims = layers
				.slice(0, -2)
				.map(([, values]) => values.split(';').map((d) => d.split('M').slice(1)));
			const firstSide = rims[0].map((_, f) => rims.flatMap((band) => band[f]));
			// Match the first point on each highlighted rim against the interpolated
			// layers at that time. A forward and return scan must reach every depth.
			const seen = new Set();
			for (const [k, d] of sweep.entries()) {
				const t = (k * (firstSide.length - 1)) / (sweep.length - 1);
				const left = Math.floor(t),
					right = Math.ceil(t);
				const target = d.slice(1).split(' ', 2).map(Number);
				const hit = firstSide[left].findIndex((rim, i) => {
					const a = rim.split(' ', 2).map(Number);
					const b = firstSide[right][i].split(' ', 2).map(Number);
					return target.every((v, j) => Math.abs(a[j] + (b[j] - a[j]) * (t - left) - v) < 0.051);
				});
				assert.ok(hit >= 0, `missing rim on form ${form} at frame ${k}`);
				seen.add(hit);
			}
			assert.equal(seen.size, n);
		}
	}
});
