import { abstractDesign, forms, isAbstract, type AbstractKind } from './abstract/design.js';
import { molecular } from './abstract/molecular.js';
import { mechanical } from './abstract/mechanical.js';
import { dataflow } from './abstract/dataflow.js';
import { marketMaker } from './market-maker.js';
import { withTiming } from './timing.js';
import { knightArtwork } from './knight.js';
import { robotArtwork } from './robot.js';

export type CharacterKind = 'robot' | 'knight' | 'market-maker';
export type AvatarKind = CharacterKind | AbstractKind;

export function avatarArtwork(
	kind: AvatarKind,
	value: string,
	index: number,
	begin: string,
	end: string,
	controlId: string
) {
	if (isAbstract(kind)) {
		const design = abstractDesign(value, index);
		const art =
			kind === 'molecular'
				? molecular(design, controlId)
				: kind === 'mechanical'
					? mechanical(design)
					: dataflow(design);
		const markup = `<g class="${kind}" data-form="${forms[kind][design.form]}" transform="translate(150 150) rotate(${design.tilt}) scale(1.15 ${1.15 * design.depth})" stroke-linejoin="round" stroke-linecap="round">${art}</g>`;
		return { color: design.body, markup: withTiming(markup, begin, end) };
	}
	if (kind === 'knight' || kind === 'market-maker') {
		const { color, markup } =
			kind === 'knight' ? knightArtwork(value, index) : marketMaker(value, index, controlId);
		return { color, markup: withTiming(markup, begin, end) };
	}
	return robotArtwork(value, index, begin, end);
}
