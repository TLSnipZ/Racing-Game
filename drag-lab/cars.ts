// Original side elevations. World units are shared across bodies. Contact plane y=354.
export const profiles = {
  'pico-rs': { rear: 238, front: 773, nose: 932, radius: 68, spokes: 8, color: '#ffc314', shade: '#c46708', glint: '#fff6a6' },
  'tora-85': { rear: 209, front: 761, nose: 969, radius: 70, spokes: 5, color: '#13d8cb', shade: '#006172', glint: '#bffff2' },
  'rz-t': { rear: 192, front: 787, nose: 988, radius: 74, spokes: 6, color: '#ff432d', shade: '#96112b', glint: '#ffb28e' },
};
export type CarId = keyof typeof profiles;
export const carIds = Object.keys(profiles) as CarId[];
export const ground = 354;

function gradient(id: string, colors: string, horizontal = false) {
  return `<linearGradient id="${id}" x2="${horizontal ? 1 : 0}" y2="${horizontal ? 0 : 1}">${colors.split(' ').map(stop => {
    const [offset, color] = stop.split(':');
    return `<stop offset="${offset}%" stop-color="${color}"/>`;
  }).join('')}</linearGradient>`;
}
const repeat = (count: number, element: string) => Array.from({length: count}, (_, i) =>
  `<g transform="rotate(${i * 360 / count})">${element}</g>`).join('');

export function wheelSvg(id: CarId) {
  const { spokes } = profiles[id];
  const finish = id === 'rz-t' ? '0:#fff4d1 42:#e4a95c 68:#946036 100:#e4b776' :
    id === 'pico-rs' ? '0:#ffffff 45:#fff9eb 68:#bcc3cf 100:#ffffff' : '0:#ffffff 48:#adbed1 66:#757f96 100:#edfaff';
  return `<svg xmlns="http://www.w3.org/2000/svg" width="360" height="360" viewBox="-75 -75 150 150">
  <defs>${gradient('spoke', finish, true)}${gradient('lip', finish)}
    <radialGradient id="tire"><stop offset=".7" stop-color="#07080c"/><stop offset=".81" stop-color="#222430"/><stop offset=".88" stop-color="#151720"/><stop offset=".95" stop-color="#242531"/><stop offset="1" stop-color="#080810"/></radialGradient>
  </defs>
  <circle r="65" fill="none" stroke="url(#tire)" stroke-width="20"/><circle r="68" stroke="#484954" stroke-width=".7" fill="none"/>
  ${repeat(48, '<path d="M-1 -74l3 4m1 -4l3 4" stroke="#080810" opacity=".8"/>')}
  <circle r="56" fill="none" stroke="url(#lip)" stroke-width="4"/>
  <circle r="51" fill="none" stroke="#555562" stroke-width="4"/>
  ${repeat(spokes, `<path d="M-12 -6 L-8 -18 L-6 -49 L-10 -54 H11 L6 -48 L8 -18 L12 -6Z" fill="#1e1b24" stroke="#100f18" stroke-width="2"/>
  <path d="M-9 -6 L-5 -19 L-4 -48 L-9 -54 H8 L4 -48 L6 -19 L9 -6Z" fill="url(#spoke)"/>
  <path d="M-3 -19 L-2 -46 L2 -48 L1 -23Z" fill="#362836" opacity=".48"/>`)}
  <circle r="16" fill="url(#lip)"/>${repeat(5,'<circle cy="-11" r="2.6" fill="#161827"/><circle cy="-11" r="1" fill="#b5acaa"/>')}
  <circle r="6" fill="#1c1a21" stroke="#878896"/><circle r="3" fill="url(#lip)"/>
  </svg>`;
}

