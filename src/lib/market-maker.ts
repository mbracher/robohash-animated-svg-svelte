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
  <path fill="${ink}" opacity=".21" stroke="none" d="M39 305L59 258L66 305ZM261 305L241 258L234 305Z"/>
  <path fill="#fffdf3" d="M96 215L117 190H183L204 215L167 305H133Z"/>
  <path d="M120 166V204L150 226L180 204V166Z"/>
  <path fill="${ink}" opacity=".24" stroke="none" d="M122 180H178V202Q150 222 122 202Z"/>
  <path fill="${ink}" d="M135 227H165L156 245L165 305H135L144 245Z"/>
  <path fill="${accent}" stroke="none" d="M143 265L157 253L158 262L142 276ZM140 289L160 273L161 282L139 300Z"/>
  <path fill="white" d="M117 190L150 225L123 243L105 208ZM183 190L150 225L177 243L195 208Z"/>
  <path fill="currentColor" d="M112 190L72 216L93 231L77 242L132 305H148ZM188 190L228 216L207 231L223 242L168 305H152Z"/>
  <path fill="none" d="M61 305L57 262M239 305L243 262"/>
  <g transform="rotate(6 213 268)">
   <rect x="181" y="249" width="64" height="42" rx="5" fill="#fffdf3"/>
   <path d="M184 256H242" stroke-width="7"/>
   <text x="213" y="284" fill="${ink}" stroke="none" font-family="monospace" font-size="26" text-anchor="middle" font-weight="bold">${badge}</text>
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
</g>`
	};
}
