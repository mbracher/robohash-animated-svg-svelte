import { withTiming } from './timing.js';
import { knightArtwork } from './knight.js';
import { robotArtwork } from './robot.js';

export type AvatarKind = 'robot' | 'knight';

export function avatarArtwork(
	kind: AvatarKind,
	value: string,
	index: number,
	begin: string,
	end: string
) {
	if (kind === 'knight') {
		const { color, markup } = knightArtwork(value, index);
		return { color, markup: withTiming(markup, begin, end) };
	}
	return robotArtwork(value, index, begin, end);
}
