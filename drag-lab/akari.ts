// Original Akari side elevation in a 1000 × 360 coordinate system.
// The glass, cast shadows, arches, trim and paint are vector layers.
// Only the wheel itself rotates. Keep the discs and calipers on the body.
const repeat = (n: number, paths: string) => Array.from({length:n}, (_,i) =>
  `<g transform="rotate(${i * 360/n})">${paths}</g>`).join('');

export function akariWheel(spokes: number) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="360" height="360" viewBox="-75 -75 150 150">
  <defs>
    <radialGradient id="rubber">
      <stop offset=".69" stop-color="#010309"/><stop offset=".78" stop-color="#121622"/>
      <stop offset=".83" stop-color="#080912"/><stop offset=".91" stop-color="#252734"/>
      <stop offset=".96" stop-color="#121521"/><stop offset="1" stop-color="#03040b"/>
    </radialGradient>
    <linearGradient id="steel" x2=".28" y2="1">
      <stop stop-color="#f8eada"/><stop offset=".24" stop-color="#929fb6"/>
      <stop offset=".46" stop-color="#414961"/><stop offset=".57" stop-color="#191f31"/>
      <stop offset=".82" stop-color="#8e9bb3"/><stop offset="1" stop-color="#eaefff"/>
    </linearGradient>
    <linearGradient id="cast">
      <stop stop-color="#3b4050"/><stop offset=".28" stop-color="#dde0e3"/>
      <stop offset=".38" stop-color="#8e94a4"/><stop offset=".78" stop-color="#454a60"/>
      <stop offset="1" stop-color="#10121f"/>
    </linearGradient>
  </defs>
  <circle r="65" fill="none" stroke="url(#rubber)" stroke-width="20"/>
  ${repeat(72,'<path d="M-1 -74l2 3" stroke="#01030a" stroke-width="1.5"/>')}
  <circle r="64" stroke="#505362" stroke-width=".7" fill="none"/>
  <circle r="54.5" stroke="#080b15" stroke-width="7" fill="none"/>
  <circle r="55" stroke="url(#steel)" stroke-width="4" fill="none"/>
  <circle r="51" stroke="#576171" stroke-width="1" fill="none"/>
  ${repeat(spokes,`<path d="M-11 -7L-8 -43L-14 -53H13L8 -44L11 -6Z" fill="#141728" stroke="#090b14" stroke-width="2"/>
    <path d="M-9 -7L-5 -43L-10 -52H11L6 -43L9 -7Z" fill="url(#cast)"/>
    <path d="M-9 -7L-5 -43L-10 -52L-3 -51L-3 -41L-6 -12Z" fill="#e0e6ea"/>
    <path d="M-2 -18L-1 -46L3 -45L4 -17Z" fill="#252b38"/>
    <path d="M-2 -17L4 -16" stroke="#adb9c6" stroke-width="1.7"/>`)}
  <circle r="15" fill="url(#steel)" stroke="#141625"/><circle r="12" fill="#2f3644"/>
  ${repeat(5,'<circle cy="-10" r="2.7" fill="#0c101b"/><circle cy="-10" r="1.5" fill="#c6ceda"/>')}
  <circle r="6" fill="#090d18" stroke="#798699"/><path d="M-3 2L0 -3L3 2L0 0Z" fill="#dbe4f3"/>
  </svg>`;
}

type Dimensions = { rear:number; front:number; radius:number };
export function akariBody({rear,front,radius}: Dimensions, ground: number, silver: boolean) {
  const [ink,shade,deep,base,blue,lit,pearl] = silver ?
    ['#0e1221','#22283b','#414e62','#8b98ad','#bdc8d6','#dee6ed','#fffff8'] :
    ['#070f27','#06143e','#0a308b','#1252c8','#237dfa','#75baff','#d6eeff'];
  const ramp = (id:string, stops:string, horizontal=false) =>
    `<linearGradient id="${id}" x2="${horizontal?1:0}" y2="${horizontal?0:1}">${stops.split(' ').map(item=>{
      const [x,c] = item.split(':');
      return `<stop offset="${x}%" stop-color="${c}"/>`;
    }).join('')}</linearGradient>`;
  const shell = 'M20 157L34 142L160 138L287 72Q303 63 340 61Q431 55 499 62Q535 65 552 77L685 164L846 171L936 182L970 195L978 207V236L986 246L982 297L988 322L869 323L701 325L309 326L139 321L24 296L12 280V224L22 211Z';
  const glass = 'M211 145L306 81Q321 72 352 72Q456 67 495 74Q519 76 536 87L640 161L583 164L238 154Z';
  const arch = (x:number) => {
    const y = ground - radius;
    const r = radius+5;
    return `<g transform="translate(${x} ${y})">
      <path d="M-101 45L-95 -1C-92 -61 -52 -91 0 -91Q86 -92 98 -1L102 45H86V-1A86 86 0 0 0 -86 -1V45Z" fill="url(#flare)"/>
      <path d="M-93 -15C-84 -61 -51 -90 0 -90Q69 -90 89 -30Q65 -83 0 -85Q-65 -84 -93 -15" fill="${lit}"/>
      <path d="M-85 46V-1A85 85 0 0 1 85 -1V46" stroke="url(#edge)" stroke-width="8" fill="none"/>
      <path d="M-${r} 48V0A${r} ${r} 0 0 1 ${r} 0V48" fill="#050713" stroke="#030617" stroke-width="4"/>
      <circle r="53" fill="#0c1019"/><circle r="44" fill="url(#disc)" stroke="#111926" stroke-width="2"/>
      <circle r="31" fill="#494f5e"/><circle r="38" fill="none" stroke="#c1c6cc" stroke-width="1"/>
      ${repeat(22,'<circle cy="-40" r="1.5" fill="#292c36"/><circle cy="-35" cx="4" r="1.4" fill="#292c36"/>')}
      <path d="M-41 -22L-29 -21L-24 -13V15L-32 21L-42 17Q-49 0 -41 -22Z" fill="#ec7224" stroke="#5d270c" stroke-width="2"/>
      <path d="M-38 -14L-37 12" stroke="#ffca78" stroke-width="3"/>
    </g>`;
  };
  return `<svg xmlns="http://www.w3.org/2000/svg" width="2000" height="720" viewBox="0 0 1000 360">
  <defs>
    ${ramp('paint',`0:${pearl} 3:${lit} 15:${blue} 26:${deep} 32:${blue} 39:${lit} 41:${base} 47:${deep} 49:${blue} 57:${base} 73:${deep} 86:${shade} 94:${base} 100:${ink}`)}
    ${ramp('flare',`0:${pearl} 9:${lit} 28:${blue} 72:${deep} 100:${ink}`)}
    ${ramp('edge',`0:${lit} 28:${base} 58:${deep} 100:${shade}`)}
    ${ramp('side',`0:${ink} 18:${base} 32:${lit} 46:${blue} 75:${deep} 92:${shade} 100:${blue}`,true)}
    ${ramp('window','0:#98b3c6 9:#526c8c 36:#24364b 72:#121e33 100:#080c17')}
    ${ramp('disc','0:#e4e6ed 46:#525967 85:#b4bac4 100:#606876')}
    ${ramp('black','0:#4b546b 17:#242c3e 68:#111522 100:#030711')}
    ${ramp('led','0:#ffe1cb 18:#ff694c 50:#ed2128 85:#aa0526 100:#400919')}
    ${ramp('lens','0:#273044 32:#8495ad 52:#fffffb 78:#d6edff 100:#505b79')}
    <clipPath id="shell"><path d="${shell}"/></clipPath>
    <clipPath id="glass"><path d="${glass}"/></clipPath>
  </defs>
  <!-- Squared deck and two-level airfoil -->
  <path d="M49 148L59 88H78L107 141H88L68 108L64 145Z" fill="url(#edge)" stroke="${ink}" stroke-width="3"/>
  <path d="M29 81L123 87L137 96L111 98L31 93Z" fill="#090e1b"/>
  <path d="M19 78L79 81L128 90L123 94L52 90L40 98H29Z" fill="url(#flare)" stroke="${shade}" stroke-width="2"/>
  <path d="M22 79L80 82L117 89" fill="none" stroke="${pearl}" stroke-width="2"/>
  <path d="M14 284L982 304L985 330H301L69 310Z" fill="#050816"/>
  <path d="M12 286H83V303H9L5 297Z" fill="url(#disc)"/><ellipse cx="9" cy="295" rx="4" ry="8" fill="#080b14"/>
  <path d="${shell}" fill="url(#paint)" stroke="${ink}" stroke-width="3"/>
  <g clip-path="url(#shell)">
    <path d="M22 144L152 138L282 72L314 60L214 136L201 151L54 157Z" fill="url(#side)"/>
    <path d="M28 148L173 142L288 78L174 148L24 154Z" fill="${pearl}" opacity=".72"/>
    <path d="M32 165L183 151L383 159L638 167L882 175L962 194L727 179L328 174L194 164L63 174Z" fill="${pearl}" opacity=".58"/>
    <path d="M722 165L917 178L967 192L840 182L689 173Z" fill="${lit}"/>
    <path d="M5 190L185 172Q225 168 273 179L346 190L697 192L784 178L947 196L826 207L633 204L366 205L200 191Z" fill="url(#side)" opacity=".86"/>
    <path d="M92 186L172 175Q226 169 274 183L335 194L690 196L747 187L689 200L330 198L252 181L170 178Z" fill="${pearl}"/>
    <path d="M331 200L699 201L678 210L365 204Z" fill="${lit}"/>
    <path d="M299 265L658 251L717 224L684 280L337 289Z" fill="${blue}" opacity=".32"/>
    <path d="M299 283L490 283L690 261L673 297L330 302Z" fill="${ink}" opacity=".62"/>
    <path d="M0 224L991 232M18 275L280 284M310 302L707 295" fill="none" stroke="${ink}" stroke-width="2" opacity=".69"/>
    <path d="${shell}" fill="none" stroke="${pearl}" stroke-width="7" opacity=".56"/>
  </g>
  <!-- Slender A pillar, deep rear sail and a continuous weather seal -->
  <path d="${glass}" fill="url(#window)" stroke="#080f21" stroke-width="10"/>
  <g clip-path="url(#glass)">
    <path d="M218 159L273 126L325 141L389 141L400 101Q410 93 422 100L426 119L414 123L433 164H524L549 132L555 135L543 153L563 156L574 142L666 147V184Z" fill="#090e1d"/>
    <path d="M255 154L334 67L432 62L341 158ZM383 156L480 66L495 72L405 161ZM507 158L556 111L604 137L572 166Z" fill="#b5d7ff" opacity=".12"/>
    <path d="M335 62L318 162H358L370 65ZM592 166L616 138L659 162Z" fill="#0b101e"/>
    <path d="M359 66L345 159" stroke="#646f7d" stroke-width="2"/>
    <path d="M262 86Q391 47 548 83L585 132L522 88Q353 62 262 100" fill="#11192a" opacity=".64"/>
    <path d="M243 149L583 159" stroke="#8995a6" stroke-width="1.6"/>
  </g>
  <path d="M501 66Q524 67 549 79L676 164L652 161L537 80Z" fill="url(#black)"/>
  <path d="M286 76Q310 64 338 64Q435 56 494 64Q530 67 550 80L674 162" fill="none" stroke="#ffecd3" stroke-width="2.5"/>
  <path d="M365 71L351 154L336 174L327 278L339 301L642 297Q670 296 674 282L678 183L647 162M686 181L882 188M25 214L148 213" fill="none" stroke="${ink}" stroke-width="2.3"/>
  <path d="M338 176L330 277L341 298M681 190L677 276" fill="none" stroke="${lit}" opacity=".56" stroke-width="1.6"/>
  <path d="M601 148L638 167H590L583 156Z" fill="#070e1f"/>
  <path d="M565 144Q568 132 581 133L606 137Q616 141 615 152L605 156L569 153Z" fill="url(#flare)" stroke="${ink}" stroke-width="2.6"/>
  <path d="M355 178H401L394 189H351Z" fill="${shade}"/><path d="M357 179H396L393 184H356Z" fill="url(#edge)"/>
  <circle cx="358" cy="192" r="3" fill="url(#disc)"/>
  <!-- Sectioned tail lamp, bumper, fuel flap -->
  <path d="M18 158L101 159L86 203H16Z" fill="#210e21" stroke="${ink}" stroke-width="3"/>
  <path d="M19 162H94L90 175H23L20 191H82L80 198H16Z" fill="url(#led)"/>
  <path d="M30 179H54L51 188H27ZM59 179H87L84 188H57Z" fill="#fc453e"/>
  <path d="M20 164H93M29 191H80" stroke="#ffd3be" stroke-width="3"/>
  <path d="M14 225L131 221L111 240L10 247Z" fill="url(#edge)"/>
  <path d="M16 236L66 234L63 244L16 245Z" fill="url(#led)"/>
  <path d="M11 271L124 276L138 320L35 298Z" fill="url(#black)"/>
  <path d="M21 268L144 271L139 300L37 285Z" fill="url(#edge)"/>
  <rect x="113" y="169" width="41" height="24" rx="5" fill="none" stroke="${shade}" stroke-width="2"/>
  <!-- Front intake stack, paired projector facets and lower aero lip -->
  <path d="M871 189L959 193L978 203L979 226L906 223L881 207Z" fill="#11192c" stroke="${ink}" stroke-width="3"/>
  <path d="M891 195L957 198L970 204L972 219L913 216Z" fill="url(#lens)"/>
  <path d="M878 193L894 194L907 215L893 209Z" fill="#ffb043"/>
  <path d="M916 200L923 218M944 199L950 219" stroke="#313e53" stroke-width="4"/>
  <path d="M904 208L968 211" stroke="#fffffe" stroke-width="3"/>
  <path d="M890 239L984 236L984 302L901 309Z" fill="url(#black)"/>
  <path d="M893 243L951 242L945 257L903 258ZM961 245H986L981 289H953Z" fill="#020914"/>
  <path d="M898 265L951 262L948 290L908 291Z" fill="#090e19"/>
  <path d="M909 269H945L939 282H912Z" fill="url(#lens)"/>
  <path d="M883 293L987 288L985 313L878 321Z" fill="url(#edge)"/>
  <path d="M880 318L988 312L988 326L874 332Z" fill="url(#black)"/>
  <path d="M743 167L807 162L831 170L777 171Z" fill="${shade}"/>
  <path d="M652 211H677L671 220H650Z" fill="#ffb33f" stroke="#a75419"/>
  <path d="M626 232L637 224L648 232H641L637 229L633 232Z" fill="#dcecfb"/>
  <path d="M304 300L624 293L692 270L710 323L310 329Z" fill="url(#flare)" stroke="${shade}" stroke-width="2"/>
  <path d="M328 313L646 305L692 285L666 310L313 324Z" fill="${shade}"/>
  <path d="M302 323L706 316L709 328L305 333Z" fill="url(#black)"/>
  <g clip-path="url(#shell)">${arch(rear)}${arch(front)}</g>
  </svg>`;
}
