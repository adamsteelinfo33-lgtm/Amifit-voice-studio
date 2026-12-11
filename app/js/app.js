/* Amifit voice Studio — i18n (Persian / English, RTL), library browser, export, set recording, boot */
'use strict';
let LANG = 'fa';
try { LANG = localStorage.getItem('amy.lang') || 'fa'; } catch (e) { }
const T = {
  fa: {
    automation: 'اتوماسیون', autoOff: 'خاموش', autoCut: 'فرکانس فیلتر', autoVol: 'بلندی', autoSweep: 'سوییپ خودکار', inserts: 'افکت‌های ترک (اینسرت)', addFx: 'افزودن افکت', smartChain: 'زنجیره افکت هوشمند', smartChainDone: 'زنجیره افکت حرفه‌ای چیده شد', noInserts: 'افکتی روی این ترک نیست.', vocalists: 'خواننده‌های مجازی',
    fp_low: 'بم', fp_midF: 'فرکانس میانه', fp_mid: 'میانه', fp_high: 'زیر', fp_hpf: 'های‌پس', fp_thr: 'آستانه', fp_ratio: 'نسبت', fp_att: 'حمله', fp_rel: 'رهاسازی', fp_gain: 'گین', fp_amt: 'شدت', fp_tone: 'رنگ صدا', fp_mix: 'ترکیب', fp_rate: 'سرعت', fp_depth: 'عمق', fp_fb: 'بازخورد', fp_cut: 'کات‌آف', fp_q: 'رزونانس', fp_bits: 'بیت', fp_width: 'پهنا', fp_ms: 'تأخیر', fp_time: 'زمان', fp_type: 'فضا',
    uiLang: 'زبان رابط', translating: 'در حال ترجمه رابط', translated: 'رابط ترجمه شد', translateFail: 'ترجمه انجام نشد؛ انگلیسی نمایش داده می‌شود',
    appSub: 'استودیوی موسیقی هوشمند', vStudio: 'استودیو', vDJ: 'دیجی', vVoices: 'صداها', vLip: 'همخوانی لب', vAI: 'Amifit voice AI', power: 'روشن کردن استودیو', powerSub: 'برای فعال شدن صدا یک بار کلیک کنید. همه سازها و سمپل‌ها همین‌جا در مرورگر ساخته می‌شوند.',
    play: 'پخش', stopT: 'توقف', pattern: 'پترن', song: 'آهنگ', bars: 'میزان', swing: 'سوئینگ', key: 'گام', export: 'خروجی MP3', recSet: 'ضبط زنده', untitled: 'پروژه بدون نام', undo: 'برگرداندن', redo: 'دوباره',
    library: 'کتابخانه سمپل', search: 'جستجو در سمپل‌ها…', all: 'همه', drums: 'درام', persian: 'ایرانی و شرقی', inst: 'سازها', bass: 'بیس', chords: 'آکورد', vocal: 'آواز', fx: 'افکت', loops: 'لوپ', daily: 'پک امروز', forged: 'ساخته‌شده',
    arrangement: 'تایم‌لاین آهنگ', tracks: 'ترک‌ها', pianoRoll: 'ویرایشگر', mixer: 'میکسر', emptyRack: 'هنوز ترکی ندارید. از کتابخانه یک سمپل اضافه کنید یا در Amifit voice AI یک آهنگ بسازید.', selectTrack: 'یک ترک را انتخاب کنید.',
    mute: 'بی‌صدا', solo: 'تک', volume: 'بلندی', pan: 'چپ/راست', delete: 'حذف', instrument: 'ساز', octave: 'اکتاو', preview: 'شنیدن', clear: 'پاک کردن', aiFill: 'پر کردن هوشمند', velHint: 'برای تنظیم شدت ضربه‌ها روی ستون‌ها بکشید. Shift+کلیک = ضربه نرم.', reverb: 'ریورب', delay: 'دیلی', sidechain: 'سایدچین با کیک', master: 'مستر', high: 'زیر', mid: 'میانه', low: 'بم', comp: 'کمپرسور', vocalTrack: 'ترک آواز',
    grpWestern: 'گام‌های غربی', grpPersian: 'دستگاه‌های ایرانی (ربع‌پرده)', grpArabic: 'مقام‌های عربی', persianInst: 'سازهای ایرانی و شرقی', worldInst: 'سازهای جهان', keys: 'کیبورد', synths: 'سینث‌ها', basses: 'بیس‌ها', vocalSynth: 'آواز سینث',
    added: 'اضافه شد', rendering: 'در حال ساخت', loadedDeck: 'بارگذاری در دک', needBoth: 'هر دو دک باید آهنگ داشته باشند', synced: 'همگام شد', aiMixStart: 'میکس هوشمند شروع می‌شود تا', aiMixDone: 'انتقال تمام شد', noTrack: 'آهنگی بارگذاری نشده', yourFile: 'فایل شما', generated: 'ساخته‌شده', loadTo: 'به دک',
    deckA: 'دک A', deckB: 'دک B', tempo: 'تمپو / زیر و بمی', cue: 'کیو', sync: 'سینک', hotcues: 'کیوهای سریع', loop: 'لوپ', exit: 'خروج', trim: 'گین', filter: 'فیلتر', echo: 'اکو', crossfader: 'کراس‌فیدر', autoMixDJ: 'میکس هوشمند (AI)', browser: 'آهنگ‌ها', djHint: 'کلیدها: Q و P پخش دک‌ها · ۱ تا ۴ و ۷ تا ۰ کیوهای سریع · Shift+کلیک کیو را پاک می‌کند · روی موج بکشید تا جلو و عقب بروید', djDrop: 'فایل صوتی خودتان را اینجا رها کنید یا', chooseFile: 'انتخاب فایل',
    languages: 'زبان‌ها', langSearch: 'جستجوی زبان…', voicesN: 'صدا', noVoice: 'صدای نصب‌شده ندارد', defaultVoice: 'صدای پیش‌فرض سیستم', text: 'متن', textPh: 'متنی که می‌خواهید خوانده شود…', voice: 'صدا', engine: 'موتور', engBrowser: 'صدای مرورگر (همه زبان‌های نصب‌شده)', engClaude: 'صدای Claude (چندزبانه)', pitch: 'زیر و بمی', rate: 'سرعت', effect: 'افکت', speak: 'بخوان', stop: 'توقف', addVocal: 'افزودن به ترک آواز', sing: 'بخوان با آواز سینث (روی ملودی)', designVoice: 'ساخت صدای جدید', toLip: 'همخوانی روی تصویر',
    noVoiceWarn: 'این دستگاه برای این زبان صدای نصب‌شده ندارد؛ مرورگر با صدای پیش‌فرض می‌خواند. از تنظیمات سیستم‌عامل می‌توانید بسته صدای این زبان را نصب کنید یا موتور Claude را انتخاب کنید.', claudeVoiceOn: 'صدای Claude فعال است.', claudeVoiceOff: 'صدای Claude در این نما در دسترس نیست.', designedVoices: 'صداهای ساخته‌شده', noDesigned: 'هنوز صدایی نساخته‌اید.', use: 'استفاده',
    trWarm: 'گرم', trBright: 'روشن', trDeep: 'بم و عمیق', trFast: 'سریع', trSoft: 'نرم', trRobotic: 'رباتیک', voiceCreated: 'صدای جدید ساخته شد', vocalAdded: 'ترک آواز اضافه شد', singAdded: 'آواز سینث روی ملودی اضافه شد', ttsFail: 'خواندن متن انجام نشد',
    fxRack: 'افکت روی صدا (فایل)', fxRackSub: 'یک فایل صدا (ضبط خودتان، خروجی TTS یا ElevenLabs) بدهید تا افکت روی خود صدا اعمال شود.', applyFx: 'اعمال افکت', listen: 'شنیدن', toTrack: 'به ترک', saveMp3: 'ذخیره MP3', fileLoaded: 'فایل بارگذاری شد', decodeFail: 'این فایل صوتی خوانده نشد', needFile: 'اول یک فایل صوتی انتخاب کنید', needProcess: 'اول پردازش را انجام دهید', speechNote: 'صدای مرورگر را نمی‌توان مستقیم ضبط کرد؛ برای افکت کامل، صدا را به‌صورت فایل بدهید یا از آواز سینث استفاده کنید.',
    lipTitle: 'همخوانی لب روی عکس یا ویدیو', lipSub: 'عکس یا ویدیو بدهید، روی دهان کلیک کنید، سپس صدا را انتخاب و پخش کنید.', lipMedia: 'عکس / ویدیو', lipAudioF: 'فایل صدا', lipUseMix: 'استفاده از صدای استودیو', lipSize: 'اندازه دهان', lipStyleL: 'سبک', natural: 'طبیعی', cartoon: 'کارتونی', lipStart: 'پخش و همخوانی', lipRecord: 'ضبط ویدیو', lipHintT: 'روی دهان در تصویر کلیک کنید', lipEmpty: 'یک عکس یا ویدیو انتخاب کنید', lipSrcAudio: 'منبع: فایل صدا', lipSrcSpeech: 'منبع: متن به صدا', lipNeedSrc: 'یک منبع صدا انتخاب کنید', lipMixOn: 'دهان با صدای استودیو حرکت می‌کند', recUnsupported: 'ضبط در این مرورگر پشتیبانی نمی‌شود', recStarted: 'ضبط شروع شد؛ برای پایان دوباره بزنید',
    aiHub: 'مرکز Amifit voice AI', aiHubSub: 'یک دستیار برای همه هوش‌مصنوعی‌ها: هر سرویس که وصل باشد، Amifit voice از آن استفاده می‌کند.', providers: 'سرویس‌های هوش مصنوعی', stLive: 'فعال', stClaudeWait: 'در انتظار اجازه در صفحه', stConnector: 'در حساب Claude شما وصل است؛ از گفتگوی پروژه در دسترس است', stBackend: 'نیاز به سرور Amifit voice و کلید API (مرحله بعد)',
    cap_compose: 'آهنگسازی', cap_mix: 'میکس', cap_arrange: 'تنظیم', cap_analyze: 'آنالیز', cap_forge: 'ساخت سمپل', cap_chat: 'گفتگو', cap_edit: 'ویرایش خودکار', cap_design: 'طراحی صدا', cap_voices: 'صداها', cap_tts: 'متن به صدا', cap_music: 'تولید موسیقی',
    producer: 'تهیه‌کننده هوشمند', onDevice: 'موتور داخلی', chatHello: 'سلام! من Amifit voice هستم. بگو چه بسازیم: مثلاً «یک آهنگ بندری شاد با تمپو ۱۲۸ بساز» یا «بیس رو کم کن و میکس و مستر کن».', chatPh: 'به Amifit voice بگویید چه کند…', send: 'ارسال',
    q1: 'یک آهنگ پاپ ایرانی ۶/۸ در دستگاه شور بساز', q2: 'میکس و مستر خودکار انجام بده', q3: 'آهنگ رو کامل تنظیم کن و پخش کن', q4: 'یک ملودی سنتور اضافه کن', q5: 'چه پیشنهادی برای بهتر شدن این آهنگ داری؟',
    compose: 'آهنگسازی خودکار', genre: 'سبک', mood: 'حال و هوا', calm: 'آرام', normal: 'معمولی', energetic: 'پرانرژی', root: 'تونیک', scaleL: 'گام / دستگاه', generate: 'بساز', surprise: 'غافلگیرم کن',
    autoMix: 'میکس و مستر خودکار', autoMixSub: 'بلندی هر ترک اندازه‌گیری و متعادل می‌شود، پن و ریورب تنظیم می‌شود و مستر به بلندی هدف می‌رسد.', runMix: 'اجرا', autoArrange: 'تنظیم خودکار ساختار', autoArrangeSub: 'اینترو، بند، اوج‌گیری، دراپ، بریک و اوترو با افکت‌های انتقال.', runArr: 'تنظیم کن',
    suggestions: 'پیشنهادهای هوشمند', apply: 'اعمال', sgSolo: 'یک ترک روی «تک» مانده؛ بقیه شنیده نمی‌شوند.', sgDuck: 'کیک و بیس با هم تداخل دارند؛ سایدچین را روشن کنید.', sgLead: 'آهنگ ملودی اصلی ندارد؛ یک لید اضافه کنید.', sgKick: 'ترک کیک وجود ندارد.', sgPan: 'ترک‌های زیادی وسط هستند؛ پن‌بندی برای فضای بازتر.', sgArr: 'برای آهنگ کامل، ساختار را تنظیم کنید.', sgPersian: 'گام ایرانی انتخاب شده؛ یک ساز ایرانی مثل سنتور اضافه کنید.', sgRev: 'میکس خشک است؛ کمی ریورب فضای بهتری می‌دهد.', sgTempo: 'تمپو برای ۶/۸ خیلی بالاست.', sgOk: 'همه چیز خوب به نظر می‌رسد.',
    forge: 'کارگاه ساخت سمپل', forgeSub: 'سمپل‌های کاملاً جدید با تغییر پارامترهای سینتز؛ هر روز هم یک پک تازه خودکار اضافه می‌شود.', forgeKind: 'نوع', any: 'ترکیبی', forge4: 'ساخت ۴ سمپل', describe: 'توصیف صدا', describePh: 'مثلاً: کیک عمیق و خشن برای ترپ', designAi: 'طراحی با هوش مصنوعی', forgedN: 'سمپل جدید ساخته شد:', designed: 'سمپل طراحی شد',
    analyze: 'آنالیز و پاکسازی صدا', analyzeSub: 'تشخیص تمپو، گام و بلندی، حذف نویز و هام برق.', file: 'فایل', length: 'طول', loudness: 'بلندی', peak: 'پیک', confidence: 'اطمینان', clean: 'حذف نویز', toDeck: 'به دیجی', cleaned: 'نویز گرفته شد', noiseFloor: 'کف نویز', addedToDJ: 'به فهرست دیجی اضافه شد',
    analyzing: 'در حال آنالیز', track: 'ترک', role: 'نقش', measured: 'اندازه‌گیری', before: 'قبل', after: 'بعد', masterReport: 'مستر:', gain: 'گین', limiter: 'لیمیتر', mixDone: 'میکس و مستر انجام شد', composed: 'ساخته شد', filled: 'پر شد', arranged: 'ساختار آهنگ تنظیم شد',
    rateLimited: 'درخواست‌ها زیاد شده؛ کمی بعد دوباره امتحان کنید.', notGranted: 'دسترسی Claude داده نشد؛ با موتور داخلی انجام شد:', aiError: 'خطا:', laComposed: 'ساخته شد:', laMix: 'میکس و مستر در حال انجام است.', laArr: 'ساختار تنظیم شد.', laScale: 'گام تغییر کرد:', laHelp: 'با موتور داخلی می‌توانم: سبک (مثلاً بندری، ترپ، سنتی)، حال‌وهوا (شاد/آرام)، تمپو (مثلاً تمپو ۱۲۰)، «میکس»، «تنظیم»، «پخش» و «توقف» را انجام دهم.',
    exporting: 'در حال ساخت خروجی', exported: 'فایل آماده ذخیره است', exportFail: 'ساخت خروجی انجام نشد', saveDenied: 'ذخیره انجام نشد', mp3Missing: 'کتابخانه MP3 بارگذاری نشد', recSetOn: 'ضبط ست شروع شد', recSetOff: 'ضبط تمام شد', sampleNote: 'همه صداها با Web Audio ساخته می‌شوند؛ بدون مشکل حق نشر.',
  },
  en: {
    automation: 'Automation', autoOff: 'Off', autoCut: 'Filter cutoff', autoVol: 'Volume', autoSweep: 'Auto sweep', inserts: 'Track effects (inserts)', addFx: 'Add effect', smartChain: 'Smart effect chain', smartChainDone: 'Pro effect chain set up', noInserts: 'No effects on this track.', vocalists: 'Virtual singers',
    fp_low: 'Low', fp_midF: 'Mid freq', fp_mid: 'Mid', fp_high: 'High', fp_hpf: 'High-pass', fp_thr: 'Threshold', fp_ratio: 'Ratio', fp_att: 'Attack', fp_rel: 'Release', fp_gain: 'Gain', fp_amt: 'Amount', fp_tone: 'Tone', fp_mix: 'Mix', fp_rate: 'Rate', fp_depth: 'Depth', fp_fb: 'Feedback', fp_cut: 'Cutoff', fp_q: 'Resonance', fp_bits: 'Bits', fp_width: 'Width', fp_ms: 'Delay', fp_time: 'Time', fp_type: 'Space',
    uiLang: 'Interface language', translating: 'Translating the interface', translated: 'Interface translated', translateFail: 'Translation failed; showing English',
    appSub: 'AI music studio', vStudio: 'Studio', vDJ: 'DJ', vVoices: 'Voices', vLip: 'Lip-sync', vAI: 'Amifit voice AI', power: 'Power on the studio', powerSub: 'Click once to enable audio. Every instrument and sample is synthesized right here in your browser.',
    play: 'Play', stopT: 'Stop', pattern: 'Pattern', song: 'Song', bars: 'bars', swing: 'Swing', key: 'Key', export: 'Export MP3', recSet: 'Record live', untitled: 'Untitled project', undo: 'Undo', redo: 'Redo',
    library: 'Sample library', search: 'Search samples…', all: 'All', drums: 'Drums', persian: 'Persian & Eastern', inst: 'Instruments', bass: 'Bass', chords: 'Chords', vocal: 'Vocal', fx: 'FX', loops: 'Loops', daily: "Today's pack", forged: 'Forged',
    arrangement: 'Song timeline', tracks: 'Tracks', pianoRoll: 'Editor', mixer: 'Mixer', emptyRack: 'No tracks yet. Add a sample from the library or compose a song in Amifit voice AI.', selectTrack: 'Select a track.',
    mute: 'Mute', solo: 'Solo', volume: 'Volume', pan: 'Pan', delete: 'Delete', instrument: 'Instrument', octave: 'Octave', preview: 'Preview', clear: 'Clear', aiFill: 'Smart fill', velHint: 'Drag the bars to set hit velocity. Shift+click = soft hit.', reverb: 'Reverb', delay: 'Delay', sidechain: 'Sidechain to kick', master: 'Master', high: 'High', mid: 'Mid', low: 'Low', comp: 'Compressor', vocalTrack: 'Vocal track',
    grpWestern: 'Western scales', grpPersian: 'Persian dastgah (quarter-tones)', grpArabic: 'Arabic maqam', persianInst: 'Persian & Eastern instruments', worldInst: 'World instruments', keys: 'Keys', synths: 'Synths', basses: 'Basses', vocalSynth: 'Vocal synth',
    added: 'Added', rendering: 'Rendering', loadedDeck: 'Loaded deck', needBoth: 'Both decks need a track', synced: 'Synced', aiMixStart: 'AI mix starts in', aiMixDone: 'Transition finished', noTrack: 'No track loaded', yourFile: 'Your file', generated: 'Generated', loadTo: 'Deck',
    deckA: 'Deck A', deckB: 'Deck B', tempo: 'Tempo / pitch', cue: 'Cue', sync: 'Sync', hotcues: 'Hot cues', loop: 'Loop', exit: 'Exit', trim: 'Trim', filter: 'Filter', echo: 'Echo', crossfader: 'Crossfader', autoMixDJ: 'AI transition', browser: 'Tracks', djHint: 'Keys: Q and P play the decks · 1–4 and 7–0 hot cues · Shift+click clears a cue · drag the waveform to scrub', djDrop: 'Drop your own audio file here or', chooseFile: 'choose a file',
    languages: 'Languages', langSearch: 'Search languages…', voicesN: 'voices', noVoice: 'no installed voice', defaultVoice: 'System default voice', text: 'Text', textPh: 'Text to be spoken…', voice: 'Voice', engine: 'Engine', engBrowser: 'Browser voice (all installed languages)', engClaude: 'Claude voice (multilingual)', pitch: 'Pitch', rate: 'Rate', effect: 'Effect', speak: 'Speak', stop: 'Stop', addVocal: 'Add to vocal track', sing: 'Sing it with the vocal synth', designVoice: 'Create a new voice', toLip: 'Lip-sync on a picture',
    noVoiceWarn: 'This device has no installed voice for this language, so the browser uses its default. Install the language voice pack in your OS settings, or choose the Claude engine.', claudeVoiceOn: 'Claude voice is available.', claudeVoiceOff: 'Claude voice is not available in this view.', designedVoices: 'Your created voices', noDesigned: 'No voices created yet.', use: 'Use',
    trWarm: 'Warm', trBright: 'Bright', trDeep: 'Deep', trFast: 'Fast', trSoft: 'Soft', trRobotic: 'Robotic', voiceCreated: 'New voice created', vocalAdded: 'Vocal track added', singAdded: 'Vocal synth melody added', ttsFail: 'Speech failed',
    fxRack: 'Voice effects (file)', fxRackSub: 'Give a voice file (your recording, a TTS export or ElevenLabs) and effects are applied to the audio itself.', applyFx: 'Apply effect', listen: 'Listen', toTrack: 'To track', saveMp3: 'Save MP3', fileLoaded: 'File loaded', decodeFail: 'Could not read this audio file', needFile: 'Choose an audio file first', needProcess: 'Process it first', speechNote: 'Browser speech cannot be captured directly; for full effects, give the voice as a file or use the vocal synth.',
    lipTitle: 'Lip-sync on a photo or video', lipSub: 'Pick a photo or video, click on the mouth, then choose a voice and play.', lipMedia: 'Photo / video', lipAudioF: 'Voice file', lipUseMix: 'Use studio audio', lipSize: 'Mouth size', lipStyleL: 'Style', natural: 'Natural', cartoon: 'Cartoon', lipStart: 'Play & sync', lipRecord: 'Record video', lipHintT: 'Click on the mouth in the picture', lipEmpty: 'Choose a photo or video', lipSrcAudio: 'Source: voice file', lipSrcSpeech: 'Source: text to speech', lipNeedSrc: 'Choose a voice source', lipMixOn: 'The mouth follows the studio audio', recUnsupported: 'Recording is not supported in this browser', recStarted: 'Recording; press again to finish',
    aiHub: 'Amifit voice AI hub', aiHubSub: 'One assistant for every AI: whichever service is connected, Amifit voice uses it.', providers: 'AI services', stLive: 'Live', stClaudeWait: 'Waiting for permission on the page', stConnector: 'Connected in your Claude account; reachable from the project chat', stBackend: 'Needs the Amifit voice server and an API key (next step)',
    cap_compose: 'compose', cap_mix: 'mix', cap_arrange: 'arrange', cap_analyze: 'analyze', cap_forge: 'sample forge', cap_chat: 'chat', cap_edit: 'auto-edit', cap_design: 'sound design', cap_voices: 'voices', cap_tts: 'TTS', cap_music: 'music generation',
    producer: 'AI producer', onDevice: 'On-device engine', chatHello: "Hi, I'm Amifit voice. Tell me what to make: e.g. “make an upbeat bandari track at 128 BPM” or “turn the bass down, then mix and master”.", chatPh: 'Tell Amifit voice what to do…', send: 'Send',
    q1: 'Make a Persian 6/8 pop song in Dastgah Shur', q2: 'Auto mix and master it', q3: 'Arrange the full song and play it', q4: 'Add a santur melody', q5: 'How can this track be improved?',
    compose: 'Auto compose', genre: 'Genre', mood: 'Mood', calm: 'Calm', normal: 'Normal', energetic: 'Energetic', root: 'Root', scaleL: 'Scale / dastgah', generate: 'Generate', surprise: 'Surprise me',
    autoMix: 'Auto mix & master', autoMixSub: 'Each track is measured and balanced, panning and reverb are set, and the master is brought to a loudness target.', runMix: 'Run', autoArrange: 'Auto arrange', autoArrangeSub: 'Intro, verse, build, drop, break and outro with transition FX.', runArr: 'Arrange',
    suggestions: 'Smart suggestions', apply: 'Apply', sgSolo: 'A track is soloed; the others are silent.', sgDuck: 'Kick and bass clash; turn on sidechain.', sgLead: 'No lead melody yet; add one.', sgKick: 'There is no kick track.', sgPan: 'Many tracks sit in the centre; pan them for width.', sgArr: 'Arrange the structure for a full song.', sgPersian: 'A Persian scale is selected; add a Persian instrument like santur.', sgRev: 'The mix is dry; a little reverb adds space.', sgTempo: 'Tempo is very high for 6/8.', sgOk: 'Everything looks good.',
    forge: 'Sample forge', forgeSub: 'Brand-new samples from mutated synthesis parameters; a fresh pack is also added automatically every day.', forgeKind: 'Type', any: 'Mixed', forge4: 'Forge 4 samples', describe: 'Describe a sound', describePh: 'e.g. deep, gritty trap kick', designAi: 'Design with AI', forgedN: 'New samples forged:', designed: 'Sample designed',
    analyze: 'Analyze & clean audio', analyzeSub: 'Detect tempo, key and loudness; remove noise and mains hum.', file: 'File', length: 'Length', loudness: 'Loudness', peak: 'peak', confidence: 'confidence', clean: 'Remove noise', toDeck: 'To DJ', cleaned: 'Noise removed', noiseFloor: 'noise floor', addedToDJ: 'Added to the DJ list',
    analyzing: 'Analyzing', track: 'Track', role: 'Role', measured: 'Measured', before: 'Before', after: 'After', masterReport: 'Master:', gain: 'gain', limiter: 'limiter', mixDone: 'Mix & master done', composed: 'Composed', filled: 'Filled', arranged: 'Song structure arranged',
    rateLimited: 'Too many requests; try again shortly.', notGranted: 'Claude access was not granted; done with the on-device engine:', aiError: 'Error:', laComposed: 'Composed:', laMix: 'Mixing and mastering…', laArr: 'Structure arranged.', laScale: 'Scale changed:', laHelp: 'With the on-device engine I understand: genres (bandari, trap, classical…), mood (happy/calm), tempo (e.g. tempo 120), “mix”, “arrange”, “play” and “stop”.',
    exporting: 'Rendering export', exported: 'File ready to save', exportFail: 'Export failed', saveDenied: 'Save did not complete', mp3Missing: 'MP3 encoder did not load', recSetOn: 'Set recording started', recSetOff: 'Recording finished', sampleNote: 'Every sound is synthesized with Web Audio; no licensing issues.',
  },
};
function t(k) { return (T[LANG] && T[LANG][k]) || T.en[k] || k; }
/* Interface languages: fa, en, de built in; any other is translated by Claude on demand and cached in this browser */
const UI_LANGS = [['fa', 'فارسی'], ['en', 'English'], ['de', 'Deutsch'], ['ar', 'العربية'], ['tr', 'Türkçe'], ['ku', 'Kurdî'], ['ckb', 'کوردی سۆرانی'], ['az', 'Azərbaycan'], ['ur', 'اردو'], ['ps', 'پښتو'], ['tg', 'Тоҷикӣ'], ['hi', 'हिन्दी'], ['bn', 'বাংলা'], ['pa', 'ਪੰਜਾਬੀ'], ['gu', 'ગુજરાતી'], ['mr', 'मराठी'], ['ta', 'தமிழ்'], ['te', 'తెలుగు'], ['kn', 'ಕನ್ನಡ'], ['ml', 'മലയാളം'], ['si', 'සිංහල'], ['ne', 'नेपाली'],
  ['es', 'Español'], ['fr', 'Français'], ['it', 'Italiano'], ['pt', 'Português'], ['nl', 'Nederlands'], ['sv', 'Svenska'], ['no', 'Norsk'], ['da', 'Dansk'], ['fi', 'Suomi'], ['is', 'Íslenska'], ['ga', 'Gaeilge'], ['cy', 'Cymraeg'], ['ca', 'Català'], ['eu', 'Euskara'], ['gl', 'Galego'], ['pl', 'Polski'], ['cs', 'Čeština'], ['sk', 'Slovenčina'], ['sl', 'Slovenščina'], ['hr', 'Hrvatski'], ['sr', 'Српски'], ['bs', 'Bosanski'], ['mk', 'Македонски'], ['bg', 'Български'], ['ro', 'Română'], ['hu', 'Magyar'], ['el', 'Ελληνικά'], ['sq', 'Shqip'], ['et', 'Eesti'], ['lv', 'Latviešu'], ['lt', 'Lietuvių'], ['uk', 'Українська'], ['be', 'Беларуская'], ['ru', 'Русский'], ['ka', 'ქართული'], ['hy', 'Հայերեն'], ['he', 'עברית'], ['yi', 'ייִדיש'], ['mt', 'Malti'], ['lb', 'Lëtzebuergesch'],
  ['kk', 'Қазақша'], ['uz', 'Oʻzbek'], ['ky', 'Кыргызча'], ['tk', 'Türkmen'], ['mn', 'Монгол'], ['ug', 'ئۇيغۇرچە'], ['zh', '中文 (简体)'], ['zh-TW', '中文 (繁體)'], ['ja', '日本語'], ['ko', '한국어'], ['th', 'ไทย'], ['lo', 'ລາວ'], ['km', 'ខ្មែរ'], ['my', 'မြန်မာ'], ['vi', 'Tiếng Việt'], ['id', 'Bahasa Indonesia'], ['ms', 'Bahasa Melayu'], ['fil', 'Filipino'], ['jv', 'Basa Jawa'],
  ['sw', 'Kiswahili'], ['am', 'አማርኛ'], ['so', 'Soomaali'], ['ha', 'Hausa'], ['yo', 'Yorùbá'], ['ig', 'Igbo'], ['zu', 'isiZulu'], ['xh', 'isiXhosa'], ['af', 'Afrikaans'], ['mg', 'Malagasy'], ['rw', 'Kinyarwanda'], ['eo', 'Esperanto'], ['la', 'Latina'], ['haw', 'ʻŌlelo Hawaiʻi'], ['mi', 'Māori'], ['qu', 'Runasimi']];
