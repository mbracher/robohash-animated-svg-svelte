import { localSeason, seasonalOverlay, type Season } from './season.js';
export { localSeason, type Season } from './season.js';
import { avatarTiming } from './timing.js';
import { avatarArtwork, type AvatarKind } from './avatar.js';

export interface RobotOptions {
	autoSeason?: boolean;
	season?: Season;
	kind?: AvatarKind;
	avatarStyle?: AvatarKind;
	value?: string;
	index?: number;
	width?: number;
	height?: number;
	startOnLoad?: boolean;
	clickable?: boolean;
	controlId?: string;
}

let nextId = 0;

/** Append an independently controlled avatar to a container. */
export function createRobot(
	target: Element,
	{
		avatarStyle = 'robot',
		autoSeason = true,
		season = autoSeason ? localSeason() : 'none',
		kind,
		value = '',
		index = -1,
		width = 300,
		height = 300,
		startOnLoad = false,
		clickable = false,
		controlId = `vanilla_robot_${++nextId}`
	}: RobotOptions = {}
) {
	const svg = target.ownerDocument.createElementNS('http://www.w3.org/2000/svg', 'svg');
	svg.id = controlId;
	svg.setAttribute('viewBox', '0 0 300 300');
	svg.setAttribute('width', String(width));
	svg.setAttribute('height', String(height));

	// Only validated timing references and bundled SVG parts enter the markup.
	function render(text: string, autoplay: boolean) {
		const timing = avatarTiming(controlId, autoplay, clickable);
		const artwork = avatarArtwork(
			kind ?? avatarStyle,
			text,
			index,
			timing.begin,
			timing.end,
			controlId
		);
		svg.setAttribute('color', artwork.color);
		svg.innerHTML =
			artwork.markup +
			seasonalOverlay(season, kind ?? avatarStyle, text, index, timing) +
			`
 <g fill="transparent" cursor="pointer" pointer-events="${clickable ? 'visiblePainted' : 'none'}">
 ${clickable ? `<rect id="${controlId}_play" width="300" height="300"><title>Start animation</title></rect>` : ''}
 <rect id="${controlId}_stop" width="300" height="300" visibility="hidden">
 <title>Stop animation</title>
 <set begin="${timing.begin}" end="${timing.end}" attributeName="visibility" to="visible" restart="whenNotActive" dur="indefinite"/>
 </rect>
 </g>`;
	}
	render(value, startOnLoad);
	target.append(svg);

	function isRunning() {
		return getComputedStyle(svg.querySelector('rect[visibility]')!).visibility === 'visible';
	}
	function start() {
		svg.dispatchEvent(new Event('robotstart'));
	}
	function stop() {
		svg.dispatchEvent(new Event('robotstop'));
	}
	return {
		svg,
		start,
		stop,
		toggle() {
			if (isRunning()) stop();
			else start();
		},
		setSeason(next: Season) {
			if (season === next) return;
			const controls = svg.lastElementChild!;
			svg.querySelector(':scope > g[data-season]')?.remove();
			controls.insertAdjacentHTML(
				'beforebegin',
				seasonalOverlay(
					next,
					kind ?? avatarStyle,
					value,
					index,
					avatarTiming(controlId, isRunning(), clickable)
				)
			);
			season = next;
		},
		setValue(text: string) {
			if (text === value) return;
			render(text, isRunning());
			value = text;
		},
		destroy() {
			svg.remove();
		}
	};
}
export type { AvatarKind } from './avatar.js';
