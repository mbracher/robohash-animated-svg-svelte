import { URL } from 'node:url';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { registerHooks } from 'node:module';
import { compile } from 'svelte/compiler';
import { render } from 'svelte/server';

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
for (const kind of ['robot', 'knight', 'market-maker'])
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
