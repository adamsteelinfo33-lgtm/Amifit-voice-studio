/* Amifit voice Studio — theory (incl. Persian dastgah & Arabic maqam, microtonal), genres, song generator, sample library */
'use strict';
const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
const SCALES = {
  major: { c: [0, 200, 400, 500, 700, 900, 1100], fa: 'ماژور', en: 'Major', g: 'w' },
  minor: { c: [0, 200, 300, 500, 700, 800, 1000], fa: 'مینور', en: 'Minor', g: 'w' },
  dorian: { c: [0, 200, 300, 500, 700, 900, 1000], fa: 'دورین', en: 'Dorian', g: 'w' },
  phrygian: { c: [0, 100, 300, 500, 700, 800, 1000], fa: 'فریژین', en: 'Phrygian', g: 'w' },
  harmonic: { c: [0, 200, 300, 500, 700, 800, 1100], fa: 'مینور هارمونیک', en: 'Harmonic minor', g: 'w' },
  pentaMin: { c: [0, 300, 500, 700, 1000], fa: 'پنتاتونیک مینور', en: 'Minor pentatonic', g: 'w' },
  blues: { c: [0, 300, 500, 600, 700, 1000], fa: 'بلوز', en: 'Blues', g: 'w' },
  shur: { c: [0, 150, 300, 500, 700, 800, 1000], fa: 'دستگاه شور', en: 'Dastgah Shur', g: 'p' },
  homayoun: { c: [0, 150, 400, 500, 700, 800, 1000], fa: 'دستگاه همایون', en: 'Dastgah Homayoun', g: 'p' },
  segah: { c: [0, 150, 350, 500, 700, 850, 1000], fa: 'دستگاه سه‌گاه', en: 'Dastgah Segah', g: 'p' },
  chahargah: { c: [0, 150, 400, 500, 700, 850, 1100], fa: 'دستگاه چهارگاه', en: 'Dastgah Chahargah', g: 'p' },
  mahur: { c: [0, 200, 400, 500, 700, 900, 1100], fa: 'دستگاه ماهور', en: 'Dastgah Mahur', g: 'p' },
  nava: { c: [0, 200, 300, 500, 700, 850, 1000], fa: 'دستگاه نوا', en: 'Dastgah Nava', g: 'p' },
  rastpanjgah: { c: [0, 200, 400, 500, 700, 900, 1050], fa: 'راست‌پنجگاه', en: 'Rast-Panjgah', g: 'p' },
  esfahan: { c: [0, 200, 300, 500, 700, 850, 1100], fa: 'آواز اصفهان', en: 'Avaz Esfahan', g: 'p' },
  bayatTork: { c: [0, 200, 350, 500, 700, 900, 1000], fa: 'بیات ترک', en: 'Bayat-e Tork', g: 'p' },
  afshari: { c: [0, 200, 300, 500, 650, 800, 1000], fa: 'آواز افشاری', en: 'Avaz Afshari', g: 'p' },
  dashti: { c: [0, 150, 300, 500, 700, 800, 1000], fa: 'آواز دشتی', en: 'Avaz Dashti', g: 'p' },
  hijaz: { c: [0, 100, 400, 500, 700, 800, 1000], fa: 'مقام حجاز', en: 'Maqam Hijaz', g: 'a' },
  bayati: { c: [0, 150, 300, 500, 700, 800, 1000], fa: 'مقام بیاتی', en: 'Maqam Bayati', g: 'a' },
  rast: { c: [0, 200, 350, 500, 700, 900, 1050], fa: 'مقام راست', en: 'Maqam Rast', g: 'a' },
  saba: { c: [0, 150, 300, 400, 700, 800, 1000], fa: 'مقام صبا', en: 'Maqam Saba', g: 'a' },
  kurd: { c: [0, 100, 300, 500, 700, 800, 1000], fa: 'مقام کرد', en: 'Maqam Kurd', g: 'a' },
  nahawand: { c: [0, 200, 300, 500, 700, 800, 1100], fa: 'مقام نهاوند', en: 'Maqam Nahawand', g: 'a' },
};
/* Seeded RNG so generated songs and the daily sample pack are reproducible */
function rng(seed) { let s = seed >>> 0 || 1; return () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return ((s >>> 0) % 100000) / 100000; }; }
function scaleMidi(root, scale, octave, degree) {
  const c = SCALES[scale].c, n = c.length;
  const o = Math.floor(degree / n), i = ((degree % n) + n) % n;
  return 12 * (octave + 1) + root + 12 * o + c[i] / 100;
}

