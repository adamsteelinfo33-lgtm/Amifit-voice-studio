/* Amifit voice Studio — Amifit voice AI hub: provider layer (Claude live + on-device engine + adapters), producer chat that edits the project,
   auto mix & master, auto arrange, compose, sample forge & daily pack, audio analysis & noise cleanup, live suggestions */
'use strict';
const PROVIDERS = [
  { id: 'amy', name: 'Amifit voice (on-device)', kind: 'local', can: ['compose', 'mix', 'arrange', 'analyze', 'forge'] },
  { id: 'claude', name: 'Claude · Anthropic', kind: 'page', can: ['chat', 'edit', 'compose', 'design'] },
  { id: 'elevenlabs', name: 'ElevenLabs', kind: 'connector', can: ['voices', 'tts'] },
  { id: 'openai', name: 'OpenAI', kind: 'backend', can: ['chat', 'tts'] },
  { id: 'gemini', name: 'Google Gemini', kind: 'backend', can: ['chat'] },
  { id: 'suno', name: 'Music models (Suno, Udio, Stable Audio …)', kind: 'backend', can: ['music'] },
];
const AI = {
  sample: null, msgs: [], busy: false, forged: [],
  init() {
    if (window.claude && claude.use) claude.use('sample').then(s => { this.sample = s; this.renderProviders(); }).catch(() => { });
    try { this.forged = JSON.parse(localStorage.getItem('amy.forged') || '[]'); } catch (e) { this.forged = []; }
    this.dailyPack(); this.renderProviders(); this.renderChat();
  },
  provStatus(p) {
    if (p.id === 'amy') return ['live', t('stLive')];
    if (p.id === 'claude') return this.sample ? ['live', t('stLive')] : ['wait', t('stClaudeWait')];
    if (p.kind === 'connector') return ['link', t('stConnector')];
    return ['off', t('stBackend')];
  },
  renderProviders() {
    const el = $('#providers'); if (!el) return;
    el.innerHTML = PROVIDERS.map(p => { const [cls, txt] = this.provStatus(p); return `<div class="prov ${cls}"><i></i><b>${esc(p.name)}</b><small>${esc(txt)}</small><span class="caps">${p.can.map(c => `<em>${esc(t('cap_' + c))}</em>`).join('')}</span></div>`; }).join('');
    $('#chatEngine').textContent = this.sample ? 'Claude' : t('onDevice');
  },
  /* ---------- Producer chat with tools that change the project ---------- */
  tools() {
    const track = n => P.tracks.find(t => t.id === n || t.name.toLowerCase() === String(n).toLowerCase()) || P.tracks.find(t => t.name.toLowerCase().includes(String(n).toLowerCase()));
    const done = (msg) => { renderStudio(); save(); return { ok: true, msg }; };
    return [
      { name: 'get_project', description: 'Read the current project: tempo, key, scale, meter, tracks (id, name, type, instrument, volume, pan, mute, reverb), sections and analysis.', execute: () => projectSummary() },
      { name: 'set_tempo', description: 'Set the tempo in BPM (40-220).', inputSchema: { type: 'object', properties: { bpm: { type: 'number' } }, required: ['bpm'] }, execute: ({ bpm }) => { snapshot(); P.bpm = clamp(bpm, 40, 220); if (MIX) applyMaster(MIX, P); return done('tempo ' + P.bpm); } },
      { name: 'set_key', description: 'Change key/scale; re-maps all notes. root 0-11 (C=0). scale one of: ' + Object.keys(SCALES).join(', '), inputSchema: { type: 'object', properties: { root: { type: 'number' }, scale: { type: 'string' } }, required: ['root', 'scale'] }, execute: ({ root, scale }) => { if (!SCALES[scale]) throw new Error('unknown scale'); snapshot(); transposeProject(((root % 12) + 12) % 12, scale); return done('key set'); } },
      { name: 'set_track', description: 'Change a track mix/instrument. track = id or name. Optional: volume 0-1.2, pan -1..1, mute, solo, reverb 0-1, delay 0-0.8, instrument (for melodic tracks) one of: ' + Object.keys(INST_NAMES).join(', '), inputSchema: { type: 'object', properties: { track: { type: 'string' }, volume: { type: 'number' }, pan: { type: 'number' }, mute: { type: 'boolean' }, solo: { type: 'boolean' }, reverb: { type: 'number' }, delay: { type: 'number' }, instrument: { type: 'string' } }, required: ['track'] }, execute: (a) => { const tr = track(a.track); if (!tr) throw new Error('track not found'); snapshot(); if (a.volume != null) tr.vol = clamp(a.volume, 0, 1.2); if (a.pan != null) tr.pan = clamp(a.pan, -1, 1); if (a.mute != null) tr.mute = a.mute; if (a.solo != null) tr.solo = a.solo; if (a.reverb != null) tr.rev = clamp(a.reverb, 0, 1); if (a.delay != null) tr.dly = clamp(a.delay, 0, 0.8); if (a.instrument && INST_NAMES[a.instrument] && tr.type === 'inst') { tr.inst = a.instrument; tr.name = nm(INST_NAMES[a.instrument]); } syncAll(); return done('track updated'); } },
      { name: 'set_drum_pattern', description: 'Set a drum/sample track steps with a string over the pattern (x=hit, o=soft, .=rest). Length repeats to fill.', inputSchema: { type: 'object', properties: { track: { type: 'string' }, pattern: { type: 'string' } }, required: ['track', 'pattern'] }, execute: ({ track: n, pattern }) => { const tr = track(n); if (!tr || !tr.steps) throw new Error('drum track not found'); snapshot(); tr.steps = patFromString(pattern.replace(/[^xo.]/g, '') || '.', patternLen(P)); return done('pattern set'); } },
      { name: 'add_track', description: 'Add a track. kind "drum" with role (kick, snare, clap, hat, ohat, rim, shaker, conga, ' + PERSIAN_PERC.join(', ') + ') and pattern string; or kind "melodic" with instrument and degrees: list of {step, degree, length} using scale degrees (0=root) and octave.', inputSchema: { type: 'object', properties: { kind: { type: 'string' }, role: { type: 'string' }, pattern: { type: 'string' }, instrument: { type: 'string' }, octave: { type: 'number' }, degrees: { type: 'array', items: { type: 'object', properties: { step: { type: 'number' }, degree: { type: 'number' }, length: { type: 'number' } } } } }, required: ['kind'] }, execute: (a) => {
        if (a.kind === 'drum') { const [voice, params] = kitVoice(GENRES[P.genre]?.kit || '808', a.role || 'kick'); addTrack({ type: 'drum', voice, params, role: a.role, name: nm(ROLE_NAMES[a.role]) || a.role, steps: patFromString((a.pattern || 'x...').replace(/[^xo.]/g, ''), patternLen(P)) }); return { ok: true }; }
        const inst = INST_NAMES[a.instrument] ? a.instrument : 'piano', oct = a.octave || 4, notes = blankNotes();
        (a.degrees || []).forEach(d => { const s = Math.floor(d.step); if (s >= 0 && s < notes.length) notes[s].push({ m: scaleMidi(P.root, P.scale, oct, Math.round(d.degree)), v: 0.75, len: d.length || 1 }); });
        addTrack({ type: 'inst', inst, name: nm(INST_NAMES[inst]), notes, oct }); return { ok: true };
      } },
      { name: 'compose', description: 'Replace the project with a newly generated song. genre one of: ' + Object.keys(GENRES).join(', ') + '; mood calm|normal|energetic; root 0-11; scale optional; bpm optional.', inputSchema: { type: 'object', properties: { genre: { type: 'string' }, mood: { type: 'string' }, root: { type: 'number' }, scale: { type: 'string' }, bpm: { type: 'number' } }, required: ['genre'] }, execute: (a) => { if (!GENRES[a.genre]) throw new Error('unknown genre'); AI.compose(a); return { ok: true, title: P.title }; } },
      { name: 'auto_mix_master', description: 'Run the automatic mix (level/pan balancing) and mastering chain.', execute: async () => { await AI.autoMix(); return { ok: true, report: $('#mixReport').textContent.slice(0, 600) }; } },
      { name: 'auto_arrange', description: 'Build a full song arrangement (intro, verse, build, drop, break, outro) from the current tracks.', execute: () => { AI.arrange(); return { ok: true, sections: P.sections.map(s => s.name + ' ' + s.bars) }; } },
      { name: 'set_master', description: 'Master EQ and dynamics. low/mid/high in dB (-12..12), comp threshold dB (-40..0), gain 0-2.', inputSchema: { type: 'object', properties: { low: { type: 'number' }, mid: { type: 'number' }, high: { type: 'number' }, comp: { type: 'number' }, gain: { type: 'number' } } }, execute: (a) => { snapshot(); for (const k of ['low', 'mid', 'high', 'comp', 'gain']) if (a[k] != null) P.master[k] = a[k]; if (MIX) applyMaster(MIX, P); return done('master set'); } },
      { name: 'play', description: 'Start or stop playback. song=true plays the arrangement.', inputSchema: { type: 'object', properties: { action: { type: 'string', enum: ['play', 'stop'] }, song: { type: 'boolean' } }, required: ['action'] }, execute: ({ action, song }) => { if (action === 'stop') stop(); else { setSongMode(!!song); stop(); play(); } return { ok: true }; } },
    ];
  },
  async chat(text) {
    if (!text.trim() || this.busy) return;
    this.msgs.push({ role: 'user', content: text }); this.renderChat(); this.busy = true; $('#chatSend').disabled = true;
    const bubble = { role: 'assistant', content: '…' }; this.msgs.push(bubble); this.renderChat();
    try {
      if (!this.sample) { bubble.content = localAgent(text); this.renderChat(); return; }
      const sys = `You are Amifit voice, the AI producer inside "Amifit voice Studio", a browser music studio. Answer in the user's language (Persian if they write Persian). Be brief and practical. Use the tools to actually change the project when asked to edit, compose, mix, arrange or play. Call get_project first if you need state. Persian dastgah and Arabic maqam scales are supported with microtones.`;
      const hist = this.msgs.slice(0, -1).slice(-10).map(m => ({ role: m.role, content: m.content }));
      hist[0] = { role: 'user', content: sys + '\n\n' + hist[0].content };
      const res = await this.sample(hist, { tools: this.tools(), cache: false, onText: ({ text }) => { bubble.content = text; this.renderChat(); } });
      bubble.content = res.text || bubble.content;
    } catch (e) {
      bubble.content = (e && e.code === 'rate_limited') ? t('rateLimited') : (e && e.code === 'not_granted') ? t('notGranted') + '\n\n' + localAgent(text) : t('aiError') + ' ' + (e && (e.message || e.code) || '');
    } finally { this.busy = false; $('#chatSend').disabled = false; this.renderChat(); }
  },
  renderChat() {
    const el = $('#chatLog'); if (!el) return;
    el.innerHTML = (this.msgs.length ? this.msgs : [{ role: 'assistant', content: t('chatHello') }]).map(m => `<div class="msg ${m.role}">${esc(m.content)}</div>`).join('');
    el.scrollTop = el.scrollHeight;
  },
  /* ---------- Compose ---------- */
  compose(o) {
    stop(); snapshot();
    const genre = o.genre || $('#cGenre').value, root = o.root ?? +$('#cRoot').value, scale = o.scale || $('#cScale').value || undefined, mood = o.mood || $('#cMood').value;
    P = makeSong({ genre, root: ((root % 12) + 12) % 12, scale: scale && SCALES[scale] ? scale : undefined, bpm: o.bpm, mood, seed: o.seed || Math.floor(Math.random() * 99991) });
    selTrack = P.tracks[0]?.id; rebuildMixer(); renderStudio(); save();
    toast(t('composed') + ': ' + P.title);
  },
  async fillTrack(tr) {
    snapshot(); const r = rng(Math.floor(Math.random() * 1e5)), L = patternLen(P), beat = P.spb === 12 ? 3 : 4;
    if (tr.steps) {
      const role = tr.role || '';
      tr.steps = Array.from({ length: L }, (_, i) => {
        if (/kick|Dom|dohol|doum/i.test(role)) return i % (beat * 2) === 0 ? 1 : (i % beat === 0 && r() < 0.45) || (i % 2 === 1 && r() < 0.06) ? 0.8 : 0;
        if (/snare|clap/.test(role)) return i % (beat * 2) === beat ? 1 : r() < 0.05 ? 0.4 : 0;
        if (/hat|shaker|riq/.test(role)) return i % 2 === 0 ? (i % beat === 0 ? 0.9 : 0.6) : r() < 0.3 ? 0.4 : 0;
        return r() < 0.22 ? (r() < 0.5 ? 1 : 0.5) : 0;
      });
    } else if (tr.notes) {
      const oct = tr.oct || 4, bass = oct <= 2; let deg = 0;
      tr.notes = Array.from({ length: L }, (_, i) => {
        const strong = i % beat === 0; if (!(bass ? (strong || r() < 0.15) : (strong ? r() < 0.6 : r() < 0.22))) return [];
        deg = bass ? [0, 0, 3, 4, 5][Math.floor(r() * 5)] : clamp(deg + [-2, -1, 1, 2, 0][Math.floor(r() * 5)], -1, 8);
        return [{ m: scaleMidi(P.root, P.scale, oct, deg), v: 0.7 + r() * 0.25, len: bass ? 2 : 1 + Math.floor(r() * 2) }];
      });
    }
    renderStudio(); toast(t('filled') + ': ' + tr.name);
  },
  arrange() { snapshot(); P.sections = autoSections(P); renderArrange(); save(); setSongMode(true); toast(t('arranged')); },
  /* ---------- Auto mix & master: measure each track offline, balance to targets, then master to a loudness goal ---------- */
  async autoMix() {
    if (!P.tracks.length) return;
    const btn = $('#btnAutoMix2'); if (btn) btn.disabled = true; $('#mixReport').textContent = t('analyzing') + '…';
    try {
      const target = { kick: -14, bass: -17, perc: -21, chords: -22, lead: -20, voice: -18, fx: -24 };
      const roleOf = tr => tr.type === 'voice' ? 'voice' : tr.role === 'fx' ? 'fx' : tr.type !== 'inst' ? (/kick|Dom|dohol|doum/i.test(tr.role || '') ? 'kick' : 'perc') : (tr.oct || 4) <= 2 ? 'bass' : (tr.oct || 4) >= 5 ? 'lead' : 'chords';
      const rows = [];
      let panL = -0.35;
      for (const tr of P.tracks) {
        if (tr.type === 'voice') continue;
        const saveVol = tr.vol; tr.vol = 1;
        const buf = await renderProject(P, { song: false, bars: P.bars, onlyTrack: tr.id, sr: 22050 }); tr.vol = saveVol;
        const a = analyzeBuffer(buf), role = roleOf(tr);
        const want = target[role], gainDb = clamp(want - a.db, -24, 12), nv = clamp(Math.pow(10, gainDb / 20), 0.05, 1.2);
        rows.push([tr.name, role, a.db.toFixed(1), (20 * Math.log10(tr.vol + 1e-6)).toFixed(1), (20 * Math.log10(nv)).toFixed(1)]);
        tr.vol = +nv.toFixed(3);
        if (role === 'kick' || role === 'bass') { tr.pan = 0; tr.duck = role === 'bass'; tr.rev = 0.03; }
        else if (role === 'chords' || role === 'perc') { tr.pan = +panL.toFixed(2); panL = panL < 0 ? -panL : -(panL + 0.1) % 0.6; tr.rev = Math.max(tr.rev, role === 'chords' ? 0.25 : 0.08); tr.duck = role === 'chords'; }
        else if (role === 'lead') { tr.pan = 0.1; tr.rev = Math.max(tr.rev, 0.22); tr.dly = Math.max(tr.dly, 0.12); }
      }
      P.master = { ...P.master, low: 1, mid: -0.5, high: 1.5, comp: -16, ratio: 3, gain: 1 };
      const mixBuf = await renderProject(P, { song: false, bars: P.bars, sr: 22050 }); const m = analyzeBuffer(mixBuf);
      P.master.gain = +clamp(Math.pow(10, (-11 - m.db) / 20), 0.3, 2).toFixed(2);
      syncAll(); renderStudio(); save();
      $('#mixReport').innerHTML = `<table class="rep"><thead><tr><th>${t('track')}</th><th>${t('role')}</th><th>${t('measured')}</th><th>${t('before')}</th><th>${t('after')}</th></tr></thead><tbody>${rows.map(r => `<tr>${r.map((c, i) => `<td ${i > 1 ? 'class="num"' : ''}>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table><p>${t('masterReport')} ${m.db.toFixed(1)} dB RMS → −11 dB · ${t('gain')} ×${P.master.gain} · EQ +1/−0.5/+1.5 dB · ${t('comp')} −16 dB 3:1 · ${t('limiter')} −1.5 dB</p>`;
      toast(t('mixDone'));
    } catch (e) { $('#mixReport').textContent = t('aiError') + ' ' + e.message; }
    finally { if (btn) btn.disabled = false; }
  },
  /* ---------- Live smart suggestions (rule-based, always on) ---------- */
  suggest() {
    const el = $('#suggest'); if (!el || !P) return; const s = [];
    const anySolo = P.tracks.some(x => x.solo); if (anySolo) s.push(['solo', t('sgSolo')]);
    const kick = P.tracks.find(x => /kick|Dom|dohol|doum/i.test(x.role || '')), bass = P.tracks.find(x => x.type === 'inst' && (x.oct || 4) <= 2);
    if (kick && bass && !bass.duck) s.push(['duck', t('sgDuck')]);
    if (!P.tracks.some(x => x.type === 'inst' && (x.oct || 4) >= 5)) s.push(['lead', t('sgLead')]);
    if (!kick) s.push(['kick', t('sgKick')]);
    if (P.tracks.filter(x => Math.abs(x.pan) < 0.05).length > 4) s.push(['pan', t('sgPan')]);
    if (P.sections.length < 3) s.push(['arr', t('sgArr')]);
    if (SCALES[P.scale].g === 'p' && !P.tracks.some(x => ['santur', 'setar', 'tar', 'kamancheh', 'ney', 'oud'].includes(x.inst))) s.push(['persian', t('sgPersian')]);
    if (P.tracks.length && P.tracks.every(x => x.rev < 0.06)) s.push(['rev', t('sgRev')]);
    if (P.bpm > 160 && P.spb === 12) s.push(['tempo', t('sgTempo')]);
    if (!s.length) s.push(['ok', t('sgOk')]);
    el.innerHTML = s.map(([k, txt]) => `<li data-sg="${k}"><span>${esc(txt)}</span>${k !== 'ok' && k !== 'tempo' ? `<button class="btn sm">${t('apply')}</button>` : ''}</li>`).join('');
  },
  applySuggestion(k) {
    snapshot(); const L = patternLen(P);
    if (k === 'solo') P.tracks.forEach(x => x.solo = false);
    if (k === 'duck') P.tracks.forEach(x => { if (x.type === 'inst' && (x.oct || 4) <= 4) x.duck = true; });
    if (k === 'lead') { const notes = blankNotes(); addTrack({ type: 'inst', inst: SCALES[P.scale].g === 'p' ? 'santur' : 'pluck', name: '', notes, oct: 5 }, true); const tr = P.tracks[P.tracks.length - 1]; tr.name = nm(INST_NAMES[tr.inst]); this.fillTrack(tr); return; }
    if (k === 'kick') { const [voice, params] = kitVoice('808', 'kick'); addTrack({ type: 'drum', voice, params, role: 'kick', name: nm(ROLE_NAMES.kick), steps: Array.from({ length: L }, (_, i) => i % (P.spb === 12 ? 6 : 4) === 0 ? 1 : 0) }, true); }
    if (k === 'pan') { let p = -0.4; P.tracks.forEach(x => { if (Math.abs(x.pan) < 0.05 && x.type === 'inst' && (x.oct || 4) > 2) { x.pan = p; p = -p; } else if (Math.abs(x.pan) < 0.05 && /hat|shaker|conga|Tek|riq/.test(x.role || '')) { x.pan = p * 0.6; p = -p; } }); }
    if (k === 'arr') { P.sections = autoSections(P); }
    if (k === 'persian') { const notes = blankNotes(); addTrack({ type: 'inst', inst: 'santur', name: nm(INST_NAMES.santur), notes, oct: 5 }, true); this.fillTrack(P.tracks[P.tracks.length - 1]); return; }
    if (k === 'rev') P.tracks.forEach(x => x.rev = x.type === 'inst' ? 0.2 : 0.08);
    syncAll(); renderStudio(); save();
  },
  /* ---------- Sample forge + daily pack ("automatic updates": a fresh set of synthesized sounds each day) ---------- */
  dailyPack() {
    const d = new Date(), seed = d.getFullYear() * 1000 + (d.getMonth() + 1) * 40 + d.getDate();
    this.daily = ['kick', 'snare', 'hat', 'perc', 'kick', 'perc'].map((k, i) => ({ ...forgeSample(k, seed * 7 + i), name: [`پک امروز · ${nm(ROLE_NAMES[k]) || 'پرکاشن'} ${i + 1}`, `Today's pack · ${k} ${i + 1}`], id: `daily:${seed}:${i}`, cat: 'daily', note: 60 }));
    this.dayLabel = d.toLocaleDateString(LANG === 'fa' ? 'fa-IR' : 'en-GB');
  },
  forge(kind, n = 4) {
    const base = Date.now() % 1e6;
    for (let i = 0; i < n; i++) { const k = kind === 'any' ? ['kick', 'snare', 'hat', 'perc'][i % 4] : kind; const s = forgeSample(k, base + i * 101); this.forged.unshift({ ...s, id: 'forge:' + (base + i), cat: 'forged', note: 60, name: [`ساخته‌شده · ${nm(ROLE_NAMES[s.role]) || k} #${(base + i) % 1000}`, `Forged ${k} #${(base + i) % 1000}`] }); }
    this.forged = this.forged.slice(0, 60);
    try { localStorage.setItem('amy.forged', JSON.stringify(this.forged)); } catch (e) { }
    LIB.render(); toast(t('forgedN') + ' ' + n);
  },
  async designSample(desc) {
    if (!this.sample) { this.forge('any', 4); return; }
    $('#forgeAi').disabled = true;
    try {
      const prompt = `Design ONE drum/percussion sound for a Web Audio synth from this description: "${desc}". Reply with JSON only: {"voice": one of ["kick","snare","hat","tom","conga","clap"], "params": {...}, "name": short name in the same language as the description}. Param ranges: kick {f0:80-260,f1:30-70,pd:0.02-0.2,dec:0.15-1.2,click:0-1,drive:0-0.8}; snare {tone:120-320,mix:0.4-0.95,nDec:0.05-0.4,hp:400-3000}; hat {dec:0.02-0.6,hp:4000-11000,base:30-80}; tom/conga {f:60-500,dec:0.05-0.8}; clap {f:700-2000,tail:0.1-0.5}.`;
      const j = await this.sample.json(prompt);
      if (!j || !DR[j.voice]) throw new Error('bad design');
      const s = { voice: j.voice, params: j.params || {}, role: j.voice, id: 'forge:' + Date.now(), cat: 'forged', note: 60, name: [String(j.name || desc).slice(0, 40), String(j.name || desc).slice(0, 40)] };
      this.forged.unshift(s); try { localStorage.setItem('amy.forged', JSON.stringify(this.forged)); } catch (e) { }
      LIB.render(); LIB.preview(s); toast(t('designed') + ': ' + s.name[0]);
    } catch (e) { toast(t('aiError') + ' ' + (e.code || e.message || ''), 'warn'); }
    finally { $('#forgeAi').disabled = false; }
  },
};
function projectSummary() {
  return { title: P.title, bpm: P.bpm, key: NOTE_NAMES[P.root], scale: P.scale, meter: P.spb === 12 ? '6/8' : '4/4', bars: P.bars, swing: P.swing, master: P.master,
    tracks: P.tracks.map(tr => ({ id: tr.id, name: tr.name, type: tr.type, instrument: tr.inst || tr.voice, role: tr.role, volume: tr.vol, pan: tr.pan, mute: tr.mute, reverb: tr.rev, hits: tr.steps ? tr.steps.filter(Boolean).length : tr.notes.filter(a => a.length).length })),
    sections: P.sections.map(s => ({ name: s.name, bars: s.bars })) };
}
/* On-device fallback agent: understands simple Persian/English commands */
function localAgent(text) {
  const s = text.toLowerCase(), out = [];
  const num = s.match(/(\d{2,3})\s*(bpm|بی‌پی‌ام|تمپو)?/);
  const fa2en = x => x.replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d));
  const s2 = fa2en(s); const m2 = s2.match(/(?:bpm|tempo|تمپو|سرعت)\D{0,4}(\d{2,3})|(\d{2,3})\s*(?:bpm|بی پی ام)/);
  const genres = { house: /house|هاوس/, techno: /techno|تکنو/, trap: /trap|ترپ/, hiphop: /hip|رپ|هیپ/, lofi: /lo-?fi|لوفای/, dnb: /dnb|drum ?and ?bass|درام اند بیس/, reggaeton: /reggaeton|رگیتون/, afrobeat: /afro|افرو/, edm: /edm|ای دی ام/, synthwave: /synthwave|سینث/, persianPop: /persian pop|پاپ|۶\/۸|6\/8|شش و هشت/, bandari: /bandari|بندری/, persianClassic: /classical|سنتی|اصیل/, kurdish: /kurd|کردی/, maqsum: /arab|عربی/, bollywood: /bollywood|هندی/, kpop: /k-?pop|کی ?پاپ/ };
  const g = Object.keys(genres).find(k => genres[k].test(s));
  const mood = /sad|calm|غمگین|آرام|آروم/.test(s) ? 'calm' : /happy|energetic|شاد|پرانرژی|هیجان/.test(s) ? 'energetic' : 'normal';
  const scale = Object.keys(SCALES).find(k => s.includes(k.toLowerCase()) || s.includes(SCALES[k].fa.replace('دستگاه ', '').replace('مقام ', '').replace('آواز ', '')));
  if (g) { AI.compose({ genre: g, mood, scale, root: P.root }); out.push(t('laComposed') + ' ' + P.title); }
  if (m2) { const v = +(m2[1] || m2[2]); if (v >= 40 && v <= 220) { P.bpm = v; if (MIX) applyMaster(MIX, P); renderStudio(); out.push('BPM → ' + v); } }
  if (/master|mix|میکس|مستر/.test(s)) { AI.autoMix(); out.push(t('laMix')); }
  if (/arrang|تنظیم|ترتیب|ساختار/.test(s)) { AI.arrange(); out.push(t('laArr')); }
  if (!g && scale) { transposeProject(P.root, scale); renderStudio(); out.push(t('laScale') + ' ' + lname(SCALES[scale])); }
  if (/play|پخش/.test(s)) { play(); out.push('▶'); }
  if (/stop|توقف|قطع/.test(s)) { stop(); }
  return out.length ? out.join('\n') : t('laHelp');
}
/* ---------- Audio analysis & cleanup ---------- */
async function cleanupBuffer(buf) {
  const sr = buf.sampleRate, ch = buf.numberOfChannels, len = buf.length;
  const oc = new OfflineAudioContext(ch, len, sr); const s = oc.createBufferSource(); s.buffer = buf;
  chain(s, F(oc, 'highpass', 75, 0.7), F(oc, 'lowpass', 15500, 0.7), F(oc, 'peaking', 60, 4, -8), oc.destination); s.start();
  const out = await oc.startRendering();
  // Downward expander (noise gate) driven by a noise floor estimate
  const win = Math.floor(sr * 0.01), frames = Math.floor(len / win), lv = new Float32Array(frames), x0 = out.getChannelData(0);
  for (let f = 0; f < frames; f++) { let e = 0; for (let i = f * win; i < (f + 1) * win; i++) e += x0[i] * x0[i]; lv[f] = Math.sqrt(e / win); }
  const sorted = [...lv].sort((a, b) => a - b), floor = sorted[Math.floor(frames * 0.1)] || 0, thr = floor * 3 + 1e-4;
  let g = 1; const gains = new Float32Array(frames);
  for (let f = 0; f < frames; f++) { const tgt = lv[f] > thr ? 1 : Math.pow(lv[f] / thr, 2); g += (tgt - g) * (tgt > g ? 0.6 : 0.08); gains[f] = g; }
  for (let c = 0; c < ch; c++) { const x = out.getChannelData(c); for (let i = 0; i < len; i++) { const f = Math.min(frames - 1, Math.floor(i / win)); x[i] *= gains[f]; } }
  return { buf: out, floorDb: 20 * Math.log10(floor + 1e-9) };
}
function bindAI() {
  $('#chatForm').addEventListener('submit', e => { e.preventDefault(); const v = $('#chatIn').value; $('#chatIn').value = ''; ensureCtx(); AI.chat(v); });
  $('#chatChips').onclick = e => { const b = e.target.closest('[data-q]'); if (b) { ensureCtx(); AI.chat(b.dataset.q); } };
  $('#btnCompose').onclick = () => { ensureCtx(); AI.compose({}); };
  $('#btnSurprise').onclick = () => { ensureCtx(); const gs = Object.keys(GENRES); AI.compose({ genre: gs[Math.floor(Math.random() * gs.length)], root: Math.floor(Math.random() * 12), mood: ['calm', 'normal', 'energetic'][Math.floor(Math.random() * 3)] }); };
  $('#btnAutoMix2').onclick = () => { ensureCtx(); AI.autoMix(); };
  $('#btnArrange').onclick = () => AI.arrange();
  $('#suggest').onclick = e => { const li = e.target.closest('[data-sg]'); if (li && e.target.closest('button')) { ensureCtx(); AI.applySuggestion(li.dataset.sg); } };
  $('#forgeBtn').onclick = () => AI.forge($('#forgeKind').value, 4);
  $('#forgeAi').onclick = () => AI.designSample($('#forgeDesc').value || 'deep punchy kick');
  $('#anFile').onchange = async e => {
    const f = e.target.files[0]; if (!f) return; ensureCtx();
    try {
      const buf = await ctx.decodeAudioData(await f.arrayBuffer()); AN.buf = buf; AN.name = f.name;
      const b = detectBpm(buf), k = detectKey(buf), l = analyzeBuffer(buf);
      AN.bpm = b.bpm; AN.key = k.name;
      $('#anOut').innerHTML = `<div class="kv"><span>${t('file')}</span><b>${esc(f.name)}</b></div><div class="kv"><span>${t('length')}</span><b>${fmtTime(buf.duration)}</b></div><div class="kv"><span>BPM</span><b>${b.bpm}</b></div><div class="kv"><span>${t('key')}</span><b>${esc(k.name)}</b> <small>${t('confidence')} ${(k.confidence * 100).toFixed(0)}%</small></div><div class="kv"><span>${t('loudness')}</span><b>${l.db.toFixed(1)} dB RMS · ${t('peak')} ${l.peakDb.toFixed(1)} dB</b></div>`;
      $('#anActions').hidden = false;
    } catch (er) { toast(t('decodeFail'), 'warn'); }
  };
  $('#anClean').onclick = async () => { if (!AN.buf) return; $('#anClean').disabled = true; const r = await cleanupBuffer(AN.buf); AN.clean = r.buf; $('#anClean').disabled = false; toast(t('cleaned') + ' (' + t('noiseFloor') + ' ' + r.floorDb.toFixed(0) + ' dB)'); const s = ctx.createBufferSource(); s.buffer = r.buf; s.connect(MIX.bus); s.start(); };
  $('#anDeck').onclick = () => { if (!AN.buf) return; DJ.tracks.push({ name: AN.name, buf: AN.clean || AN.buf, bpm: AN.bpm, key: AN.key, src: 'user' }); renderDJList(); toast(t('addedToDJ')); };
  $('#anLib').onclick = () => { if (!AN.buf) return; const id = 'user:' + Date.now(); USER_BUFS[id] = AN.clean || AN.buf; const st = blankSteps(); st[0] = 1; addTrack({ type: 'sample', voice: id, name: AN.name.slice(0, 16), steps: st }); };
  $('#anSave').onclick = () => { if (AN.clean) exportMp3(AN.clean, 'amy-cleaned.mp3'); else toast(t('needProcess'), 'warn'); };
}
const AN = { buf: null, clean: null, name: '' };
