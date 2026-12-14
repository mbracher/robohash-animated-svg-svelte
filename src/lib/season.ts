import { overlay as christmasRobot } from './seasonal/christmas/robot.js';
import { overlay as christmasKnight } from './seasonal/christmas/knight.js';
import { overlay as christmasMarketMaker } from './seasonal/christmas/market-maker.js';
import { overlay as newYearRobot } from './seasonal/new-year/robot.js';
import { overlay as newYearKnight } from './seasonal/new-year/knight.js';
import { overlay as newYearMarketMaker } from './seasonal/new-year/market-maker.js';
import { overlay as springRobot } from './seasonal/spring/robot.js';
import { overlay as springKnight } from './seasonal/spring/knight.js';
import { overlay as springMarketMaker } from './seasonal/spring/market-maker.js';
import { overlay as easterRobot } from './seasonal/easter/robot.js';
import { overlay as easterKnight } from './seasonal/easter/knight.js';
import { overlay as easterMarketMaker } from './seasonal/easter/market-maker.js';
import type { AvatarKind } from './avatar.js';

const overlays = {
	christmas: {
		robot: christmasRobot,
		knight: christmasKnight,
		'market-maker': christmasMarketMaker
	},
	'new-year': { robot: newYearRobot, knight: newYearKnight, 'market-maker': newYearMarketMaker },
	spring: { robot: springRobot, knight: springKnight, 'market-maker': springMarketMaker },
	easter: { robot: easterRobot, knight: easterKnight, 'market-maker': easterMarketMaker }
} satisfies Record<string, Record<AvatarKind, string>>;

export type Season = 'none' | keyof typeof overlays;

export function seasonalOverlay(season: Season, kind: AvatarKind): string {
	if (typeof season !== 'string' || season === 'none' || !Object.hasOwn(overlays, season))
		return '';
	const style = kind === 'knight' || kind === 'market-maker' ? kind : 'robot';
	return `<g data-season="${season}" aria-hidden="true" pointer-events="none">${overlays[season][style]}</g>`;
}
