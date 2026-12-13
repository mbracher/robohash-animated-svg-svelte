import { marketMaker } from './market-maker.js';
import { withTiming } from './timing.js';
import { knightArtwork } from './knight.js';
import { robotArtwork } from './robot.js';

export type AvatarKind = 'robot' | 'knight' | 'market-maker';

export function avatarArtwork(
	kind: AvatarKind,
	value: string,
	index: number,
	begin: string,
	end: string,
	controlId: string
) {
	if (kind === 'knight' || kind === 'market-maker') {
		const { color, markup } =
			kind === 'knight' ? knightArtwork(value, index) : marketMaker(value, index, controlId);
		return { color, markup: withTiming(markup, begin, end) };
	}
	return robotArtwork(value, index, begin, end);
}
