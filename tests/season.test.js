import { test } from 'node:test';
import assert from 'node:assert/strict';
import { seasons } from '../src/demo-season.js';
import { localSeason, seasonalOverlay } from '../dist/season.js';

test('local dates include the winter boundaries and Western Easter weekend', () => {
	for (const [date, expected] of Object.entries({
		'2026-11-30': 'none',
		'2026-12-01': 'christmas',
		'2026-12-26': 'christmas',
		'2026-12-27': 'new-year',
		'2027-01-05': 'new-year',
		'2027-01-06': 'none',
		'2027-02-28': 'none',
		'2027-03-01': 'spring',
		'2027-03-25': 'spring',
		'2027-03-26': 'easter',
		'2027-03-27': 'easter',
		'2027-03-28': 'easter',
		'2027-03-29': 'easter',
		'2027-03-30': 'spring',
		'2027-05-31': 'spring',
		'2027-06-01': 'none',
		'2024-04-01': 'easter',
		'2026-04-05': 'easter',
		'2026-04-07': 'spring'
	})) {
		for (const time of ['00:01', '23:59'])
			assert.equal(localSeason(new Date(date + 'T' + time)), expected, date);
	}
});

test('only allowlisted artwork is returned for each season and style', async () => {
	const timing = { begin: 'demo.robotstart', end: 'demo.robotstop' };
	for (const bad of [undefined, 'none', 'auto', 'constructor', '__proto__', '<script>', ['spring']])
		assert.equal(seasonalOverlay(bad, 'robot'), '');
	for (const season of seasons.slice(1)) {
		for (const kind of ['robot', 'knight', 'market-maker', 'ninja']) {
			const { overlay } = await import(`../dist/seasonal/${season}/${kind}.js`);
			const markup = seasonalOverlay(season, kind, '', 0, timing);
			assert.ok(overlay && markup.includes(overlay));
			assert.doesNotMatch(markup, /<(?:set|script|foreignObject)|\s(?:id|href|on\w+)=/i);
			assert.match(markup, /animateTransform begin="demo.robotstart" end="demo.robotstop"/);
			const variants = [0, 1, 2].map((index) =>
				seasonalOverlay(season, kind, '', index, timing).replaceAll(/dur="[^"]+"/g, '')
			);
			assert.equal(new Set(variants).size, 3);
			const value = '<script>alert(1)</script>';
			const seeded = seasonalOverlay(season, kind, value, 0, timing);
			assert.equal(seeded, seasonalOverlay(season, kind, value, 1, timing));
			assert.ok(!seeded.includes(value));
		}
	}
});

test('bulbs and rocket effects follow the same playback events as the avatar', () => {
	const timing = {
		begin: 'lights.robotstart;lights_play.click',
		end: 'lights.robotstop;lights_stop.click'
	};
	for (const [season, count] of [
		['christmas', 6],
		['new-year', 5]
	]) {
		const html = seasonalOverlay(season, 'robot', 'hello', 0, timing);
		const lights = html.match(/<animate [^>]+>/g);
		assert.equal(lights.length, count);
		for (const tag of lights) {
			assert.ok(
				tag.includes(`begin="${timing.begin}" end="${timing.end}" restart="whenNotActive"`)
			);
		}
		if (season === 'christmas') assert.equal(new Set(lights).size, 6);
	}
});
