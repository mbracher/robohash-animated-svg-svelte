import hash from 'js-sha512';

const ink = '#201d34';
const sash = 'currentColor';
const ivory = '#fff6db';
// Dyed cloth, its folded underside and the sunlit edge.
const dyes = [
	['#393e60', '#282942', '#696f92'],
	['#783e72', '#482847', '#ae6390'],
	['#35558e', '#24325c', '#668dcd'],
	['#865044', '#4d3036', '#c17c58'],
	['#267470', '#1d404b', '#56aea1'],
	['#414c9e', '#292e62', '#7584e3'],
	['#b33a46', '#69253c', '#ef6a62'],
	['#64449d', '#38285a', '#9870d2'],
	['#405b50', '#24393d', '#769275'],
	['#d5e5f4', '#7182a6', '#ffffff']
];
const accents = [
	'#f93d4e',
	'#ffbc35',
	'#37e0cc',
	'#ff7536',
	'#ffd34d',
	'#fd689b',
	'#5bcaff',
	'#adf05e',
	'#ff5752',
	'#498afa'
];
const skinTones = ['#ffc28f', '#b56847', '#ffdbb6', '#da8957', '#8e4e3e', '#f4a478'];

type Cloth = { base: string; shade: string; light: string };
const path = (fill: string, d: string, width = 4.5) =>
	`<path fill="${fill}" stroke-width="${width}" d="${d}"/>`;
const line = (d: string, width = 3.5) => path('none', d, width);
const mirror = (left: string) => left + `<g transform="translate(300 0) scale(-1 1)">${left}</g>`;
const motion = (type: string, values: string, dur: number, times?: string) =>
	`<animateTransform attributeName="transform" type="${type}" values="${values}" dur="${dur}s"${times ? ` keyTimes="${times}"` : ''} repeatCount="indefinite"/>`;

// Low-contrast weaves keep the brighter lapels and silhouettes legible at avatar size.
const weaves = [
	'M0 16Q12-4 24 16M5 19Q12 6 19 19M-12 28Q0 8 12 28Q24 8 36 28M-12 4Q0-16 12 4Q24-16 36 4',
	'M1 1H11V11H1ZM13 13H23V23H13Z',
	'M0 12L12 0L24 12L12 24ZM6 12L12 6L18 12L12 18Z',
	'M0 6L12 0L24 6V18L12 24L0 18ZM12 0V12L0 18M12 12L24 18',
	'M0 0L12 20L24 0M0 10L6 20H-6ZM24 10L30 20H18Z',
	'M0 0Q24 0 24 24Q0 24 0 0ZM24 0Q24 24 0 24Q0 0 24 0Z',
	'M0 0L12 9L24 0M0 12L12 21L24 12',
	'M3 0V24M9 0V24M15 0V24',
	'M0 0L24 24M0 24L24 0M0 12H24M12 0V24',
	'M0 18Q6 6 12 18T24 18M0 6Q6-6 12 6T24 6'
];