/* Genre templates. Pattern strings: x = hit, o = soft, . = rest. spb = steps per bar (16 = 4/4, 12 = 6/8) */
const GENRES = {
  house: { fa: 'هاوس', en: 'House', bpm: 124, spb: 16, swing: 0.05, scale: 'minor', kit: '909', drums: [['kick', 'x...x...x...x...'], ['clap', '....x.......x...'], ['hat', '..x...x...x...x.'], ['shaker', 'o.o.o.o.o.o.o.o.']], bass: ['pluckBass', 'offbeat'], chords: ['epiano', 'stab'], lead: ['pluck', 'motif'], prog: [0, 5, 3, 4] },
  techno: { fa: 'تکنو', en: 'Techno', bpm: 130, spb: 16, swing: 0, scale: 'phrygian', kit: 'techno', drums: [['kick', 'x...x...x...x...'], ['hat', '..x...x...x...x.'], ['clap', '....x.......x...'], ['rim', '...x.....x....x.']], bass: ['acid', 'acid'], chords: ['pad', 'pad'], lead: ['supersaw', 'sparse'], prog: [0, 0, 1, 0] },
  trap: { fa: 'ترپ', en: 'Trap', bpm: 140, spb: 16, swing: 0, scale: 'harmonic', kit: 'trap', drums: [['kick', 'x......x..x.....'], ['snare', '........x.......'], ['hat', 'x.x.x.x.x.xxx.x.'], ['ohat', '..............o.']], bass: ['bass808', 'kick'], chords: ['bell', 'arp'], lead: ['lead', 'sparse'], prog: [0, 5, 6, 4] },
  hiphop: { fa: 'هیپ‌هاپ / رپ', en: 'Hip-hop / Rap', bpm: 90, spb: 16, swing: 0.18, scale: 'dorian', kit: 'acoustic', drums: [['kick', 'x.....x..x......'], ['snare', '....x.......x...'], ['hat', 'x.x.x.x.x.x.x.x.']], bass: ['sub', 'follow'], chords: ['piano', 'pad'], lead: ['epiano', 'sparse'], prog: [0, 3, 5, 4] },
  lofi: { fa: 'لوفای', en: 'Lo-fi', bpm: 80, spb: 16, swing: 0.22, scale: 'major', kit: 'lofi', drums: [['kick', 'x......x..x.....'], ['snare', '....x.......x...'], ['hat', 'x.o.x.o.x.o.x.oo']], bass: ['sub', 'follow'], chords: ['epiano', 'pad'], lead: ['kalimba', 'motif'], prog: [1, 4, 0, 5] },
  dnb: { fa: 'درام اند بیس', en: 'Drum & Bass', bpm: 174, spb: 16, swing: 0, scale: 'minor', kit: 'acoustic', drums: [['kick', 'x.........x.....'], ['snare', '....x.......x...'], ['hat', 'x.x.x.x.x.x.x.x.']], bass: ['reese', 'long'], chords: ['pad', 'pad'], lead: ['pluck', 'sparse'], prog: [0, 5, 3, 6] },
  reggaeton: { fa: 'رگیتون', en: 'Reggaeton', bpm: 95, spb: 16, swing: 0, scale: 'minor', kit: '808', drums: [['kick', 'x...x...x...x...'], ['snare', '...x..x....x..x.'], ['hat', 'x.x.x.x.x.x.x.x.']], bass: ['sub', 'follow'], chords: ['pluck', 'stab'], lead: ['lead', 'motif'], prog: [0, 5, 2, 6] },
  afrobeat: { fa: 'افروبیت', en: 'Afrobeats', bpm: 108, spb: 16, swing: 0.1, scale: 'major', kit: '808', drums: [['kick', 'x...x...x...x...'], ['rim', '...x..x...x..x..'], ['shaker', 'xoxoxoxoxoxoxoxo'], ['conga', '..x.....x.x...x.']], bass: ['sub', 'follow'], chords: ['marimba', 'arp'], lead: ['kalimba', 'motif'], prog: [0, 3, 4, 3] },
  edm: { fa: 'ای‌دی‌ام', en: 'EDM / Big room', bpm: 128, spb: 16, swing: 0, scale: 'minor', kit: '909', drums: [['kick', 'x...x...x...x...'], ['clap', '....x.......x...'], ['ohat', '..x...x...x...x.']], bass: ['reese', 'offbeat'], chords: ['supersaw', 'stab'], lead: ['supersaw', 'motif'], prog: [0, 5, 2, 6] },
  synthwave: { fa: 'سینث‌ویو', en: 'Synthwave', bpm: 100, spb: 16, swing: 0, scale: 'minor', kit: '808', drums: [['kick', 'x.......x.......'], ['snare', '....x.......x...'], ['hat', 'x.x.x.x.x.x.x.x.']], bass: ['pluckBass', 'eighths'], chords: ['pad', 'pad'], lead: ['lead', 'motif'], prog: [0, 5, 3, 4] },
  persianPop: { fa: 'پاپ ایرانی (۶/۸)', en: 'Persian pop (6/8)', bpm: 118, spb: 12, swing: 0, scale: 'shur', kit: 'persian', drums: [['tombakDom', 'x.....x.....'], ['tombakTek', '...x.x...x.x'], ['dafTek', '..o.....o...'], ['kick', 'x.....x.....']], bass: ['sub', 'follow'], chords: ['strings', 'pad'], lead: ['santur', 'motif'], prog: [0, 3, 6, 0], fifths: true },
  bandari: { fa: 'بندری', en: 'Bandari', bpm: 126, spb: 16, swing: 0, scale: 'hijaz', kit: 'persian', drums: [['dohol', 'x..x..x.x..x..x.'], ['darbukaTek', '..x..x..x.x..x.x'], ['clap', '....x.......x...'], ['riq', 'o.o.o.o.o.o.o.o.']], bass: ['pluckBass', 'kick'], chords: ['organ', 'stab'], lead: ['sorna', 'motif'], prog: [0, 6, 5, 0], fifths: true },
  persianClassic: { fa: 'سنتی ایرانی', en: 'Persian classical', bpm: 84, spb: 12, swing: 0, scale: 'homayoun', kit: 'persian', drums: [['tombakDom', 'x.....x.....'], ['tombakTek', '...x.o...x.o'], ['dafDom', 'x...........']], bass: ['oud', 'follow'], chords: ['setar', 'arp'], lead: ['ney', 'sparse'], prog: [0, 3, 0, 4], fifths: true },
  kurdish: { fa: 'کردی (دهل و سرنا)', en: 'Kurdish (dohol & zurna)', bpm: 132, spb: 16, swing: 0, scale: 'bayatTork', kit: 'persian', drums: [['dohol', 'x...x..xx...x...'], ['darbukaTek', '..x...x...x...x.'], ['dafTek', '....x.......x...']], bass: ['sub', 'follow'], chords: ['baglama', 'arp'], lead: ['sorna', 'motif'], prog: [0, 6, 0, 4], fifths: true },
  maqsum: { fa: 'عربی (مقسوم)', en: 'Arabic (Maqsum)', bpm: 104, spb: 16, swing: 0, scale: 'bayati', kit: 'persian', drums: [['darbukaDoum', 'x.......x.......'], ['darbukaTek', '..x...x.....x...'], ['darbukaKa', 'o...o.o.o.o.o.oo'], ['riq', '....x.......x...']], bass: ['oud', 'follow'], chords: ['qanun', 'arp'], lead: ['kamancheh', 'motif'], prog: [0, 6, 5, 0], fifths: true },
  saidi: { fa: 'عربی (سعیدی)', en: 'Arabic (Saidi)', bpm: 112, spb: 16, swing: 0, scale: 'hijaz', kit: 'persian', drums: [['darbukaDoum', 'x.....x.x.......'], ['darbukaTek', '..x.......x...x.'], ['bendir', 'x.......x.......']], bass: ['oud', 'follow'], chords: ['qanun', 'arp'], lead: ['ney', 'motif'], prog: [0, 0, 6, 0], fifths: true },
  bollywood: { fa: 'هندی', en: 'Bollywood', bpm: 110, spb: 16, swing: 0.05, scale: 'harmonic', kit: '808', drums: [['kick', 'x..x..x.x..x....'], ['conga', '..x..x....x..xx.'], ['snap', '....x.......x...']], bass: ['sub', 'follow'], chords: ['sitar', 'arp'], lead: ['strings', 'motif'], prog: [0, 3, 4, 0] },
  kpop: { fa: 'کی‌پاپ', en: 'K-pop', bpm: 120, spb: 16, swing: 0, scale: 'minor', kit: '909', drums: [['kick', 'x..x..x...x.....'], ['clap', '....x.......x...'], ['hat', 'xxxxxxxxxxxxxxxx']], bass: ['pluckBass', 'eighths'], chords: ['supersaw', 'stab'], lead: ['chip', 'motif'], prog: [5, 3, 0, 4] },
};
/* Drum kits: per-role voice + params */
const KITS = {
  '808': { kick: ['kick', { f0: 120, f1: 45, pd: 0.12, dec: 0.8, click: 0.1 }], snare: ['snare', { tone: 180, mix: 0.75, nDec: 0.2 }], clap: ['clap', {}], hat: ['hat', { dec: 0.045 }], ohat: ['hat', { dec: 0.3 }], rim: ['rim'], shaker: ['shaker'], conga: ['conga'], snap: ['snap'] },
  '909': { kick: ['kick', { f0: 190, f1: 52, pd: 0.05, dec: 0.38, click: 0.9, drive: 0.15 }], snare: ['snare', { tone: 220, mix: 0.8, nDec: 0.16, hp: 1800 }], clap: ['clap', { f: 1500 }], hat: ['hat', { dec: 0.04, hp: 8000 }], ohat: ['hat', { dec: 0.25, hp: 7500 }], rim: ['rim'], shaker: ['shaker'], conga: ['conga'], snap: ['snap'] },
  acoustic: { kick: ['kick', { f0: 110, f1: 55, pd: 0.04, dec: 0.3, click: 1 }], snare: ['snare', { tone: 200, mix: 0.65, nDec: 0.22, hp: 900 }], clap: ['clap', {}], hat: ['hat', { dec: 0.06, hp: 6000, base: 46 }], ohat: ['hat', { dec: 0.4, base: 46 }], rim: ['rim'], shaker: ['shaker'], conga: ['conga'], snap: ['snap'] },
  lofi: { kick: ['kick', { f0: 100, f1: 50, pd: 0.06, dec: 0.35, click: 0.3, drive: 0.3 }], snare: ['snare', { tone: 170, mix: 0.6, nDec: 0.14, hp: 700 }], clap: ['clap', { f: 900 }], hat: ['hat', { dec: 0.035, hp: 5000 }], ohat: ['hat', { dec: 0.2, hp: 5000 }], rim: ['rim'], shaker: ['shaker'], conga: ['conga'], snap: ['snap'] },
  trap: { kick: ['kick', { f0: 150, f1: 42, pd: 0.09, dec: 0.5, click: 0.7, drive: 0.25 }], snare: ['snare', { tone: 240, mix: 0.85, nDec: 0.18, hp: 2000 }], clap: ['clap', { f: 1600, tail: 0.3 }], hat: ['hat', { dec: 0.03, hp: 9000 }], ohat: ['hat', { dec: 0.28, hp: 8000 }], rim: ['rim'], shaker: ['shaker'], conga: ['conga'], snap: ['snap'] },
  techno: { kick: ['kick', { f0: 170, f1: 46, pd: 0.06, dec: 0.5, click: 0.8, drive: 0.5 }], snare: ['snare', { tone: 200, mix: 0.9, nDec: 0.12 }], clap: ['clap', { f: 1100, tail: 0.35 }], hat: ['hat', { dec: 0.05, hp: 9000, base: 60 }], ohat: ['hat', { dec: 0.22, base: 60 }], rim: ['rim'], shaker: ['shaker'], conga: ['conga'], snap: ['snap'] },
  persian: { kick: ['kick', { f0: 130, f1: 50, pd: 0.07, dec: 0.4, click: 0.4 }], snare: ['snare', {}], clap: ['clap', { f: 1200 }], hat: ['hat', {}], ohat: ['hat', { dec: 0.3 }], rim: ['rim'], shaker: ['shaker'], conga: ['conga'], snap: ['snap'] },
};
const ROLE_NAMES = { kick: ['کیک', 'Kick'], snare: ['اسنیر', 'Snare'], clap: ['کلپ', 'Clap'], hat: ['های‌هت', 'Hi-hat'], ohat: ['هت باز', 'Open hat'], rim: ['ریم', 'Rim'], shaker: ['شیکر', 'Shaker'], conga: ['کنگا', 'Conga'], snap: ['بشکن', 'Snap'], tombakDom: ['تمبک (بم)', 'Tombak dom'], tombakTek: ['تمبک (تک)', 'Tombak tek'], tombakPelang: ['تمبک (پلنگ)', 'Tombak roll'], dafDom: ['دف (بم)', 'Daf dom'], dafTek: ['دف (زیر)', 'Daf tek'], riq: ['دایره (رق)', 'Riq'], darbukaDoum: ['داربوکا (دوم)', 'Darbuka doum'], darbukaTek: ['داربوکا (تک)', 'Darbuka tek'], darbukaKa: ['داربوکا (کا)', 'Darbuka ka'], dohol: ['دهل', 'Dohol'], bendir: ['بندیر', 'Bendir'] };
const INST_NAMES = { piano: ['پیانو', 'Piano'], epiano: ['الکتریک پیانو', 'E-piano'], bell: ['بل', 'Bell'], marimba: ['ماریمبا', 'Marimba'], kalimba: ['کالیمبا', 'Kalimba'], organ: ['ارگ', 'Organ'], strings: ['زهی‌ها', 'Strings'], brass: ['برنجی', 'Brass'], pad: ['پد', 'Pad'], supersaw: ['سوپرسا', 'Supersaw'], pluck: ['پلاک', 'Pluck'], lead: ['لید', 'Lead'], chip: ['چیپ‌تیون', 'Chiptune'], acid: ['اسید ۳۰۳', 'Acid 303'], sub: ['ساب بیس', 'Sub bass'], bass808: ['بیس ۸۰۸', '808 bass'], reese: ['ریس بیس', 'Reese bass'], pluckBass: ['بیس پلاک', 'Pluck bass'], kamancheh: ['کمانچه', 'Kamancheh'], ney: ['نی', 'Ney'], sorna: ['سرنا', 'Sorna / Zurna'], duduk: ['دودوک', 'Duduk'], voxA: ['آواز «آ»', 'Vox “aa”'], voxO: ['آواز «او»', 'Vox “oo”'], voxE: ['آواز «اِ»', 'Vox “eh”'], voxI: ['آواز «ای»', 'Vox “ee”'], santur: ['سنتور', 'Santur'], setar: ['سه‌تار', 'Setar'], tar: ['تار', 'Tar'], oud: ['عود / بربط', 'Oud'], qanun: ['قانون', 'Qanun'], guitar: ['گیتار', 'Guitar'], harp: ['چنگ', 'Harp'], koto: ['کوتو', 'Koto'], sitar: ['سیتار', 'Sitar'], baglama: ['باغلاما', 'Bağlama'] };
const FX_NAMES = { riser: ['رایزر', 'Riser'], downlifter: ['داون‌لیفتر', 'Downlifter'], impact: ['ایمپکت', 'Impact'], sweep: ['سوییپ نویز', 'Noise sweep'], laser: ['لیزر', 'Laser'], revCymbal: ['سنج معکوس', 'Reverse cymbal'], crackle: ['خش وینیل', 'Vinyl crackle'], siren: ['آژیر داب', 'Dub siren'], glitch: ['گلیچ', 'Glitch'], whoosh: ['ووش', 'Whoosh'], tapeStop: ['توقف نوار', 'Tape stop'], horn: ['بوق', 'Air horn'] };
const INST_GROUPS = [
  ['persianInst', ['santur', 'setar', 'tar', 'kamancheh', 'ney', 'oud', 'qanun', 'sorna', 'duduk', 'baglama']],
  ['worldInst', ['sitar', 'koto', 'harp', 'guitar', 'kalimba', 'marimba']],
  ['keys', ['piano', 'epiano', 'organ', 'bell']],
  ['synths', ['supersaw', 'pluck', 'lead', 'pad', 'strings', 'brass', 'chip', 'acid']],
  ['basses', ['sub', 'bass808', 'reese', 'pluckBass']],
  ['vocalSynth', ['voxA', 'voxO', 'voxE', 'voxI']],
];
const PERSIAN_PERC = ['tombakDom', 'tombakTek', 'tombakPelang', 'dafDom', 'dafTek', 'riq', 'darbukaDoum', 'darbukaTek', 'darbukaKa', 'dohol', 'bendir'];