const RTL_LANGS = ['fa', 'ar', 'ur', 'ps', 'ckb', 'he', 'yi', 'ug', 'sd', 'dv'];
function loadCachedUI(code) { try { const s = localStorage.getItem('amy.ui.' + code); if (s) { const o = JSON.parse(s); for (const k in o) if (typeof o[k] === 'string') o[k] = o[k].replace(/\bAmy\b/g, 'Amifit voice'); T[code] = o; return true; } } catch (e) { } return false; }
async function setUILang(code) {
  if (!T[code] && !loadCachedUI(code)) {
    const s = AI.sample || (window.claude && claude.use ? await claude.use('sample').catch(() => null) : null);
    if (!s) { toast(t('translateFail'), 'warn'); }
    else {
      const name = (UI_LANGS.find(l => l[0] === code) || [code, code])[1];
      toast(t('translating') + ' → ' + name + '…');
      const entries = Object.entries(T.en), parts = [], out = {};
      for (let i = 0; i < entries.length; i += 90) parts.push(Object.fromEntries(entries.slice(i, i + 90)));
      try {
        for (const part of parts) {
          const j = await s.json(`Translate the JSON values of this music-studio app interface into ${name} (language code ${code}). Keep every key unchanged, keep product names (Amifit voice, Claude, ElevenLabs, BPM, MP3, DJ, FX) as is, keep it short and natural for musicians. Return only the JSON object.\n` + JSON.stringify(part));
          if (j && typeof j === 'object') for (const k in part) if (typeof j[k] === 'string') out[k] = j[k];
        }
        if (Object.keys(out).length > 50) { T[code] = out; try { localStorage.setItem('amy.ui.' + code, JSON.stringify(out)); } catch (e) { } toast(t('translated')); }
        else toast(t('translateFail'), 'warn');
      } catch (e) { toast(t('translateFail') + (e && e.code ? ' · ' + e.code : ''), 'warn'); }
    }
  }
  LANG = code; try { localStorage.setItem('amy.lang', LANG); } catch (e) { }
  refreshLang();
}
function refreshLang() { applyLang(); LIB.render(); renderAIControls(); renderStudio(); demoTracks(); VOICES.render(); AI.renderProviders(); AI.renderChat(); AI.dailyPack(); fillFxSelects(); }
function fillFxSelects() { const o = (s, a) => { const el = document.querySelector(s); if (el) el.innerHTML = a.map(([v, fa, en]) => `<option value="${v}">${LANG === 'fa' ? fa : en}</option>`).join(''); }; o('#vFx', VOICE_FX); o('#fxPreset', VOICE_FX.filter(x => x[0] !== 'none')); }
function applyLang() {
  document.documentElement.lang = LANG; document.documentElement.dir = RTL_LANGS.includes(LANG) ? 'rtl' : 'ltr';
  $$('[data-i]').forEach(el => el.textContent = t(el.dataset.i));
  $$('[data-pl]').forEach(el => el.placeholder = t(el.dataset.pl));
  $$('[data-tt]').forEach(el => el.title = t(el.dataset.tt));
  const ls = $('#uiLang'); if (ls && !ls.options.length) ls.innerHTML = UI_LANGS.map(([c, n]) => `<option value="${c}">${esc(n)}</option>`).join(''); if (ls) ls.value = LANG;
}
/* ---------- Library browser ---------- */
const LIB = {
  items: [], cat: 'all', q: '',
  init() { this.items = buildLibrary(); this.render(); },
  all() { return this.items.concat(AI.daily || [], AI.forged || []); },
  render() {
    const cats = ['all', 'vocal', 'daily', 'forged', 'drums', 'persian', 'inst', 'bass', 'chords', 'fx', 'loops'];
    $('#libCats').innerHTML = cats.map(c => `<button class="chip ${c === this.cat ? 'on' : ''}" data-cat="${c}">${t(c)}</button>`).join('');
    const q = this.q.toLowerCase();
    const list = this.all().filter(i => (this.cat === 'all' || i.cat === this.cat) && (!q || (i.name.join(' ') + ' ' + (i.tags || '')).toLowerCase().includes(q)));
    $('#libList').innerHTML = list.map(i => `<div class="li" data-id="${esc(i.id)}"><button class="li-play" data-prev aria-label="${t('preview')}">▶</button><span class="li-n">${esc(nm(i.name))}</span><span class="li-t">${esc(t(i.cat))}${i.bpm ? ' · ' + i.bpm : ''}</span><button class="li-add" data-add aria-label="${t('added')}">+</button></div>`).join('');
    $('#libCount').textContent = list.length + ' / ' + this.all().length;
  },
  find(id) { return this.all().find(i => i.id === id); },
  async preview(item) {
    ensureCtx(); const t0 = ctx.currentTime + 0.02;
    if (item.loop) { const S = makeSong({ genre: item.loop.genre, root: P.root, bpm: GENRES[item.loop.genre].bpm, bars: 2 }); const map = { drums: x => x.type === 'drum', bass: x => x.oct === 2, chords: x => x.oct === 4, lead: x => x.oct === 5 }; S.tracks = S.tracks.filter(map[item.loop.part]); S.sections = []; const b = await renderProject(S, { song: false, bars: 2 }); const s = ctx.createBufferSource(); s.buffer = b; s.connect(MIX.bus); s.start(); LIB.node = s; return; }
    const fn = voiceFn(item.voice); if (!fn) return;
    if (item.chord) [0, 4, 7].forEach(i => fn(ctx, MIX.bus, t0, item.note + i, 0.7, 1.2, item.params));
    else fn(ctx, MIX.bus, t0, item.note || 60, 0.9, item.dur || 0.6, item.params);
  },
};
/* ---------- Export & recording ---------- */
let DL = null;
async function saveFile(name, data) {
  if (!DL && window.claude && claude.use) { try { DL = await claude.use('downloads'); } catch (e) { DL = null; } }
  if (!DL) { toast(t('saveDenied') + ' (downloads)', 'warn'); return; }
  try { await DL.save({ filename: name, data }); toast(t('exported')); } catch (e) { toast(t('saveDenied') + (e && e.code ? ' · ' + e.code : ''), 'warn'); }
}
function encodeMp3(buf) {
  if (!window.lamejs) throw new Error(t('mp3Missing'));
  const ch = Math.min(2, buf.numberOfChannels), sr = buf.sampleRate, enc = new lamejs.Mp3Encoder(ch, sr, 192), out = [];
  const conv = x => { const o = new Int16Array(x.length); for (let i = 0; i < x.length; i++) o[i] = Math.max(-32768, Math.min(32767, x[i] * 32767)); return o; };
  const L = conv(buf.getChannelData(0)), R = ch > 1 ? conv(buf.getChannelData(1)) : null, block = 1152;
  for (let i = 0; i < L.length; i += block) { const d = ch > 1 ? enc.encodeBuffer(L.subarray(i, i + block), R.subarray(i, i + block)) : enc.encodeBuffer(L.subarray(i, i + block)); if (d.length) out.push(new Uint8Array(d)); }
  const e = enc.flush(); if (e.length) out.push(new Uint8Array(e));
  return new Blob(out, { type: 'audio/mpeg' });
}
async function exportMp3(buf, name) { try { await saveFile(name, encodeMp3(buf)); } catch (e) { toast(t('exportFail') + ': ' + e.message, 'warn'); } }
async function exportSong() {
  ensureCtx(); const b = $('#btnExport'); b.disabled = true; toast(t('exporting') + '…');
  try { const buf = await renderProject(P, { song: true }); await exportMp3(buf, (P.title || 'amy-song').replace(/[^\w؀-ۿ -]+/g, '').trim().replace(/\s+/g, '-') + '.mp3'); }
  catch (e) { toast(t('exportFail') + ': ' + e.message, 'warn'); } finally { b.disabled = false; }
}
let REC = null;
function toggleRecord() {
  ensureCtx();
  if (REC && REC.state === 'recording') { REC.stop(); return; }
  if (!window.MediaRecorder) return toast(t('recUnsupported'), 'warn');
  const mime = ['audio/webm;codecs=opus', 'audio/webm'].find(m => MediaRecorder.isTypeSupported(m)); const chunks = [];
  REC = new MediaRecorder(MIX.rec.stream, mime ? { mimeType: mime } : undefined);
  REC.ondataavailable = e => e.data.size && chunks.push(e.data);
  REC.onstop = () => { $('#btnRec').classList.remove('on'); toast(t('recSetOff')); saveFile('amy-live-set.webm', new Blob(chunks, { type: 'audio/webm' })); };
  REC.start(); $('#btnRec').classList.add('on'); toast(t('recSetOn'));
}
/* ---------- Views ---------- */
function showView(v) {
  $$('.view').forEach(el => el.hidden = el.id !== 'v-' + v);
  $$('.vtab').forEach(b => { b.classList.toggle('on', b.dataset.v === v); b.setAttribute('aria-selected', b.dataset.v === v); });
  if (location.hash.slice(1) !== v) history.replaceState(null, '', '#' + v);
  if (v === 'dj') for (const id of ['A', 'B']) if (DJ.ready) DJ.renderDeck(id);
}
function renderAIControls() {
  $('#cGenre').innerHTML = Object.entries(GENRES).map(([k, g]) => `<option value="${k}">${esc(lname(g))}</option>`).join('');
  $('#cRoot').innerHTML = NOTE_NAMES.map((n, i) => `<option value="${i}" ${i === 9 ? 'selected' : ''}>${n}</option>`).join('');
  $('#cScale').innerHTML = `<option value="">${LANG === 'fa' ? 'پیش‌فرض سبک' : 'Genre default'}</option>` + scaleOptions('');
  $('#chatChips').innerHTML = ['q1', 'q2', 'q3', 'q4', 'q5'].map(q => `<button class="chip" data-q="${esc(t(q))}">${esc(t(q))}</button>`).join('');
}
function boot() {
  if (!T[LANG] && !loadCachedUI(LANG)) LANG = 'en';
  P = load() || makeSong({ genre: 'persianPop', root: 2, seed: 4242 });
  selTrack = P.tracks[0]?.id;
  applyLang(); LIB.init(); AI.init(); LIB.render(); renderAIControls(); renderStudio(); demoTracks();
  bindStudio(); bindDJ(); bindVoices(); bindAI(); VOICES.init(); LIPSYNC.init();
  $$('.vtab').forEach(b => b.onclick = () => showView(b.dataset.v));
  const start = ['studio', 'dj', 'voices', 'lipsync', 'ai'].includes(location.hash.slice(1)) ? location.hash.slice(1) : 'studio';
  showView(start); addEventListener('hashchange', () => { const h = location.hash.slice(1); if (['studio', 'dj', 'voices', 'lipsync', 'ai'].includes(h)) showView(h); });
  $('#uiLang').onchange = e => setUILang(e.target.value);
  $('#libCats').onclick = e => { const b = e.target.closest('[data-cat]'); if (b) { LIB.cat = b.dataset.cat; LIB.render(); } };
  $('#libSearch').oninput = e => { LIB.q = e.target.value; LIB.render(); };
  $('#libList').onclick = e => { const row = e.target.closest('.li'); if (!row) return; const it = LIB.find(row.dataset.id); if (e.target.closest('[data-add]')) { addFromLibrary(it); } else LIB.preview(it); };
  $('#libList').addEventListener('dragstart', e => { const row = e.target.closest('.li'); if (row) e.dataTransfer.setData('text/amy', row.dataset.id); });
  $('#rack').addEventListener('dragover', e => e.preventDefault());
  $('#rack').addEventListener('drop', e => { e.preventDefault(); const id = e.dataTransfer.getData('text/amy'); if (id) addFromLibrary(LIB.find(id)); });
  $('#btnExport').onclick = exportSong; $('#btnRec').onclick = toggleRecord;
  $('#btnUndo').onclick = undo; $('#btnRedo').onclick = redo;
  $('#power').onclick = () => { ensureCtx(); $('#powerOv').remove(); };
  const djDrop = $('#djDrop');
  const addUserTrack = async f => { ensureCtx(); try { const buf = await ctx.decodeAudioData(await f.arrayBuffer()); const b = detectBpm(buf), k = detectKey(buf); DJ.tracks.push({ name: f.name, buf, bpm: b.bpm, key: k.name, src: 'user' }); renderDJList(); toast(t('fileLoaded') + ': ' + f.name); } catch (e) { toast(t('decodeFail'), 'warn'); } };
  djDrop.addEventListener('dragover', e => { e.preventDefault(); djDrop.classList.add('over'); });
  djDrop.addEventListener('dragleave', () => djDrop.classList.remove('over'));
  djDrop.addEventListener('drop', e => { e.preventDefault(); djDrop.classList.remove('over'); [...e.dataTransfer.files].forEach(addUserTrack); });
  $('#djFile').onchange = e => [...e.target.files].forEach(addUserTrack);
  document.addEventListener('keydown', e => {
    if (e.target.matches('input,textarea,select')) return;
    if (e.code === 'Space' && !$('#v-studio').hidden) { e.preventDefault(); SEQ.playing ? stop() : play(); }
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); e.shiftKey ? redo() : undo(); }
  });
}
document.addEventListener('DOMContentLoaded', boot);
