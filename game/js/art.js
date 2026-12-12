// art.js — every picture in GALESEED is drawn here as inline SVG:
// the gardener, the storm-pests, and the little scene on each card.
// Flat shapes, thick outlines, bright garden colours — readable at a glance.

const OUT = 'stroke="#22333b" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"';
const eye = (x, y, r = 6) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#22333b"/><circle cx="${x + r * 0.35}" cy="${y - r * 0.35}" r="${r * 0.38}" fill="#fff"/>`;
const blush = (x, y) => `<ellipse cx="${x}" cy="${y}" rx="11" ry="6" fill="#ff9d8a" opacity=".75"/>`;

function svg(viewBox, body) {
  return `<svg viewBox="${viewBox}" role="img" aria-hidden="true">${body}</svg>`;
}

// The player: Wren, keeper of the sky garden, watering can and seed satchel.
export function playerArt() {
  return svg('0 0 220 240', `
    <ellipse cx="110" cy="228" rx="62" ry="10" fill="rgba(16,58,66,.35)"/>
    <path d="M78 226 L88 168 L104 168 L102 226 Z" fill="#5b7a8c" ${OUT}/>
    <path d="M118 226 L116 168 L132 168 L142 226 Z" fill="#5b7a8c" ${OUT}/>
    <path d="M70 226 h36 v10 H64 q-4-10 6-10Z" fill="#8a5a3b" ${OUT}/>
    <path d="M114 226 h36 q10 0 6 10 h-42Z" fill="#8a5a3b" ${OUT}/>
    <path d="M66 172 Q60 104 110 100 Q160 104 154 172 Q110 186 66 172Z" fill="#1f9d8f" ${OUT}/>
    <path d="M66 172 Q110 186 154 172 L150 146 Q110 158 70 146Z" fill="#f2b33d" ${OUT}/>
    <path d="M150 116 Q188 104 192 140 Q194 166 168 168 L152 150Z" fill="#1f9d8f" ${OUT}/>
    <path d="M168 140 l34 -18 l6 12 l-30 20Z" fill="#c98a1b" ${OUT}/>
    <circle cx="212" cy="118" r="9" fill="#7fc4e8" ${OUT}/>
    <path d="M70 116 Q40 128 44 156 Q48 176 70 168Z" fill="#1f9d8f" ${OUT}/>
    <rect x="34" y="150" width="40" height="34" rx="8" fill="#ff7a59" ${OUT}/>
    <path d="M44 150 q10-16 20 0" fill="none" ${OUT}/>
    <circle cx="54" cy="167" r="7" fill="#ffe9b8" ${OUT}/>
    <circle cx="110" cy="66" r="42" fill="#ffd9b3" ${OUT}/>
    <path d="M68 62 Q66 18 110 16 Q154 18 152 62 Q138 40 110 42 Q82 40 68 62Z" fill="#6b4226" ${OUT}/>
    <path d="M110 16 q4-16 20-18 q0 16-14 20Z" fill="#58b368" ${OUT}/>
    <path d="M104 14 q-12-12-24-8 q6 14 20 14Z" fill="#7cc98a" ${OUT}/>
    ${eye(94, 68)}${eye(126, 68)}${blush(80, 84)}${blush(140, 84)}
    <path d="M100 86 q10 8 20 0" fill="none" ${OUT}/>
    <path d="M58 44 Q110 22 162 44 L156 56 Q110 38 64 56Z" fill="#f2b33d" ${OUT}/>`);
}

