export const seasons = /** @type {const} */ (['none', 'christmas', 'new-year', 'spring', 'easter']);
export const labels = {
	none: 'None',
	christmas: 'Christmas',
	'new-year': 'New Year',
	spring: 'Spring',
	easter: 'Easter'
};

// Gregorian Easter (Meeus/Jones/Butcher), expressed as days from March 1.
/** @param {number} year */
function easterOffset(year) {
	const a = year % 19;
	const b = Math.floor(year / 100);
	const c = year % 100;
	const f = Math.floor((b + 8) / 25);
	const g = Math.floor((b - f + 1) / 3);
	const h = (19 * a + b - Math.floor(b / 4) - g + 15) % 30;
	const l = (32 + 2 * (b % 4) + 2 * Math.floor(c / 4) - h - (c % 4)) % 7;
	const m = Math.floor((a + 11 * h + 22 * l) / 451);
	return h + l - 7 * m + 21;
}

/** @returns {import('./lib/season.js').Season} */
export function localSeason(date = new Date()) {
	const month = date.getMonth() + 1;
	const day = date.getDate();
	if (month === 12) return day <= 26 ? 'christmas' : 'new-year';
	if (month === 1 && day <= 5) return 'new-year';
	if (month < 3 || month > 5) return 'none';
	const offset = day - 1 + (month === 4 ? 31 : month === 5 ? 61 : 0);
	const delta = offset - easterOffset(date.getFullYear());
	return delta >= -2 && delta <= 1 ? 'easter' : 'spring';
}
