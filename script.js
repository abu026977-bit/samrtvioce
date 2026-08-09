/* ============================================================
   SmartVoice AI Pro — script.js
   100% client-side text-to-speech powered by the browser's
   built-in Web Speech API (speechSynthesis). No server, no key.
============================================================ */

(() => {
  'use strict';

  /* ---------- Element refs ---------- */
  const $ = (id) => document.getElementById(id);

  const loader        = $('loader');
  const installBtn     = $('installBtn');

  const textInput      = $('textInput');
  const charCount       = $('charCount');
  const readTime        = $('readTime');
  const copyBtn          = $('copyBtn');
  const clearBtn          = $('clearBtn');
  const editorWrap         = $('editorWrap');
  const dropOverlay         = $('dropOverlay');
  const fileInput             = $('fileInput');
  const uploadBtn               = $('uploadBtn');

  const voiceSelect     = $('voiceSelect');
  const voiceSearch      = $('voiceSearch');
  const genderChips       = document.querySelectorAll('.gender-filter .chip');
  const favBtn              = $('favBtn');
  const favStrip             = $('favStrip');
  const favList                = $('favList');
  const recentStrip             = $('recentStrip');
  const recentList                = $('recentList');
  const previewBtn                  = $('previewBtn');
  const previewIconPlay              = $('previewIconPlay');
  const previewIconStop               = $('previewIconStop');
  const langFlag                        = $('langFlag');
  const langName                         = $('langName');

  const rateSlider      = $('rateSlider');
  const pitchSlider      = $('pitchSlider');
  const volSlider          = $('volSlider');
  const rateVal              = $('rateVal');
  const pitchVal               = $('pitchVal');
  const volVal                   = $('volVal');
  const volumeMeter                = $('volumeMeter');

  const playBtn         = $('playBtn');
  const playLabel         = $('playLabel');
  const pauseBtn            = $('pauseBtn');
  const resumeBtn             = $('resumeBtn');
  const stopBtn                  = $('stopBtn');
  const statusPill                 = $('statusPill');
  const waveform                     = $('waveform');

  const statVoices      = $('statVoices');
  const statLangs         = $('statLangs');

  const themeToggle     = $('themeToggle');
  const iconMoon          = $('iconMoon');
  const iconSun             = $('iconSun');

  const historyToggle   = $('historyToggle');
  const historyChevron    = $('historyChevron');
  const historyBody         = $('historyBody');
  const historyEmpty          = $('historyEmpty');
  const historyList              = $('historyList');

  const synth = window.speechSynthesis;
  const MAX_CHARS = 5000;

  let allVoices = [];
  let currentGenderFilter = 'all';
  let previewActive = false;

  /* ============================================================
     LOADER
  ============================================================ */
  function hideLoader(){ if (loader) loader.classList.add('hide'); }
  window.addEventListener('load', () => setTimeout(hideLoader, 350));
  setTimeout(hideLoader, 2500); // safety fallback

  /* ============================================================
     THEME  (persisted in localStorage)
  ============================================================ */
  function applyTheme(theme){
    document.documentElement.setAttribute('data-theme', theme);
    const isLight = theme === 'light';
    iconMoon.style.display = isLight ? 'none' : 'block';
    iconSun.style.display  = isLight ? 'block' : 'none';
    localStorage.setItem('sv_theme', theme);
  }
  themeToggle.addEventListener('click', () => {
    const current = document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
    applyTheme(current === 'light' ? 'dark' : 'light');
  });
  applyTheme(localStorage.getItem('sv_theme') || 'dark');

  /* ============================================================
     PWA INSTALL PROMPT
  ============================================================ */
  let deferredInstallPrompt = null;
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredInstallPrompt = e;
    installBtn.hidden = false;
  });
  installBtn.addEventListener('click', async () => {
    if (!deferredInstallPrompt) return;
    installBtn.hidden = true;
    deferredInstallPrompt.prompt();
    await deferredInstallPrompt.userChoice;
    deferredInstallPrompt = null;
  });
  window.addEventListener('appinstalled', () => { installBtn.hidden = true; });

  /* ============================================================
     VOICE GENDER HEURISTIC
     Web Speech API does not expose gender directly, so we infer
     it from well-known name patterns used by OS/browser voice
     packs (Google, Microsoft, Apple). Falls back to "unknown".
  ============================================================ */
  const FEMALE_HINTS = ['female','woman','zira','samantha','victoria','susan','karen','moira','tessa','fiona','allison','ava','serena','joana','luciana','paulina','sabina','yelda','xiaoxiao','aria','jenny','nanami','salli','joanna','kendra','kimberly','ivy','amala','emma','olivia','sonia','shreya','vani','farah'];
  const MALE_HINTS   = ['male','man','daniel','david','mark','george','fred','alex','tom','guy','matthew','ryan','brian','justin','kevin','eric','miguel','carlos','pablo','diego','yunus','ahmet','rishi','ravi','arnav','wavenet-d','wavenet-b'];

  function guessGender(voice){
    const n = voice.name.toLowerCase();
    if (FEMALE_HINTS.some(h => n.includes(h))) return 'female';
    if (MALE_HINTS.some(h => n.includes(h))) return 'male';
    return 'unknown';
  }

  /* ============================================================
     LANGUAGE → FLAG MAPPING
     Prefers the region in the BCP-47 tag (en-GB → 🇬🇧); falls
     back to a representative country per base language code.
  ============================================================ */
  const LANG_FALLBACK_FLAG = {
    en:'🇺🇸', ur:'🇵🇰', ar:'🇸🇦', hi:'🇮🇳', fr:'🇫🇷', de:'🇩🇪', es:'🇪🇸', it:'🇮🇹',
    pt:'🇵🇹', ru:'🇷🇺', zh:'🇨🇳', ja:'🇯🇵', ko:'🇰🇷', tr:'🇹🇷', nl:'🇳🇱', pl:'🇵🇱',
    sv:'🇸🇪', fa:'🇮🇷', bn:'🇧🇩', id:'🇮🇩', vi:'🇻🇳', th:'🇹🇭', el:'🇬🇷', he:'🇮🇱',
    cs:'🇨🇿', da:'🇩🇰', fi:'🇫🇮', no:'🇳🇴', ro:'🇷🇴', uk:'🇺🇦', hu:'🇭🇺', sk:'🇸🇰',
    ms:'🇲🇾', ta:'🇮🇳', te:'🇮🇳', mr:'🇮🇳', gu:'🇮🇳', pa:'🇮🇳', sw:'🇰🇪', af:'🇿🇦',
    sq:'🇦🇱', am:'🇪🇹', hy:'🇦🇲', az:'🇦🇿', eu:'🇪🇸', bg:'🇧🇬', ca:'🇪🇸', hr:'🇭🇷',
    et:'🇪🇪', fil:'🇵🇭', gl:'🇪🇸', ka:'🇬🇪', is:'🇮🇸', kk:'🇰🇿', km:'🇰🇭', lo:'🇱🇦',
    lv:'🇱🇻', lt:'🇱🇹', mk:'🇲🇰', ne:'🇳🇵', si:'🇱🇰', sr:'🇷🇸', sl:'🇸🇮', my:'🇲🇲', zu:'🇿🇦'
  };

  function regionToFlag(region){
    if (!/^[A-Za-z]{2}$/.test(region)) return null;
    return String.fromCodePoint(...[...region.toUpperCase()].map(c => 127397 + c.charCodeAt(0)));
  }

  function getFlag(lang){
    if (!lang) return '🌐';
    const regionMatch = lang.match(/[-_]([A-Za-z]{2})$/);
    if (regionMatch){
      const flag = regionToFlag(regionMatch[1]);
      if (flag) return flag;
    }
    const base = lang.split(/[-_]/)[0].toLowerCase();
    return LANG_FALLBACK_FLAG[base] || '🌐';
  }

  function getLanguageDisplayName(lang){
    const base = lang.split(/[-_]/)[0];
    try {
      return new Intl.DisplayNames(['en'], { type: 'language' }).of(base);
    } catch {
      return base.toUpperCase();
    }
  }

  /* ============================================================
     VOICE PREVIEW SAMPLE TEXT (per language)
  ============================================================ */
  const PREVIEW_TEXT = {
    ur: 'یہ اس آواز کا ایک مختصر نمونہ ہے۔',
    en: 'This is a short preview of this voice.',
    ar: 'هذه معاينة قصيرة لهذا الصوت.',
    hi: 'यह इस आवाज़ का एक संक्षिप्त पूर्वावलोकन है।',
    fr: 'Ceci est un bref aperçu de cette voix.',
    de: 'Dies ist eine kurze Vorschau dieser Stimme.',
    es: 'Esta es una breve vista previa de esta voz.',
    tr: 'Bu, bu sesin kısa bir önizlemesidir.',
    fa: 'این یک پیش‌نمایش کوتاه از این صداست.'
  };
  function getPreviewText(lang){
    const base = (lang || 'en').split(/[-_]/)[0].toLowerCase();
    return PREVIEW_TEXT[base] || PREVIEW_TEXT.en;
  }

  /* ============================================================
     LOAD VOICES
  ============================================================ */
  function loadVoices(){
    allVoices = synth.getVoices().map(v => ({
      voice: v,
      name: v.name,
      lang: v.lang,
      gender: guessGender(v),
      key: `${v.name}__${v.lang}`
    }));

    const langCount = new Set(allVoices.map(v => v.lang.split('-')[0])).size;
    statVoices.textContent = allVoices.length;
    statLangs.textContent = langCount > 0 ? langCount : '100+';

    renderVoiceOptions();
    renderFavorites();
    renderRecentVoices();
    renderHistory();
  }

  synth.onvoiceschanged = loadVoices;
  loadVoices();
  // Some browsers need a nudge / retry
  setTimeout(loadVoices, 300);
  setTimeout(loadVoices, 1000);

  /* ============================================================
     RENDER VOICE <select> — respects search + gender filter
  ============================================================ */
  function renderVoiceOptions(){
    const query = voiceSearch.value.trim().toLowerCase();
    const prevSelected = voiceSelect.value;

    const filtered = allVoices.filter(v => {
      const matchesGender = currentGenderFilter === 'all' || v.gender === currentGenderFilter;
      const matchesQuery = !query || v.name.toLowerCase().includes(query) || v.lang.toLowerCase().includes(query)
        || getLanguageDisplayName(v.lang).toLowerCase().includes(query);
      return matchesGender && matchesQuery;
    });

    voiceSelect.innerHTML = '';

    if (filtered.length === 0){
      const opt = document.createElement('option');
      opt.textContent = 'کوئی آواز نہیں ملی';
      opt.disabled = true;
      voiceSelect.appendChild(opt);
      updateFavButtonState();
      updateLangBadge();
      return;
    }

    // Group by language for readability
    const groups = {};
    filtered.forEach(v => {
      const label = v.lang || 'Other';
      if (!groups[label]) groups[label] = [];
      groups[label].push(v);
    });

    Object.keys(groups).sort().forEach(lang => {
      const optgroup = document.createElement('optgroup');
      const flag = getFlag(lang);
      optgroup.label = `${flag} ${lang}`;
      groups[lang].forEach(v => {
        const opt = document.createElement('option');
        opt.value = v.key;
        const icon = v.gender === 'female' ? '👩' : v.gender === 'male' ? '👨' : '🎤';
        opt.textContent = `${icon} ${v.name}`;
        optgroup.appendChild(opt);
      });
      voiceSelect.appendChild(optgroup);
    });

    // restore selection if still present, else pick first
    const stillExists = filtered.some(v => v.key === prevSelected);
    if (stillExists) voiceSelect.value = prevSelected;
    else voiceSelect.selectedIndex = 0;

    updateFavButtonState();
    updateLangBadge();
  }

  voiceSearch.addEventListener('input', renderVoiceOptions);

  genderChips.forEach(chip => {
    chip.addEventListener('click', () => {
      genderChips.forEach(c => c.classList.remove('active'));
      chip.classList.add('active');
      currentGenderFilter = chip.dataset.gender;
      renderVoiceOptions();
    });
  });

  voiceSelect.addEventListener('change', () => {
    updateFavButtonState();
    updateLangBadge();
    renderFavorites();
    renderRecentVoices();
  });

  /* ============================================================
     LANGUAGE BADGE
  ============================================================ */
  function findSelectedEntry(){
    return allVoices.find(v => v.key === voiceSelect.value) || null;
  }

  function updateLangBadge(){
    const entry = findSelectedEntry();
    if (!entry){
      langFlag.textContent = '🌐';
      langName.textContent = 'کوئی آواز منتخب نہیں';
      return;
    }
    langFlag.textContent = getFlag(entry.lang);
    langName.textContent = `${entry.name} · ${getLanguageDisplayName(entry.lang)} (${entry.lang})`;
  }

  /* ============================================================
     VOICE PREVIEW
  ============================================================ */
  function setPreviewUI(active){
    previewActive = active;
    previewBtn.classList.toggle('playing', active);
    previewIconPlay.style.display = active ? 'none' : 'block';
    previewIconStop.style.display = active ? 'block' : 'none';
  }

  previewBtn.addEventListener('click', () => {
    if (previewActive){
      synth.cancel();
      setPreviewUI(false);
      return;
    }
    const entry = findSelectedEntry();
    if (!entry) return;

    stopSpeaking(); // don't let main playback and preview overlap
    synth.cancel();

    const utter = new SpeechSynthesisUtterance(getPreviewText(entry.lang));
    utter.voice = entry.voice;
    utter.lang = entry.lang;
    utter.rate = parseFloat(rateSlider.value);
    utter.pitch = parseFloat(pitchSlider.value);
    utter.volume = parseFloat(volSlider.value);
    utter.onend = () => setPreviewUI(false);
    utter.onerror = () => setPreviewUI(false);

    setPreviewUI(true);
    synth.speak(utter);
  });

  /* ============================================================
     FAVORITES  (persisted in localStorage)
  ============================================================ */
  function getFavorites(){
    try { return JSON.parse(localStorage.getItem('sv_favorites') || '[]'); }
    catch { return []; }
  }
  function saveFavorites(list){
    localStorage.setItem('sv_favorites', JSON.stringify(list));
  }

  function updateFavButtonState(){
    const favs = getFavorites();
    favBtn.classList.toggle('active', favs.includes(voiceSelect.value));
  }

  favBtn.addEventListener('click', () => {
    if (!voiceSelect.value) return;
    let favs = getFavorites();
    if (favs.includes(voiceSelect.value)){
      favs = favs.filter(k => k !== voiceSelect.value);
    } else {
      favs.push(voiceSelect.value);
    }
    saveFavorites(favs);
    updateFavButtonState();
    renderFavorites();
  });

  function selectVoiceByKey(key){
    voiceSearch.value = '';
    currentGenderFilter = 'all';
    genderChips.forEach(c => c.classList.toggle('active', c.dataset.gender === 'all'));
    renderVoiceOptions();
    voiceSelect.value = key;
    updateFavButtonState();
    updateLangBadge();
    renderFavorites();
    renderRecentVoices();
  }

  function renderFavorites(){
    const favs = getFavorites();
    favList.innerHTML = '';

    if (favs.length === 0){
      favStrip.hidden = true;
      return;
    }
    favStrip.hidden = false;

    favs.forEach(key => {
      const v = allVoices.find(x => x.key === key);
      const chip = document.createElement('button');
      chip.className = 'fav-chip';
      chip.type = 'button';
      chip.textContent = v ? v.name : key.split('__')[0];
      if (voiceSelect.value === key) chip.classList.add('active');
      chip.addEventListener('click', () => selectVoiceByKey(key));
      favList.appendChild(chip);
    });
  }

  /* ============================================================
     RECENTLY USED VOICES  (persisted in localStorage)
  ============================================================ */
  function getRecent(){
    try { return JSON.parse(localStorage.getItem('sv_recent') || '[]'); }
    catch { return []; }
  }
  function recordRecentVoice(key){
    if (!key) return;
    let list = getRecent().filter(k => k !== key);
    list.unshift(key);
    list = list.slice(0, 6);
    localStorage.setItem('sv_recent', JSON.stringify(list));
    renderRecentVoices();
  }
  function renderRecentVoices(){
    const list = getRecent();
    recentList.innerHTML = '';
    if (list.length === 0){
      recentStrip.hidden = true;
      return;
    }
    recentStrip.hidden = false;
    list.forEach(key => {
      const v = allVoices.find(x => x.key === key);
      const chip = document.createElement('button');
      chip.className = 'fav-chip';
      chip.type = 'button';
      chip.textContent = v ? v.name : key.split('__')[0];
      if (voiceSelect.value === key) chip.classList.add('active');
      chip.addEventListener('click', () => selectVoiceByKey(key));
      recentList.appendChild(chip);
    });
  }

  /* ============================================================
     TEXT EDITOR — counter, reading time, copy, clear
  ============================================================ */
  function estimateReadSeconds(text){
    const words = text.trim().split(/\s+/).filter(Boolean).length;
    const wordsPerSecond = 2.5; // ~150 wpm average TTS pace
    return Math.max(0, Math.round(words / wordsPerSecond));
  }

  function formatDuration(totalSeconds){
    if (totalSeconds < 60) return `~${totalSeconds} sec سننے کا وقت`;
    const m = Math.floor(totalSeconds / 60);
    const s = totalSeconds % 60;
    return `~${m} min ${s} sec سننے کا وقت`;
  }

  function updateEditorMeta(){
    const len = textInput.value.length;
    charCount.textContent = `${len} / ${MAX_CHARS}`;
    charCount.style.color = len >= MAX_CHARS ? '#FF6F6F' : '';
    readTime.textContent = formatDuration(estimateReadSeconds(textInput.value));
  }
  textInput.addEventListener('input', updateEditorMeta);
  updateEditorMeta();

  copyBtn.addEventListener('click', async () => {
    if (!textInput.value) return;
    try {
      await navigator.clipboard.writeText(textInput.value);
      flashButton(copyBtn, '✅ کاپی ہو گیا');
    } catch {
      textInput.select();
      document.execCommand('copy');
      flashButton(copyBtn, '✅ کاپی ہو گیا');
    }
  });

  clearBtn.addEventListener('click', () => {
    textInput.value = '';
    updateEditorMeta();
    stopSpeaking();
    textInput.focus();
  });

  function flashButton(btn, tempText){
    const original = btn.innerHTML;
    const originalText = btn.textContent;
    btn.textContent = tempText;
    setTimeout(() => { btn.innerHTML = original; btn.textContent = originalText; }, 1400);
  }

  /* ============================================================
     DRAG & DROP / UPLOAD .TXT FILE
  ============================================================ */
  ['dragenter', 'dragover'].forEach(evt => {
    editorWrap.addEventListener(evt, (e) => {
      e.preventDefault();
      editorWrap.classList.add('drag-over');
    });
  });
  ['dragleave', 'drop'].forEach(evt => {
    editorWrap.addEventListener(evt, (e) => {
      e.preventDefault();
      if (evt === 'dragleave' && e.target !== editorWrap && editorWrap.contains(e.relatedTarget)) return;
      editorWrap.classList.remove('drag-over');
    });
  });
  editorWrap.addEventListener('drop', (e) => {
    const file = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
    if (file) loadTextFile(file);
  });

  uploadBtn.addEventListener('click', () => fileInput.click());
  fileInput.addEventListener('change', () => {
    if (fileInput.files && fileInput.files[0]) loadTextFile(fileInput.files[0]);
    fileInput.value = '';
  });

  function loadTextFile(file){
    const isTxt = file.name.toLowerCase().endsWith('.txt') || file.type === 'text/plain';
    if (!isTxt){
      alert('صرف .txt فائل اپلوڈ کریں۔');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      let text = String(reader.result || '');
      if (text.length > MAX_CHARS) text = text.slice(0, MAX_CHARS);
      textInput.value = text;
      updateEditorMeta();
      flashButton(uploadBtn, '✅ لوڈ ہو گئی');
    };
    reader.onerror = () => alert('فائل پڑھنے میں مسئلہ ہوا۔');
    reader.readAsText(file);
  }

  /* ============================================================
     SLIDERS
  ============================================================ */
  rateSlider.addEventListener('input', () => rateVal.textContent = `${parseFloat(rateSlider.value).toFixed(1)}x`);
  pitchSlider.addEventListener('input', () => pitchVal.textContent = parseFloat(pitchSlider.value).toFixed(1));
  volSlider.addEventListener('input', () => volVal.textContent = `${Math.round(volSlider.value * 100)}%`);

  /* ============================================================
     LIVE VOLUME METER / AUDIO VISUALIZER
     The Web Speech API does not expose the raw audio stream in
     most browsers, so this is a lightweight simulated envelope
     (ambient flutter + spikes on word boundaries) rather than a
     true FFT analysis — it still gives a convincing "live" feel.
  ============================================================ */
  const meterBars = volumeMeter ? Array.from(volumeMeter.children) : [];
  let meterRAF = null;

  function animateMeter(){
    meterBars.forEach((bar, i) => {
      const wobble = Math.sin(Date.now() / 160 + i * 0.7) * 0.25;
      const level = Math.max(0.08, Math.min(1, Math.random() * 0.55 + 0.3 + wobble));
      bar.style.height = `${level * 100}%`;
      bar.classList.toggle('on', level > 0.32);
    });
    meterRAF = requestAnimationFrame(animateMeter);
  }
  function startMeter(){
    if (meterRAF) return;
    animateMeter();
  }
  function stopMeter(){
    if (meterRAF) cancelAnimationFrame(meterRAF);
    meterRAF = null;
    meterBars.forEach(bar => { bar.style.height = '15%'; bar.classList.remove('on'); });
  }

  /* ============================================================
     PLAYBACK — play / pause / resume / stop
  ============================================================ */
  function setStatus(state){
    // state: idle | speaking | paused
    statusPill.classList.remove('idle','speaking','paused');
    statusPill.classList.add(state);
    const labels = { idle: 'تیار', speaking: 'بول رہا ہے…', paused: 'رکا ہوا' };
    statusPill.innerHTML = `<i class="dot"></i> ${labels[state]}`;
    waveform.classList.toggle('active', state === 'speaking');
  }

  function setButtons({ play, pause, resume, stop }){
    playBtn.disabled = !play;
    pauseBtn.disabled = !pause;
    resumeBtn.disabled = !resume;
    stopBtn.disabled = !stop;
  }

  function findSelectedVoiceObj(){
    const entry = findSelectedEntry();
    return entry ? entry.voice : null;
  }

  function speak(){
    const text = textInput.value.trim();
    if (!text){
      textInput.focus();
      return;
    }
    if (!synth){
      alert('معذرت، آپ کا براؤزر Text-to-Speech سپورٹ نہیں کرتا۔');
      return;
    }

    if (previewActive){ synth.cancel(); setPreviewUI(false); }
    synth.cancel(); // clear any queued speech

    const entry = findSelectedEntry();
    const utter = new SpeechSynthesisUtterance(text);
    if (entry) { utter.voice = entry.voice; utter.lang = entry.lang; }
    utter.rate = parseFloat(rateSlider.value);
    utter.pitch = parseFloat(pitchSlider.value);
    utter.volume = parseFloat(volSlider.value);

    utter.onstart = () => {
      setStatus('speaking');
      setButtons({ play:false, pause:true, resume:false, stop:true });
      playLabel.textContent = 'بول رہا ہے…';
      startMeter();
      recordRecentVoice(entry ? entry.key : null);
      addHistoryEntry(text, entry ? entry.name : 'ڈیفالٹ آواز');
    };
    utter.onpause = () => {
      setStatus('paused');
      setButtons({ play:false, pause:false, resume:true, stop:true });
      stopMeter();
    };
    utter.onresume = () => {
      setStatus('speaking');
      setButtons({ play:false, pause:true, resume:false, stop:true });
      startMeter();
    };
    utter.onend = resetPlayback;
    utter.onerror = resetPlayback;

    synth.speak(utter);
  }

  function resetPlayback(){
    setStatus('idle');
    setButtons({ play:true, pause:false, resume:false, stop:false });
    playLabel.textContent = 'سنیں';
    stopMeter();
  }

  function stopSpeaking(){
    if (synth) synth.cancel();
    resetPlayback();
  }

  playBtn.addEventListener('click', speak);
  pauseBtn.addEventListener('click', () => synth && synth.pause());
  resumeBtn.addEventListener('click', () => synth && synth.resume());
  stopBtn.addEventListener('click', stopSpeaking);

  // Stop speech if the tab is closed / reloaded
  window.addEventListener('beforeunload', () => synth && synth.cancel());

  resetPlayback();
  setStatus('idle');

  /* ============================================================
     HISTORY  (persisted in localStorage)
  ============================================================ */
  function getHistory(){
    try { return JSON.parse(localStorage.getItem('sv_history') || '[]'); }
    catch { return []; }
  }
  function saveHistory(list){
    localStorage.setItem('sv_history', JSON.stringify(list));
  }
  function addHistoryEntry(text, voiceName){
    let list = getHistory();
    list.unshift({
      id: `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      text: text.length > 140 ? text.slice(0, 140) + '…' : text,
      voiceName: voiceName || 'ڈیفالٹ آواز',
      time: new Date().toLocaleString('en-GB', { day:'2-digit', month:'2-digit', hour:'2-digit', minute:'2-digit' })
    });
    list = list.slice(0, 8);
    saveHistory(list);
    renderHistory();
  }
  function renderHistory(){
    const list = getHistory();
    historyList.innerHTML = '';
    historyEmpty.hidden = list.length > 0;

    list.forEach(item => {
      const li = document.createElement('li');
      li.className = 'history-item';

      const textSpan = document.createElement('span');
      textSpan.className = 'h-text';
      textSpan.textContent = item.text;

      const metaSpan = document.createElement('span');
      metaSpan.className = 'h-meta';
      metaSpan.textContent = `${item.voiceName} · ${item.time}`;

      const actions = document.createElement('div');
      actions.className = 'h-actions';

      const replayBtn = document.createElement('button');
      replayBtn.type = 'button';
      replayBtn.title = 'دوبارہ سنیں';
      replayBtn.innerHTML = '<svg viewBox="0 0 24 24" width="13" height="13"><path fill="currentColor" d="M8 5v14l11-7z"/></svg>';
      replayBtn.addEventListener('click', () => {
        textInput.value = item.text.replace(/…$/, '');
        updateEditorMeta();
        speak();
      });

      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.title = 'حذف کریں';
      delBtn.innerHTML = '<svg viewBox="0 0 24 24" width="12" height="12"><path stroke="currentColor" stroke-width="2" stroke-linecap="round" d="M5 5l14 14M19 5 5 19"/></svg>';
      delBtn.addEventListener('click', () => {
        saveHistory(getHistory().filter(x => x.id !== item.id));
        renderHistory();
      });

      actions.appendChild(replayBtn);
      actions.appendChild(delBtn);
      li.appendChild(textSpan);
      li.appendChild(metaSpan);
      li.appendChild(actions);
      historyList.appendChild(li);
    });
  }

  historyToggle.addEventListener('click', () => {
    const isHidden = historyBody.hidden;
    historyBody.hidden = !isHidden;
    historyToggle.classList.toggle('open', isHidden);
  });

  renderHistory();

  /* ============================================================
     SERVICE WORKER  (offline / fast loading on Netlify)
  ============================================================ */
  if ('serviceWorker' in navigator){
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('sw.js').catch(() => {/* ignore in dev */});
    });
  }

})();