const ENEMY_ART = {
  gnawer: () => svg('0 0 220 200', `
    <ellipse cx="110" cy="184" rx="70" ry="10" fill="rgba(16,58,66,.35)"/>
    <path d="M36 168 Q30 96 96 84 Q176 72 188 128 Q196 168 160 176 L60 178 Q40 178 36 168Z" fill="#7cc98a" ${OUT}/>
    <path d="M70 92 Q66 140 78 176 M118 84 Q114 136 124 177 M160 96 Q156 140 162 172" fill="none" stroke="#3e8f57" stroke-width="7"/>
    <path d="M96 84 q-6-34 22-44 q10 26-8 44Z" fill="#58b368" ${OUT}/>
    <path d="M128 80 q8-30 34-32 q2 28-20 38Z" fill="#8fd694" ${OUT}/>
    ${eye(74, 128, 8)}${blush(56, 148)}
    <path d="M44 152 q22 14 46 4" fill="none" ${OUT}/>
    <path d="M58 160 l4 12 l8-10 M78 162 l4 12 l8-11" fill="#fff" ${OUT}/>
    <path d="M180 120 q26-8 30 12 q-16 12-32 2Z" fill="#58b368" ${OUT}/>`),
  imp: () => svg('0 0 220 220', `
    <ellipse cx="110" cy="204" rx="54" ry="9" fill="rgba(16,58,66,.35)"/>
    <path d="M110 196 Q66 160 74 108 Q80 62 118 52 Q164 44 168 96 Q172 150 138 178 Q122 196 110 196Z" fill="#bfe9f2" ${OUT}/>
    <path d="M84 150 q26 16 56 2 M88 118 q24 12 48 0" fill="none" stroke="#7fc4e8" stroke-width="7" stroke-linecap="round"/>
    <path d="M74 104 Q34 96 30 66 Q62 62 80 86Z" fill="#8fd0e8" ${OUT}/>
    <path d="M166 100 Q204 88 206 58 Q176 58 160 82Z" fill="#8fd0e8" ${OUT}/>
    <path d="M96 54 q-4-30 18-40 q8 24-6 40Z" fill="#e8f7fb" ${OUT}/>
    ${eye(100, 104, 7)}${eye(132, 104, 7)}${blush(88, 122)}${blush(146, 122)}
    <path d="M104 126 q12 10 24-2" fill="none" ${OUT}/>
    <path d="M112 134 l3 10 l7-9" fill="#fff" ${OUT}/>`),
  beetle: () => svg('0 0 240 200', `
    <ellipse cx="120" cy="184" rx="82" ry="10" fill="rgba(16,58,66,.35)"/>
    <path d="M52 176 l-14 10 M84 180 l-8 12 M156 180 l8 12 M188 176 l14 10" ${OUT} fill="none"/>
    <path d="M40 160 Q36 76 120 66 Q204 76 200 160 Q120 182 40 160Z" fill="#4a7a5b" ${OUT}/>
    <path d="M120 66 L120 172" stroke="#2e5240" stroke-width="7"/>
    <path d="M64 92 l-16-26 M96 76 L88 44 M144 76 l8-32 M176 92 l16-26" ${OUT} fill="none"/>
    <path d="M48 66 l-8-4 l10-8 M88 44 l-6-10 l14-2 M152 44 l6-10 l-14-2 M192 66 l8-4 l-10-8" fill="#7cc98a" ${OUT}/>
    <circle cx="120" cy="140" r="34" fill="#6fae7f" ${OUT}/>
    ${eye(106, 134, 7)}${eye(134, 134, 7)}
    <path d="M104 156 q16 8 32 0" fill="none" ${OUT}/>
    <path d="M112 162 l3 10 l7-9 M126 162 l3 10 l7-9" fill="#fff" ${OUT}/>
    <circle cx="78" cy="112" r="9" fill="#f2b33d" ${OUT}/><circle cx="162" cy="112" r="9" fill="#f2b33d" ${OUT}/>`),
  puffer: () => svg('0 0 220 220', `
    <ellipse cx="110" cy="204" rx="58" ry="9" fill="rgba(16,58,66,.35)"/>
    <path d="M86 204 L92 140 L128 140 L134 204Z" fill="#fdf0d2" ${OUT}/>
    <path d="M22 138 Q26 52 110 46 Q194 52 198 138 Q150 158 110 154 Q70 158 22 138Z" fill="#c44d7d" ${OUT}/>
    <circle cx="66" cy="92" r="14" fill="#ffe3ec"/><circle cx="128" cy="76" r="17" fill="#ffe3ec"/>
    <circle cx="162" cy="112" r="11" fill="#ffe3ec"/><circle cx="96" cy="118" r="9" fill="#ffe3ec"/>
    ${eye(96, 176, 6)}${eye(124, 176, 6)}${blush(82, 190)}${blush(138, 190)}
    <ellipse cx="110" cy="192" rx="7" ry="9" fill="#8a3a5c" ${OUT}/>
    <circle cx="40" cy="40" r="6" fill="#f2d16b"/><circle cx="180" cy="30" r="7" fill="#f2d16b"/>
    <circle cx="196" cy="70" r="5" fill="#f2d16b"/><circle cx="24" cy="84" r="5" fill="#f2d16b"/>`),
  wraith: () => svg('0 0 220 230', `
    <ellipse cx="110" cy="214" rx="56" ry="9" fill="rgba(16,58,66,.35)"/>
    <path d="M56 200 Q44 110 62 66 Q78 26 116 24 Q160 28 168 76 Q176 130 164 200 L146 178 L128 202 L110 178 L92 202 L74 178Z" fill="#5b7fa6" ${OUT}/>
    <path d="M62 66 Q78 26 116 24 Q150 27 162 60 Q128 44 96 52 Q72 58 62 66Z" fill="#3d5a7a" ${OUT}/>
    <path d="M52 120 Q20 112 16 84 Q44 84 58 104Z" fill="#7fa3c4" ${OUT}/>
    <path d="M168 118 Q200 108 204 80 Q176 82 162 102Z" fill="#7fa3c4" ${OUT}/>
    ${eye(94, 92, 8)}${eye(130, 92, 8)}
    <ellipse cx="112" cy="122" rx="10" ry="14" fill="#22333b"/>
    <path d="M84 150 q6 14 0 24 M112 156 q6 14 0 24 M140 150 q6 14 0 24" fill="none" stroke="#bfe3ff" stroke-width="6" stroke-linecap="round"/>
    <path d="M40 40 q4 12 0 20 M182 34 q4 12 0 20" fill="none" stroke="#bfe3ff" stroke-width="6" stroke-linecap="round"/>`),
  moth: () => svg('0 0 240 210', `
    <ellipse cx="120" cy="194" rx="60" ry="9" fill="rgba(16,58,66,.35)"/>
    <path d="M104 96 Q30 40 18 84 Q12 128 92 128Z" fill="#f2a65a" ${OUT}/>
    <path d="M136 96 Q210 40 222 84 Q228 128 148 128Z" fill="#f2a65a" ${OUT}/>
    <path d="M98 128 Q44 128 44 162 Q70 186 104 156Z" fill="#e0522f" ${OUT}/>
    <path d="M142 128 Q196 128 196 162 Q170 186 136 156Z" fill="#e0522f" ${OUT}/>
    <circle cx="58" cy="92" r="13" fill="#ffe9b8" ${OUT}/><circle cx="182" cy="92" r="13" fill="#ffe9b8" ${OUT}/>
    <ellipse cx="120" cy="130" rx="30" ry="52" fill="#8a5a3b" ${OUT}/>
    <path d="M96 116 q24 10 48 0 M94 142 q26 10 52 0" fill="none" stroke="#6b4226" stroke-width="6"/>
    <circle cx="120" cy="72" r="26" fill="#a9744f" ${OUT}/>
    <path d="M106 52 Q92 26 70 24 M134 52 Q148 26 170 24" fill="none" ${OUT}/>
    <circle cx="70" cy="24" r="7" fill="#f2b33d" ${OUT}/><circle cx="170" cy="24" r="7" fill="#f2b33d" ${OUT}/>
    ${eye(110, 70, 6)}${eye(130, 70, 6)}
    <path d="M112 86 q8 6 16 0" fill="none" ${OUT}/>`),
  wolf: () => svg('0 0 250 210', `
    <ellipse cx="125" cy="194" rx="84" ry="10" fill="rgba(16,58,66,.35)"/>
    <path d="M196 120 Q238 104 236 66 Q214 84 196 92Z" fill="#3e6b4f" ${OUT}/>
    <path d="M56 186 L66 128 L86 128 L88 186Z M160 186 L164 128 L184 128 L192 186Z" fill="#4a7a5b" ${OUT}/>
    <path d="M44 140 Q40 82 118 76 Q196 80 202 126 Q204 156 168 160 L78 160 Q48 158 44 140Z" fill="#5d9470" ${OUT}/>
    <path d="M70 84 l-8-24 l22 12 M112 78 l-2-26 l20 16 M156 82 l8-24 l16 20" fill="#3e6b4f" ${OUT}/>
    <path d="M52 96 Q14 88 12 118 Q16 148 56 146 Q76 140 74 118 Q72 100 52 96Z" fill="#6fae7f" ${OUT}/>
    <path d="M14 118 q-8 16 8 22 l34 2 q6-14-6-22Z" fill="#8fd694" ${OUT}/>
    <circle cx="20" cy="128" r="7" fill="#22333b"/>
    ${eye(56, 108, 7)}
    <path d="M30 142 l4 12 l8-10 M48 144 l4 12 l8-11" fill="#fff" ${OUT}/>
    <path d="M84 104 q30 12 66 2" fill="none" stroke="#3e6b4f" stroke-width="7" stroke-linecap="round"/>`),
  golem: () => svg('0 0 230 240', `
    <ellipse cx="115" cy="226" rx="74" ry="10" fill="rgba(16,58,66,.35)"/>
    <path d="M62 224 L70 164 L98 164 L100 224Z M132 224 L134 164 L162 164 L170 224Z" fill="#8a97a3" ${OUT}/>
    <path d="M48 168 Q42 92 115 86 Q188 92 182 168 Q115 184 48 168Z" fill="#a7b6c2" ${OUT}/>
    <path d="M52 108 Q16 118 20 156 Q24 184 52 178Z M178 108 Q214 118 210 156 Q206 184 178 178Z" fill="#8a97a3" ${OUT}/>
    <circle cx="36" cy="178" r="17" fill="#a7b6c2" ${OUT}/><circle cx="194" cy="178" r="17" fill="#a7b6c2" ${OUT}/>
    <path d="M70 92 Q76 56 115 54 Q154 56 160 92 Q115 104 70 92Z" fill="#7cc98a" ${OUT}/>
    <rect x="82" y="60" width="66" height="52" rx="14" fill="#c3d2dd" ${OUT}/>
    ${eye(102, 84, 6)}${eye(128, 84, 6)}
    <path d="M102 100 h26" ${OUT}/>
    <path d="M115 54 q2-20 18-26 q2 18-12 26Z" fill="#58b368" ${OUT}/>
    <circle cx="115" cy="138" r="15" fill="#f2b33d" ${OUT}/>
    <path d="M64 128 l18 10 M166 128 l-18 10" stroke="#7d8f9c" stroke-width="6" stroke-linecap="round"/>`),
  roc: () => svg('0 0 260 230', `
    <ellipse cx="130" cy="214" rx="70" ry="10" fill="rgba(16,58,66,.35)"/>
    <path d="M104 110 Q24 60 8 22 Q70 26 112 74Z" fill="#5b7fa6" ${OUT}/>
    <path d="M156 110 Q236 60 252 22 Q190 26 148 74Z" fill="#5b7fa6" ${OUT}/>
    <path d="M96 140 Q40 150 30 190 Q76 188 104 162Z" fill="#7fa3c4" ${OUT}/>
    <path d="M164 140 Q220 150 230 190 Q184 188 156 162Z" fill="#7fa3c4" ${OUT}/>
    <ellipse cx="130" cy="140" rx="46" ry="58" fill="#8fb6d4" ${OUT}/>
    <path d="M98 128 q32 16 64 0 M96 156 q34 16 68 0" fill="none" stroke="#5b7fa6" stroke-width="7"/>
    <circle cx="130" cy="76" r="34" fill="#bfe3ff" ${OUT}/>
    <path d="M112 48 q-6-26 12-38 q10 20-2 36 M132 44 q4-26 24-32 q2 22-14 34" fill="#f2b33d" ${OUT}/>
    <path d="M112 88 L130 116 L148 88 Q130 78 112 88Z" fill="#f2b33d" ${OUT}/>
    ${eye(114, 72, 7)}${eye(146, 72, 7)}
    <path d="M112 196 l-6 16 M130 200 v16 M148 196 l6 16" ${OUT} fill="none"/>`),
  elder: () => svg('0 0 240 250', `
    <ellipse cx="120" cy="236" rx="80" ry="10" fill="rgba(16,58,66,.35)"/>
    <path d="M84 236 Q92 170 96 130 L144 130 Q148 170 156 236 L132 220 L120 238 L106 220Z" fill="#6b4226" ${OUT}/>
    <path d="M96 150 Q40 140 26 96 Q64 92 96 120Z M144 150 Q200 140 214 96 Q176 92 144 120Z" fill="#6b4226" ${OUT}/>
    <circle cx="120" cy="86" r="62" fill="#3e8f57" ${OUT}/>
    <circle cx="72" cy="104" r="34" fill="#58b368" ${OUT}/><circle cx="168" cy="104" r="34" fill="#58b368" ${OUT}/>
    <circle cx="120" cy="52" r="38" fill="#7cc98a" ${OUT}/>
    <rect x="92" y="92" width="56" height="58" rx="16" fill="#8a5a3b" ${OUT}/>
    ${eye(108, 116, 6)}${eye(132, 116, 6)}
    <path d="M104 138 q16 10 32 0" fill="none" ${OUT}/>
    <path d="M112 144 l3 10 l7-9 M126 144 l3 10 l7-9" fill="#fff" ${OUT}/>
    <circle cx="66" cy="66" r="9" fill="#ff7a59" ${OUT}/><circle cx="176" cy="58" r="9" fill="#ff7a59" ${OUT}/>
    <circle cx="150" cy="34" r="8" fill="#f2b33d" ${OUT}/><circle cx="88" cy="30" r="8" fill="#f2b33d" ${OUT}/>`),
  gale: () => svg('0 0 260 270', `
    <ellipse cx="130" cy="254" rx="76" ry="11" fill="rgba(16,58,66,.4)"/>
    <path d="M130 250 Q84 214 92 168 Q98 128 74 104 Q52 78 76 48 Q104 14 152 26 Q206 40 202 92 Q198 136 170 158 Q146 178 156 212 Q162 238 130 250Z" fill="#4a6a8a" ${OUT}/>
    <path d="M92 168 Q130 190 170 158 M74 104 Q118 128 202 92 M96 56 Q140 76 190 52" fill="none" stroke="#bfe3ff" stroke-width="9" stroke-linecap="round"/>
    <path d="M60 130 Q16 122 10 92 Q44 92 64 112Z M202 124 Q246 114 250 84 Q218 86 198 106Z" fill="#7fa3c4" ${OUT}/>
    <circle cx="104" cy="92" r="13" fill="#ffd9c9" ${OUT}/><circle cx="158" cy="92" r="13" fill="#ffd9c9" ${OUT}/>
    <circle cx="104" cy="94" r="6" fill="#e0522f"/><circle cx="158" cy="94" r="6" fill="#e0522f"/>
    <path d="M84 66 l34 12 M178 66 l-34 12" ${OUT} fill="none"/>
    <path d="M104 138 Q131 156 158 138 L148 162 L131 148 L114 162Z" fill="#22333b" ${OUT}/>
    <path d="M112 144 l4 12 l8-10 M138 144 l4 12 l8-10" fill="#fff"/>
    <path d="M40 200 q30-14 52 0 M170 206 q30-14 52 0" fill="none" stroke="#8fd694" stroke-width="7" stroke-linecap="round"/>`),
};

