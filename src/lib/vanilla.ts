import { localSeason, seasonalOverlay, type Season } from './season.js';
export { localSeason, type Season } from './season.js';
import {
	backgroundProperties,
	defaultBackground,
	watchScheme,
	type AvatarBackground
} from './background.js';
import { avatarTiming } from './timing.js';
import { avatarArtwork, type AvatarKind } from './avatar.js';

export interface RobotOptions {
	background?: AvatarBackground;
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
		kind,
		background = defaultBackground,
		autoSeason = true,
		season = autoSeason ? localSeason() : 'none',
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
	let stopWatching: (() => void) | undefined;
	function paint(mode: AvatarBackground) {
		for (const [key, value] of Object.entries(backgroundProperties(kind ?? avatarStyle, mode))) {
			svg.style.setProperty(key, value);
		}
	}
	function setBackground(mode: AvatarBackground) {
		stopWatching?.();
		stopWatching = undefined;
		if (mode === 'auto') {
			stopWatching = watchScheme(svg, paint);
		} else paint(mode);
	}
	render(value, startOnLoad);
	target.append(svg);
	setBackground(background);

	// SMIL updates computed visibility on the next frame. Remember the command
	// immediately so a same-frame name or season change keeps the selected state.
	let running = startOnLoad;
	svg.addEventListener('robotstart', () => (running = true));
	svg.addEventListener('robotstop', () => (running = false));
	if (clickable) {
		svg.addEventListener('click', (event) => {
			const id = (event.target as Element).id;
			if (id === controlId + '_play') running = true;
			if (id === controlId + '_stop') running = false;
		});
	}
	function start() {
		if (!running) svg.dispatchEvent(new Event('robotstart'));
	}
	function stop() {
		svg.dispatchEvent(new Event('robotstop'));
	}
	return {
		svg,
		start,
		stop,
		toggle() {
			if (running) stop();
			else start();
		},
		setBackground,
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
					avatarTiming(controlId, running, clickable)
				)
			);
			season = next;
		},
		setValue(text: string) {
			if (text === value) return;
			render(text, running);
			value = text;
		},
		destroy() {
			stopWatching?.();
			svg.remove();
		}
	};
}
export type { AvatarKind } from './avatar.js';
export type { AvatarBackground } from './background.js';
