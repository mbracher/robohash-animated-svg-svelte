import hash from 'js-sha512';

const enamel = [
	'#2875ed',
	'#dc3451',
	'#079982',
	'#8450df',
	'#f47923',
	'#dd4389',
	'#377fa2',
	'#80a62a',
	'#be3542',
	'#6255d9'
];
const metals = [
	['#e1efff', '#91accd', '#536886'],
	['#fff0c1', '#e6ac58', '#a96133'],
	['#abb7da', '#67749e', '#384266'],
	['#d7f6f1', '#80baba', '#447589'],
	['#ffdcc0', '#d98961', '#90453a'],
	['#fafafa', '#b9becb', '#69718c'],
	['#f5e1ff', '#ad94d2', '#694b97'],
	['#fff0ab', '#c19c60', '#765039'],
	['#fbe1ed', '#d49db5', '#885978'],
	['#929ab9', '#4f5674', '#30344e']
];

const plumes = [
	'M142 78C119 14 218 -14 251 66Q224 42 204 58L216 60Q195 76 157 68Z',
	'M139 77Q91 47 125 19L136 42Q143 14 171 8L166 36Q186 25 197 29Q192 64 158 78Z',
	'M145 76Q113 37 63 79Q61 47 92 33L77 31Q139 1 159 56L158 76Z',
	'M133 75L107 26L137 38L150 10L163 38L193 26L167 75Z',
	'M146 75C108 75 92 44 60 70Q74 12 119 42L106 24Q150 26 161 70Z',
	'M139 80Q129 38 81 30Q118 17 150 46Q182 17 219 30Q171 38 161 80Z',
	'M138 72Q103 46 150 9Q197 46 162 72Z',
	'M142 76Q149 19 208 20Q271 22 266 113L244 82L242 97Q208 43 158 76Z',
	'M133 78L88 35L114 42L111 13L150 48L189 13L186 42L212 35L167 78Z',
	'M141 75Q78 69 98 18Q106 40 127 38L145 9Q141 38 171 30L188 16Q198 55 158 75Z'
];

const badges = [
	'M142 242H158V255H173V270H158V292H142V270H127V255H142Z',
	'M150 239L169 263L150 290L131 263Z',
	'M150 242L157 257L176 260L162 273L166 291L150 281L134 291L138 273L124 260L143 257Z',
	'M150 239L157 257L175 265L157 272L150 292L143 272L125 265L143 257Z',
	'M127 245H173V263Q173 280 150 291Q127 280 127 263Z',
	'M157 242A25 25 0 1 0 173 280Q135 282 157 242Z',
	'M126 249L142 260L150 240L158 260L174 249L168 283H132Z',
	'M126 242H137V252H145V242H155V252H163V242H174V262L168 267V286H132V267L126 262Z',
	'M150 240L162 257L154 271Q165 247 176 266L165 278L157 275L150 291L143 275L135 278L124 266Q135 247 146 271L138 257Z',
	'M125 276L150 247L175 276L160 272L150 289L140 272Z'
];

const ink = '#222137';
const cloth = 'currentColor';
const path = (fill: string, d: string, weight = 5) =>
	`<path fill="${fill}" stroke-width="${weight}" d="${d}"/>`;
const line = (d: string, weight = 4) => path('none', d, weight);
const mirror = (left: string, right = left) =>
	left + `<g transform="translate(300 0) scale(-1 1)">${right}</g>`;
const repeat = (count: number, draw: (i: number) => string) =>
	Array.from({ length: count }, (_, i) => draw(i)).join('');

type Palette = { light: string; steel: string; shade: string; trim: string };