/* Resolve a drum role for a kit into [voiceId, params] */
function kitVoice(kit, role) { if (DR[role] && !KITS['808'][role]) return [role, {}]; const k = KITS[kit] || KITS['808']; return k[role] || KITS['808'][role] || [role, {}]; }
const TRACK_COLORS = ['#3be8ff', '#ff5d73', '#7cf29a', '#ffd166', '#a0a8ff', '#ff9f5a', '#5ef0d0', '#f5a3ff', '#9be15d', '#6fb7ff'];
let _tid = 1;
const newId = () => 't' + (Date.now().toString(36)) + (_tid++);

function patFromString(s, len) { const out = []; for (let i = 0; i < len; i++) { const ch = s[i % s.length]; out.push(ch === 'x' ? 1 : ch === 'o' ? 0.5 : 0); } return out; }
function nm(arr) { return arr ? arr[LANG === 'fa' ? 0 : 1] : ''; }
function lname(o) { return o ? (o[LANG] || o.en) : ''; }

/* ---------- Song generator: genre + key + scale + mood → full multitrack project ---------- */
function makeSong({ genre = 'house', root = 9, scale, bpm, seed = Date.now() % 99991, bars = 4, mood = 'normal' }) {
  const G0 = GENRES[genre] || GENRES.house; const r = rng(seed);
  scale = scale || G0.scale; const spb = G0.spb, steps = spb * bars;
  const P = { v: 2, title: (LANG === 'fa' ? G0.fa : G0.en) + ' · ' + NOTE_NAMES[root] + ' ' + (lname(SCALES[scale]) || scale), genre, bpm: bpm || G0.bpm, spb, bars, swing: G0.swing, root, scale, tracks: [], sections: [], master: { low: 0, mid: 0, high: 0, comp: -18, ratio: 3, gain: 1, rev: 0.18 } };
  const energy = mood === 'calm' ? 0.6 : mood === 'energetic' ? 1.15 : 1;
  let ci = 0;
  const add = (tr) => { tr.id = newId(); tr.color = TRACK_COLORS[ci++ % TRACK_COLORS.length]; tr.vol = tr.vol ?? 0.8; tr.pan = tr.pan ?? 0; tr.mute = false; tr.solo = false; tr.rev = tr.rev ?? 0.1; tr.dly = tr.dly ?? 0; P.tracks.push(tr); return tr; };
  G0.drums.forEach(([role, pat], i) => {
    const [voice, params] = kitVoice(G0.kit, role);
    const st = patFromString(pat, steps);
    if (mood === 'energetic' && role.includes('hat')) for (let s = 0; s < steps; s++) if (!st[s] && r() < 0.25) st[s] = 0.4;
    if (mood === 'calm' && role !== 'kick' && !role.includes('Dom')) for (let s = 0; s < steps; s++) if (r() < 0.3) st[s] = 0;
    for (let s = steps - spb / 2; s < steps; s++) if (role.match(/snare|Tek|tek|clap/) && r() < 0.35) st[s] = Math.max(st[s], 0.5 + r() * 0.4);
    add({ type: 'drum', role, voice, params, name: nm(ROLE_NAMES[role]) || role, steps: st, vol: role === 'kick' || role.includes('Dom') || role === 'dohol' ? 0.9 : 0.65 * energy, pan: i % 2 ? 0.15 * (i - 1) : -0.1 * i, rev: role.includes('hat') ? 0.05 : 0.12 });
  });
  const kickTrack = P.tracks.find(t => t.role === 'kick' || t.role === 'tombakDom' || t.role === 'dohol' || t.role === 'darbukaDoum');
  const prog = G0.prog.map(d => (d + Math.floor(r() * 2) * (r() < 0.2 ? 2 : 0)) % 7);
  const nDeg = SCALES[scale].c.length;
  const chordOf = (bar) => prog[bar % prog.length] % nDeg;
  const emptyNotes = () => Array.from({ length: steps }, () => []);
  // Bass
  const [bInst, bStyle] = G0.bass, bn = emptyNotes();
  for (let s = 0; s < steps; s++) {
    const bar = Math.floor(s / spb), pos = s % spb, deg = chordOf(bar), m = scaleMidi(root, scale, 1, deg) + (root > 6 ? -12 : 0) + 12;
    const beat = spb === 12 ? 6 : 4;
    let hit = false, len = 1;
    if (bStyle === 'offbeat') hit = pos % 4 === 2;
    else if (bStyle === 'follow') { hit = pos % (beat * 2) === 0 || (pos % (beat * 2) === beat + (spb === 12 ? 0 : 2) && r() < 0.6); len = 3; }
    else if (bStyle === 'kick') { hit = kickTrack && kickTrack.steps[s] > 0; len = 3; }
    else if (bStyle === 'acid') { hit = r() < 0.6; len = 1; }
    else if (bStyle === 'long') { hit = pos === 0 || pos === 10; len = 6; }
    else if (bStyle === 'eighths') { hit = pos % 2 === 0; len = 1; }
    if (hit) { const mm = bStyle === 'acid' ? scaleMidi(root, scale, 2, deg + [0, 0, 2, 4, 7, -1][Math.floor(r() * 6)]) + (root > 6 ? -12 : 0) : m; bn[s].push({ m: mm, v: 0.75 + r() * 0.25, len }); }
  }
  add({ type: 'inst', inst: bInst, name: nm(INST_NAMES[bInst]), notes: bn, oct: 2, vol: 0.75, duck: true, rev: 0.02 });
  // Chords
  const [cInst, cStyle] = G0.chords, cn = emptyNotes();
  for (let bar = 0; bar < bars; bar++) {
    const deg = chordOf(bar), tones = G0.fifths ? [0, 4, 7] : [0, 2, 4];
    const ms = tones.map(t => scaleMidi(root, scale, 4, deg + (G0.fifths && t === 4 ? 4 : t)));
    if (G0.fifths) ms[2] = ms[0] + 12;
    const s0 = bar * spb;
    if (cStyle === 'pad') ms.forEach(m => cn[s0].push({ m, v: 0.6, len: spb }));
    else if (cStyle === 'stab') { for (let p = 0; p < spb; p++) if ((spb === 16 && (p % 4 === 2 || (p === 7 && r() < 0.5))) || (spb === 12 && p % 3 === 2)) ms.forEach(m => cn[s0 + p].push({ m, v: 0.55, len: 1 })); }
    else if (cStyle === 'arp') { const pat = [0, 1, 2, 1, 0, 2, 1, 2]; for (let p = 0; p < spb; p += 2) cn[s0 + p].push({ m: ms[pat[(p / 2) % pat.length]] + (p >= spb / 2 && r() < 0.3 ? 12 : 0), v: 0.5 + r() * 0.2, len: 2 }); }
  }
  add({ type: 'inst', inst: cInst, name: nm(INST_NAMES[cInst]), notes: cn, oct: 4, vol: 0.55 * energy, pan: -0.2, duck: true, rev: 0.3, dly: cStyle === 'arp' ? 0.15 : 0.05 });
  // Lead melody: motif built on chord tones at strong beats, scale steps between
  const [lInst, lStyle] = G0.lead, ln = emptyNotes();
  const motifLen = spb, motif = [];
  let deg = 2 + Math.floor(r() * 3);
  for (let p = 0; p < motifLen; p++) {
    const strong = p % (spb === 12 ? 3 : 4) === 0;
    const density = lStyle === 'sparse' ? 0.22 : 0.48;
    if (strong ? r() < density + 0.25 : r() < density * 0.55) { deg += [-2, -1, -1, 1, 1, 2, 0, 3][Math.floor(r() * 8)]; deg = clamp(deg, -2, 9); motif.push({ p, deg, len: strong ? 2 + Math.floor(r() * 2) : 1 }); }
  }
  for (let bar = 0; bar < bars; bar++) {
    const shift = chordOf(bar) % 3 === 0 ? 0 : (bar % 2 ? -1 : 1), vary = bar === bars - 1;
    motif.forEach(n => { if (vary && r() < 0.3) return; ln[bar * spb + n.p].push({ m: scaleMidi(root, scale, 5, n.deg + shift), v: 0.6 + r() * 0.3, len: n.len }); });
  }
  add({ type: 'inst', inst: lInst, name: nm(INST_NAMES[lInst]), notes: ln, oct: 5, vol: 0.6, pan: 0.18, rev: 0.28, dly: 0.18 });
  P.sections = autoSections(P);
  return P;
}
/* Arrangement: sections with per-track on/off (intro, verse, build, drop, break, outro) */
function autoSections(P) {
  const ids = P.tracks.map(t => t.id), role = t => t.type === 'drum' ? (t.role === 'kick' || /Dom|dohol|doum/i.test(t.role) ? 'kick' : 'perc') : t.inst && /sub|808|reese|Bass|acid|oud/.test(t.inst) && t.oct === 2 ? 'bass' : (t.oct >= 5 ? 'lead' : 'chords');
  const on = (roles) => Object.fromEntries(P.tracks.map(t => [t.id, roles.includes(role(t)) || t.type === 'voice' && roles.includes('lead')]));
  const L = LANG === 'fa';
  return [
    { name: L ? 'اینترو' : 'Intro', bars: 8, on: on(['chords', 'perc']), fx: 'filterIn' },
    { name: L ? 'بند' : 'Verse', bars: 16, on: on(['kick', 'perc', 'bass', 'chords']) },
    { name: L ? 'اوج‌گیری' : 'Build', bars: 8, on: on(['perc', 'chords', 'lead']), fx: 'riser' },
    { name: L ? 'دراپ' : 'Drop', bars: 16, on: on(['kick', 'perc', 'bass', 'chords', 'lead']), fx: 'impact' },
    { name: L ? 'بریک' : 'Break', bars: 8, on: on(['chords', 'lead']) },
    { name: L ? 'دراپ ۲' : 'Drop 2', bars: 16, on: on(['kick', 'perc', 'bass', 'chords', 'lead']), fx: 'impact' },
    { name: L ? 'اوترو' : 'Outro', bars: 8, on: on(['kick', 'perc', 'chords']), fx: 'filterOut' },
  ].map((s, i) => ({ ...s, id: 's' + i }));
}

