import { grainFlow } from './abstract/grain-flow.js';
import { holographicCore } from './abstract/holographic-core.js';
import { bioluminescence } from './abstract/bioluminescence.js';
import { lightLattice } from './abstract/light-lattice.js';
import { kineticInstruments } from './abstract/kinetic-instruments.js';
import { echoArtwork } from './abstract/echo-stack.js';
import { heatField } from './abstract/heat-field.js';
import { signalScope } from './abstract/signal-scope.js';
import { pigmentDriftArtwork } from './abstract/pigment-drift.js';
import { plainBackdrop } from './background.js';
import { lightArtwork } from './abstract/light.js';
import {
	abstractDesign,
	instrumentDigits,
	forms,
	isAbstract,
	isSciFi,
	type AbstractKind
} from './abstract/design.js';
import { molecular } from './abstract/molecular.js';
import { mechanical } from './abstract/mechanical.js';
import { dataflow } from './abstract/dataflow.js';
import { marketMaker } from './market-maker.js';
import { withTiming } from './timing.js';
import { knightArtwork } from './knight.js';
import { ninjaArtwork } from './ninja.js';
import { robotArtwork } from './robot.js';

const characters = {
	knight: knightArtwork,
	'market-maker': marketMaker,
	ninja: ninjaArtwork
};
export type CharacterKind = 'robot' | keyof typeof characters;
export type AvatarKind = CharacterKind | AbstractKind;

const lightRenderers = {
	'holographic-core': holographicCore,
	bioluminescence,
	'signal-scope': signalScope,
	'light-lattice': lightLattice
};

export function avatarArtwork(
	kind: AvatarKind,
	value: string,
	index: number,
	begin: string,
	end: string,
	controlId: string
) {
	if (kind === 'kinetic-instruments') {
		const digits = instrumentDigits(value, index);
		const { color, markup } = kineticInstruments(digits, controlId);
		const art = `<g class="${kind}" data-form="${forms[kind][digits[0]]}" transform="translate(150 150)" stroke-linejoin="round" stroke-linecap="round">${markup}</g>`;
		return { color, markup: withTiming(art, begin, end) };
	}
	if (isSciFi(kind)) {
		const { form, color, markup } =
			kind === 'grain-flow'
				? grainFlow(value, index, controlId)
				: kind === 'echo-stack'
					? echoArtwork(value, index, controlId)
					: kind === 'heat-field'
						? heatField(value, index, controlId)
						: lightArtwork(kind, value, index, controlId, lightRenderers[kind]);
		const art = `<g class="${kind}" data-form="${forms[kind][form]}" transform="translate(150 150) scale(.75)" stroke-linejoin="round" stroke-linecap="round">${markup}</g>`;
		return { color, markup: withTiming(art, begin, end) };
	}
	if (kind === 'pigment-drift') {
		const { form, color, markup } = pigmentDriftArtwork(value, index);
		const art = `<g class="${kind}" data-form="${forms[kind][form]}" transform="translate(150 150) scale(.75)" stroke-linejoin="round" stroke-linecap="round">${markup}</g>`;
		return { color, markup: plainBackdrop + withTiming(art, begin, end) };
	}
	if (isAbstract(kind)) {
		const design = abstractDesign(value, index);
		const art =
			kind === 'molecular'
				? molecular(design, controlId)
				: kind === 'mechanical'
					? mechanical(design)
					: dataflow(design);
		const markup = `<g class="${kind}" data-form="${forms[kind][design.form]}" transform="translate(150 150) rotate(${design.tilt}) scale(1.15 ${1.15 * design.depth})" stroke-linejoin="round" stroke-linecap="round">${art}</g>`;
		return { color: design.body, markup: plainBackdrop + withTiming(markup, begin, end) };
	}
	if (kind !== 'robot' && Object.hasOwn(characters, kind)) {
		const { color, markup } = characters[kind](value, index, controlId);
		return { color, markup: plainBackdrop + withTiming(markup, begin, end) };
	}
	const { color, markup } = robotArtwork(value, index, begin, end);
	return { color, markup: plainBackdrop + markup };
}
