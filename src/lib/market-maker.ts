import hash from 'js-sha512';

const jackets = [
	['#ff5349', '#ffe891'],
	['#2154ba', '#9cf5ef'],
	['#14956e', '#fdf6cf'],
	['#ffba23', '#402954'],
	['#783ecd', '#f9a5d6'],
	['#ff4e39', '#fff4cf'],
	['#009eaf', '#072d55'],
	['#ef5099', '#fff2bf'],
	['#263c68', '#ff8856'],
	['#9ddb3f', '#193f49']
];
const fabrics = [
	'<path d="M0 0h12v12H0zM12 12h12v12H12z"/>',
	'<path d="M4 0h6v24H4zM14 0h2v24h-2z"/>',
	'<path opacity=".6" d="M0 4h24v8H0z"/><path opacity=".6" d="M4 0h8v24H4z"/>',
	'<path d="M12 0l9 12-9 12-9-12z"/>',
	'<circle cx="6" cy="6" r="4"/><circle cx="18" cy="18" r="4"/>',
	'<path d="M0 0h10L0 10zM24 0v10L10 24H0z"/>',
	'<path d="M0 4l12 8 12-8v8l-12 8-12-8z"/>',
	'<path d="M0 5h24v8H0zM0 17h24v2H0z"/>',
	'<path d="M0 0h24v2H2v22H0z"/>',
	'<path d="M0 0h12L0 12zM12 12h12L12 24z"/>'
];
const haircuts = [
	'M84 117Q62 76 90 60Q77 40 85 25Q102 39 134 24Q209 -4 212 64Q233 76 215 118L198 85Q186 84 179 63Q151 87 101 81Z',
	'M84 119Q58 109 71 80Q49 50 86 46Q87 12 120 25Q145 -1 164 25Q202 6 206 44Q240 45 226 76Q248 106 215 120L198 78Q179 90 166 75Q141 91 121 76Q103 89 99 76Z',
	'M83 126Q54 41 130 29Q176 14 198 47Q236 57 216 122L195 88L186 60Q169 93 98 99Z',
	'M82 118Q61 63 100 59L108 80Q94 86 96 114ZM218 118Q239 63 200 59L192 80Q206 86 204 114Z',
	'M83 131Q51 72 92 43Q116 18 153 28Q219 12 226 85L216 130L203 109Q162 101 139 60Q128 94 93 105Z'
];
const skinTones = ['#ffc59b', '#a86043', '#ef9962', '#804434', '#ffd6b6', '#cd8053'];
const hairColors = ['#332336', '#81402e', '#ffc350', '#222335', '#ced3df', '#c14a25'];
const ink = '#201c30';

// Draw the left lens once and mirror it around the centre of the face.
const frames = [
	{ name: 'square', width: 5, lens: '<rect x="95" y="109" width="46" height="33" rx="6"/>' },
	{ name: 'round', width: 3, lens: '<circle cx="119" cy="125" r="21"/>' },
	{
		name: 'aviator',
		width: 3,
		lens: '<path d="M96 115C102 107 137 107 141 116C144 130 127 146 111 145Q91 143 96 115Z"/>'
	},
	{
		name: 'cat-eye',
		width: 5,
		lens: '<path d="M89 105Q124 107 141 118Q143 143 117 141Q98 140 89 105Z"/>'
	},
	{ name: 'oval', width: 4, lens: '<ellipse cx="118" cy="125" rx="23" ry="13"/>' },
	{
		name: 'browline',
		width: 2.5,
		lens: '<path d="M95 115Q116 108 141 116Q141 143 119 143Q96 143 95 115Z"/><path d="M95 119V114Q116 107 139 115" stroke-width="8" fill="none"/>'
	},
	{
		name: 'hexagonal',
		width: 4,
		lens: '<path d="M95 117L107 107H130L141 117V132L129 143H107L95 132Z"/>'
	},
	{
		name: 'wayfarer',
		width: 6,
		lens: '<path d="M93 111Q117 107 141 114L137 133Q134 145 109 141Q100 140 98 131Z"/>'
	},
	{ name: 'slim', width: 4, lens: '<rect x="94" y="114" width="47" height="22" rx="4"/>' }
];
const frameColors = [ink, '#752139', '#104e63', '#51316f', '#693719'];

