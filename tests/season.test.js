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

test('only allowlisted static artwork is returned for each season and style', async () => {
	for (const bad of [undefined, 'none', 'auto', 'constructor', '__proto__', '<script>', ['spring']])
		assert.equal(seasonalOverlay(bad, 'robot'), '');
	for (const season of seasons.slice(1)) {
		for (const kind of ['robot', 'knight', 'market-maker']) {
			const { overlay } = await import(`../dist/seasonal/${season}/${kind}.js`);
			const markup = seasonalOverlay(season, kind);
			assert.ok(overlay && markup.includes(overlay));
			assert.doesNotMatch(markup, /<(?:animate|set|script|foreignObject)|\s(?:id|href|on\w+)=/i);
		}
	}
});