// Distinct rooflines, glass apertures, bumper sections and light signatures.
const bodies = {
  'pico-rs': {
    shell: 'M87 204L96 189L100 135L141 59Q147 39 171 38Q310 21 455 36Q506 39 552 69L685 160Q842 170 897 195L922 219L925 245L932 253L924 304L932 317L923 323L805 319L762 307L704 325H307L201 309L82 300L70 284V229L87 223Z',
    window: 'M126 151L166 61Q171 51 203 49Q339 36 447 46Q492 49 533 75L668 162L639 172L146 159Q123 159 126 151Z',
    door: 'M373 42L354 165L346 225L353 295L367 305L656 307Q674 302 675 287L680 193L665 163M97 184L321 187M679 188Q807 184 898 201',
    pillar: 'M340 36L385 36L367 171L323 169Z M620 130L665 166L618 170Z',
    accent: `<path fill="url(#metal)" d="M79 45L157 36L191 42L176 54L93 61Z"/><path d="M95 60L155 58L138 67H107Z" fill="#101321"/>
    <path d="M90 164L134 166L131 222H84Z" fill="#280e21"/><path d="M92 167L129 169L128 195L89 193Z" fill="url(#tail)"/>
    <path d="M89 196H128V206H89Z" fill="#ffb965"/><path d="M88 208H128V216H88Z" fill="#d6e0e9"/>
    <path d="M89 231H158L151 243L74 240ZM315 234L696 236L691 245L320 244Z" fill="#161924"/>
    <path d="M843 200Q885 197 907 207L923 224L864 223Z" fill="url(#lamp)" stroke="#4d371e" stroke-width="3"/>
    <path d="M845 201L862 203L873 221L864 221Z" fill="#ff8e1c"/>
    <path d="M866 260L930 255L920 298L883 296Z" fill="#28212a"/><path d="M880 269L911 266L905 287L886 285Z" fill="#111323"/>
    <circle cx="895" cy="276" r="8" fill="#fffda9" stroke="#ffab31" stroke-width="3"/>
    <path d="M335 275L414 275L397 292H325Z M420 275H438L421 292H403Z" fill="#29202a"/>
    <path d="M146 191h32v19h-32Z" fill="none" stroke="#7d420c" rx="4"/>`,
    mirror: [614, 145], handle: [389,188],
  },
  'tora-85': {
    shell: 'M30 191L47 165L184 151L330 77Q352 65 389 64Q473 58 522 68Q548 71 577 92L688 166L866 185L950 207L962 225L960 244L969 257L961 306L969 320L850 323L717 319L292 324L142 317L34 291L22 272L20 229L30 222Z',
    window: 'M205 155L347 83Q358 76 400 74Q510 70 538 86L665 166L614 174L261 165Z',
    door: 'M376 71L349 170Q327 189 326 236L332 291Q337 304 361 304H644Q662 302 667 286L675 203L666 165 M676 189L824 186 M36 185L318 175',
    pillar: 'M355 70L387 70L361 172L312 170Z M610 127L674 170L621 175Z',
    accent: `<path d="M24 149L147 148L170 154L37 166L23 161Z" fill="url(#metal)"/><path d="M38 165L164 154L34 176Z" fill="#113643"/>
    <path d="M25 181L105 177L91 215H24Z" fill="#130f21"/><path d="M30 185L101 182L85 198L29 201Z" fill="url(#tail)"/>
    <path d="M27 203L86 201L85 208H27Z" fill="#ffa55b"/>
    <path d="M20 226L132 224L126 241H19ZM288 223L684 221L679 237H294ZM832 222H962V240H844Z" fill="#0c1a26"/>
    <path d="M20 229L127 227M294 226L683 224M835 225H962" fill="none" stroke="#89a4b0" stroke-width="2"/>
    <path d="M36 259L125 257L116 308L33 290Z M290 275H679L677 319L291 320Z M848 258L967 253L961 303L969 318L850 321Z" fill="url(#trim)"/>
    <path d="M838 183L910 148L927 153L934 203L867 190Z" fill="#101726" stroke="#081221" stroke-width="3"/>
    <path d="M837 184L909 148L922 149L916 158L875 189Z" fill="url(#metal)"/>
    <path d="M918 157L926 155L933 195L921 191Z" fill="#ffffdd"/>
    <path d="M861 227H938L941 236H866Z" fill="#ffa637"/><path d="M868 267L951 264L943 293L881 296Z" fill="#080b15"/>
    <path d="M883 272H928L923 285H887Z" fill="#ffe687"/>
    <path d="M334 293L473 293L503 284L665 284" stroke="#83e9e9" stroke-width="3" fill="none"/>
    <path d="M119 185h36v19h-36Z" stroke="#086570" fill="none"/>`,
    mirror: [608,150], handle: [381,188],
  },
  'rz-t': {
    shell: 'M21 164L37 145L177 138L294 63Q319 49 370 47Q472 40 530 55Q555 61 582 80L690 157L857 167L947 184L977 197L980 228L987 241L981 303L988 322L880 326L711 321L272 326L112 313L16 296L8 272V220L19 206Z',
    window: 'M205 146L309 75Q328 60 372 58Q486 53 531 67L561 83L670 157L620 168L246 156Z',
    door: 'M376 54L365 162L337 191L324 272L331 304L655 306Q677 303 680 278L687 193L668 158M688 179L875 173M33 170L313 172',
    pillar: 'M350 53L388 52L378 165L335 161Z M619 122L671 154L615 173Z',
    accent: `<path d="M43 149L55 103L78 102L106 145L90 147L68 120L62 145Z" fill="#370e24"/>
    <path d="M32 100L83 101L152 112L142 119L68 112L29 114L15 98Z" fill="url(#metal)" stroke="#691631" stroke-width="2"/>
    <path d="M18 157L98 161L84 206L15 203Z" fill="#240e1e"/><path d="M21 161L93 164L88 179L18 178ZM18 183H86L81 198H17Z" fill="url(#tail)"/>
    <path d="M10 222L110 217L103 237L6 242Z" fill="#701229"/><path d="M22 229L64 227" stroke="#ffd19e" stroke-width="4"/>
    <path d="M29 263L101 260L92 309L22 298Z" fill="url(#trim)"/>
    <path d="M276 274L384 277L636 246L689 244L676 254L374 299L288 304Z" fill="#65102b"/>
    <path d="M287 277L383 280L672 247L364 293L290 299Z" fill="#2b1522"/>
    <path d="M292 306L664 261L697 306L700 322H283Z" fill="url(#metal)"/>
    <path d="M285 315L674 305L699 318H281Z" fill="#401229"/>
    <path d="M891 184L955 190L978 201V214L905 209Z" fill="url(#lamp)" stroke="#391725" stroke-width="4"/>
    <path d="M893 185L913 188L922 208L906 207Z" fill="#ffa636"/><path d="M929 191L937 207M954 194L959 209" stroke="#596578" stroke-width="3"/>
    <path d="M888 239L986 233L981 302L915 304L909 284L959 281L964 262L899 264Z" fill="#201725"/>
    <path d="M898 244L959 241L955 255L904 257Z" fill="#090d18"/>
    <path d="M943 271L984 265L980 292L940 294Z" fill="#080f18"/><path d="M916 275H937V287H918Z" fill="#ffd7a0"/>
    <path d="M735 159L798 155L822 161L768 163Z" fill="#371828"/>
    <rect x="114" y="175" width="37" height="20" rx="6" stroke="#932037" fill="none"/>`,
    mirror: [612,138], handle: [389,182],
  },
};