function shoulders(style: number, { light, steel, shade, trim }: Palette) {
	const stud = (x: number, y: number) =>
		`<circle cx="${x}" cy="${y}" r="6" fill="${trim}" stroke-width="3"/>`;
	const round = () =>
		path(steel, 'M110 220Q35 195 10 268L92 294Z') +
		path(trim, 'M14 255L94 281L90 295L10 268Z') +
		stud(61, 245);
	const designs = [
		round,
		() =>
			path(steel, 'M101 234L23 168L33 227L6 256L86 291Z') +
			path(light, 'M30 179L43 226L81 230Z', 0) +
			path(trim, 'M33 227L86 244L87 259L21 239Z', 3),
		() =>
			path(steel, 'M102 203Q12 180 9 271Q31 301 94 287Z') +
			path(light, 'M21 254Q29 209 76 213Q40 223 21 254', 0) +
			stud(37, 267) +
			stud(65, 275),
		() =>
			path(steel, 'M90 204Q32 191 6 264L88 286Z') +
			repeat(4, (i) => line(`M${23 + i * 16} ${264 + i * 4}Q${36 + i * 11} 222 80 213`)) +
			path(trim, 'M9 254L92 275V287L6 265Z', 3),
		() =>
			path(cloth, 'M14 277L24 218L65 202L98 231L88 285Z') +
			path(trim, 'M15 265L89 272V287L14 278Z') +
			stud(40, 232) +
			stud(36, 251) +
			stud(60, 247),
		() =>
			repeat(
				3,
				(i) =>
					`<g transform="translate(${i * 10} ${-i * 22})">${path(i === 2 ? steel : shade, 'M8 271Q24 225 90 247V271L49 288Z')}${stud(50, 269)}</g>`
			),
		() =>
			path(steel, 'M95 211Q23 189 14 259Q7 284 35 277Q53 302 68 281Q90 294 95 267Z') +
			path(trim, 'M16 246Q42 219 82 245L80 256Q41 232 14 259Z', 3) +
			stud(50, 264),
		() =>
			path(cloth, 'M15 280L27 178L105 213L90 284L53 300Z') +
			path(trim, 'M27 178L105 213L102 230L25 195Z') +
			path(trim, 'M33 238L53 222L74 245L51 266Z', 3),
		() =>
			path(trim, 'M86 287Q24 281 6 202L41 222L37 181L95 237Z') +
			path(steel, 'M86 287L28 234L81 252Z', 3),
		() =>
			path(shade, 'M95 204L44 187L8 222L17 278L93 293Z') +
			path(steel, 'M44 187L53 238L8 222Z', 3) +
			path(trim, 'M8 222L85 247V262L11 238Z', 3) +
			stud(43, 263)
	];
	return (
		mirror(path(shade, 'M16 312L38 239H106V312Z')) +
		mirror(designs[style](), style === 7 ? round() : undefined)
	);
}

function breastplate(style: number, { steel, shade, light, trim }: Palette) {
	const base = 'M72 222L150 203L228 222L209 310H91Z';
	const designs = [
		() => path(cloth, 'M88 215H212V310H88Z') + mirror(path(trim, 'M87 220H99V310H87Z', 3)),
		() =>
			mirror(
				path(steel, 'M68 215L150 247L87 253L128 310H89Z') +
					path(trim, 'M77 252L138 307L118 310L81 278Z', 3)
			),
		() =>
			path(steel, 'M75 310Q61 220 150 224Q239 220 225 310Z') +
			path(light, 'M86 283Q86 243 130 241Q101 250 86 283', 0) +
			line('M150 234V309'),
		() => mirror(repeat(4, (i) => line(`M${82 + 15 * i} 232L${106 + 11 * i} 309`, 5))),
		() =>
			path(cloth, base) +
			mirror(
				repeat(
					3,
					(i) =>
						`<path stroke="${trim}" stroke-width="8" stroke-dasharray="1 19" d="M${92 + 5 * i} ${246 + i * 23}h36"/>`
				)
			),
		() =>
			repeat(4, (row) =>
				repeat(5, (col) =>
					path(
						row % 2 ? steel : light,
						`M${80 + 28 * col} ${279 - row * 20}h28v13l-14 15l-14 -15Z`,
						3
					)
				)
			),
		() =>
			path(shade, base) +
			repeat(
				4,
				(i) =>
					`<path stroke="${light}" fill="none" stroke-width="3" d="${repeat(7, (j) => `M${91 + j * 17} ${236 + i * 17}q8 20 17 0`)}"/>`
			),
		() => path(cloth, 'M73 221H227L209 310H91Z') + path(trim, 'M75 229L101 218L211 286L206 309Z'),
		() =>
			path(cloth, base) +
			mirror(path(trim, 'M73 220L101 230Q150 246 102 282L140 310H104Q74 286 107 260Z', 4)),
		() =>
			mirror(
				path(shade, 'M72 220L150 246V310H90Z') +
					path(trim, 'M74 230L150 258V272L78 245Z', 3) +
					line('M89 273L150 298')
			)
	];
	return path(steel, base) + designs[style]();
}

