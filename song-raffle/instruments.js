// Drawings of the instruments each Beatle played in the band, shared by the show screen and the audience page.
// John: Rickenbacker 325 (black, three pickups, vibrato). Paul: Höfner violin bass (sunburst).
// George: Gretsch Country Gentleman (big brown hollow body with f-holes). Ringo: Ludwig kit in black oyster pearl.
window.BEATLE_INSTRUMENTS = (() => {
  const tuners = (xs, ys, r = 2.6) => xs.map((x) => ys.map((y) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#d9d9d9"/>`).join("")).join("");
  const strings = (xs, y1, y2) => xs.map((x) => `<line x1="${x}" y1="${y1}" x2="${x}" y2="${y2}" stroke="#eee" stroke-width=".45" opacity=".8"/>`).join("");

  const paul = `<svg viewBox="0 0 80 200" role="img" aria-label="בס הופנר בצורת כינור">
    <defs><radialGradient id="hb" cx="50%" cy="62%" r="60%"><stop offset="0" stop-color="#ffc25a"/><stop offset=".55" stop-color="#c8661a"/><stop offset="1" stop-color="#4a1a05"/></radialGradient></defs>
    <path d="M33 2 h14 l2 22 h-18 z" fill="#2b1a10"/>${tuners([28, 52], [8, 16])}
    <rect x="35" y="22" width="10" height="86" rx="2" fill="#2b1a10"/><rect x="36.5" y="22" width="7" height="86" fill="#3a2416"/>
    <path d="M40 95 C58 95 64 105 62 118 C60 130 54 134 55 142 C56 150 70 155 68 172 C66 188 52 193 40 193 C28 193 14 188 12 172 C10 155 24 150 25 142 C26 134 20 130 18 118 C16 105 22 95 40 95 Z" fill="url(#hb)" stroke="#2a0d02" stroke-width="1.2"/>
    <rect x="31" y="106" width="18" height="6" rx="1.5" fill="#111" stroke="#bbb" stroke-width=".8"/><rect x="31" y="118" width="18" height="6" rx="1.5" fill="#111" stroke="#bbb" stroke-width=".8"/>
    <rect x="47" y="128" width="12" height="13" rx="2" fill="#111"/><circle cx="51" cy="132" r="1.4" fill="#e6c36a"/><circle cx="55" cy="132" r="1.4" fill="#e6c36a"/><circle cx="53" cy="137" r="1.2" fill="#eee"/>
    <rect x="33" y="158" width="14" height="2.5" fill="#1a0b03"/><path d="M34 174 h12 l-2 15 h-8 z" fill="#d0d0d0"/>
    ${strings([37.6, 39.2, 40.8, 42.4], 22, 180)}
  </svg>`;

  const john = `<svg viewBox="0 0 80 200" role="img" aria-label="גיטרת ריקנבקר שחורה">
    <defs><linearGradient id="rk" x1="0" x2="1"><stop offset="0" stop-color="#3a3a46"/><stop offset=".45" stop-color="#0c0c10"/><stop offset="1" stop-color="#26262e"/></linearGradient></defs>
    <path d="M31 4 C31 0 49 0 49 4 L48 28 H32 Z" fill="#111" stroke="#555" stroke-width=".6"/>${tuners([29, 51], [9, 16, 23], 2.1)}
    <rect x="35" y="28" width="10" height="86" rx="2" fill="#2b1a10"/><rect x="36.5" y="28" width="7" height="86" fill="#3a2416"/>
    <path d="M31 121 C25 106 12 88 14 110 C9 132 7 160 14 178 C22 194 58 194 66 178 C73 160 73 136 66 122 C64 112 60 108 54 118 C48 125 37 126 31 121 Z" fill="url(#rk)" stroke="#555" stroke-width=".8"/>
    <path d="M26 124 C30 128 48 128 56 122 C60 134 60 150 54 162 C46 166 30 166 24 158 C20 146 22 132 26 124 Z" fill="#f4f1ea" opacity=".95"/>
    ${[128, 140, 152].map((y) => `<rect x="31" y="${y}" width="18" height="6" rx="1" fill="#c9c9c9" stroke="#888" stroke-width=".5"/>`).join("")}
    ${[[20, 150], [24, 160], [56, 156], [52, 166]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.2" fill="#ddd" stroke="#666" stroke-width=".4"/>`).join("")}
    <path d="M30 172 h20 l2 10 c0 4 -24 4 -24 0 z" fill="#d6d6d6" stroke="#888" stroke-width=".5"/>
    ${strings([36.8, 38.1, 39.4, 40.6, 41.9, 43.2], 28, 176)}
  </svg>`;

  const george = `<svg viewBox="0 0 100 200" role="img" aria-label="גיטרת גרץ׳ חומה עם חורי f">
    <defs><radialGradient id="gr" cx="50%" cy="55%" r="65%"><stop offset="0" stop-color="#9a4f1c"/><stop offset=".7" stop-color="#5e2a0b"/><stop offset="1" stop-color="#2a1004"/></radialGradient></defs>
    <path d="M39 2 C44 -1 56 -1 61 2 L60 26 H40 Z" fill="#1a0f08" stroke="#c9a14a" stroke-width=".7"/>${tuners([37, 63], [8, 15, 22], 2.1)}
    <rect x="45" y="26" width="10" height="76" rx="2" fill="#1d120b"/><rect x="46.5" y="26" width="7" height="76" fill="#2c1b10"/>
    <path d="M34 106 C26 97 14 99 14 113 C6 125 4 151 10 172 C18 197 82 197 90 172 C96 151 94 125 86 113 C86 99 74 97 66 106 C58 112 42 112 34 106 Z" fill="url(#gr)" stroke="#e8d3a0" stroke-width="1.4"/>
    <path d="M24 124 c6 4 -6 14 2 22 c4 4 -4 10 0 14" fill="none" stroke="#130600" stroke-width="2.6" stroke-linecap="round"/><circle cx="24" cy="123" r="1.8" fill="#130600"/><circle cx="26" cy="161" r="1.8" fill="#130600"/>
    <path d="M76 124 c-6 4 6 14 -2 22 c-4 4 4 10 0 14" fill="none" stroke="#130600" stroke-width="2.6" stroke-linecap="round"/><circle cx="76" cy="123" r="1.8" fill="#130600"/><circle cx="74" cy="161" r="1.8" fill="#130600"/>
    ${[118, 136].map((y) => `<rect x="39" y="${y}" width="22" height="8" rx="2" fill="#d4b25a" stroke="#8a6d22" stroke-width=".6"/>${[0, 1, 2, 3, 4, 5].map((i) => `<circle cx="${41.8 + i * 3.3}" cy="${y + 4}" r=".9" fill="#7a5c18"/>`).join("")}`).join("")}
    ${[[70, 166], [76, 160], [80, 170]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.2" fill="#d4b25a"/>`).join("")}
    <rect x="42" y="156" width="16" height="2.5" fill="#d4b25a"/><path d="M38 174 h24 l2 10 c0 5 -28 5 -28 0 z" fill="#d4b25a" stroke="#8a6d22" stroke-width=".5"/>
    ${strings([46.8, 48.1, 49.4, 50.6, 51.9, 53.2], 26, 178)}
  </svg>`;

  const ringo = `<svg viewBox="0 0 170 130" role="img" aria-label="מערכת תופים לודוויג">
    <defs>
      <linearGradient id="op" x1="0" x2="1"><stop offset="0" stop-color="#1b1b22"/><stop offset=".3" stop-color="#5c5c6a"/><stop offset=".5" stop-color="#22222a"/><stop offset=".75" stop-color="#6a6a78"/><stop offset="1" stop-color="#18181e"/></linearGradient>
      <radialGradient id="cy" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#fff3b0"/><stop offset="1" stop-color="#c9971c"/></radialGradient>
    </defs>
    <line x1="22" y1="34" x2="20" y2="122" stroke="#aaa" stroke-width="1.4"/><line x1="148" y1="26" x2="152" y2="122" stroke="#aaa" stroke-width="1.4"/>
    <ellipse cx="22" cy="34" rx="20" ry="4" fill="url(#cy)"/><ellipse cx="148" cy="26" rx="22" ry="4.5" fill="url(#cy)"/>
    <ellipse cx="18" cy="62" rx="14" ry="3" fill="url(#cy)"/><ellipse cx="18" cy="66" rx="14" ry="3" fill="url(#cy)"/><line x1="18" y1="66" x2="18" y2="122" stroke="#aaa" stroke-width="1.2"/>
    <rect x="30" y="80" width="30" height="16" fill="url(#op)" stroke="#bbb" stroke-width=".8"/><ellipse cx="45" cy="80" rx="15" ry="4" fill="#eee" stroke="#bbb"/><line x1="45" y1="96" x2="45" y2="122" stroke="#aaa" stroke-width="1.2"/>
    <rect x="68" y="30" width="34" height="22" rx="2" fill="url(#op)" stroke="#bbb" stroke-width=".8"/><ellipse cx="85" cy="30" rx="17" ry="4.5" fill="#eee" stroke="#bbb"/>
    <rect x="124" y="74" width="34" height="40" fill="url(#op)" stroke="#bbb" stroke-width=".8"/><ellipse cx="141" cy="74" rx="17" ry="4.5" fill="#eee" stroke="#bbb"/>
    <line x1="128" y1="114" x2="126" y2="124" stroke="#aaa" stroke-width="1.4"/><line x1="154" y1="114" x2="156" y2="124" stroke="#aaa" stroke-width="1.4"/>
    <circle cx="85" cy="88" r="36" fill="url(#op)" stroke="#ccc" stroke-width="2"/><circle cx="85" cy="88" r="30" fill="#f6f3ea" stroke="#999" stroke-width="1"/>
    ${Array.from({ length: 10 }, (_, i) => { const a = (i / 10) * Math.PI * 2; return `<circle cx="${(85 + 33 * Math.cos(a)).toFixed(1)}" cy="${(88 + 33 * Math.sin(a)).toFixed(1)}" r="1.4" fill="#ddd"/>`; }).join("")}
    <line x1="58" y1="118" x2="52" y2="126" stroke="#aaa" stroke-width="1.6"/><line x1="112" y1="118" x2="118" y2="126" stroke="#aaa" stroke-width="1.6"/>
  </svg>`;

  return { john, paul, george, ringo };
})();