export function bodySvg(id: CarId, alternate = false) {
  const { rear, front, radius, nose } = profiles[id];
  const { color, shade, glint } = alternate
    ? { color: '#ccc8da', shade: '#595b76', glint: '#ffffff' }
    : profiles[id];
  const { shell, window, door, pillar, accent, mirror, handle } = bodies[id];
  const arch = (x: number) => `M${x-radius-9} 336v-51a${radius+9} ${radius+9} 0 0 1 ${2*radius+18} 0v51`;
  const arches = [front, rear].map(x => `
    <path d="${arch(x)}" stroke="${shade}" stroke-width="24" fill="none" opacity=".65"/>
    <path d="${arch(x)}" stroke="url(#metal)" stroke-width="19" fill="none"/>
    <path d="${arch(x)}" stroke="#120e18" stroke-width="3" fill="#080913"/>
    <path d="M${x-86} 249q32 -91 145 -41q-108 -35 -145 41" fill="${glint}" opacity=".72"/>
  `).join('');
  const brakes = [front, rear].map(x => `
    <g transform="translate(${x} ${ground - radius}) scale(${radius / 75})">
    <circle r="56" fill="#090912"/>
  <circle r="43" fill="#565666"/><circle r="39" fill="none" stroke="#aaa9ac" stroke-width="5" opacity=".4"/>
  ${repeat(18, '<circle cy="-38" r="1.5" fill="#262735"/><circle cy="-32" cx="4" r="1.2" fill="#262735"/>')}

    <path d="M-41 -19l10 -3 6 8v26l-6 7 -10 -3q-8 -15 0 -35" fill="#df3827" stroke="#6b1223" stroke-width="2"/>
    </g>
  `).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="2000" height="720" viewBox="0 0 1000 360">
  <defs>
    ${gradient('coat', `0:${glint} 5:${color} 29:${shade} 40:${color} 46:${glint} 48:${color} 59:${color} 73:${shade} 90:${color} 96:${shade} 100:#20131e`)}
    ${gradient('metal', `0:${glint} 13:${color} 56:${shade} 87:${color} 100:#371d2c`)}
    ${gradient('glass','0:#c1e0f7 6:#6994b5 40:#385275 66:#1c233a 100:#090f1d')}
    ${gradient('trim','0:#0e101c 24:#3b424d 45:#282d39 86:#141521 100:#070811')}
    ${gradient('lamp','0:#6e8295 28:#daecff 67:#ffffec 100:#8695ab')}
    ${gradient('tail','0:#a60323 45:#ff2747 60:#ffb1a3 79:#ff2732 100:#af1121')}
    <clipPath id="body"><path d="${shell}"/></clipPath><clipPath id="windows"><path d="${window}"/></clipPath>
  </defs>
  <path d="M${rear-176} 302H${nose-7}L${nose} 328L${rear+128} 332Z" fill="#0b0b16"/>
  <rect x="${rear-172}" y="294" width="49" height="12" rx="3" fill="url(#lamp)"/>
  <path d="${shell}" fill="url(#coat)" stroke="#100f1b" stroke-width="3"/>
  <g clip-path="url(#body)">
    <path d="M0 192L638 178L1000 197L1000 215Q729 176 584 209L278 240L0 213Z" fill="#fff" opacity=".16"/>
    <path d="M0 215Q124 177 260 194L593 181L691 183L255 201Q112 186 0 215" fill="${glint}" opacity=".8"/>
    <path d="M0 256L324 243L743 232L984 248L728 248L329 291L0 271Z" fill="#130f21" opacity=".14"/>
    <path d="${shell}" stroke="${glint}" stroke-width="9" fill="none" opacity=".52"/>
    <path d="${door}" stroke="#100f1a" opacity=".75" stroke-width="2.1" fill="none"/>
    <path d="${door}" transform="translate(2 2)" stroke="${glint}" opacity=".5" stroke-width="1.5" fill="none"/>
  </g>
  <path d="${window}" fill="url(#glass)" stroke="#111523" stroke-width="10"/>
  <g clip-path="url(#windows)">
    <path d="M206 182V133L267 127L281 143L381 145L395 98Q403 87 419 92L429 124L412 129L422 162H527L558 129L565 135L558 153L573 158L592 145L670 143L670 179Z" fill="#0e1426"/>
    <path d="M131 168L304 29H381L184 170ZM305 180L488 30H548L354 183ZM378 184L553 44L564 45L390 183Z" fill="#a2cde5" opacity=".16"/>
    <path d="${pillar}" fill="#101321"/><path d="${pillar}" transform="translate(-6 0)" fill="#111526" opacity=".55"/>
    <path d="M120 43Q398 23 523 68L602 112L536 85Q417 52 120 79Z" fill="#16172c" opacity=".45"/>
  </g>
  <g transform="translate(${mirror.join(' ')})">
    <path d="M4 13L26 27H41L35 11Z" fill="#11111e"/><path d="M0 16L-6 7Q-7 -4 5 -5L33 -1Q43 1 43 14L32 18Z" fill="url(#metal)" stroke="#231323" stroke-width="2"/>
    <path d="M-1 0Q18 -6 37 4L4 2Z" fill="${glint}"/>
  </g>
  <g transform="translate(${handle.join(' ')})">
    <rect width="47" height="12" rx="6" fill="${shade}"/><rect x="2" y="1" width="43" height="8" rx="4" fill="url(#trim)"/>
    <path d="M7 2H39" stroke="${glint}" stroke-width="2"/><circle cx="6" cy="18" r="3" fill="#383747"/>
  </g>
  ${accent}
  <path d="M${front-123} 218h20l-4 6h-18Z" fill="#ffb238" stroke="#9e5421"/>
  <g clip-path="url(#body)">${arches}</g>${brakes}
  <path d="M${front+88} 321L${nose+4} 316L${nose+6} 325L${front+90} 332ZM${front-98} 321L${rear+95} 324L${rear+86} 333L${front-92} 331Z" fill="url(#trim)"/>
  </svg>`;
}

export const uri = (svg: string) => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
export function parked(id: CarId) {
  const { rear, front, radius } = profiles[id];
  const wheel = uri(wheelSvg(id));
  return `<div class="profile"><img alt="" src="${uri(bodySvg(id))}">${[rear, front].map(x =>
    `<img alt="" style="left:${(x-radius)/10}%;bottom:${(360-ground)/3.6}%;width:${radius/5}%" src="${wheel}">`).join('')}</div>`;
}