/* ---------- Sample library (every item is synthesized on the fly; no licensing) ---------- */
function buildLibrary() {
  const L = [];
  const push = (o) => L.push(o);
  const kitNames = { '808': '808', '909': '909', acoustic: ['آکوستیک', 'Acoustic'], lofi: ['لوفای', 'Lo-fi'], trap: ['ترپ', 'Trap'], techno: ['تکنو', 'Techno'] };
  for (const kit in kitNames) for (const role of ['kick', 'snare', 'clap', 'hat', 'ohat', 'rim']) {
    const [voice, params] = kitVoice(kit, role), kn = kitNames[kit];
    push({ id: `d:${kit}:${role}`, cat: 'drums', voice, params, role, note: 60, name: [`${nm(ROLE_NAMES[role])} ${Array.isArray(kn) ? kn[0] : kn}`, `${Array.isArray(kn) ? kn[1] : kn} ${ROLE_NAMES[role][1]}`], tags: kit });
  }
  for (const r of ['shaker', 'conga', 'cowbell', 'snap', 'tom', 'cymbal']) push({ id: `d:x:${r}`, cat: 'drums', voice: r, role: r, note: 60, name: ROLE_NAMES[r] || [r === 'cowbell' ? 'کاوبل' : r === 'tom' ? 'تام' : 'سنج', r[0].toUpperCase() + r.slice(1)], tags: 'perc' });
  for (const r of PERSIAN_PERC) push({ id: `p:${r}`, cat: 'persian', voice: r, role: r, note: 60, name: ROLE_NAMES[r], tags: 'persian arabic' });
  INST_GROUPS.forEach(([g, list]) => list.forEach(i => {
    push({ id: `i:${i}`, cat: g === 'persianInst' ? 'persian' : g === 'basses' ? 'bass' : (g === 'vocalSynth' || g === 'vocalists') ? 'vocal' : 'inst', voice: i, inst: i, note: g === 'basses' ? 36 : 60, name: INST_NAMES[i], tags: g });
    if (g !== 'vocalSynth') push({ id: `c:${i}`, cat: 'chords', voice: i, inst: i, chord: true, note: 57, name: [`آکورد ${INST_NAMES[i][0]}`, `${INST_NAMES[i][1]} chord`], tags: g });
  }));
  for (const sg in SINGERS) for (const ph in PHRASE_LIB) {
    if ((ph === 'tahrir' || ph === 'amandaman') && !['nava', 'sima', 'kian'].includes(sg)) continue;
    const P0 = PHRASE_LIB[ph], dur = P0.s.reduce((a, x) => a + x.d, 0);
    push({ id: `v:${sg}:${ph}`, cat: 'vocal', voice: `vphr:${sg}:${ph}`, note: SINGERS[sg].base, dur, name: [`${SINGERS[sg].fa.split(' · ')[0]} · ${P0.fa}`, `${SINGERS[sg].en.split(' · ')[0]} · ${P0.en}`], tags: 'vocal singer voice آواز خواننده ' + sg });
  }
  for (const f in FX_NAMES) push({ id: `f:${f}`, cat: 'fx', voice: f, note: 60, name: FX_NAMES[f], tags: 'fx', dur: ['riser', 'downlifter', 'sweep', 'revCymbal', 'crackle', 'siren', 'whoosh'].includes(f) ? 2.5 : 0.6 });
  for (const g in GENRES) for (const part of ['drums', 'bass', 'chords', 'lead']) push({ id: `l:${g}:${part}`, cat: 'loops', loop: { genre: g, part }, name: [`لوپ ${GENRES[g].fa} · ${{ drums: 'درام', bass: 'بیس', chords: 'آکورد', lead: 'ملودی' }[part]}`, `${GENRES[g].en} · ${part} loop`], tags: g, bpm: GENRES[g].bpm });
  return L;
}
/* Procedural "sample forge": mutate synthesis parameters to create brand-new sounds */
function forgeSample(kind, seed) {
  const r = rng(seed);
  const pick = a => a[Math.floor(r() * a.length)];
  if (kind === 'kick') return { voice: 'kick', params: { f0: 90 + r() * 140, f1: 35 + r() * 25, pd: 0.03 + r() * 0.12, dec: 0.2 + r() * 0.7, click: r(), drive: r() * 0.6 }, role: 'kick' };
  if (kind === 'snare') return { voice: 'snare', params: { tone: 150 + r() * 150, mix: 0.5 + r() * 0.45, nDec: 0.08 + r() * 0.25, hp: 600 + r() * 2000 }, role: 'snare' };
  if (kind === 'hat') return { voice: 'hat', params: { dec: 0.02 + r() * 0.35, hp: 5000 + r() * 5000, base: 35 + r() * 35 }, role: 'hat' };
  if (kind === 'perc') { const v = pick(['tom', 'conga']); return { voice: v, params: { f: 80 + r() * 400, dec: 0.08 + r() * 0.5 }, role: v }; }
  return { voice: pick(['kick', 'snare', 'hat', 'tom']), params: {}, role: 'perc' };
}