function eyewear(index: number, color: string) {
	const frame = frames[index - 1];
	if (!frame) return '';
	const rim = frame.name === 'aviator' ? '#ffd67b' : color;
	const tinted = frame.name === 'aviator' || frame.name === 'wayfarer';
	return `<g class="trader_glasses" data-frame="${frame.name}" stroke="${rim}" stroke-width="${frame.width}" fill="none">
	<path d="M85 114L98 120M140 121Q150 115 160 121M202 120L215 114"/>
	${frame.name === 'aviator' ? '<path d="M134 111H166"/>' : ''}
	<g fill="${tinted ? color : 'white'}" fill-opacity="${tinted ? '.32' : '.13'}">
		${frame.lens}
		<g transform="translate(300 0) scale(-1 1)">${frame.lens}</g>
	</g>
	<path d="M109 120L105 125M171 120L167 125" stroke="white" stroke-opacity=".7" stroke-width="3"/>
</g>`;
}

const facialHair = [
	'',
	// Handlebar, pencil moustache, goatee, sideburns and a close beard.
	'M150 151C136 139 121 166 110 149Q111 169 150 155Q189 169 190 149C179 166 164 139 150 151Z',
	'M123 157Q137 148 148 150L147 153ZM177 156Q164 147 152 150L153 153Z',
	'M126 177Q151 194 174 175L169 193Q150 213 131 193ZM144 180L150 175L156 180Z',
	'M88 105L97 104L105 151L94 143ZM212 105L203 104L195 151L206 143Z',
	'M91 131Q111 169 126 168Q150 190 174 168Q189 169 209 131L205 160Q201 181 165 199Q150 205 135 199Q99 181 95 160Z'
];

// From the viewer's perspective the trader's right thumb is on the right
// for offers. Bids show the back of the hand with the thumb on the left.
const signals = [
	{
		name: 'sell-five',
		outline:
			'M26 201L25 187Q15 177 15 159L9 135Q9 126 18 130L26 150L21 116Q22 106 31 111L37 146L36 105Q41 96 47 105L48 146L53 114Q60 106 64 116L60 160L69 148Q80 139 81 151L64 179L54 190L54 201Z',
		detail: 'M26 159Q38 153 49 159M60 160Q46 164 45 178'
	},
	{
		name: 'buy-two',
		outline:
			'M28 201L27 188L9 163Q6 152 17 155L22 160L14 113Q18 104 25 111L36 147L42 106Q49 96 53 108L47 149Q57 145 59 155Q68 153 68 164L65 178L55 190L55 201Z',
		detail: 'M22 160L25 166M36 147V156M47 149L46 157M59 155L58 162M34 166L37 180M47 165L48 179'
	},
	{
		name: 'sell-one',
		outline:
			'M27 201L26 188Q15 180 15 161V150Q17 142 26 146Q30 137 38 142Q42 133 50 139L51 109Q56 99 62 109L62 152Q75 159 64 177L54 190V201Z',
		detail:
			'M26 146V160Q20 167 15 160M38 142V158Q33 165 26 160M50 139V152M62 152Q33 146 37 159L51 165Q45 170 45 178'
	},
	{
		name: 'buy-five',
		outline:
			'M28 201L27 189L6 155Q5 144 15 149L23 159L16 116Q21 108 27 115L34 146L33 105Q38 96 44 105L45 146L50 112Q57 104 61 114L56 150L64 130Q73 125 74 136L66 165Q65 180 55 189L54 201Z',
		detail: 'M23 159L25 165M34 156L37 177M45 155V176M56 157L53 176'
	},
	{
		name: 'sell-even',
		outline:
			'M27 201L26 187Q13 178 14 150Q15 139 26 143Q29 133 39 138Q44 129 51 137Q63 133 64 146L63 153Q73 159 65 175L55 188V201Z',
		detail:
			'M26 143L27 158Q21 165 15 158M39 138V156Q33 163 27 158M51 137V151M63 153Q35 145 37 158L52 164Q46 167 45 177'
	}
];

