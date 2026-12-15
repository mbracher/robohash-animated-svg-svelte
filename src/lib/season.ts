import { seasonalDetail } from './seasonal-details.js';
import { overlay as christmasRobot } from './seasonal/christmas/robot.js';
import { overlay as christmasKnight } from './seasonal/christmas/knight.js';
import { overlay as christmasMarketMaker } from './seasonal/christmas/market-maker.js';
import { overlay as christmasNinja } from './seasonal/christmas/ninja.js';
import { overlay as newYearRobot } from './seasonal/new-year/robot.js';
import { overlay as newYearKnight } from './seasonal/new-year/knight.js';
import { overlay as newYearMarketMaker } from './seasonal/new-year/market-maker.js';
import { overlay as newYearNinja } from './seasonal/new-year/ninja.js';
import { overlay as springRobot } from './seasonal/spring/robot.js';
import { overlay as springKnight } from './seasonal/spring/knight.js';
import { overlay as springMarketMaker } from './seasonal/spring/market-maker.js';
import { overlay as springNinja } from './seasonal/spring/ninja.js';
import { overlay as easterRobot } from './seasonal/easter/robot.js';
import { overlay as easterKnight } from './seasonal/easter/knight.js';
import { overlay as easterMarketMaker } from './seasonal/easter/market-maker.js';
import { overlay as easterNinja } from './seasonal/easter/ninja.js';
import { isAbstract } from './abstract/design.js';
import { abstractSeason } from './abstract/season.js';
import type { AvatarStyle, CharacterKind } from './avatar.js';

const overlays = {
	christmas: {
		robot: christmasRobot,
		knight: christmasKnight,
		'market-maker': christmasMarketMaker,
		ninja: christmasNinja
	},
	'new-year': {
		robot: newYearRobot,
		knight: newYearKnight,
		'market-maker': newYearMarketMaker,
		ninja: newYearNinja
	},
	spring: {
		robot: springRobot,
		knight: springKnight,
		'market-maker': springMarketMaker,
		ninja: springNinja
	},
	easter: {
		robot: easterRobot,
		knight: easterKnight,
		'market-maker': easterMarketMaker,
		ninja: easterNinja
	}
} satisfies Record<string, Record<CharacterKind, string>>;

export type Season = 'none' | keyof typeof overlays;

export function seasonalOverlay(
	season: Season,
	kind: AvatarStyle,
	value: string,
	index: number,
	timing: { begin: string; end: string }
): string {
	if (
		typeof kind !== 'string' ||
		typeof season !== 'string' ||
		season === 'none' ||
		!Object.hasOwn(overlays, season)
	)
		return '';
	if (isAbstract(kind)) {
		const detail = abstractSeason(season, kind, value, index, timing);
		return `<g data-season="${season}" aria-hidden="true" pointer-events="none">${detail}</g>`;
	}
	const style = Object.hasOwn(overlays[season], kind) ? kind : 'robot';
	return `<g data-season="${season}" aria-hidden="true" pointer-events="none">${overlays[season][style]}${seasonalDetail(season, style, value, index, timing)}</g>`;
}

// Gregorian Easter (Meeus/Jones/Butcher), expressed as days from March 1.
function easterOffset(year: number) {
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

export function localSeason(date = new Date()): Season {
	const month = date.getMonth() + 1;
	const day = date.getDate();
	if (month === 12) return day <= 26 ? 'christmas' : 'new-year';
	if (month === 1 && day <= 5) return 'new-year';
	if (month < 3 || month > 5) return 'none';
	const offset = day - 1 + (month === 4 ? 31 : month === 5 ? 61 : 0);
	const delta = offset - easterOffset(date.getFullYear());
	return delta >= -2 && delta <= 1 ? 'easter' : 'spring';
}
