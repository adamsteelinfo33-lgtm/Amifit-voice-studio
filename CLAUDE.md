# Amifit voice Studio — rules for Claude sessions and agents

## Who and how
- Owner: Mosa. Mosa writes in Persian; answer Mosa in Persian. Code comments and commit messages stay in English.
- Product name in every UI text: **Amifit voice Studio**, assistant tab **Amifit voice AI**. Internal storage keys stay `amy.*` (never rename them, saved projects depend on them).
- FL Studio is inspiration for workflow only. Never copy its look, names, assets or layout. Virtual singers are original formant voices, never imitations of real singers.

## Layout
| Path | What |
|---|---|
| `app/index.html`, `app/style.css` | UI shell (RTL-aware) |
| `app/js/engine.js` | synth voices, drums, Persian/world instruments (signature `(c, dest, time, midi, vel, dur, params)`, live + offline) |
| `app/js/fx.js` | reverbs, delay, chorus, phaser, EQ, comp, widener (insert FX, live + offline) |
| `app/js/studio.js` | project state `P`, mixer `MIX` (`buildMixer`), live scheduler `SEQ`/`play()`/`tick()`, offline render, sequencer UI |
| `app/js/dj.js` | two decks, EQ, crossfader, sync, loops, AI transition |
| `app/js/data.js` | scales (incl. dastgah/maqam, microtonal), genres, song generator `makeSong`, sample library |
| `app/js/voices.js`, `app/js/vocals.js` | TTS in 100+ languages, voice designer, vocal FX; original virtual singers |
| `app/js/lipsync.js` | lip-sync on photo/video, WebM export |
| `app/js/ai.js` | Amifit voice AI hub: provider list, producer chat, auto mix/master/arrange, sample forge, daily pack |
| `app/js/app.js`, `app/js/i18n-de.js` | i18n table `T` (fa/en/de), library browser, export, boot |
| `app/js/update.js` | `APP_VERSION` + `CHANGELOG` (fa/en/de), projects, what's-new notice, shortcuts |
| `overlay/` | PWA layer: manifest, `sw.js`, `platform.js` (version check, device fallbacks for Claude-only services) |
| `tools/build_web.py` | builds `web/` from `app/` + `overlay/` and writes `version.json` |
| `tools/audio_smoke.mjs` | headless test: power → play → measures the master analyser; fails on silence |
| `mobile/` (Capacitor), `desktop/` (Electron) | native shells that load the URL in `app-url.txt` |
| `.github/workflows/` | `web.yml` publishes Pages; `android.yml`, `desktop.yml`, `ios.yml` build shells. `jekyll-gh-pages.yml` must stay disabled (it overwrote the app). |

The same source also runs as a Claude artifact (copy in the project files `amy-studio/`). The artifact can't fetch outside hosts and browser `speechSynthesis` audio can't be captured; outside providers (OpenAI, Gemini, music models) need a separate backend.

## Working rules
- Work on a branch and open a PR; never push to `main` directly. One PR per feature or fix.
- Every release: bump `APP_VERSION` and add a fa/en/de `CHANGELOG` entry in `app/js/update.js`, otherwise installed apps show no what's-new notice.
- Every new UI string goes into `T.fa`, `T.en` and `T.de`. Persian is the default language and the layout must work RTL.
- Every new voice/FX must work in both `AudioContext` and `OfflineAudioContext` (export uses offline render).
- No new third-party CDN without a reason; nothing that sends user audio to an outside host without a visible opt-in.
- Before a PR: `python3 tools/build_web.py && node tools/audio_smoke.mjs web` must PASS, and the page must load with no console errors.

## Agent team
Specialist agents live in `.claude/agents/`. See `docs/TEAM.md` (Persian) for who owns what and the release flow.
The main session acts as **lead**: it splits the work, hands each part to the owning agent, and runs `qa-tester` and `release-manager` last. Agents edit only the files they own; when a change crosses areas, the lead sequences it.