// Keep each dome, moving brow and chin together around the shared eye opening.
const helmets = [
	// Great helm
	['M58 156V78H242V156Z', 'M58 125H242V143H58Z', 'M58 157L150 175L242 157V225H58Z'],
	// Sugarloaf
	[
		'M66 157Q68 101 150 48Q232 101 234 157Z',
		'M64 117L150 140L236 117V135L150 156L64 135Z',
		'M66 158L150 180L234 158L218 219L150 244L82 219Z'
	],
	// Bascinet
	[
		'M66 158Q63 80 150 58Q237 80 234 158Z',
		'M66 130Q150 103 234 130V144Q150 127 66 144Z',
		'M66 158Q150 194 234 158Q228 239 150 239Q72 239 66 158Z'
	],
	// Houndskull
	[
		'M65 156Q77 68 150 68Q223 68 235 156Z',
		'M65 128L150 135L235 128V144L150 149L65 144Z',
		'M65 161L150 167L235 161L212 206L150 252L88 206Z'
	],
	// Sallet
	[
		'M51 157Q65 67 150 67Q235 67 249 157L265 179H35Z',
		'M44 133L150 119L256 133L259 149L150 139L41 149Z',
		'M75 164Q150 178 225 164L209 228Q150 249 91 228Z'
	],
	// Armet
	[
		'M58 155C58 33 242 33 242 155Z',
		'M60 125Q150 96 240 125L235 143Q150 127 65 143Z',
		'M58 153L94 173H206L242 153Q238 244 150 244Q62 244 58 153Z'
	],
	// Frog-mouth
	[
		'M60 155L80 96L150 70L220 96L240 155Z',
		'M59 119L150 131L241 119V133L150 145L59 133Z',
		'M45 154L150 181L255 154L219 214L150 240L81 214Z'
	],
	// Barbute
	[
		'M59 158Q54 66 150 66Q246 66 241 158Z',
		'M60 115L150 128L240 115V137L150 148L60 137Z',
		'M59 149L92 172H208L241 149L235 232L165 240V177H135V240L65 232Z'
	],
	// Kettle
	[
		'M62 149L87 90Q150 60 213 90L238 149Z',
		'M65 111H235L285 144H15Z',
		'M74 163L150 181L226 163L215 213L150 233L85 213Z'
	],
	// Close helm
	[
		'M61 155L70 106L110 70H190L230 106L239 155Z',
		'M60 119L150 142L240 119V139L150 155L60 139Z',
		'M61 156L150 179L239 156L224 210L184 239H116L76 210Z'
	]
];