function signalingArm(index: number, sleeve: string, duration: number) {
	const { name, outline, detail } = signals[index];
	return `<g class="trader_arm" data-signal="${name}" visibility="hidden">
	<set attributeName="visibility" to="visible" dur="indefinite"/>
	<animateTransform attributeName="transform" type="translate" dur="${duration}ms" repeatCount="indefinite"
		values="0 0;0 0;3 71;3 71;0 -12;0 0;0 -7;0 0" keyTimes="0;.19;.32;.65;.78;.83;.9;1"/>
	<g>
		<animateTransform attributeName="transform" type="rotate" dur="${duration}ms" repeatCount="indefinite"
			values="0 41 198;0 41 198;10 41 198;10 41 198;0 41 198;0 41 198" keyTimes="0;.19;.32;.65;.78;1"/>
		<path d="${outline}"/>
		<path d="${detail}" stroke-width="2.6" fill="none"/>
	</g>
	<path fill="white" d="M20 194H60V218H20Z"/>
	<path fill="${sleeve}" d="M18 207H63L85 320H6Z"/>
	<path fill="currentColor" d="M16 224H66L68 236H15Z" stroke-width="3"/>
	<path fill="${ink}" stroke="none" opacity=".18" d="M49 246L70 257L82 318H59Z"/>
</g>`;
}

