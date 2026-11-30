export const orbit = `
<svg class="orbit-art" viewBox="0 0 565 360" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <defs>
    <radialGradient id="aura"><stop stop-color="#8B50F2" stop-opacity=".52"/><stop offset=".64" stop-color="#633FB3" stop-opacity=".17"/><stop offset="1" stop-color="#462D7C" stop-opacity="0"/></radialGradient>
    <linearGradient id="rail1" x1="119" y1="230" x2="529" y2="122" gradientUnits="userSpaceOnUse"><stop stop-color="#9268FF" stop-opacity=".1"/><stop offset=".32" stop-color="#BF9AFD"/><stop offset=".53" stop-color="#EAD7FF"/><stop offset=".81" stop-color="#A885FB"/><stop offset="1" stop-color="#8B5BEE" stop-opacity=".2"/></linearGradient>
    <linearGradient id="rail2" x1="185" y1="58" x2="455" y2="302" gradientUnits="userSpaceOnUse"><stop stop-color="#8557C8" stop-opacity=".35"/><stop offset=".46" stop-color="#C699FC"/><stop offset=".78" stop-color="#F4ABCF"/><stop offset="1" stop-color="#A75CFD" stop-opacity=".25"/></linearGradient>
    <linearGradient id="plate-top" x1="267" y1="92" x2="380" y2="224" gradientUnits="userSpaceOnUse"><stop stop-color="#D4B5FF"/><stop offset=".36" stop-color="#AD83F3"/><stop offset=".72" stop-color="#8555D5"/><stop offset="1" stop-color="#4D3195"/></linearGradient>
    <linearGradient id="plate-left" x1="240" y1="159" x2="324" y2="244" gradientUnits="userSpaceOnUse"><stop stop-color="#A579FA"/><stop offset="1" stop-color="#51329A"/></linearGradient>
    <linearGradient id="plate-right" x1="328" y1="237" x2="421" y2="176" gradientUnits="userSpaceOnUse"><stop stop-color="#462782"/><stop offset="1" stop-color="#814FD0"/></linearGradient>
    <linearGradient id="outline" x1="252" y1="130" x2="411" y2="178" gradientUnits="userSpaceOnUse"><stop stop-color="#F1D6FF"/><stop offset=".54" stop-color="#CFAAFF"/><stop offset="1" stop-color="#986BEB"/></linearGradient>
    <linearGradient id="glyph" x1="-44" y1="-35" x2="44" y2="30" gradientUnits="userSpaceOnUse"><stop stop-color="#FFEBFF"/><stop offset="1" stop-color="#E2C8FF"/></linearGradient>
    <radialGradient id="satellite" cx=".36" cy=".27" r=".8"><stop stop-color="#FFF2E7"/><stop offset=".36" stop-color="#FFD4AC"/><stop offset="1" stop-color="#BC708B"/></radialGradient>
    <pattern id="board" x="9" y="9" width="24" height="24" patternUnits="userSpaceOnUse"><path d="M0 24V0H24" stroke="#BD9FFB" stroke-opacity=".11" stroke-width=".8"/></pattern>
    <radialGradient id="board-fade"><stop stop-color="white" stop-opacity=".8"/><stop offset="1" stop-color="white" stop-opacity="0"/></radialGradient>
    <mask id="board-mask"><ellipse cx="329" cy="178" rx="245" ry="172" fill="url(#board-fade)"/></mask>
    <filter id="soft-glow" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="5"/></filter>
  </defs>
  <ellipse cx="322" cy="173" rx="238" ry="168" fill="url(#aura)"/>
  <path d="M70 0h495v360H70z" fill="url(#board)" mask="url(#board-mask)"/>
  <ellipse cx="326" cy="178" rx="194" ry="103" transform="rotate(-13 326 178)" stroke="#A983EF" stroke-opacity=".27" stroke-dasharray="2 7"/>
  <ellipse cx="325" cy="180" rx="196" ry="63" transform="rotate(-25 325 180)" stroke="url(#rail1)" stroke-width="1.1"/>
  <ellipse cx="327" cy="177" rx="181" ry="74" transform="rotate(32 327 177)" stroke="url(#rail2)" stroke-width="1.05"/>
  <ellipse cx="325" cy="178" rx="156" ry="123" transform="rotate(-54 325 178)" stroke="#B486FF" stroke-opacity=".2"/>
  <path d="M114 208h43m-21-21v42m359-114h28m-14-14v28M266 40h25m-12-12v24m110 264h26m-13-13v26" stroke="#B99AEB" stroke-opacity=".27"/>
  <path d="M469 75v14m-7-7h14m-273 7v12m-6-6h12m277 165v12m-6-6h12m-256 28v12m-6-6h12" stroke="#D7B4FF" stroke-opacity=".7"/>
  <path d="M161 150h5m-2.5-2.5v5m230-93h5m-2.5-2.5v5m139 133h5m-2.5-2.5v5M186 278h7m-3.5-3.5v7m-10-238h7m-3.5-3.5v7m257 257h7m-3.5-3.5v7" stroke="#C8A8FF" stroke-opacity=".52"/>
  <circle cx="462" cy="110" r="3" fill="#D1A9FF"/><circle cx="191" cy="219" r="2" fill="#F3C5FD"/><circle cx="473" cy="244" r="2.4" fill="#E8B5FC"/><circle cx="306" cy="41" r="1.5" fill="#C9A2FF"/>
  <ellipse cx="332" cy="234" rx="96" ry="27" fill="#160A29" fill-opacity=".71" filter="url(#soft-glow)"/>
  <path d="M244 159L326 205Q333 209 341 205L426 157v35q0 7-8 12l-75 43q-11 6-21 0l-74-42q-13-7-13-17v-23Z" fill="url(#plate-right)" stroke="#A979F2" stroke-width="1"/>
  <path d="M235 160l96 53v37q-4-.3-9-3l-74-42q-13-7-13-17Z" fill="url(#plate-left)"/>
  <path d="M242 193q2 4 9 8l74 42q7 4 15 0l79-45" stroke="#D8B1FF" stroke-opacity=".41"/>
  <path d="M246 184l74 42m27 1 69-40" stroke="#C99CF5" stroke-opacity=".38" stroke-dasharray="2 4"/>
  <path d="M321 104q12-7 25 0l73 42q16 9 3 18l-79 47q-11 7-23 0l-77-44q-14-8 0-17Z" fill="url(#plate-top)" stroke="url(#outline)" stroke-width="1.45"/>
  <path d="M324 112q9-5 18 0l72 41q5 3 0 6l-76 45q-6 4-13 0l-76-44q-6-3 0-6Z" stroke="#EAD0FF" stroke-opacity=".52"/>
  <path d="m263 152 23-13m93 48 24-14m-105 14 14 9m46-79 17 10" stroke="#E2C5FF" stroke-opacity=".67" stroke-linecap="round"/>
  <g transform="matrix(.866 .499 -.866 .499 331 157)">
    <path d="m-27-17-19 17 19 17m54-34 19 17-19 17M9-24-9 24" stroke="#6240A1" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" transform="translate(3 5)"/>
    <path d="m-27-17-19 17 19 17m54-34 19 17-19 17M9-24-9 24" stroke="url(#glyph)" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
  </g>
  <path d="M151 244c17 23 111 19 211-25 47-21 88-45 116-66M205 165c36 33 95 72 156 96 53 22 105 27 125 9" stroke="url(#rail1)" stroke-width="1.3" stroke-linecap="round"/>
  <path d="M312 240c17 10 34 16 49 22 53 22 105 26 125 8" stroke="url(#rail2)" stroke-width="1.2"/>
  <circle cx="228" cy="252" r="12" fill="#D4A4FF" opacity=".54" filter="url(#soft-glow)"/><circle cx="228" cy="252" r="5.2" fill="#DDC1FF"/>
  <circle cx="482" cy="148" r="13" fill="#F6ABD8" opacity=".7" filter="url(#soft-glow)"/><circle cx="482" cy="148" r="7" fill="url(#satellite)"/>
  <circle cx="352" cy="261" r="6.5" fill="#F6B8EB" opacity=".64" filter="url(#soft-glow)"/><circle cx="352" cy="261" r="3.1" fill="#FFCEF1"/>
  <path d="M440 52c1 8 5 12 13 13-8 1-12 5-13 13-1-8-5-12-13-13 8-1 12-5 13-13Zm-268 126c.6 5 3.4 7.9 9 9-5.6 1.1-8.4 4-9 9-.6-5-3.4-7.9-9-9 5.6-1.1 8.4-4 9-9Z" fill="#E9CBFF"/>
  <g transform="translate(363 32)"><rect width="78" height="27" rx="8" fill="#2A1D43" stroke="#946EC7" stroke-opacity=".45"/><text x="39" y="17" fill="#D8BDF8" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="11">O(log n)</text></g>
  <g transform="translate(166 265)"><rect width="73" height="27" rx="8" fill="#2A1D43" stroke="#946EC7" stroke-opacity=".45"/><text x="36.5" y="17" fill="#D8BDF8" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="10.5">Python 3</text></g>
</svg>`;
