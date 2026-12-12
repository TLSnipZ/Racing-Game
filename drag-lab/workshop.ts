// Fixed architecture behind the car, drawn at the same elevation as the sprites.
const row = (n: number, x: number, dx: number, y:number, shape:string) =>
  Array.from({length:n},(_,i)=>`<g transform="translate(${x+i*dx} ${y})">${shape}</g>`).join('');

export const workshop = `<svg class="workshop" aria-hidden="true" viewBox="0 0 1200 560" preserveAspectRatio="none">
<defs>
 <linearGradient id="wall" x2="0" y2="1"><stop stop-color="#181c24"/><stop offset=".54" stop-color="#52423a"/><stop offset="1" stop-color="#121b23"/></linearGradient>
 <radialGradient id="warm"><stop stop-color="#ffbf79" stop-opacity=".74"/><stop offset="1" stop-color="#ff912e" stop-opacity="0"/></radialGradient>
 <radialGradient id="shine"><stop stop-color="#fff5c3"/><stop offset="1" stop-color="#ffa541" stop-opacity="0"/></radialGradient>
 <linearGradient id="slab" x2="0" y2="1"><stop stop-color="#745848"/><stop offset=".18" stop-color="#383c40"/><stop offset=".69" stop-color="#242b33"/><stop offset="1" stop-color="#12171f"/></linearGradient>
 <pattern id="shutter" width="60" height="13" patternUnits="userSpaceOnUse"><path d="M0 3H60" stroke="#080f18" stroke-width="4"/><path d="M0 6H60" stroke="#fffceb" stroke-width="1"/></pattern>
 <pattern id="mark" width="29" height="29" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)"><rect width="14" height="29" fill="#ec9f4d"/></pattern>
</defs>
<path fill="url(#wall)" d="M0 0H1200V560H0Z"/>
${row(16,0,80,0,'<path d="M1 0V420" stroke="#11141a" stroke-width="4"/><path d="M5 0V420" stroke="#616974" stroke-width="1"/>')}
<path d="M226 115H970V430H226Z" fill="#383b3c"/>
<path d="M226 115H970V430H226Z" fill="url(#shutter)" opacity=".55"/>
<path d="M0 282H1200V310H0Z" fill="#a4572c" opacity=".8"/>
<path d="M0 318H1200M0 86H1200M0 109H1200" stroke="#141a20" stroke-width="6"/>
<path d="M0 112H1200" stroke="#a18268" stroke-width="2"/>
<path d="M0 40H1200V79H0Z" fill="#101620"/>
${row(15,0,85,32,'<path d="M0 8L44 46L85 8" stroke="#363c42" stroke-width="9" fill="none"/>')}
<path d="M0 0H1200V38H0ZM0 78H1200V87H0Z" fill="#0c121b"/>
${row(2,197,774,0,`<path d="M0 0H35V448H0Z" fill="#101620"/><path d="M4 0H9V448H4Z" fill="#39404a"/>
<path d="M26 0H30V448H26Z" fill="#766150"/><path d="M2 255H34V384H2Z" fill="url(#mark)"/>
<path d="M12 153H22V249H12Z" fill="#fcb16c"/><path d="M14 155H20V247H14Z" fill="#fff2c7"/>`)}
<path d="M35 116V215H159V116M1036 117H1168V205H1036Z" fill="#121b26"/>
<path d="M0 203H171V242H122V292M1040 0V98Q1040 107 1050 107H1146V132" stroke="#855943" fill="none" stroke-width="7"/>
<text x="1102" y="188" text-anchor="middle" fill="#b69570" font-family="monospace" font-size="68" font-weight="bold">03</text>
${row(2,2,1060,302,`<path d="M0 -19H137V126H0Z" fill="#151a20"/><path d="M6 -13H132V116H6Z" fill="#71382a"/>
<path d="M0 -25H137V-16H0Z" fill="#cca882"/>${row(4,11,30,-59,'<path d="M0 4H23V32H0Z" fill="#111922"/><path d="M3 0H16V6H3Z" fill="#b89765"/>')}
<path d="M8 5H127M8 25H127M8 45H127M8 65H127" stroke="#20171b" stroke-width="8"/>
<path d="M21 0H116M21 20H116M21 40H116M21 60H116" stroke="#958477" stroke-width="2"/>`)}
${row(3,268,332,125,`<ellipse cy="94" rx="300" ry="267" fill="url(#warm)"/>
<path d="M-78 3H78L239 278H-214Z" fill="#ffd49c" opacity=".08"/>
<path d="M-82 -12H82L93 3H-93Z" fill="#101319"/>
<path d="M-61 -12V-38M61 -12V-38" stroke="#1b1513" stroke-width="4"/>
<ellipse cy="8" rx="162" ry="47" fill="url(#shine)" opacity=".64"/>
<rect x="-78" y="0" width="156" height="8" rx="4" fill="#fff6d8"/>`)}
<rect y="425" width="1200" height="135" fill="url(#slab)"/>
<path d="M0 427H1200M0 483H1200M0 546H1200M380 425L223 560M813 425L981 560" stroke="#101c26" stroke-width="3" opacity=".8"/>
<path d="M0 432H1200M10 532H1190" stroke="#ffb360" stroke-width="3" opacity=".64"/>
${row(3,230,370,475,'<ellipse rx="254" ry="90" fill="url(#warm)" opacity=".46"/>')}
<ellipse cx="600" cy="464" rx="538" ry="34" fill="#080d14" opacity=".7"/>
</svg>`;