export function marketMaker(value: string, index: number, controlId: string) {
	const preset = Number.isInteger(index) && index >= 0 && index < 10 ? index : 0;
	const parts = hash.sha512.array(value || `floor-${preset}`);
	const [color, accent] = jackets[value ? parts[0] % jackets.length : preset];
	const fabric = fabrics[value ? parts[6] % fabrics.length : preset];
	const skin = skinTones[parts[2] % skinTones.length];
	const hair = hairColors[parts[3] % hairColors.length];
	const cut = value ? parts[4] % haircuts.length : preset % haircuts.length;
	// Keep a quarter of generated traders bare-faced. Presets showcase every frame.
	const glasses = value ? parts[5] % 12 : preset;
	const badge = 100 + ((parts[7] * 256 + parts[8]) % 900);
	const code = parts
		.slice(13, 16)
		.map((byte) => String.fromCharCode(65 + (byte % 26)))
		.join('');
	const beard =
		facialHair[value ? parts[16] % facialHair.length : [1, 0, 3, 2, 0, 4, 5, 0, 1, 0][preset]];
	const signal = (value ? parts[17] : preset) % signals.length;
	const headset = parts[9] % 2 === 0;
	const pattern = controlId + '_fabric';
	// Matching path commands let SMIL interpolate between the smile and speech shapes.
	const closed = 'M131 164Q147 181 169 161Q147 181 131 164Z';
	const smile = parts[10] % 2 ? closed : 'M128 161Q153 166 173 158Q157 189 128 161Z';
	const open = 'M134 161Q150 157 166 160Q152 198 134 161Z';
	const rounded = 'M141 165Q150 155 159 165Q151 189 141 165Z';
	const speech = [smile, open, closed, rounded, smile, smile, rounded, open, smile, smile];

	return {
		color,
		markup: `<defs>
 <pattern id="${pattern}" width="24" height="24" patternUnits="userSpaceOnUse">
  <rect width="24" height="24" fill="${color}"/><g fill="${accent}">${fabric}</g>
 </pattern>
</defs>
<g class="market_maker" stroke="${ink}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round" fill="${skin}">
 <g class="trading_jacket">
  <path fill="url(#${pattern})" d="M13 305L24 252Q28 232 51 225L118 200H182L249 225Q272 232 276 252L287 305Z"/>
  <path class="trader_sleeves" fill="${accent}" d="M13 305L24 252Q28 232 51 225L61 305ZM287 305L276 252Q272 232 249 225L239 305Z"/>
  <path fill="currentColor" stroke-width="3" d="M22 262L54 244L56 258L19 278ZM278 262L246 244L244 258L281 278Z"/>
  <path fill="${ink}" opacity=".21" stroke="none" d="M39 305L59 258L66 305ZM261 305L241 258L234 305Z"/>
  <path fill="#fffdf3" d="M96 215L117 190H183L204 215L167 305H133Z"/>
  <path d="M120 166V204L150 226L180 204V166Z"/>
  <path fill="${ink}" opacity=".24" stroke="none" d="M122 180H178V202Q150 222 122 202Z"/>
  <path fill="${ink}" d="M135 227H165L156 245L165 305H135L144 245Z"/>
  <path fill="${accent}" stroke="none" d="M143 265L157 253L158 262L142 276ZM140 289L160 273L161 282L139 300Z"/>
  <path fill="white" d="M117 190L150 225L123 243L105 208ZM183 190L150 225L177 243L195 208Z"/>
  <path fill="currentColor" d="M112 190L72 216L93 231L77 242L132 305H148ZM188 190L228 216L207 231L223 242L168 305H152Z"/>

  <g class="trader_badge" transform="rotate(6 213 268)" font-family="monospace" text-anchor="middle" font-weight="bold">
   <rect x="181" y="243" width="64" height="49" rx="5" fill="#fffdf3"/>
   <path fill="${ink}" d="M184 246H242V258H184Z"/>
   <text x="213" y="256" fill="white" stroke="none" font-size="13" letter-spacing="2">${badge}</text>
   <text x="213" y="285" fill="${ink}" stroke="none" font-size="27">${code}</text>
  </g>
 </g>
 <g class="trader_head">
  <animateTransform attributeName="transform" type="rotate" values="0 150 190;-4 150 190;0 150 190;3 150 190;0 150 190" dur="5s" repeatCount="indefinite"/>
  ${cut === 4 ? `<path fill="${hair}" d="M78 85L62 192Q150 223 238 192L222 85Z"/>` : ''}
  <path d="M94 118C55 86 56 160 95 150M206 118C245 86 244 160 205 150"/>
  <path d="M85 102Q85 38 150 38T215 102L208 148Q204 178 165 195Q150 201 135 195Q96 178 92 148Z"/>
  <path fill="${ink}" opacity=".13" stroke="none" d="M99 81Q92 180 166 193Q150 200 135 193Q98 175 94 148L87 98Z"/>
  <path fill="${hair}" d="${haircuts[cut]}"/>
  <path d="M105 105Q116 98 130 105M170 105Q185 97 195 103" fill="none" stroke-width="6"/>
  <g transform="translate(0 123)">
   <g fill="${ink}" stroke="none">
    <animateTransform attributeName="transform" type="scale" values="1 1;1 1;1 .08;1 1;1 1" keyTimes="0;.44;.47;.5;1" dur="3.3s" repeatCount="indefinite"/>
    <ellipse cx="119" rx="5" ry="8"/><ellipse cx="181" rx="5" ry="8"/>
   </g>
  </g>
  <path d="M149 126L141 144L153 146" stroke-width="3" fill="none"/>
  ${beard ? `<path class="trader_facial_hair" fill="${hair}" stroke-width="2" d="${beard}"/>` : ''}
  <path class="trader_mouth" fill="white" d="${smile}">
   <animate attributeName="d" values="${speech.join(';')}" keyTimes="0;.05;.09;.13;.18;.28;.32;.37;.43;1" dur="${3200 + parts[11] * 6}ms" repeatCount="indefinite"/>
  </path>
  ${eyewear(glasses, frameColors[parts[12] % frameColors.length])}
  ${
		headset
			? `<g fill="${ink}">
   <path d="M76 114C54 -8 239 -8 221 107M76 140Q74 172 110 174" fill="none" stroke-width="6"/>
   <rect x="62" y="105" width="23" height="41" rx="10"/>
   <path stroke="${accent}" d="M70 115V133"/>
   <rect x="104" y="168" width="17" height="11" rx="5"/>
  </g>`
			: ''
	}
 </g>
 ${signalingArm(signal, accent, 3400 + parts[18] * 9)}
</g>`
	};
}