function helmet(style: number, vents: number, { light, steel, shade, trim }: Palette) {
	const [dome, brow, chin] = helmets[style];
	const ridge = [
		'M139 78H161V225H139Z',
		'M150 49L166 135H134Z',
		'M150 59L163 119H137Z',
		'M150 68L173 129H127Z',
		'M150 67L165 120H135Z',
		'M139 65H161V120H139Z',
		'M150 70L175 135H125Z',
		'M140 68H160V130H140Z',
		'M141 75H159V114H141Z',
		'M137 70H163L174 137H126Z'
	];
	const decoration = [
		() => mirror(repeat(3, (i) => path(ink, `M${81 + 17 * i} 184v22`, 7))),
		() => mirror(line('M90 180L112 210M110 186L132 216', 7)),
		() => mirror(repeat(3, (i) => line(`M${95 + i * 18} 188v${10 + i * 5}`, 7))),
		() =>
			path(shade, 'M151 168L231 164L151 249Z', 3) +
			mirror(line('M90 180L131 191M107 202L133 209', 6)),
		() => path(shade, 'M80 184Q150 205 220 184L217 199Q150 219 83 199Z', 3),
		() => mirror(path(shade, 'M65 165L128 205L104 226Q72 208 65 165Z', 3)) + line('M150 174V242'),
		() => path(trim, 'M46 155L150 181L254 155L244 172L150 199L56 172Z', 4) + line('M150 199V238'),
		() => mirror(path(trim, 'M66 215L123 201V229L68 231Z', 3)),
		() => mirror(repeat(3, (i) => line(`M${92 + i * 18} ${183 + i * 4}v14`, 6))),
		() =>
			path(shade, 'M150 180L235 159L222 209L183 236H150Z', 0) +
			line('M150 180V237') +
			mirror(repeat(vents, (i) => line(`M${136 - i * 11} ${190 - i * 3}v23`, 6)))
	];
	return `${path(steel, dome)}
 ${path(light, 'M87 111Q93 95 122 90L105 111Z', 0)}
 ${style === 0 ? '' : path(trim, ridge[style], 3)}
 ${path(ink, style === 7 ? 'M64 130H236V177H164V238H136V177H64Z' : 'M64 130H236V175L150 198L64 175Z')}
 <g transform="translate(0 157)">
 <g fill="#fff5be" stroke="none">
 <animateTransform attributeName="transform" type="translate" values="0 0;0 0;-8 0;-8 0;7 0;7 0;0 0" dur="5s" repeatCount="indefinite"/>
 <g>
 <animateTransform attributeName="transform" type="scale" values="1 1;1 1;1 0;1 1;1 1" keyTimes="0;.56;.59;.62;1" dur="3.1s" repeatCount="indefinite"/>
 <ellipse cx="111" rx="7" ry="10"/><ellipse cx="189" rx="7" ry="10"/>
 </g></g></g>
 <g class="knight_visor">
 <animateTransform attributeName="transform" type="translate" values="0 0;0 0;0 -8;0 -8;0 0;0 0" keyTimes="0;.3;.35;.6;.65;1" dur="5s" repeatCount="indefinite"/>
 ${path(trim, brow)}
 <path fill="#fff" stroke="none" opacity="0" d="M92 101L96 113L108 117L96 121L92 133L88 121L76 117L88 113Z">
 <animate attributeName="opacity" values="0;0;1;0;0" keyTimes="0;.12;.18;.25;1" dur="4s" repeatCount="indefinite"/>
 </path></g>
 ${path(steel, chin)}
 ${style === 0 ? path(trim, ridge[0], 4) : ''}
 ${decoration[style]()}
 ${mirror(`<circle cx="66" cy="155" r="11" fill="${trim}"/><circle cx="66" cy="155" r="4" fill="${ink}" stroke="none"/>`)}`;
}

export function knightArtwork(value: string, index: number) {
	const digest = value ? hash.sha512(value) : '';
	const preset = Number.isInteger(index) && index >= 0 && index < 10 ? index : 0;
	const pick = (offset: number, count = 10) =>
		(digest ? parseInt(digest.slice(offset * 4, offset * 4 + 4), 16) : preset) % count;
	const color = enamel[pick(0)];
	const [light, steel, shade] = metals[pick(1)];
	const trim = pick(3, 2) ? '#ffca55' : light;
	const palette = { light, steel, shade, trim };
	const helm = pick(6);
	// The wide kettle brim needs clearance above the two tallest shoulder designs.
	const shoulder = pick(7);
	const fittedShoulder = helm === 8 && (shoulder === 1 || shoulder === 7) ? 0 : shoulder;
	return {
		color,
		markup: `<g stroke="${ink}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round">
 <g class="knight_shoulders">
 <animateTransform attributeName="transform" type="translate" values="0 0;0 -4;0 0" dur="3.6s" repeatCount="indefinite"/>
 ${shoulders(fittedShoulder, palette)}
 </g>
 <g class="knight_breastplate">
 ${breastplate(pick(8), palette)}
 ${path(cloth, 'M71 211Q150 183 229 211L214 238L150 255L86 238Z')}
 ${path(ink, 'M77 213Q150 232 223 213L213 226L150 244L87 226Z', 0)}
 <g class="knight_badge">${path(trim, badges[pick(4)], 4)}</g>
 </g>
 <g transform="translate(12 0) scale(.92)">
 <g class="knight_head">
 <animateTransform attributeName="transform" type="rotate" values="0 150 232;-4 150 232;-4 150 232;3 150 232;0 150 232" dur="5s" repeatCount="indefinite"/>
 <g class="knight_plume">
 <animateTransform attributeName="transform" type="rotate" values="-5 150 74;6 150 74;-5 150 74" dur="1.8s" repeatCount="indefinite"/>
 ${path(cloth, plumes[pick(5)])}
 </g>
 <rect x="131" y="58" width="38" height="28" rx="9" fill="${trim}"/>
 <g class="knight_helmet">${helmet(helm, pick(2, 3) + 2, palette)}</g>
 </g></g></g>`
	};
}
