// Drawings of the instruments each Beatle played in the band, shared by the show screen and the audience page.
// John: Epiphone Casino. Paul: Höfner violin bass (sunburst). George: Gretsch Country Gentleman.
// Ringo: Ludwig kit in black oyster pearl.
window.BEATLE_INSTRUMENTS = (() => {
  const tuners = (xs, ys, r = 2.6) => xs.map((x) => ys.map((y) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#d9d9d9"/>`).join("")).join("");
  const strings = (xs, y1, y2) => xs.map((x) => `<line x1="${x}" y1="${y1}" x2="${x}" y2="${y2}" stroke="#eee" stroke-width=".45" opacity=".8"/>`).join("");

  // ---- Hollow-body electrics, drawn to real proportions (24.75" scale, frets placed by the 12th-root-of-2 rule).
  const NUT = 62, BRIDGE = 272, SCALE = BRIDGE - NUT, CX = 70;
  const fretY = (n) => NUT + SCALE * (1 - Math.pow(2, -n / 12));
  // Double-cutaway outline: the right half as cubic segments, mirrored for the left half.
  function body(h) {
    const m = (x) => (2 * CX - x).toFixed(1), seg = h.segs;
    let d = `M${h.start[0]} ${h.start[1]}`;
    seg.forEach(([c1, c2, p]) => (d += ` C${c1[0]} ${c1[1]} ${c2[0]} ${c2[1]} ${p[0]} ${p[1]}`));
    for (let i = seg.length - 1; i >= 0; i--) {
      const [c1, c2] = seg[i], p = i ? seg[i - 1][2] : h.start;
      d += ` C${m(c2[0])} ${c2[1]} ${m(c1[0])} ${c1[1]} ${m(p[0])} ${p[1]}`;
    }
    return d + " Z";
  }
  const fhole = (x, y, flip, paint) => {
    const k = flip ? -1 : 1, X = (dx) => (x + k * dx).toFixed(1);
    const d = `M${X(5)} ${y} C${X(-3)} ${y + 14} ${X(8)} ${y + 28} ${X(-2)} ${y + 46}`;
    const cuts = `<circle cx="${X(5)}" cy="${y}" r="2.6"/><circle cx="${X(-2)}" cy="${y + 46}" r="3"/>`;
    return (paint ? `<path d="${d}" stroke="#f4ecd8" stroke-width="5.4" fill="none" stroke-linecap="round"/><g fill="#f4ecd8"><circle cx="${X(5)}" cy="${y}" r="3.8"/><circle cx="${X(-2)}" cy="${y + 46}" r="4.2"/></g>` : "") +
      `<path d="${d}" stroke="#120700" stroke-width="3" fill="none" stroke-linecap="round"/><g fill="#120700">${cuts}</g>` +
      `<line x1="${X(-3)}" y1="${y + 23}" x2="${X(7)}" y2="${y + 23}" stroke="#120700" stroke-width="1.1"/>`;
  };
  function neck(o) {
    const w0 = 6.8, w1 = 9.2, end = fretY(o.frets);
    const halfAt = (y) => w0 + (w1 - w0) * ((y - NUT) / (end - NUT));
    let frets = "", dots = "";
    for (let n = 1; n <= o.frets; n++) {
      const y = fretY(n), h = halfAt(y);
      frets += `<line x1="${(CX - h).toFixed(1)}" y1="${y.toFixed(1)}" x2="${(CX + h).toFixed(1)}" y2="${y.toFixed(1)}" stroke="#cfcfcf" stroke-width=".7"/>`;
    }
    [3, 5, 7, 9, 12, 15, 17, 19].filter((n) => n <= o.frets).forEach((n) => {
      const y = (fretY(n - 1) + fretY(n)) / 2;
      dots += n === 12 ? `<circle cx="${CX - 3}" cy="${y}" r="1.4" fill="#eee"/><circle cx="${CX + 3}" cy="${y}" r="1.4" fill="#eee"/>` : `<circle cx="${CX}" cy="${y}" r="1.5" fill="#eee"/>`;
    });
    return `<path d="M${CX - w0} ${NUT} L${CX + w0} ${NUT} L${CX + w1} ${end} L${CX - w1} ${end} Z" fill="${o.board}" stroke="${o.binding || "none"}" stroke-width=".8"/>
      <rect x="${CX - w0}" y="${NUT - 1.6}" width="${2 * w0}" height="2.2" fill="#efe6cf"/>${frets}${dots}`;
  }
  const strings6 = (yEnd, spreadEnd) => Array.from({ length: 6 }, (_, i) => {
    const x0 = CX - 5.5 + i * 2.2, x1 = CX - spreadEnd + (i * 2 * spreadEnd) / 5;
    return `<line x1="${x0.toFixed(2)}" y1="${NUT}" x2="${x1.toFixed(2)}" y2="${yEnd}" stroke="#f2f2f2" stroke-width="${(0.75 - i * 0.07).toFixed(2)}" opacity=".85"/>`;
  }).join("");
  const sideTuners = (ys, color) => ys.map((y) => `<rect x="47" y="${y - 2}" width="9" height="4" rx="1" fill="${color}"/><ellipse cx="45.5" cy="${y}" rx="3.6" ry="2.4" fill="${color}"/>` +
    `<rect x="84" y="${y - 2}" width="9" height="4" rx="1" fill="${color}"/><ellipse cx="94.5" cy="${y}" rx="3.6" ry="2.4" fill="${color}"/>` +
    `<circle cx="62" cy="${y}" r="1.6" fill="${color}"/><circle cx="78" cy="${y}" r="1.6" fill="${color}"/>`).join("");
  const knob = (x, y, c, r = 4) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="#000" stroke-opacity=".5" stroke-width=".6"/><circle cx="${x - 1}" cy="${y - 1}" r="${r / 3}" fill="#fff" opacity=".45"/>`;

  // John: Epiphone Casino, stripped to natural wood (as on the rooftop), black dog-ear P-90s, trapeze tailpiece.
  const casinoBody = body({ start: [79.2, 194], segs: [
    [[86, 182], [98, 166], [110, 167]], [[122, 168], [129, 184], [127, 203]], [[125, 220], [119, 228], [121, 238]], [[123, 250], [136, 260], [134, 282]], [[132, 306], [104, 318], [70, 318]],
  ] });
  const dogEar = (y) => `<path d="M53 ${y + 6} L58 ${y} H82 L87 ${y + 6} L82 ${y + 12} H58 Z" fill="#141414" stroke="#000" stroke-width=".6"/><circle cx="55.5" cy="${y + 6}" r="1" fill="#bbb"/><circle cx="84.5" cy="${y + 6}" r="1" fill="#bbb"/>` +
    Array.from({ length: 6 }, (_, i) => `<circle cx="${(63 + i * 2.8).toFixed(1)}" cy="${y + 6}" r=".8" fill="#777"/>`).join("");
  const john = `<svg viewBox="0 0 140 320" role="img" aria-label="גיטרת אפיפון קזינו של ג׳ון">
    <defs>
      <linearGradient id="csW" x1="0" x2="1" y1="0" y2=".2"><stop offset="0" stop-color="#d8ae6c"/><stop offset=".5" stop-color="#f1d6a2"/><stop offset="1" stop-color="#cf9f5c"/></linearGradient>
      <radialGradient id="csH" cx="45%" cy="40%" r="60%"><stop offset="0" stop-color="#fff" stop-opacity=".28"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
    </defs>
    <path d="M57 64 L55 18 C55 10 60 6 64 4 L70 8 L76 4 C80 6 85 10 85 18 L83 64 Z" fill="#141010" stroke="#3a2a1a" stroke-width=".8"/>
    ${sideTuners([20, 34, 48], "#cfcfcf")}
    <path d="${casinoBody}" fill="url(#csW)" stroke="#f3ead2" stroke-width="2.2"/>
    ${[0, 1, 2, 3, 4].map((i) => `<path d="M${18 + i * 24} 200 C${22 + i * 24} 240 ${12 + i * 24} 280 ${20 + i * 24} 316" stroke="#a87436" stroke-width=".6" fill="none" opacity=".35"/>`).join("")}
    <path d="${casinoBody}" fill="url(#csH)"/>
    ${neck({ frets: 20, board: "#3b2314" })}
    ${fhole(36, 222, false)}${fhole(104, 222, true)}
    ${dogEar(fretY(20) + 4)}${dogEar(250)}
    <rect x="57" y="${BRIDGE - 2}" width="26" height="4" rx="1" fill="#d6d6d6" stroke="#888" stroke-width=".5"/>
    <path d="M60 286 H80 L76 314 H64 Z" fill="#d9d9d9" stroke="#888" stroke-width=".6"/><path d="M62 290 H78" stroke="#999" stroke-width=".8"/>
    ${knob(100, 266, "#e8c86a")}${knob(112, 280, "#e8c86a")}${knob(98, 288, "#e8c86a")}${knob(110, 302, "#e8c86a")}
    <circle cx="28" cy="186" r="2.4" fill="#ddd"/><line x1="28" y1="186" x2="24" y2="180" stroke="#eee" stroke-width="1.4"/>
    ${strings6(288, 6)}
  </svg>`;

  // George: Gretsch Country Gentleman, walnut stain, painted f-holes, gold Filter'Trons and Bigsby, white binding.
  const gentBody = body({ start: [79.6, 192], segs: [
    [[86, 178], [100, 160], [114, 161]], [[126, 162], [134, 182], [131, 204]], [[129, 222], [123, 230], [125, 240]], [[128, 252], [139, 262], [137, 284]], [[134, 309], [106, 319], [70, 319]],
  ] });
  const filterTron = (y) => `<rect x="54" y="${y}" width="32" height="13" rx="2.5" fill="#e2bf62" stroke="#8a6a1e" stroke-width=".7"/>` +
    [0, 1].map((r) => Array.from({ length: 6 }, (_, i) => `<circle cx="${(59 + i * 4.4).toFixed(1)}" cy="${y + 4 + r * 5}" r="1" fill="#8a6a1e"/>`).join("")).join("");
  const george = `<svg viewBox="0 0 140 320" role="img" aria-label="גיטרת גרץ׳ קאנטרי ג׳נטלמן של ג׳ורג׳">
    <defs>
      <radialGradient id="gtW" cx="50%" cy="58%" r="62%"><stop offset="0" stop-color="#8c4a1e"/><stop offset=".65" stop-color="#5a2a0d"/><stop offset="1" stop-color="#2c1205"/></radialGradient>
      <radialGradient id="gtH" cx="42%" cy="38%" r="55%"><stop offset="0" stop-color="#fff" stop-opacity=".2"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
    </defs>
    <path d="M56 64 L53 16 C53 7 60 2 70 2 C80 2 87 7 87 16 L84 64 Z" fill="#0e0b0a" stroke="#f4ecd8" stroke-width="1"/>
    <path d="M65 56 L70 48 L75 56 Z" fill="#e2bf62"/>
    ${sideTuners([18, 32, 46], "#e2bf62")}
    <path d="${gentBody}" fill="url(#gtW)" stroke="#f4ecd8" stroke-width="2.6"/>
    <path d="${gentBody}" fill="url(#gtH)"/>
    ${neck({ frets: 21, board: "#16110d", binding: "#f4ecd8" })}
    ${fhole(34, 224, false, true)}${fhole(106, 224, true, true)}
    ${filterTron(fretY(21) + 3)}${filterTron(246)}
    <rect x="56" y="${BRIDGE - 2}" width="28" height="4" rx="1" fill="#e2bf62" stroke="#8a6a1e" stroke-width=".5"/>
    <path d="M44 286 H96 C100 286 100 298 96 298 H44 C40 298 40 286 44 286 Z" fill="#e2bf62" stroke="#8a6a1e" stroke-width=".7"/>
    <rect x="50" y="289" width="40" height="6" rx="3" fill="#c9a248"/><path d="M60 298 L58 316 H82 L80 298 Z" fill="#e2bf62" stroke="#8a6a1e" stroke-width=".6"/>
    <path d="M96 290 C110 288 120 296 128 308" stroke="#e2bf62" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="129" cy="309" r="2.6" fill="#f4ecd8"/>
    ${knob(104, 262, "#e2bf62")}${knob(114, 276, "#e2bf62")}${knob(104, 290, "#e2bf62", 3.4)}${knob(116, 192, "#e2bf62", 3)}
    <circle cx="26" cy="184" r="2.4" fill="#e2bf62"/><line x1="26" y1="184" x2="22" y2="178" stroke="#e2bf62" stroke-width="1.4"/>
    <circle cx="112" cy="178" r="2.2" fill="#e2bf62"/>
    ${strings6(290, 7)}
  </svg>`;


  // Paul: Höfner 500/1 violin bass, sunburst, two pickups by the neck, control plate, wooden bridge, trapeze tailpiece.
  const violin = "M40 95 C58 95 64 105 62 118 C60 130 54 134 55 142 C56 150 70 155 68 172 C66 188 52 193 40 193 C28 193 14 188 12 172 C10 155 24 150 25 142 C26 134 20 130 18 118 C16 105 22 95 40 95 Z";
  const bassStrings = Array.from({ length: 4 }, (_, i) => {
    const x0 = CX - 4.2 + i * 2.8, x1 = CX - 5.4 + i * 3.6;
    return `<line x1="${x0.toFixed(2)}" y1="${NUT}" x2="${x1.toFixed(2)}" y2="300" stroke="#f2f2f2" stroke-width="${(1.1 - i * 0.15).toFixed(2)}" opacity=".85"/>`;
  }).join("");
  const paul = `<svg viewBox="0 0 140 320" role="img" aria-label="בס הופנר בצורת כינור של פול">
    <defs>
      <radialGradient id="hfW" cx="50%" cy="62%" r="58%"><stop offset="0" stop-color="#ffc463"/><stop offset=".5" stop-color="#cf6d1d"/><stop offset=".85" stop-color="#5a2006"/><stop offset="1" stop-color="#2a0c02"/></radialGradient>
      <radialGradient id="hfH" cx="42%" cy="40%" r="55%"><stop offset="0" stop-color="#fff" stop-opacity=".22"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
    </defs>
    <path d="M58 64 L56 14 C56 6 62 2 70 2 C78 2 84 6 84 14 L82 64 Z" fill="#1a100a" stroke="#3a2416" stroke-width=".8"/>
    ${sideTuners([20, 40], "#d8d8d8")}
    <g transform="translate(70 178) scale(1.78 1.44) translate(-40 -95)">
      <path d="${violin}" fill="url(#hfW)" stroke="#f3ead2" stroke-width="1.1"/><path d="${violin}" fill="url(#hfH)"/>
    </g>
    ${neck({ frets: 22, board: "#2a1a10" })}
    ${[214, 236].map((y) => `<rect x="56" y="${y}" width="28" height="11" rx="2" fill="#1a1a1a" stroke="#cfcfcf" stroke-width="1"/><path d="M70 ${y + 2.5} l3 3 l-3 3 l-3 -3 z" fill="#cfcfcf"/>`).join("")}
    <rect x="92" y="236" width="20" height="30" rx="3" fill="#121212" stroke="#555" stroke-width=".6"/>
    ${knob(98, 244, "#e8c86a", 2.8)}${knob(106, 244, "#e8c86a", 2.8)}
    ${[96, 102, 108].map((x) => `<rect x="${x - 1.6}" y="254" width="3.2" height="7" rx="1" fill="#e9e3d2"/>`).join("")}
    <rect x="58" y="${BRIDGE - 2}" width="24" height="4.5" rx="1" fill="#2a1408"/>
    <path d="M62 290 H78 L75 314 H65 Z" fill="#d9d9d9" stroke="#888" stroke-width=".6"/>
    ${bassStrings}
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
