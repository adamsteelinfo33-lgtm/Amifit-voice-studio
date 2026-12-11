/* Amifit voice Studio — original virtual singers (formant synthesis with glottal source, vibrato, jitter, breath,
   consonants, vowel glides, Persian tahrir ornament). No recordings or imitation of real singers. */
'use strict';
/* Formant tables (F1–F5 Hz, gains) per voice type, after classic measurements of sung vowels */
const FORMANTS = {
  soprano: { a: [800, 1150, 2900, 3900, 4950], e: [350, 2000, 2800, 3600, 4950], i: [270, 2140, 2950, 3900, 4950], o: [450, 800, 2830, 3800, 4950], u: [325, 700, 2700, 3800, 4950] },
  alto: { a: [800, 1150, 2800, 3500, 4950], e: [400, 1600, 2700, 3300, 4950], i: [350, 1700, 2700, 3700, 4950], o: [450, 800, 2830, 3500, 4950], u: [325, 700, 2530, 3500, 4950] },
  tenor: { a: [650, 1080, 2650, 2900, 3250], e: [400, 1700, 2600, 3200, 3580], i: [290, 1870, 2800, 3250, 3540], o: [400, 800, 2600, 2800, 3000], u: [350, 600, 2700, 2900, 3300] },
  bass: { a: [600, 1040, 2250, 2450, 2750], e: [400, 1620, 2400, 2800, 3100], i: [250, 1750, 2600, 3050, 3340], o: [400, 750, 2400, 2600, 2900], u: [350, 600, 2400, 2675, 2950] },
};
const FGAIN = [1, 0.5, 0.28, 0.2, 0.08], FBW = [80, 90, 120, 130, 140];
const SINGERS = {
  aria: { fa: 'آریا · سوپرانو', en: 'Aria · soprano', type: 'soprano', base: 69, tilt: 1.35, vib: 5.6, vd: 32, breath: 0.08 },
  sima: { fa: 'سیما · آلتو', en: 'Sima · alto', type: 'alto', base: 62, tilt: 1.5, vib: 5.2, vd: 26, breath: 0.12 },
  kian: { fa: 'کیان · تنور', en: 'Kian · tenor', type: 'tenor', base: 57, tilt: 1.3, vib: 5.4, vd: 24, breath: 0.07 },
  bardia: { fa: 'بردیا · باریتون', en: 'Bardia · baritone', type: 'bass', base: 50, tilt: 1.55, vib: 5, vd: 20, breath: 0.06 },
  nava: { fa: 'نوا · آواز ایرانی', en: 'Nava · Persian vocalist', type: 'alto', base: 64, tilt: 1.25, vib: 6, vd: 28, breath: 0.09, tahrir: true },
  soul: { fa: 'رها · سول نفس‌دار', en: 'Raha · breathy soul', type: 'alto', base: 60, tilt: 1.8, vib: 4.6, vd: 18, breath: 0.3 },
  choir: { fa: 'گروه کُر', en: 'Choir ensemble', type: 'tenor', base: 60, tilt: 1.45, vib: 5.2, vd: 22, breath: 0.08, choir: true },
};
const _glottal = new WeakMap();
function glottalWave(c, tilt) {
  let m = _glottal.get(c); if (!m) { m = {}; _glottal.set(c, m); }
  const k = tilt.toFixed(2); if (m[k]) return m[k];
  const n = 48, re = new Float32Array(n), im = new Float32Array(n);
  for (let i = 1; i < n; i++) im[i] = Math.pow(i, -tilt) * (i % 2 ? 1 : 0.85);
  return (m[k] = c.createPeriodicWave(re, im));
}
/* One sung note/phrase. syl = [{c: consonant, v: vowel, d: seconds, n: semitone offset}], orn = 'tahrir' */
function singPhrase(c, d, t, baseMidi, vel, singerId, syl, opt = {}) {
  const S = SINGERS[singerId] || SINGERS.aria, FT = FORMANTS[S.type];
  const total = syl.reduce((a, s) => a + s.d, 0), end = t + total + 0.35;
  const voices = S.choir ? [[-9, -0.6], [0, 0], [8, 0.6], [-4, 0.3]] : [[0, 0]];
  const out = G(c, 0); out.connect(d);
  out.gain.setValueAtTime(0.0001, t); out.gain.linearRampToValueAtTime(vel * (S.choir ? 0.35 : 0.6), t + 0.06);
  out.gain.setValueAtTime(vel * (S.choir ? 0.35 : 0.6), t + total - 0.04); out.gain.exponentialRampToValueAtTime(0.0001, t + total + 0.3);
  voices.forEach(([det, pan]) => {
    const src = c.createOscillator(); src.setPeriodicWave(glottalWave(c, S.tilt));
    const f0 = mtof(baseMidi), fq = src.frequency; let tt = t;
    fq.setValueAtTime(mtof(baseMidi + (syl[0].n || 0)) * 0.97, t);
    syl.forEach((s, i) => {
      const f = mtof(baseMidi + (s.n || 0));
      if (i === 0) fq.exponentialRampToValueAtTime(f, t + 0.07); else fq.setTargetAtTime(f, tt, 0.025);
      if (opt.tahrir || (S.tahrir && s.orn)) { // Persian tahrir: fast yodel-like breaks between the note and the one above
        for (let k = 0; k < Math.floor(s.d * 8); k++) { const at = tt + 0.08 + k / 8; if (at > tt + s.d - 0.05) break; fq.setValueAtTime(f * (k % 2 ? 1 : 1.122), at); }
      }
      tt += s.d;
    });
    src.detune.value = det;
    const vg = G(c, 0); const vo = O(c, 'sine', S.vib + det * 0.01); vo.connect(vg); vg.connect(src.detune);
    vg.gain.setValueAtTime(0, t); vg.gain.linearRampToValueAtTime(S.vd, t + Math.min(0.5, total * 0.5));
    const jo = O(c, 'sine', 0.9 + Math.random() * 0.6), jg = G(c, 6); jo.connect(jg); jg.connect(src.detune);
    const pn = c.createStereoPanner(); pn.pan.value = pan; const mixIn = G(c, 1);
    src.connect(mixIn);
    const breath = N(c), bg = G(c, S.breath); chain(breath, F(c, 'highpass', 900), bg, mixIn);
    // formant bank with vowel glides
    for (let k = 0; k < 5; k++) {
      const bp = F(c, 'bandpass', FT[syl[0].v || 'a'][k], FT[syl[0].v || 'a'][k] / FBW[k]), g = G(c, FGAIN[k] * (k === 0 ? 1.2 : 1));
      let at = t; syl.forEach(s => { const fr = FT[s.v || 'a'][k]; bp.frequency.setTargetAtTime(fr, at, 0.035); at += s.d; });
      chain(mixIn, bp, g, pn);
    }
    pn.connect(out);
    run([src, vo, jo, breath], t, end);
  });
  // consonants
  let at = t;
  syl.forEach(s => {
    const cs = s.c;
    if (cs === 'h') { const n = N(c), bp = F(c, 'bandpass', 1500, 0.6), g = G(c, 0); chain(n, bp, g, d); g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(vel * 0.12, at + 0.03); g.gain.linearRampToValueAtTime(0, at + 0.09); run([n], at, at + 0.1); }
    if (cs === 's' || cs === 'sh') { const n = N(c), hp = F(c, 'bandpass', cs === 's' ? 7000 : 3500, 1.2), g = G(c, 0); chain(n, hp, g, d); g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(vel * 0.18, at + 0.04); g.gain.linearRampToValueAtTime(0, at + 0.11); run([n], at, at + 0.12); }
    if (cs === 't' || cs === 'k' || cs === 'd') { const n = N(c), bp = F(c, 'bandpass', cs === 'k' ? 2200 : 4500, 1.5), g = G(c, 0); chain(n, bp, g, d); run([n], at, perc(g.gain, at, vel * 0.3, 0.025)); }
    if (cs === 'm' || cs === 'n' || cs === 'l') { const o = O(c, 'sine', mtof(baseMidi + (s.n || 0))), lp = F(c, 'lowpass', cs === 'l' ? 900 : 350), g = G(c, 0); chain(o, lp, g, d); g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(vel * 0.2, at + 0.03); g.gain.linearRampToValueAtTime(0, at + 0.1); run([o], at, at + 0.12); }
    at += s.d;
  });
}
/* Phrase library (original syllables, no lyrics from existing songs) */
const PHRASE_LIB = {
  aah: { fa: 'آآه کشیده', en: 'Sustained “aah”', s: [{ v: 'a', d: 1.6 }] },
  ooh: { fa: 'اووه نرم', en: 'Soft “ooh”', s: [{ v: 'u', d: 1.6 }] },
  hey: { fa: 'هِی!', en: '“Hey!” shout', s: [{ c: 'h', v: 'e', d: 0.35, n: 2 }] },
  yeah: { fa: 'یِه‌آ', en: '“Yeah”', s: [{ v: 'i', d: 0.08, n: 2 }, { v: 'e', d: 0.18, n: 2 }, { v: 'a', d: 0.4, n: 0 }] },
  ohoh: { fa: 'اُ-اُه', en: '“Oh-oh”', s: [{ v: 'o', d: 0.35, n: 0 }, { c: 'h', v: 'o', d: 0.5, n: -2 }] },
  run: { fa: 'ملیسما بالارونده', en: 'Rising melisma run', s: [0, 2, 3, 5, 7, 5, 7].map((n, i) => ({ v: 'a', d: i === 6 ? 0.7 : 0.14, n })) },
  hum: { fa: 'زمزمه «مم»', en: 'Hum “mmm”', s: [{ c: 'm', v: 'u', d: 1.4 }] },
  lala: { fa: 'لا-لا-لا', en: '“La-la-la”', s: [0, 2, 4, 2].map(n => ({ c: 'l', v: 'a', d: 0.28, n })) },
  tahrir: { fa: 'تحریر ایرانی', en: 'Persian tahrir', s: [{ v: 'a', d: 0.4, n: 0 }, { v: 'a', d: 1.0, n: 0, orn: true }, { v: 'a', d: 0.5, n: -2 }], tahrir: true },
  amandaman: { fa: 'امان امان', en: '“Aman aman” call', s: [{ v: 'a', d: 0.2, n: 0 }, { c: 'm', v: 'a', d: 0.3, n: 1 }, { c: 'n', v: 'a', d: 0.25, n: 0 }, { v: 'a', d: 0.2, n: 0 }, { c: 'm', v: 'a', d: 0.3, n: -1 }, { c: 'n', v: 'a', d: 0.6, n: -2 }] },
  chop: { fa: 'چاپ آوازی', en: 'Vocal chop', s: [0, 0, 7, 0, 5, 0, 3, 0].map(n => ({ v: n ? 'e' : 'a', d: 0.12, n })) },
  sigh: { fa: 'آه نفس‌دار', en: 'Breathy sigh', s: [{ c: 'h', v: 'a', d: 0.9, n: 0 }, { v: 'a', d: 0.4, n: -3 }] },
};
function vocalVoice(id) { // 'vphr:singer:phrase'
  const [, sg, ph] = id.split(':'), P0 = PHRASE_LIB[ph];
  return (c, d, t, m, v) => singPhrase(c, d, t, m, v, sg, P0.s, { tahrir: P0.tahrir && SINGERS[sg].tahrir });
}
/* Playable singers for the piano roll: sustained vowel, length from the note */
for (const sg in SINGERS) {
  INST['sing_' + sg] = (c, d, t, m, v, dur) => singPhrase(c, d, t, m, v, sg, [{ v: 'a', d: Math.max(0.25, dur) }]);
  INST_NAMES['sing_' + sg] = [SINGERS[sg].fa, SINGERS[sg].en];
}
INST_GROUPS.push(['vocalists', Object.keys(SINGERS).map(s => 'sing_' + s)]);