function jacket(style: number, fabric: string, { base, shade, light }: Cloth) {
	const shoulders = [
		'M12 312Q18 234 68 221L111 202',
		'M28 312L23 243L102 201',
		'M10 312Q9 228 54 226L73 207L107 209',
		'M19 312L30 245L56 218L101 203',
		'M24 312L14 263Q12 220 109 205',
		'M5 312L15 263L57 229L101 204',
		'M22 312L37 255L27 231L106 207',
		'M12 312Q13 207 105 208',
		'M20 312L15 285L39 229L105 203',
		'M10 312L28 238L62 238L68 214L105 207'
	];
	const trim = [
		() => path(sash, 'M29 253L77 277L73 290L22 265Z', 3),
		() => path(shade, 'M24 243L79 214L67 272Z') + line('M32 270L57 282'),
		() => path(light, 'M19 266Q37 233 68 240Q42 240 19 266', 0) + line('M14 284L63 293'),
		() => path(sash, 'M32 244L57 219L84 223L41 257Z', 3) + line('M26 270L59 281'),
		() =>
			path(base, 'M12 265Q10 229 66 219L79 255L45 277Z') +
			path(sash, 'M15 251L43 261L75 244L79 255L45 277L12 265Z', 3),
		() => path(shade, 'M15 263L68 221L36 289Z') + path(sash, 'M41 249L50 255L37 271L30 262Z', 3),
		() => path(sash, 'M27 231L76 214L69 255L37 256Z') + line('M46 239L63 233'),
		() => path(shade, 'M14 284L59 260L60 278L11 301Z', 3) + line('M26 256L50 243'),
		() =>
			path(base, 'M38 228L74 215L63 258L21 272Z') + path(sash, 'M43 235L59 230L53 246L34 253Z', 3),
		() => path(sash, 'M27 238H63L61 252H24Z', 3) + line('M53 264L47 285M35 264L29 285')
	];
	return `<g class="ninja_jacket">
	${motion('translate', '0 0;0 -3;0 0', 3.4)}
	${mirror(path(`url(#${fabric})`, shoulders[style] + 'H151V312Z') + trim[style]())}
	${path(shade, 'M64 312L78 218L150 207L222 218L236 312Z')}
	${path(base, 'M81 211L108 194L198 312H148Z')}
	${path(sash, 'M88 225L98 219L168 310H152Z', 3)}
	${path(base, 'M101 312L192 194L222 215L157 312Z')}
	${path(sash, 'M205 211L215 219L148 312H132Z', 3)}
	${mirror(line('M45 311L49 289'))}
	</g>`;
}

// The knot stays attached to the temple. Each free end moves about its own root.
const tails = [
	'M65 87C34 96 49 44 18 52Q19 79 35 96Q43 107 65 100Z',
	'M67 87Q42 79 47 49L34 61L20 46Q16 96 67 101Z',
	'M65 91C52 85 48 52 14 68L22 83L12 97Q37 82 62 105Z',
	'M67 94Q22 103 20 57Q41 77 48 68L67 84Z',
	'M67 90Q44 82 44 43L27 59L18 54Q19 89 64 103Z'
];
function ties(style: number, hat: boolean) {
	return `<g class="ninja_ties" transform="translate(0 ${hat ? 45 : 0}) scale(1 ${hat ? 0.6 : 1})">
	<g>${motion('rotate', '0 61 95;9 61 95;-5 61 95;0 61 95', 2.4)}
	${path(sash, 'M68 87Q54 132 13 120L22 107L12 98Q39 105 57 84Z')}
	</g>
	<g>${motion('rotate', '0 60 93;6 60 93;-7 60 93;0 60 93', 1.8)}
	${path(sash, tails[style])}
	</g>
	${path(sash, 'M52 80Q63 72 76 88L64 105Q39 103 52 80Z')}
	</g>`;
}

// All crowns meet the band at the temples. The sides frame a shared opening for the eyes.
const crowns = [
	'M60 102C60 -4 240 -4 240 102',
	'M60 102Q68 39 134 34Q219 24 240 102',
	'M60 102L79 51L149 11L218 49L240 102',
	'M60 102Q56 45 150 42Q244 45 240 102',
	'M60 102Q62 44 105 29L89 13Q152 11 179 36L173 17Q225 29 240 102',
	'M60 102L64 14L110 40Q150 25 190 40L236 14L240 102',
	'M60 102Q65 10 238 22L224 47Q250 54 240 102',
	'M60 102C60 21 240 21 240 102',
	'M60 102L71 53Q111 27 182 22L228 54L240 102',
	'M60 102L75 54L118 23H182L225 54L240 102'
];
function hood(style: number, { base, shade, light }: Cloth) {
	const bun = `<circle r="26" fill="${shade}"/>${path(base, 'M-23 9Q-25-24 13-21Q-9-13-7 12Z', 0)}${line('M-3-24Q-17-10-15 4', 3)}`;
	const hair =
		style === 1
			? `<g transform="translate(150 34)">${bun}${path(sash, 'M-24 0Q0-6 24 0V13H-24Z')}</g>`
			: style === 7
				? mirror(
						`<g transform="translate(84 47)">${bun}${path(sash, 'M-11 20L17-8L28 1L0 29Z')}</g>`
					)
				: '';
	const folds = [
		() => path(light, 'M84 67Q97 33 151 33Q116 40 104 61Z', 0),
		() => line('M92 70Q115 54 132 39M166 38L186 65'),
		() => path(light, 'M81 54L147 16L126 60L75 80Z', 0) + line('M150 14L171 61'),
		() =>
			path('#e8aa51', 'M24 64L140 12Q150 7 160 12L276 64Q150 44 24 64Z') +
			path('#ffe197', 'M40 59L148 13L107 51Z', 0) +
			mirror(line('M131 19L81 54M144 22L125 50', 3)),
		() => path(light, 'M81 72L116 34L106 20Q143 28 158 51Q116 41 81 72', 0),
		() => mirror(path(sash, 'M75 33L99 50L77 65Z', 3)),
		() => path(shade, 'M227 26Q144 32 112 62L184 58L219 47Z', 0) + line('M226 46L199 63'),
		() => mirror(path(light, 'M93 62Q113 42 138 46L119 55Z', 0)),
		() => path(light, 'M77 55Q133 30 180 26L149 45L75 67Z', 0) + line('M177 29L153 59'),
		() => mirror(line('M118 24L131 59M90 46L112 62') + path(shade, 'M97 61L72 72L78 55L106 35Z', 0))
	];
	return `<g class="ninja_hood">${hair}
	${path(base, crowns[style] + 'V139Q240 222 150 222Q60 222 60 139Z')}
	${path(shade, 'M221 86Q235 172 157 211Q242 203 237 103Z', 0)}
	${folds[style]()}
	</g>`;
}

// Crescent, plum blossom, peaks, sun, bamboo, fox, lightning, diamonds, fan and wave.
const crests = [
	'M6-15A16 16 0 1 0 16 9Q-7 12 6-15Z',
	'M-6-8C-7-21 7-21 6-8C19-14 23 1 10 3C20 14 6 22 0 10C-6 22-20 14-10 3C-23 1-19-14-6-8Z',
	'M-21 11L-8-10L-2-2L6-14L22 11H13L6-1L-2 11Z',
	'M0-18L5-10L13-13L11-5L19 0L11 5L13 13L5 10L0 18L-5 10L-13 13L-11 5L-19 0L-11-5L-13-13L-5-10Z',
	'M-1 14Q-19 9-17-7Q-2-3-1 14ZM1 7Q-2-10 14-16Q14 2 1 7Z',
	'M-16-14L-5-7H5L16-14L14 3L0 16L-14 3ZM-9-1L-5 2M9-1L5 2',
	'M1-16H14L3-3H12L-9 17L-4 4H-13Z',
	'M0-17L8-9L0-1L-8-9ZM-10-6L-2 2L-10 10L-18 2ZM10-6L18 2L10 10L2 2Z',
	'M-19-7Q0-24 19-7L10 8L0 5L-10 8ZM0 5V14M-8-10L-3 5M8-10L3 5',
	'M-18 10Q-9 7-8-5C-6-21 19-16 13-1Q6-8 3 1Q1 8 18 10Q-1 16-18 10Z'
];
function band(style: number, crest: number, { base, shade }: Cloth) {
	const designs = [
		() => path(sash, 'M56 77Q150 48 244 77V104Q150 86 56 104Z'),
		() =>
			path(shade, 'M56 71Q150 54 244 71V108Q150 84 56 108Z') +
			path(sash, 'M56 83Q150 54 244 83V96Q150 74 56 96Z', 3),
		() =>
			path(sash, 'M59 66L150 74L241 66L245 94L150 106L55 94Z') +
			mirror(line('M76 78L88 89M92 79L104 90')),
		() =>
			path(base, 'M56 73H244V103Q150 91 56 103Z') +
			path(sash, 'M55 86L150 74L245 86V98L150 90L55 98Z', 3),
		() =>
			path(sash, 'M56 80L116 58H184L244 80V103L183 95H117L56 103Z') + mirror(line('M67 89L104 76')),
		() =>
			path(shade, 'M57 71Q150 54 243 71V104Q150 86 57 104Z') +
			mirror(path(sash, 'M58 76L132 92L58 98Z', 3)),
		() => path(sash, 'M57 69Q143 88 238 60L245 95Q165 109 55 95Z') + line('M70 84Q117 91 173 80'),
		() =>
			path(sash, 'M56 74Q150 48 244 74L241 101Q150 87 59 101Z') +
			mirror(path(ink, 'M74 71L85 69L72 99L63 100ZM96 66L105 65L92 98L82 99Z', 0)),
		() =>
			path(sash, 'M57 78Q150 36 243 78L241 103Q166 94 57 98Z') +
			path(base, 'M57 78L126 92L57 98ZM243 78L174 92L241 103Z', 3),
		() =>
			path(shade, 'M55 77L105 60H195L245 77L241 103L150 94L59 103Z') +
			mirror(path(sash, 'M65 82L105 65L113 72L75 94Z', 3))
	];
	return `<g class="ninja_band">${designs[style]()}</g>
	<g class="ninja_crest" transform="translate(150 79)">
	${path(ivory, crests[crest], 3.2)}
	</g>`;
}

const brows = [
	'M91 110L133 122',
	'M94 116Q108 105 130 116',
	'M92 117L110 113L131 120',
	'M96 111Q112 121 131 121',
	'M97 115L128 111',
	'M91 113Q113 111 132 122',
	'M98 110L127 119',
	'M99 118Q115 103 130 115',
	'M96 116H128',
	'M92 110L120 119L132 117'
];
function eyes(style: number, skin: string, blink: number) {
	const opening = [
		'M74 132Q74 93 106 93H194Q226 93 226 132Q226 178 150 178Q74 178 74 132Z',
		'M81 132L88 91H212L219 132L207 174H93Z',
		'M70 104Q150 83 230 104L214 170H86Z',
		'M78 120Q78 96 99 96H201Q222 96 222 120V167H78Z',
		'M69 109L95 92L204 94L231 109L218 151L150 174L82 151Z'
	];
	const [rx, ry] = [
		[8, 10],
		[9, 12],
		[7, 10],
		[10, 8],
		[6, 9],
		[9, 11],
		[7, 9],
		[10, 12],
		[8, 8],
		[7, 11]
	][style];
	return `<g class="ninja_eyes">
	${path(skin, opening[style % opening.length])}
	<path fill="${ink}" stroke="none" opacity=".16" d="M86 119L93 96H207L214 119Q205 109 192 109H108Q95 109 86 119Z"/>
	${style === 4 || style === 9 ? mirror(path(ivory, 'M87 129L98 139L87 136Z', 0)) : ''}
	<g>${motion('translate', '0 0;0 0;0 -4;0 -4;0 0;0 0', 5.6, '0;.41;.47;.56;.6;1')}
	${line(brows[style], 6)}</g>
	<g transform="translate(300 0) scale(-1 1)">${line(brows[style === 4 || style === 8 ? 0 : style], 6)}</g>
	<g transform="translate(0 136)" stroke="none">
	<g>${motion('translate', '0 0;0 0;-7 0;-7 0;7 0;7 0;0 0;0 0', 5.6, '0;.12;.16;.41;.47;.72;.76;1')}
	<g>${motion('scale', '1 1;1 1;1 .07;1 1;1 1', blink, '0;.42;.45;.48;1')}
	${[114, 186].map((x) => `<ellipse cx="${x}" rx="${rx}" ry="${ry}" fill="${ink}"/><circle cx="${x - 2}" cy="-4" r="2.6" fill="white"/>`).join('')}
	</g></g></g>
	</g>`;
}

function mask(style: number, { base, shade, light }: Cloth) {
	const designs = [
		() =>
			path(base, 'M61 139Q103 169 150 148Q197 169 239 139Q232 222 150 222Q68 222 61 139Z') +
			path(shade, 'M69 155Q94 182 171 170Q123 190 82 182Z', 0) +
			line('M74 174Q109 193 159 184'),
		() =>
			path(shade, 'M61 154L149 152L239 154Q231 220 150 222Q69 220 61 154Z') +
			path(base, 'M61 154Q166 166 232 176Q176 235 85 194Z') +
			line('M90 167Q161 168 195 186'),
		() =>
			path(shade, 'M60 146L111 159L150 146L189 159L240 146L215 200L150 226L85 200Z') +
			mirror(
				path(base, 'M64 150L111 162L135 206L86 197Z', 3) +
					line('M92 174L101 187M105 177L113 191', 4)
			) +
			path(sash, 'M139 162L150 155L161 162L150 185Z', 3),
		() =>
			path(base, 'M60 151Q138 151 239 156Q226 224 150 224Q74 224 60 151Z') +
			path(shade, 'M66 159Q134 201 237 157L223 186Q153 216 85 195Z', 3) +
			line('M162 169L220 161'),
		() =>
			path(shade, 'M61 141Q104 176 150 145Q196 176 239 141Q237 206 150 227Q63 206 61 141Z') +
			mirror(path(sash, 'M71 157Q94 174 131 166Q105 180 81 173Z', 0)) +
			line('M150 154V211'),
		() =>
			path(ivory, 'M60 140L115 160L150 146L185 160L240 140L227 182L150 227L73 182Z') +
			mirror(path('#eb4848', 'M74 157L121 176L91 171L106 184L83 174Z', 0)) +
			path(ink, 'M138 166Q150 160 162 166L150 177Z', 2) +
			line('M150 175V183Q133 197 124 185M150 183Q167 197 176 185'),
		() =>
			path(base, 'M61 151Q117 157 150 144Q183 157 239 151Q232 217 150 223Q68 217 61 151Z') +
			path(shade, 'M151 147L208 163L181 211L151 220Z', 0) +
			mirror(line('M90 169L103 183M104 167L118 184M118 165L132 185', 5)),
		() =>
			path(base, 'M60 149Q150 160 240 149Q227 226 150 226Q73 226 60 149Z') +
			path(sash, 'M67 158Q130 180 233 158L228 171Q142 195 72 169Z', 3) +
			line('M106 189Q162 209 211 181'),
		() =>
			path(base, 'M61 153Q113 165 150 146Q197 162 239 140Q239 212 150 222Q72 222 61 153Z') +
			path(shade, 'M64 156Q114 182 222 187Q155 223 85 192Z', 3) +
			path(light, 'M172 169L230 151L221 164Z', 0),
		() =>
			path(shade, 'M62 149L122 158L150 144L178 158L238 149L225 189L150 226L75 189Z') +
			mirror(
				path(base, 'M72 159L144 176L149 213L86 188Z', 3) +
					line('M99 175L129 186M112 190L130 197', 3)
			)
	];
	return `<g class="ninja_mask">${designs[style]()}</g>`;
}

function scarf(style: number, { shade }: Cloth) {
	const wraps = [
		'M66 190Q147 208 234 186L228 223Q163 260 73 227Z',
		'M69 185L122 210L235 188L221 238L109 251L72 226Z',
		'M65 190Q93 191 150 212L235 190L234 225L150 259L66 225Z',
		'M65 187Q160 207 231 188L240 207L212 234L159 245L74 233Z',
		'M65 191L230 185L241 210L214 242L98 241L59 211Z'
	];
	return `<g class="ninja_scarf">
	${path(sash, wraps[style])}
	${path(shade, 'M80 200Q147 236 225 200Q182 247 80 200Z', 0)}
	${line('M90 213Q144 248 209 224')}
	</g>`;
}

const silver = '#f1f8ff';
const steel = '#8197b8';
const gold = '#ffcb56';

function star(points: number) {
	const step = 360 / points;
	const polar = (degrees: number, radius: number) => {
		const angle = (degrees * Math.PI) / 180;
		return `${Math.round(radius * Math.sin(angle))} ${Math.round(-radius * Math.cos(angle))}`;
	};
	let outline = 'M0 -48';
	let facets = '';
	for (let i = 0; i < points; i++) {
		const angle = i * step;
		const edge = `Q${polar(angle + step / 4, 27)} ${polar(angle + step / 2, points === 4 ? 21 : 24)}`;
		outline += `${edge}Q${polar(angle + (3 * step) / 4, 27)} ${polar(angle + step, 48)}`;
		facets += `M${polar(angle, 48)}${edge}L${polar(angle, 9)}Z`;
	}
	return `<g transform="translate(6 -53) rotate(10)">
	${path(silver, outline + 'Z')}${path(steel, facets, 0)}
	<circle r="9" fill="${ink}" stroke="none"/>
	</g>`;
}

const kunai =
	path(steel, 'M-7 12V-33L-23-54L0-115L23-54L7-33V12Z') +
	path(silver, 'M0-108L-20-54L0-36Z', 0) +
	line('M-20-54H20', 3) +
	path(sash, 'M-10-37H10V-27H-10Z', 3);

const baton =
	path('#4f5276', 'M-10 4V-74Q-10-80-4-80H4Q10-80 10-74V4Z') +
	path(sash, 'M-10-68H10V-56H-10ZM-10-41H10V-30H-10Z', 3) +
	path(gold, 'M-10-79H10V-69H-10Z', 3);

// Local origin is the centre of the glove. The front fingers overlap each prop.
const weapons = [
	star(4),
	`<g transform="rotate(2)">
	${line('M0-79Q13-115 33-80', 6)}
	${path(gold, 'M7-96L16-103L25-96L17-88Z', 3)}
	${baton}<g transform="translate(44 -1) rotate(-8)">${baton}</g>
	</g>`,
	`<g transform="rotate(21)">
	${path(steel, 'M-12-34Q-4-106-13-158Q21-140 12-34Z')}
	${path(silver, 'M-9-38Q-1-105-8-149Q8-112 2-38Z', 0)}
	${path(sash, 'M-9-31H9V29H-9Z')}
	${path(gold, 'M-26-41H26L22-29H-22ZM-9 22H9V31H-9Z', 4)}
	</g>`,
	`<g transform="rotate(13) scale(.8)">
	${path(gold, 'M0 0L-58-81L-42-99L-22-97L-9-110L12-104L28-108L44-95L59-82Z')}
	${path(sash, 'M-51-74Q0-116 51-74L21-32Q0-51-21-32Z', 3)}
	${line('M0 0L-42-99M0 0L-9-110M0 0L28-108M0 0L44-95', 3)}
	<circle cx="2" cy="-69" r="13" fill="${ivory}" stroke-width="3"/>
	</g>`,
	`<g transform="rotate(17)">${kunai}</g>`,
	`<g transform="rotate(23) scale(.78)">
	${path('#825040', 'M-8 22V-117H8V22Z')}
	${path(silver, 'M9-117Q-57-127-79-57Q-43-92 9-91Z')}
	${path(steel, 'M4-114Q-45-118-66-75Q-31-108 4-104Z', 0)}
	${path(gold, 'M-11-122H11V-110H-11ZM-11-94H11V-83H-11Z', 3)}
	${path(sash, 'M-9-61H9V-27H-9Z', 3)}
	${line('M-8-51L8-58M-8-40L8-47', 3)}
	</g>`,
	star(6),
	`<g transform="rotate(-1) scale(.72)">${kunai}</g>
	<g transform="rotate(29) scale(.87)">${kunai}</g>`,
	`<g transform="translate(16 -50) scale(.9)">
	<circle r="38" fill="none" stroke-width="23"/>
	<circle r="38" fill="none" stroke="${silver}" stroke-width="14"/>
	${path(steel, 'M-36 24Q-4 60 39 15Q30 46-5 45Q-28 43-36 24', 0)}
	${path(gold, 'M-39-24L-59-23L-41-3L-29-10ZM28-33L47-50L39-20L24-21Z', 3)}
	${path(sash, 'M-30 21L1 30L-4 49L-35 39Z', 3)}
	</g>`,
	`<g transform="rotate(13)">
	${path(silver, 'M-15-35V-121L15-143V-35Z')}
	${path(steel, 'M0-129L12-137V-37H0Z', 0)}
	${path(sash, 'M-9-32H9V24H-9Z')}
	${path(gold, 'M-31-44L0-38L31-44L25-28H-25Z')}
	${path(sash, 'M0-58L8-47L0-36L-8-47Z', 3)}
	</g>`
];

function raisedArm(style: number, skin: string, { base, shade }: Cloth, cycleMs: number) {
	// Lift and settle, hold the pose, then lower even the tallest prop below the frame.
	return `<g class="ninja_arm" visibility="hidden">
	<set attributeName="visibility" to="visible" dur="indefinite"/>
	<animateTransform attributeName="transform" type="translate" dur="${cycleMs}ms" repeatCount="indefinite"
		values="0 230;0 -5;0 0;0 0;0 230;0 230" keyTimes="0;.08;.11;.57;.69;1"
		calcMode="spline" keySplines=".23 .53 .45 1;.3 0 .7 1;0 0 1 1;.45 0 .65 1;0 0 1 1"/>
	<g transform="translate(223 235)">
	<g>${motion('rotate', '0 0 25;3 0 25;-3 0 25;0 0 25', 4.4)}
	${path(base, 'M-22 90L-13 13H25L48 90Z')}
	${path(sash, 'M-16 42L-14 25L27 20L33 37Z')}
	${line('M-16 55L13 47M20 65L39 58')}
	${path(shade, 'M-13 24L-21-5Q-16-30 6-26Q34-26 34-4L25 22Z')}
	<g class="ninja_weapon">${weapons[style]}</g>
	<g class="ninja_glove">
	${path(shade, 'M-14 24L-17 1L11-20Q35-22 34-3L26 21Z')}
	${path(skin, 'M-16-24H3Q12-24 10-14Q16-9 11-2Q15 4 9 10Q11 19 1 19H-13Q-22 19-21 10Q-28 6-24-2Q-29-8-24-14Q-25-23-16-24Z', 4)}
	${line('M-24-14H-5M-24-2H-3M-21 10H-4', 3)}
	${path(skin, 'M30-6Q27-24 7-25L-5-26Q-16-23-9-13L6-8Q8 4 22 5Z', 4)}
	${path(shade, 'M14 6L30-10L35-3L28 17Z', 3)}
	</g></g></g></g>`;
}

export function ninjaArtwork(value: string, index: number, controlId: string) {
	const preset = Number.isInteger(index) && index >= 0 && index < 10 ? index : 0;
	const bytes = value ? hash.sha512.array(value) : undefined;
	const pick = (part: number, count = 10) => (bytes?.[part] ?? preset) % count;
	const [base, shade, light] = dyes[pick(0)];
	const cloth = { base, shade, light };
	const color = accents[pick(1)];
	const crown = pick(7);
	// Vary the width about the centre, keeping the ties inside the viewBox at full tilt.
	const width = [1, 0.92, 0.94, 1, 0.96, 1, 0.95, 1, 0.9, 0.96][crown];
	const skin = skinTones[pick(2, skinTones.length)];
	const fabric = controlId + '_weave';
	return {
		color,
		markup: `<defs>
	<pattern id="${fabric}" width="24" height="24" patternUnits="userSpaceOnUse">
	<rect width="24" height="24" fill="${base}"/>
	<path d="${weaves[pick(3)]}" stroke="${light}" fill="none" stroke-width="2.5"/>
	</pattern>
	</defs>
	<g class="ninja" stroke="${ink}" stroke-width="4.5" stroke-linejoin="round" stroke-linecap="round">
	${jacket(pick(4), fabric, cloth)}
	${scarf(pick(5, 5), cloth)}
	<g class="ninja_head">
	${motion('rotate', '0 150 202;0 150 202;-4 150 202;-4 150 202;3 150 202;3 150 202;0 150 202;0 150 202', 5.6, '0;.14;.22;.41;.52;.72;.81;1')}
	<g transform="translate(150 0) scale(${width} 1) translate(-150 0)">
	${ties(pick(6, tails.length), crown === 3)}
	${hood(crown, cloth)}
	${eyes(pick(8), skin, 2.8 + pick(9) / 10)}
	${band(pick(10), pick(11), cloth)}
	${mask(pick(12), cloth)}
	</g></g>
	${raisedArm(pick(13, weapons.length), skin, cloth, 4800 + 300 * pick(14))}
	</g>`
	};
}