export function enemyArt(artId) {
  return (ENEMY_ART[artId] || ENEMY_ART.gnawer)();
}

// Little scene painted on each card, keyed by the card's icon name.
const CARD_SCENES = {
  gust: ['#bfe9f2', '<path d="M18 44 q34-20 62-6 M14 66 q40-22 78-8 M30 88 q30-14 54-6" fill="none" stroke="#1f9d8f" stroke-width="8" stroke-linecap="round"/><path d="M84 30 q14 4 12 16 q-14 0-16-12Z" fill="#58b368"/>'],
  briar: ['#d8f0dc', '<path d="M60 96 Q54 50 60 16 M60 60 Q34 52 26 30 M60 48 Q86 40 94 18" fill="none" stroke="#3e8f57" stroke-width="8" stroke-linecap="round"/><path d="M38 44 l-12-4 l8 12 M82 34 l12-6 l-6 14 M60 34 l-4-14 l14 8" fill="#58b368"/>'],
  seed: ['#ffe9b8', '<circle cx="60" cy="62" r="26" fill="#8a5a3b"/><path d="M60 40 q2-24 22-30 q4 22-14 32Z" fill="#58b368"/><path d="M30 30 l-8-10 M92 26 l10-8 M60 14 V2" stroke="#f2b33d" stroke-width="7" stroke-linecap="round"/>'],
  thorn: ['#ffd9c9', '<path d="M26 92 Q56 44 96 20 L88 52 Q60 78 40 96Z" fill="#3e8f57"/><path d="M52 62 l-16-2 l10 12 M72 42 l-14-6 l6 14" fill="#58b368"/>'],
  petal: ['#ffe3ec', '<ellipse cx="42" cy="44" rx="17" ry="26" fill="#f2a7c3" transform="rotate(-24 42 44)"/><ellipse cx="78" cy="40" rx="17" ry="26" fill="#ff7a9d" transform="rotate(20 78 40)"/><ellipse cx="60" cy="74" rx="17" ry="24" fill="#f2c4d8"/>'],
  vine: ['#d8f0dc', '<path d="M16 92 Q44 30 72 62 Q94 86 104 34" fill="none" stroke="#3e8f57" stroke-width="9" stroke-linecap="round"/><path d="M44 48 q-18-14-30-4 q10 16 28 12Z" fill="#58b368"/><path d="M84 66 q16-16 30-8 q-8 18-28 16Z" fill="#7cc98a"/>'],
  dew: ['#d6f0fa', '<path d="M60 12 Q88 48 88 68 a28 26 0 1 1-56 0 Q32 48 60 12Z" fill="#7fc4e8"/><ellipse cx="48" cy="66" rx="8" ry="13" fill="#e8f7fb"/>'],
  canopy: ['#d8f0dc', '<circle cx="60" cy="46" r="32" fill="#58b368"/><circle cx="34" cy="60" r="20" fill="#7cc98a"/><circle cx="86" cy="60" r="20" fill="#3e8f57"/><path d="M60 70 v28" stroke="#6b4226" stroke-width="9" stroke-linecap="round"/>'],
  root: ['#efe2cc', '<path d="M60 14 v34 M60 48 Q40 62 30 94 M60 48 Q60 74 58 98 M60 48 Q82 62 92 94" fill="none" stroke="#8a5a3b" stroke-width="9" stroke-linecap="round"/><path d="M60 14 q-16-12-28-6 q8 14 24 12Z" fill="#58b368"/>'],
  pollen: ['#fff3c4', '<circle cx="60" cy="58" r="17" fill="#f2b33d"/><circle cx="30" cy="34" r="7" fill="#f2d16b"/><circle cx="92" cy="30" r="8" fill="#f2d16b"/><circle cx="24" cy="76" r="6" fill="#f2d16b"/><circle cx="96" cy="80" r="7" fill="#f2d16b"/><circle cx="60" cy="20" r="6" fill="#f2d16b"/>'],
  rain: ['#d6f0fa', '<ellipse cx="60" cy="36" rx="36" ry="20" fill="#bfe3ff"/><path d="M36 64 l-6 18 M60 68 l-6 18 M84 64 l-6 18" stroke="#3d8fc4" stroke-width="8" stroke-linecap="round"/>'],
  compost: ['#efe2cc', '<path d="M24 78 h72 l-8 20 H32Z" fill="#8a5a3b"/><path d="M40 78 q4-26 22-30 q0 24-14 30 M66 78 q10-22 28-22 q-4 20-20 24" fill="#58b368"/>'],
  sun: ['#fff3c4', '<circle cx="60" cy="56" r="24" fill="#f2b33d"/><path d="M60 10 v14 M60 88 v14 M14 56 h14 M92 56 h14 M28 24 l10 10 M82 78 l10 10 M92 24 L82 34 M38 78 L28 88" stroke="#e08a1b" stroke-width="8" stroke-linecap="round"/>'],
  cyclone: ['#d6f0fa', '<path d="M28 26 h64 M20 48 h80 M34 70 h52 M48 90 h28" stroke="#5b7fa6" stroke-width="10" stroke-linecap="round"/>'],
  storm: ['#e4d7f7', '<ellipse cx="58" cy="34" rx="36" ry="20" fill="#8a5fc0"/><path d="M62 48 L44 84 h16 L50 108 L82 66 H64 L76 48Z" fill="#f2b33d"/>'],
  moon: ['#e8e4f7', '<path d="M78 14 a44 44 0 1 0 28 70 a36 36 0 0 1-28-70Z" fill="#f2d16b"/><circle cx="34" cy="30" r="5" fill="#8a5fc0"/><circle cx="96" cy="24" r="4" fill="#8a5fc0"/>'],
  bark: ['#efe2cc', '<rect x="34" y="14" width="52" height="86" rx="12" fill="#8a5a3b"/><path d="M50 24 q-6 30 2 66 M70 24 q6 30-2 66" fill="none" stroke="#6b4226" stroke-width="7"/><path d="M60 14 q2-12 14-14 q0 12-10 16Z" fill="#58b368"/>'],
  tailwind: ['#bfe9f2', '<path d="M14 40 q44-24 84-10 M20 68 q40-20 76-8" fill="none" stroke="#1f9d8f" stroke-width="9" stroke-linecap="round"/><path d="M96 22 l14 10 l-16 6Z" fill="#ff7a59"/>'],
  mirror: ['#d6f0fa', '<ellipse cx="60" cy="52" rx="32" ry="40" fill="#bfe9f2"/><ellipse cx="48" cy="40" rx="11" ry="20" fill="#ffffff" opacity=".8"/><path d="M60 92 v12" stroke="#c98a1b" stroke-width="9" stroke-linecap="round"/>'],
  sap: ['#fff3c4', '<path d="M60 12 Q90 50 90 70 a30 27 0 1 1-60 0 Q30 50 60 12Z" fill="#f2b33d"/><ellipse cx="47" cy="68" rx="8" ry="14" fill="#ffe9b8"/>'],
  photo: ['#d8f0dc', '<path d="M60 100 V52 M60 52 Q30 52 22 22 Q54 20 60 44 Q66 20 98 22 Q90 52 60 52Z" fill="#58b368"/><circle cx="60" cy="52" r="7" fill="#f2b33d"/>'],
  coat: ['#d8f0dc', '<path d="M38 22 L60 12 L82 22 L90 56 L78 60 L80 100 H40 L42 60 L30 56Z" fill="#3e8f57"/><path d="M46 44 l-12-4 l8 12 M74 44 l12-4 l-8 12 M60 66 l-4-14 l14 8" fill="#7cc98a"/>'],
  heart: ['#ffd9c9', '<path d="M60 98 Q16 66 24 36 Q30 14 52 20 Q60 24 60 32 Q60 24 68 20 Q90 14 96 36 Q104 66 60 98Z" fill="#e0522f"/><path d="M60 30 L50 54 h12 L54 78 L76 46 H62 L70 30Z" fill="#f2b33d"/>'],
  spring: ['#d8f0dc', '<path d="M20 84 q20-16 40 0 q20 16 40 0 V102 H20Z" fill="#7fc4e8"/><path d="M60 84 q-2-34 18-48 M60 84 q-16-26-36-30" fill="none" stroke="#58b368" stroke-width="8" stroke-linecap="round"/><circle cx="82" cy="32" r="11" fill="#ff7a9d"/>'],
  skyfall: ['#e4d7f7', '<path d="M72 8 L92 44 L66 96 L52 88 L66 40Z" fill="#c3d2dd"/><path d="M52 88 L40 108 L62 100Z" fill="#f2b33d"/><path d="M30 30 l-12 22 M48 18 L38 42" stroke="#8a5fc0" stroke-width="7" stroke-linecap="round"/>'],
  petals: ['#ffe3ec', '<ellipse cx="34" cy="36" rx="14" ry="22" fill="#f2a7c3" transform="rotate(-30 34 36)"/><ellipse cx="86" cy="32" rx="14" ry="22" fill="#ff7a9d" transform="rotate(28 86 32)"/><ellipse cx="60" cy="58" rx="15" ry="23" fill="#f2c4d8"/><ellipse cx="38" cy="84" rx="13" ry="19" fill="#ff9db8" transform="rotate(-16 38 84)"/><ellipse cx="84" cy="84" rx="13" ry="19" fill="#f2a7c3" transform="rotate(16 84 84)"/>'],
  worldtree: ['#d8f0dc', '<circle cx="60" cy="38" r="30" fill="#3e8f57"/><path d="M60 60 v22 M60 82 Q42 90 34 104 M60 82 q0 14-2 22 M60 82 Q78 90 86 104" fill="none" stroke="#6b4226" stroke-width="9" stroke-linecap="round"/><circle cx="44" cy="30" r="6" fill="#f2b33d"/><circle cx="76" cy="44" r="6" fill="#ff7a59"/>'],
  bloom: ['#e8f0d8', '<circle cx="60" cy="56" r="15" fill="#5da33a"/><ellipse cx="60" cy="26" rx="13" ry="19" fill="#8a5fc0"/><ellipse cx="32" cy="46" rx="13" ry="19" fill="#a87fd4" transform="rotate(-58 32 46)"/><ellipse cx="88" cy="46" rx="13" ry="19" fill="#a87fd4" transform="rotate(58 88 46)"/><ellipse cx="42" cy="82" rx="13" ry="18" fill="#8a5fc0" transform="rotate(-128 42 82)"/><ellipse cx="78" cy="82" rx="13" ry="18" fill="#8a5fc0" transform="rotate(128 78 82)"/>'],
  gale: ['#d6e4f2', '<path d="M24 34 q40-22 72-8 M16 60 q46-24 88-10 M34 86 q34-16 62-8" fill="none" stroke="#4a6a8a" stroke-width="10" stroke-linecap="round"/><path d="M92 16 l16 12 l-18 6Z" fill="#e0522f"/>'],
  everbloom: ['#ffe3ec', '<circle cx="60" cy="50" r="14" fill="#f2b33d"/><ellipse cx="60" cy="22" rx="12" ry="17" fill="#ff7a9d"/><ellipse cx="34" cy="42" rx="12" ry="17" fill="#f2a7c3" transform="rotate(-58 34 42)"/><ellipse cx="86" cy="42" rx="12" ry="17" fill="#f2a7c3" transform="rotate(58 86 42)"/><path d="M60 66 v36 M60 84 Q42 80 34 64 M60 90 Q78 86 86 70" fill="none" stroke="#3e8f57" stroke-width="8" stroke-linecap="round"/>'],
};

export function cardArt(icon) {
  const [bg, body] = CARD_SCENES[icon] || CARD_SCENES.gust;
  return svg('0 0 120 112', `<rect width="120" height="112" fill="${bg}"/>${body}`);
}

export const NODE_ICONS = {
  battle: '⚔️', elite: '👹', event: '❓', rest: '🔥',
  shop: '🛒', treasure: '🎁', boss: '🌪️',
};
export const NODE_LABELS = {
  battle: 'Battle', elite: 'Elite', event: 'Event', rest: 'Rest',
  shop: 'Shop', treasure: 'Treasure', boss: 'The Withering Gale',
};
