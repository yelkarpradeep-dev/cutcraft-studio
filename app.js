/* CutCraft Studio — Main App Controller */

(function () {
  const DATA = window.CUTCRAFT_DATA;
  const { buildSRT, buildEditSheetMarkdown } = window.CutCraftExport;
  const STORAGE_KEY = 'cutcraft_studio_state_v1';
  const KEYS_STORAGE = 'cutcraft_studio_api_keys_v1';

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  // ---------- Helpers ----------
  function uid() {
    return 's_' + Math.random().toString(36).slice(2, 9);
  }

  function fmtTime(sec) {
    const s = Math.max(0, Number(sec) || 0);
    const m = Math.floor(s / 60);
    const rem = (s % 60).toFixed(1).padStart(4, '0');
    return `${String(m).padStart(2, '0')}:${rem}`;
  }

  function escapeHtml(str) {
    return String(str || '').replace(/[&<>"']/g, (c) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[c]));
  }

  function showToast(msg) {
    const el = $('#toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(el._t);
    el._t = setTimeout(() => el.classList.remove('show'), 2600);
  }

  async function copyText(text, label = 'Copied!') {
    try {
      await navigator.clipboard.writeText(text);
      showToast(label);
    } catch (_) {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand('copy'); showToast(label); }
      catch (__) { showToast('Tap and hold to copy text'); }
      ta.remove();
    }
  }

  function downloadBlob(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => { a.remove(); URL.revokeObjectURL(url); }, 1000);
  }

  function pickRecommendedModel(line, visual, mode, idx) {
    const combo = (line + ' ' + visual).toLowerCase();
    if (mode === 'image') {
      if (combo.includes('text') || combo.includes('poster') || combo.includes('title') || combo.includes('thumb')) {
        return { name: 'Ideogram', why: 'Best free text rendering inside images (no watermark)', url: 'https://ideogram.ai/' };
      }
      return { name: 'Leonardo.Ai', why: '~150 free daily credits, crisp cinematic stills, no watermark', url: 'https://leonardo.ai/' };
    }
    if (combo.includes('person') || combo.includes('hand') || combo.includes('face') || combo.includes('student') || combo.includes('creator') || combo.includes('walk')) {
      return { name: 'Kling AI (Kling 3.0)', why: 'Best natural human motion (tip: start from an AI still)', url: 'https://klingai.com/' };
    }
    if (combo.includes('product') || combo.includes('logo') || combo.includes('brand') || combo.includes('ad')) {
      return { name: 'Adobe Firefly Video', why: 'Commercial-safe output for brand & monetized ads', url: 'https://firefly.adobe.com/' };
    }
    if (idx === 0) {
      return { name: 'Google Flow (Veo 3.1 Lite)', why: 'Strongest free daily hook clip with native sound', url: 'https://labs.google/fx/tools/flow' };
    }
    if (idx % 2 === 1) {
      return { name: 'Leonardo.Ai Motion', why: 'Cheapest pro trick: make a free still, then animate gently', url: 'https://leonardo.ai/' };
    }
    return { name: 'Hailuo AI (MiniMax)', why: 'Good extra free-tier volume for atmospheric B-roll', url: 'https://hailuoai.video/' };
  }

  function extractStockQuery(visual, topic) {
    const stop = new Set(['the','and','for','with','from','into','that','this','about','over','under','slow','fast','shot','frame','soft','rich','clean','very','moody','cinematic','dramatic','subtle','close','wide','camera','light','lighting','zoom']);
    const words = (visual + ' ' + topic)
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, ' ')
      .split(/\s+/)
      .filter((w) => w.length > 2 && !stop.has(w));
    return [...new Set(words)].slice(0, 3).join(' ') || 'cinematic lifestyle';
  }

  function buildVideoPrompt(visual, camMove, ratioKey, styleName) {
    const cam = DATA.cameraMoves.find((c) => c.id === camMove) || DATA.cameraMoves[0];
    const ratio = DATA.aspectRatios[ratioKey] || DATA.aspectRatios['9:16'];
    return `${visual}. ${cam.prompt}. ${styleName} look, 35mm cinema lens, realistic film lighting, crisp natural texture, cohesive color palette, ${ratio.promptTag}, smooth 24fps motion, no text overlays, no watermarks, no deformed hands.`;
  }

  function buildImagePrompt(visual, ratioKey, styleName) {
    const ratio = DATA.aspectRatios[ratioKey] || DATA.aspectRatios['9:16'];
    return `Editorial cinematic photograph: ${visual}. ${styleName} mood, natural rim light, shallow depth of field, shot on Sony FX3 35mm f/1.8, crisp detail, ${ratio.promptTag}, balanced negative space for subtitles, no text, no watermark.`;
  }

  function makeScene({ beat, line, visual, duration, assetMode, cameraMove, transition, sfx, idx, ratio, styleName, topic }) {
    const mode = assetMode || (idx === 0 || idx === 4 ? 'aiVideo' : (idx % 2 === 0 ? 'stock' : 'aiImage'));
    const cam = cameraMove || ['punch', 'pushIn', 'panRight', 'pullOut', 'panLeft', 'pushIn'][idx % 6];
    const tr = transition || (idx === 0 ? 'cut' : ['whip', 'dissolve', 'flash', 'slide', 'zoomBlur'][idx % 5]);
    const sound = sfx || (idx === 0 ? 'boom' : (tr === 'whip' || tr === 'slide' ? 'whoosh' : (tr === 'flash' ? 'shutter' : (beat === 'RE-HOOK' || beat === 'TWIST' ? 'riser' : 'pop'))));
    const rec = pickRecommendedModel(line, visual, mode === 'aiImage' ? 'image' : 'video', idx);
    return {
      id: uid(),
      beat: beat || `BEAT ${idx + 1}`,
      line: line.trim(),
      visual: visual.trim(),
      duration: Math.max(1.2, Math.min(18, Number(duration) || 3.2)),
      trimIn: 0,
      speed: 1,
      assetMode: mode,
      cameraMove: cam,
      transition: tr,
      sfx: sound,
      stockQuery: extractStockQuery(visual, topic || ''),
      recommendedModel: rec.name,
      recommendedWhy: rec.why,
      recommendedUrl: rec.url,
      videoPrompt: buildVideoPrompt(visual, cam, ratio, styleName),
      imagePrompt: buildImagePrompt(visual, ratio, styleName),
      mediaType: null,
      mediaUrl: null,
      mediaName: null
    };
  }

  function estimateDuration(line, wpm) {
    const words = String(line || '').trim().split(/\s+/).filter(Boolean).length;
    const raw = (words / Math.max(95, wpm || 150)) * 60;
    return Math.max(1.8, Math.min(9.5, Number((raw + 0.5).toFixed(1))));
  }

  function computeRetentionScore(state) {
    const scenes = state.scenes;
    if (!scenes.length) return { score: 0, avgCut: 0, total: 0, words: 0, tips: [] };
    const total = scenes.reduce((a, s) => a + (Number(s.duration) || 3), 0);
    const avgCut = total / scenes.length;
    const words = scenes.reduce((a, s) => a + String(s.line || '').trim().split(/\s+/).filter(Boolean).length, 0);
    let score = 62;
    const tips = [];

    const first = scenes[0].line || '';
    if (first.length <= 95 && /(stop|secret|never|why|99%|nobody|mistake|free|wait|truth|rule|step|galti|aakhir|agar)/i.test(first)) {
      score += 14;
      tips.push({ ok: true, text: 'Strong pattern-interrupt hook detected in Scene 1.' });
    } else {
      tips.push({ ok: false, text: 'Make Scene 1 punchier (under 14 words) with a curiosity gap or bold claim.' });
    }

    const isShort = state.project.ratio === '9:16';
    const idealMax = isShort ? 3.8 : 6.0;
    if (avgCut <= idealMax) {
      score += 10;
      tips.push({ ok: true, text: `Crisp pacing: average shot length is ${avgCut.toFixed(1)}s.` });
    } else {
      tips.push({ ok: false, text: `Shots feel slow (${avgCut.toFixed(1)}s avg). Trim closer to ${isShort ? '2.5–3.5s' : '4–5.5s'} for higher retention.` });
    }

    const sfxCount = scenes.filter((s) => s.sfx && s.sfx !== 'none').length;
    if (sfxCount >= Math.max(2, Math.floor(scenes.length * 0.5))) {
      score += 7;
      tips.push({ ok: true, text: `${sfxCount}/${scenes.length} cuts have SFX accents for pro rhythm.` });
    } else {
      tips.push({ ok: false, text: 'Add whoosh/boom SFX on transitions so cuts feel intentional.' });
    }

    if (scenes.length >= 4 && scenes.some((s) => /save|comment|try|follow|bookmark|start|karo/i.test(s.line || ''))) {
      score += 7;
      tips.push({ ok: true, text: 'Clear closing payoff / call-to-action keeps completion rate strong.' });
    } else {
      tips.push({ ok: false, text: 'End with one sharp payoff line or loop back to the opening visual.' });
    }

    return { score: Math.min(99, score), avgCut, total, words, tips };
  }

  // ---------- Default Demo Project ----------
  function buildDefaultState() {
    const styleKey = 'viral';
    const ratio = '9:16';
    const style = DATA.styles[styleKey];
    const topic = 'editing viral videos on a phone';
    const raw = DATA.sampleScripts.viral(topic, 'english');
    const scenes = raw.map((item, idx) => makeScene({
      beat: item.beat,
      line: item.line,
      visual: item.visual,
      duration: estimateDuration(item.line, style.wpm),
      idx,
      ratio,
      styleName: style.name,
      topic
    }));
    return {
      project: {
        title: 'Edit Like a Pro on Android',
        topic,
        ratio,
        style: styleKey,
        targetSeconds: 30,
        language: 'english',
        audience: 'Students & creators'
      },
      scenes,
      selectedSceneId: scenes[0].id,
      gradePreset: style.defaultGrade,
      grade: { ...DATA.colorGrades[style.defaultGrade] },
      captionStyle: style.defaultCaption,
      overlays: {
        lowerThird: true,
        hookCard: true,
        progressBar: true,
        letterbox: false
      },
      compareBeforeAfter: false,
      audio: {
        voUrl: null,
        voName: null,
        voVolume: 1.0,
        musicUrl: null,
        musicName: null,
        musicVolume: 0.36,
        autoDuck: true
      }
    };
  }

  function loadState() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
      if (saved && Array.isArray(saved.scenes) && saved.scenes.length) {
        // Blob URLs expire on reload, so clear transient media URLs cleanly
        saved.scenes.forEach((s) => {
          if (s.mediaUrl && s.mediaUrl.startsWith('blob:')) {
            s.mediaUrl = null; s.mediaType = null; s.mediaName = null;
          }
        });
        if (saved.audio) {
          if (saved.audio.voUrl && saved.audio.voUrl.startsWith('blob:')) { saved.audio.voUrl = null; saved.audio.voName = null; }
          if (saved.audio.musicUrl && saved.audio.musicUrl.startsWith('blob:')) { saved.audio.musicUrl = null; saved.audio.musicName = null; }
        }
        return saved;
      }
    } catch (_) {}
    return buildDefaultState();
  }

  function saveState() {
    try {
      const copy = JSON.parse(JSON.stringify(state));
      copy.scenes.forEach((s) => {
        if (s.mediaUrl && s.mediaUrl.startsWith('blob:')) {
          s.mediaUrl = null; s.mediaType = null; s.mediaName = null;
        }
      });
      if (copy.audio) {
        if (copy.audio.voUrl && copy.audio.voUrl.startsWith('blob:')) { copy.audio.voUrl = null; copy.audio.voName = null; }
        if (copy.audio.musicUrl && copy.audio.musicUrl.startsWith('blob:')) { copy.audio.musicUrl = null; copy.audio.musicName = null; }
      }
      localStorage.setItem(STORAGE_KEY, JSON.stringify(copy));
    } catch (_) {}
  }

  function loadApiKeys() {
    try {
      return JSON.parse(localStorage.getItem(KEYS_STORAGE) || '{}') || {};
    } catch (_) {
      return {};
    }
  }

  function saveApiKeys(keys) {
    try { localStorage.setItem(KEYS_STORAGE, JSON.stringify(keys)); } catch (_) {}
  }

  let state = loadState();
  let apiKeys = loadApiKeys();
  let activeTab = 'script';
  let activeInspTab = 'clip';
  let scriptMode = 'guided';
  let mediaRecorder = null;
  let recChunks = [];
  let recTimer = null;
  let recStart = 0;
  let recMeterRAF = null;
  let recStream = null;
  let recAudioCtx = null;

  const canvas = $('#editorCanvas');
  const engine = new window.CutCraftEngine(canvas, () => state);
  engine.attachAudioElements($('#voAudioEl'), $('#musicAudioEl'));

  engine.onTimeUpdate = (t, total) => {
    $('#timecodeDisplay').textContent = `${fmtTime(t)} / ${fmtTime(total)}`;
    const scrub = $('#timelineScrub');
    if (scrub) {
      scrub.max = Math.max(0.5, total).toFixed(2);
      scrub.value = t.toFixed(2);
    }
  };
  engine.onStateStop = () => {
    updatePlayBtn();
  };
  engine.onExportProgress = (pct) => {
    $('#exportProgressBar').style.width = `${pct}%`;
    $('#exportStatusText').textContent = pct < 100
      ? `Rendering video in real time… ${pct}%`
      : 'Finalizing file…';
  };

  function updatePlayBtn() {
    const btn = $('#playPauseBtn');
    if (!btn) return;
    btn.textContent = engine.isPlaying ? 'Pause' : 'Play';
  }

  // ---------- Tab Navigation ----------
  function switchTab(tabId) {
    activeTab = tabId;
    $$('.tab-panel').forEach((el) => el.classList.toggle('active', el.id === `tab-${tabId}`));
    $$('[data-tab]').forEach((el) => el.classList.toggle('active', el.dataset.tab === tabId));
    if (tabId === 'editor') {
      engine.syncCanvasSize();
      engine.renderFrame();
      renderTimeline();
      renderInspector();
    }
    if (tabId === 'scenes') renderScenes();
    if (tabId === 'voice') renderVoiceTab();
    if (tabId === 'script') renderScriptMetrics();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // ---------- Script Studio ----------
  function syncHeader() {
    $('#headerProjectTitle').textContent = state.project.title || 'Untitled Edit';
    $('#headerRatioBadge').textContent = state.project.ratio;
  }

  function hydrateScriptForm() {
    $('#inTitle').value = state.project.title || '';
    $('#inTopic').value = state.project.topic || '';
    $('#inRatio').value = state.project.ratio || '9:16';
    $('#inStyle').value = state.project.style || 'viral';
    $('#inDuration').value = String(state.project.targetSeconds || 30);
    $('#inLanguage').value = state.project.language || 'english';
    $('#inAudience').value = state.project.audience || '';
    $('#pasteScriptArea').value = state.scenes.map((s) => s.line).join('\n\n');
    renderScriptMetrics();
  }

  function renderScriptMetrics() {
    const m = computeRetentionScore(state);
    $('#mScore').textContent = `${m.score}/100`;
    $('#mDuration').textContent = `${m.total.toFixed(1)}s`;
    $('#mAvgCut').textContent = `${m.avgCut.toFixed(1)}s`;
    $('#mScenes').textContent = String(state.scenes.length);
    const list = $('#retentionTips');
    list.innerHTML = m.tips.map((tip) =>
      `<li><span class="tip-dot ${tip.ok ? '' : 'warn'}"></span><span>${escapeHtml(tip.text)}</span></li>`
    ).join('');
  }

  function buildFromGuided() {
    const title = $('#inTitle').value.trim() || $('#inTopic').value.trim() || 'My Viral Edit';
    const topic = $('#inTopic').value.trim() || title;
    const ratio = $('#inRatio').value;
    const styleKey = $('#inStyle').value;
    const targetSec = Number($('#inDuration').value) || 30;
    const lang = $('#inLanguage').value;
    const audience = $('#inAudience').value.trim() || 'General audience';
    const style = DATA.styles[styleKey] || DATA.styles.viral;

    const genFn = DATA.sampleScripts[styleKey] || DATA.sampleScripts.viral;
    let beats = genFn(topic, lang);

    // Adjust beat count lightly to match chosen length
    if (targetSec <= 18 && beats.length > 4) {
      beats = [beats[0], beats[2] || beats[1], beats[beats.length - 2], beats[beats.length - 1]];
    } else if (targetSec >= 90) {
      beats = [
        ...beats.slice(0, -1),
        { beat: 'DEEP DIVE', line: `Let's break down why this works so consistently with ${topic}.`, visual: `clean editorial diagram animating step by step over moody dark slate` },
        { beat: 'CASE STUDY', line: `Look at what changes the moment you swap guesswork for a tight system.`, visual: `split screen comparison flat amateur clip vs polished pro cinema cut` },
        beats[beats.length - 1]
      ];
    }

    const perBeatScale = targetSec / Math.max(10, beats.reduce((a, b) => a + estimateDuration(b.line, style.wpm), 0));
    const scenes = beats.map((b, idx) => makeScene({
      beat: b.beat,
      line: b.line,
      visual: b.visual,
      duration: Math.max(1.8, Math.min(10, Number((estimateDuration(b.line, style.wpm) * Math.min(1.5, Math.max(0.75, perBeatScale))).toFixed(1)))),
      idx,
      ratio,
      styleName: style.name,
      topic
    }));

    applyNewProject({ title, topic, ratio, style: styleKey, targetSeconds: targetSec, language: lang, audience }, scenes, style);
    showToast(`Built ${scenes.length}-scene pro plan! Jump to Scenes or Editor.`);
  }

  function buildFromPastedScript() {
    const raw = $('#pasteScriptArea').value.trim();
    if (!raw) {
      showToast('Paste your script first.');
      return;
    }
    const title = $('#inTitle').value.trim() || 'Custom Script Edit';
    const topic = $('#inTopic').value.trim() || title;
    const ratio = $('#inRatio').value;
    const styleKey = $('#inStyle').value;
    const lang = $('#inLanguage').value;
    const style = DATA.styles[styleKey] || DATA.styles.viral;

    // Split by blank lines or sentences
    let chunks = raw.split(/\n+/).map((l) => l.trim()).filter(Boolean);
    if (chunks.length === 1 && raw.length > 90) {
      chunks = raw.match(/[^.!?।]+[.!?।]*/g)?.map((s) => s.trim()).filter(Boolean) || chunks;
    }
    const beatNames = ['HOOK', 'SETUP', 'POINT', 'SHIFT', 'PROOF', 'RE-HOOK', 'PAYOFF', 'CTA'];
    const scenes = chunks.map((line, idx) => {
      const beat = idx === 0 ? 'HOOK' : (idx === chunks.length - 1 ? 'CTA' : beatNames[Math.min(beatNames.length - 2, idx % 6 + 1)]);
      const visual = `cinematic visual metaphor illustrating "${line.slice(0, 58)}", strong subject separation, crisp lighting`;
      return makeScene({
        beat,
        line,
        visual,
        duration: estimateDuration(line, style.wpm),
        idx,
        ratio,
        styleName: style.name,
        topic
      });
    });

    applyNewProject({ title, topic, ratio, style: styleKey, targetSeconds: Math.round(scenes.reduce((a, s) => a + s.duration, 0)), language: lang, audience: $('#inAudience').value.trim() }, scenes, style);
    showToast(`Split script into ${scenes.length} timed scenes!`);
  }

  async function buildWithGemini() {
    const key = (apiKeys.gemini || '').trim();
    if (!key) {
      openSettingsModal();
      showToast('Paste your free Gemini API key in Settings first.');
      return;
    }
    const topic = $('#inTopic').value.trim() || $('#inTitle').value.trim();
    if (!topic) { showToast('Enter a video topic first.'); return; }
    const ratio = $('#inRatio').value;
    const styleKey = $('#inStyle').value;
    const targetSec = Number($('#inDuration').value) || 30;
    const lang = $('#inLanguage').value;
    const style = DATA.styles[styleKey] || DATA.styles.viral;

    const btn = $('#btnGeminiScript');
    btn.disabled = true;
    btn.textContent = 'Writing with Gemini…';

    try {
      const prompt = `You are a top 1% video editor and scriptwriter. Write a high-retention ${targetSec}-second ${ratio} video script in ${lang} about "${topic}" in the style "${style.name}" for audience "${$('#inAudience').value || 'students and young creators'}".
Return STRICT JSON array only (no markdown fences) with 5 to 9 objects having keys: beat (short uppercase like HOOK, STAKES, POINT 1, RE-HOOK, PAYOFF, CTA), line (spoken voiceover sentence), visual (cinematic shot description for B-roll/AI video), duration (number in seconds).`;

      const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(key)}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] })
      });
      if (!res.ok) throw new Error(`Gemini returned HTTP ${res.status}. Check your API key.`);
      const json = await res.json();
      const text = json?.candidates?.[0]?.content?.parts?.[0]?.text || '';
      const cleaned = text.replace(/```json|```/g, '').trim();
      const parsed = JSON.parse(cleaned);
      if (!Array.isArray(parsed) || !parsed.length) throw new Error('Could not parse script JSON.');

      const scenes = parsed.map((item, idx) => makeScene({
        beat: item.beat || `BEAT ${idx + 1}`,
        line: item.line || '',
        visual: item.visual || topic,
        duration: Number(item.duration) || estimateDuration(item.line || '', style.wpm),
        idx,
        ratio,
        styleName: style.name,
        topic
      }));
      applyNewProject({
        title: $('#inTitle').value.trim() || topic,
        topic, ratio, style: styleKey, targetSeconds: targetSec, language: lang, audience: $('#inAudience').value.trim()
      }, scenes, style);
      showToast(`Gemini created ${scenes.length} custom scenes!`);
    } catch (err) {
      showToast(err.message || 'Gemini call failed — using built-in director instead.');
    } finally {
      btn.disabled = false;
      btn.textContent = 'Generate with Gemini AI (Free Key)';
    }
  }

  function applyNewProject(projectMeta, scenes, style) {
    state.project = projectMeta;
    state.scenes = scenes;
    state.selectedSceneId = scenes[0]?.id || null;
    state.gradePreset = style.defaultGrade;
    state.grade = { ...DATA.colorGrades[style.defaultGrade] };
    state.captionStyle = style.defaultCaption;
    engine.mediaCache.clear();
    engine.seek(0);
    saveState();
    syncHeader();
    renderScriptMetrics();
    renderScenes();
    renderTimeline();
    renderInspector();
    $('#pasteScriptArea').value = scenes.map((s) => s.line).join('\n\n');
  }

  // ---------- Voiceover Studio ----------
  function populateVoices() {
    const sel = $('#ttsVoiceSelect');
    if (!sel || !('speechSynthesis' in window)) return;
    const voices = speechSynthesis.getVoices() || [];
    if (!voices.length) {
      sel.innerHTML = '<option value="">Default Android/Browser Voice</option>';
      return;
    }
    const langPref = state.project.language === 'hindi'
      ? ['hi-IN', 'en-IN', 'en']
      : ['en-IN', 'en-US', 'en-GB', 'en'];
    let bestIdx = 0;
    for (const prefix of langPref) {
      const found = voices.findIndex((v) => String(v.lang || '').toLowerCase().startsWith(prefix.toLowerCase()));
      if (found >= 0) { bestIdx = found; break; }
    }
    sel.innerHTML = voices.map((v, i) => `<option value="${i}" ${i === bestIdx ? 'selected' : ''}>${escapeHtml(v.name)} (${escapeHtml(v.lang)})</option>`).join('');
  }

  function renderVoiceTab() {
    const fullScript = state.scenes.map((s, i) => `[${i + 1} · ${s.beat}] ${s.line}`).join('\n');
    $('#voScriptPreview').value = fullScript;
    const voBox = $('#voCurrentBox');
    if (state.audio.voUrl) {
      voBox.style.display = 'flex';
      $('#voCurrentName').textContent = state.audio.voName || 'Voiceover attached';
      const el = $('#voAudioEl');
      if (el.src !== state.audio.voUrl) el.src = state.audio.voUrl;
    } else {
      voBox.style.display = 'none';
    }
    const musBox = $('#musicCurrentBox');
    if (state.audio.musicUrl) {
      musBox.style.display = 'flex';
      $('#musicCurrentName').textContent = state.audio.musicName || 'Music attached';
      const mel = $('#musicAudioEl');
      if (mel.src !== state.audio.musicUrl) mel.src = state.audio.musicUrl;
    } else {
      musBox.style.display = 'none';
    }
    const style = DATA.styles[state.project.style] || DATA.styles.viral;
    $('#recommendedMusicMood').textContent = style.musicMood;
    const mq = encodeURIComponent(style.musicQuery);
    $('#linkPixabayMusic').href = `https://pixabay.com/music/search/${mq}/`;
    $('#voVolSlider').value = String(Math.round(state.audio.voVolume * 100));
    $('#voVolVal').textContent = `${Math.round(state.audio.voVolume * 100)}%`;
    $('#musicVolSlider').value = String(Math.round(state.audio.musicVolume * 100));
    $('#musicVolVal').textContent = `${Math.round(state.audio.musicVolume * 100)}%`;
    $('#autoDuckToggle').checked = !!state.audio.autoDuck;
  }

  async function toggleMicRecording() {
    const btn = $('#btnRecordMic');
    if (mediaRecorder && mediaRecorder.state === 'recording') {
      mediaRecorder.stop();
      btn.textContent = 'Record Voiceover';
      btn.classList.remove('btn-danger');
      btn.classList.add('btn-primary');
      clearInterval(recTimer);
      if (recMeterRAF) cancelAnimationFrame(recMeterRAF);
      $('#micMeterFill').style.width = '0%';
      return;
    }

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      showToast('Mic recording requires HTTPS or localhost on Chrome.');
      return;
    }

    try {
      recStream = await navigator.mediaDevices.getUserMedia({ audio: true });
      recChunks = [];
      mediaRecorder = new MediaRecorder(recStream);
      mediaRecorder.ondataavailable = (e) => { if (e.data.size > 0) recChunks.push(e.data); };
      mediaRecorder.onstop = () => {
        const blob = new Blob(recChunks, { type: 'audio/webm' });
        if (state.audio.voUrl && state.audio.voUrl.startsWith('blob:')) URL.revokeObjectURL(state.audio.voUrl);
        state.audio.voUrl = URL.createObjectURL(blob);
        state.audio.voName = `Recorded Take (${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })})`;
        const el = $('#voAudioEl');
        el.src = state.audio.voUrl;
        el.onloadedmetadata = () => {
          if (el.duration && isFinite(el.duration) && el.duration > 1) {
            $('#btnAutoSyncVO').style.display = 'inline-flex';
          }
        };
        if (recStream) recStream.getTracks().forEach((t) => t.stop());
        if (recAudioCtx) recAudioCtx.close().catch(() => {});
        renderVoiceTab();
        showToast('Voiceover recorded & loaded into Editor!');
      };

      // Live meter
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) {
        recAudioCtx = new AC();
        const src = recAudioCtx.createMediaStreamSource(recStream);
        const analyser = recAudioCtx.createAnalyser();
        analyser.fftSize = 64;
        src.connect(analyser);
        const data = new Uint8Array(analyser.frequencyBinCount);
        const tick = () => {
          analyser.getByteFrequencyData(data);
          const avg = data.reduce((a, b) => a + b, 0) / data.length;
          $('#micMeterFill').style.width = `${Math.min(100, Math.round((avg / 140) * 100))}%`;
          recMeterRAF = requestAnimationFrame(tick);
        };
        tick();
      }

      mediaRecorder.start();
      recStart = Date.now();
      btn.textContent = 'Stop Recording';
      btn.classList.remove('btn-primary');
      btn.classList.add('btn-danger');
      recTimer = setInterval(() => {
        $('#recTimerDisplay').textContent = fmtTime((Date.now() - recStart) / 1000);
      }, 150);
    } catch (_) {
      showToast('Microphone permission denied — you can also upload an MP3/M4A file.');
    }
  }

  function autoSyncScenesToAudioDuration() {
    const voEl = $('#voAudioEl');
    const dur = voEl.duration;
    if (!dur || !isFinite(dur) || dur < 1) {
      showToast('Load or record a voiceover audio clip first.');
      return;
    }
    const wordCounts = state.scenes.map((s) => Math.max(2, String(s.line || '').trim().split(/\s+/).length));
    const totalWords = wordCounts.reduce((a, b) => a + b, 0);
    state.scenes.forEach((s, i) => {
      s.duration = Math.max(1.2, Number(((wordCounts[i] / totalWords) * dur).toFixed(1)));
    });
    saveState();
    renderTimeline();
    renderScriptMetrics();
    showToast(`Synced ${state.scenes.length} scenes to ${dur.toFixed(1)}s audio!`);
  }

  // ---------- Scene Director ----------
  function renderScenes() {
    const container = $('#sceneList');
    let t = 0;
    container.innerHTML = state.scenes.map((sc, idx) => {
      const start = t;
      t += Math.max(0.8, Number(sc.duration) || 3);
      const end = t;
      const pq = encodeURIComponent(sc.stockQuery || sc.beat);
      const thumbHtml = sc.mediaUrl
        ? (sc.mediaType === 'video'
            ? `<video src="${escapeHtml(sc.mediaUrl)}" muted playsinline loop autoplay></video>`
            : `<img src="${escapeHtml(sc.mediaUrl)}" alt="Scene ${idx + 1} media" />`)
        : `<div class="thumb-overlay">
             <span class="beat-tag">${escapeHtml(sc.beat)}</span>
             <span style="font-size:11px;color:var(--text-muted)">No clip yet</span>
           </div>`;

      const rec = pickRecommendedModel(sc.line, sc.visual, sc.assetMode === 'aiImage' ? 'image' : 'video', idx);

      return `
      <article class="scene-item" data-scene-id="${sc.id}">
        <div class="scene-head">
          <div class="scene-id">
            <span class="beat-tag">#${idx + 1} · ${escapeHtml(sc.beat)}</span>
            <span class="time-tag">${fmtTime(start)} – ${fmtTime(end)} (${Number(sc.duration).toFixed(1)}s)</span>
          </div>
          <div class="scene-actions">
            <button class="btn-icon" title="Move Up" data-act="up" data-id="${sc.id}" ${idx === 0 ? 'disabled' : ''}>↑</button>
            <button class="btn-icon" title="Move Down" data-act="down" data-id="${sc.id}" ${idx === state.scenes.length - 1 ? 'disabled' : ''}>↓</button>
            <button class="btn-icon" title="Duplicate" data-act="dup" data-id="${sc.id}">+</button>
            <button class="btn-icon" title="Delete" data-act="del" data-id="${sc.id}">×</button>
          </div>
        </div>

        <div class="scene-body">
          <div>
            <div class="scene-thumb">${thumbHtml}</div>
            <label class="btn btn-secondary btn-sm btn-block" style="margin-top:8px;cursor:pointer;">
              ${sc.mediaUrl ? 'Replace Clip / Photo' : 'Attach Clip / Photo'}
              <input type="file" accept="video/*,image/*" hidden data-act="upload" data-id="${sc.id}" />
            </label>
            <div style="display:flex;gap:5px;margin-top:6px;">
              <a class="btn btn-secondary btn-sm" style="flex:1;" href="https://www.pexels.com/search/videos/${pq}/" target="_blank" rel="noopener">Pexels</a>
              <a class="btn btn-secondary btn-sm" style="flex:1;" href="https://pixabay.com/videos/search/${pq}/" target="_blank" rel="noopener">Pixabay</a>
            </div>
            ${apiKeys.pexels ? `<button class="btn btn-teal btn-sm btn-block" style="margin-top:6px;" data-act="searchPexels" data-id="${sc.id}">Load Live Pexels</button>` : ''}
          </div>

          <div style="min-width:0;">
            <div class="field">
              <label>Voiceover / Caption Line</label>
              <input class="input" type="text" value="${escapeHtml(sc.line)}" data-field="line" data-id="${sc.id}" />
            </div>

            <div class="grid-3" style="margin-top:10px;">
              <div class="field">
                <label>Visual Type</label>
                <select class="select" data-field="assetMode" data-id="${sc.id}">
                  <option value="aiVideo" ${sc.assetMode === 'aiVideo' ? 'selected' : ''}>AI Video</option>
                  <option value="aiImage" ${sc.assetMode === 'aiImage' ? 'selected' : ''}>AI Image (Motion)</option>
                  <option value="stock" ${sc.assetMode === 'stock' ? 'selected' : ''}>Free Stock Clip</option>
                  <option value="motion" ${sc.assetMode === 'motion' ? 'selected' : ''}>Title / Motion Card</option>
                </select>
              </div>
              <div class="field">
                <label>Camera Motion</label>
                <select class="select" data-field="cameraMove" data-id="${sc.id}">
                  ${DATA.cameraMoves.map((c) => `<option value="${c.id}" ${sc.cameraMove === c.id ? 'selected' : ''}>${c.name}</option>`).join('')}
                </select>
              </div>
              <div class="field">
                <label>Transition In</label>
                <select class="select" data-field="transition" data-id="${sc.id}">
                  ${DATA.transitions.map((tr) => `<option value="${tr.id}" ${sc.transition === tr.id ? 'selected' : ''}>${tr.name}</option>`).join('')}
                </select>
              </div>
            </div>

            <div class="model-rec">
              <div><strong>Best free/cheap tool right now:</strong> ${escapeHtml(rec.name)} — <span style="color:var(--text-muted)">${escapeHtml(rec.why)}</span></div>
              <a class="btn btn-teal btn-sm" href="${rec.url}" target="_blank" rel="noopener">Open Tool ↗</a>
            </div>

            <div class="prompt-box">
              <div class="prompt-head">
                <span>AI Video Prompt (Copy & Paste)</span>
                <button class="btn btn-sm btn-primary" data-act="copyVideo" data-id="${sc.id}">Copy</button>
              </div>
              <div>${escapeHtml(sc.videoPrompt)}</div>
            </div>

            <div class="prompt-box">
              <div class="prompt-head">
                <span>AI Image Keyframe Prompt</span>
                <button class="btn btn-sm btn-secondary" data-act="copyImage" data-id="${sc.id}">Copy</button>
              </div>
              <div>${escapeHtml(sc.imagePrompt)}</div>
            </div>

            <div id="stock-res-${sc.id}"></div>
          </div>
        </div>
      </article>`;
    }).join('');
  }

  async function searchPexelsForScene(sceneId) {
    const key = (apiKeys.pexels || '').trim();
    if (!key) { openSettingsModal(); return; }
    const sc = state.scenes.find((s) => s.id === sceneId);
    if (!sc) return;
    const target = $(`#stock-res-${sceneId}`);
    target.innerHTML = `<div style="font-size:12px;color:var(--text-muted);margin-top:8px;">Searching Pexels for "${escapeHtml(sc.stockQuery)}"…</div>`;
    try {
      const res = await fetch(`https://api.pexels.com/v1/search?query=${encodeURIComponent(sc.stockQuery)}&per_page=6`, {
        headers: { Authorization: key }
      });
      if (!res.ok) throw new Error(`Pexels HTTP ${res.status}`);
      const json = await res.json();
      const photos = json.photos || [];
      if (!photos.length) { target.innerHTML = '<div style="font-size:12px;color:var(--text-muted);margin-top:8px;">No photos found — try the Pexels link button.</div>'; return; }
      target.innerHTML = `<div class="stock-results">${photos.map((p) =>
        `<div class="stock-card">
          <img src="${escapeHtml(p.src.medium)}" alt="${escapeHtml(p.alt || 'Stock')}" loading="lazy" />
          <button data-act="useStock" data-id="${sceneId}" data-url="${escapeHtml(p.src.large)}" data-name="Pexels Photo">Use</button>
        </div>`
      ).join('')}</div>`;
    } catch (err) {
      target.innerHTML = `<div style="font-size:12px;color:#fca5a5;margin-top:8px;">${escapeHtml(err.message)}</div>`;
    }
  }

  // ---------- Editor Timeline & Inspector ----------
  function renderTimeline() {
    const total = Math.max(0.5, engine.getTotalDuration());
    const scrub = $('#timelineScrub');
    scrub.max = total.toFixed(2);
    scrub.value = Math.min(total, engine.currentTime).toFixed(2);
    $('#timecodeDisplay').textContent = `${fmtTime(engine.currentTime)} / ${fmtTime(total)}`;

    const clipsEl = $('#tlClipsRow');
    clipsEl.innerHTML = state.scenes.map((sc, i) => {
      const pct = (Math.max(0.8, Number(sc.duration) || 3) / total) * 100;
      const sel = sc.id === state.selectedSceneId ? 'selected' : '';
      return `<button class="tl-clip ${sel}" style="flex:${pct} 0 56px;" data-tl-select="${sc.id}">
        <span class="tl-clip-title">${i + 1}. ${escapeHtml(sc.beat)}</span>
        <span class="tl-clip-meta">${Number(sc.duration).toFixed(1)}s · ${sc.sfx !== 'none' ? sc.sfx : sc.transition}</span>
      </button>`;
    }).join('');

    $('#tlVoLane').textContent = state.audio.voUrl ? `VO: ${state.audio.voName}` : 'No voiceover yet — record or upload in Voice tab';
    $('#tlMusicLane').textContent = state.audio.musicUrl ? `Music: ${state.audio.musicName} ${state.audio.autoDuck ? '(Auto-Duck ON)' : ''}` : 'No background music attached';
    $('#tlCapLane').textContent = `Caption Style: ${(DATA.captionStyles[state.captionStyle] || DATA.captionStyles.hormozi).name}`;
  }

  function renderInspector() {
    $$('.insp-tab').forEach((b) => b.classList.toggle('active', b.dataset.insp === activeInspTab));
    const body = $('#inspectorBody');
    const sc = state.scenes.find((s) => s.id === state.selectedSceneId) || state.scenes[0];

    if (activeInspTab === 'clip' && sc) {
      const idx = state.scenes.findIndex((s) => s.id === sc.id);
      body.innerHTML = `
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:10px;">
          <strong style="font-size:13px;">Scene ${idx + 1} · ${escapeHtml(sc.beat)}</strong>
          <div style="display:flex;gap:4px;">
            <button class="btn btn-secondary btn-sm" id="inspJump">Jump</button>
            <button class="btn btn-secondary btn-sm" id="inspLeft" ${idx === 0 ? 'disabled' : ''}>←</button>
            <button class="btn btn-secondary btn-sm" id="inspRight" ${idx === state.scenes.length - 1 ? 'disabled' : ''}>→</button>
          </div>
        </div>
        <div class="slider-row">
          <div class="slider-head"><span>Clip Duration (Trim Out)</span><span id="lblDur">${Number(sc.duration).toFixed(1)}s</span></div>
          <input type="range" id="rngDur" min="1" max="15" step="0.1" value="${sc.duration}" />
        </div>
        <div class="slider-row">
          <div class="slider-head"><span>Video Trim In Point</span><span id="lblTrimIn">${Number(sc.trimIn || 0).toFixed(1)}s</span></div>
          <input type="range" id="rngTrimIn" min="0" max="20" step="0.2" value="${sc.trimIn || 0}" />
        </div>
        <div class="slider-row">
          <div class="slider-head"><span>Playback Speed</span><span id="lblSpeed">${Number(sc.speed || 1).toFixed(2)}x</span></div>
          <input type="range" id="rngSpeed" min="0.5" max="2" step="0.05" value="${sc.speed || 1}" />
        </div>
        <div class="grid-2" style="margin-top:8px;">
          <div class="field">
            <label>Camera / Ken Burns</label>
            <select class="select" id="selCam">${DATA.cameraMoves.map((c) => `<option value="${c.id}" ${sc.cameraMove === c.id ? 'selected' : ''}>${c.name}</option>`).join('')}</select>
          </div>
          <div class="field">
            <label>Transition In</label>
            <select class="select" id="selTrans">${DATA.transitions.map((t) => `<option value="${t.id}" ${sc.transition === t.id ? 'selected' : ''}>${t.name}</option>`).join('')}</select>
          </div>
        </div>
        <div class="field" style="margin-top:10px;">
          <label>Cut Sound Effect (SFX)</label>
          <select class="select" id="selSfx">${DATA.sfxList.map((s) => `<option value="${s.id}" ${sc.sfx === s.id ? 'selected' : ''}>${s.name} — ${s.tip}</option>`).join('')}</select>
        </div>
        <div style="display:flex;gap:8px;margin-top:12px;">
          <label class="btn btn-secondary btn-sm" style="flex:1;cursor:pointer;">
            Attach Clip/Photo
            <input type="file" accept="video/*,image/*" hidden id="inspUpload" />
          </label>
          <button class="btn btn-teal btn-sm" id="inspTestSfx">Test SFX</button>
        </div>`;

      $('#inspJump').onclick = () => {
        let start = 0;
        for (let i = 0; i < idx; i++) start += Number(state.scenes[i].duration) || 3;
        engine.seek(start);
      };
      $('#inspLeft').onclick = () => moveScene(sc.id, -1);
      $('#inspRight').onclick = () => moveScene(sc.id, 1);
      $('#rngDur').oninput = (e) => { sc.duration = Number(e.target.value); $('#lblDur').textContent = sc.duration.toFixed(1) + 's'; saveState(); renderTimeline(); engine.renderFrame(); };
      $('#rngTrimIn').oninput = (e) => { sc.trimIn = Number(e.target.value); $('#lblTrimIn').textContent = sc.trimIn.toFixed(1) + 's'; saveState(); engine.renderFrame(); };
      $('#rngSpeed').oninput = (e) => { sc.speed = Number(e.target.value); $('#lblSpeed').textContent = sc.speed.toFixed(2) + 'x'; saveState(); };
      $('#selCam').onchange = (e) => { sc.cameraMove = e.target.value; saveState(); engine.renderFrame(); };
      $('#selTrans').onchange = (e) => { sc.transition = e.target.value; saveState(); renderTimeline(); engine.renderFrame(); };
      $('#selSfx').onchange = (e) => { sc.sfx = e.target.value; saveState(); renderTimeline(); engine.playSFX(sc.sfx); };
      $('#inspTestSfx').onclick = () => engine.playSFX(sc.sfx);
      $('#inspUpload').onchange = (e) => {
        const f = e.target.files?.[0];
        if (f) attachSceneFile(sc.id, f);
      };
    } else if (activeInspTab === 'grade') {
      const g = state.grade;
      body.innerHTML = `
        <div class="grade-grid">
          ${Object.entries(DATA.colorGrades).map(([id, pr]) =>
            `<button class="grade-btn ${state.gradePreset === id ? 'active' : ''}" data-grade="${id}">${escapeHtml(pr.name)}</button>`
          ).join('')}
        </div>
        <div class="slider-row">
          <div class="slider-head"><span>Exposure / Brightness</span><span id="gvBri">${g.brightness}%</span></div>
          <input type="range" id="grBri" min="70" max="135" value="${g.brightness}" />
        </div>
        <div class="slider-row">
          <div class="slider-head"><span>Contrast</span><span id="gvCon">${g.contrast}%</span></div>
          <input type="range" id="grCon" min="75" max="160" value="${g.contrast}" />
        </div>
        <div class="slider-row">
          <div class="slider-head"><span>Saturation</span><span id="gvSat">${g.saturate}%</span></div>
          <input type="range" id="grSat" min="0" max="180" value="${g.saturate}" />
        </div>
        <div class="slider-row">
          <div class="slider-head"><span>Color Temp (Cool ↔ Warm)</span><span id="gvTemp">${g.temp > 0 ? '+' : ''}${g.temp}</span></div>
          <input type="range" id="grTemp" min="-35" max="35" value="${g.temp}" />
        </div>
        <div class="slider-row">
          <div class="slider-head"><span>Vignette</span><span id="gvVig">${Math.round(g.vignette * 100)}%</span></div>
          <input type="range" id="grVig" min="0" max="0.7" step="0.02" value="${g.vignette}" />
        </div>
        <div class="slider-row">
          <div class="slider-head"><span>Film Grain</span><span id="gvGrn">${Math.round(g.grain * 100)}%</span></div>
          <input type="range" id="grGrn" min="0" max="0.35" step="0.01" value="${g.grain}" />
        </div>
        <label style="display:flex;align-items:center;gap:8px;font-size:12px;margin-top:8px;cursor:pointer;">
          <input type="checkbox" id="chkCompare" ${state.compareBeforeAfter ? 'checked' : ''} style="accent-color:var(--amber);" />
          Split Before / After Comparison
        </label>`;

      $$('[data-grade]', body).forEach((btn) => {
        btn.onclick = () => {
          const id = btn.dataset.grade;
          state.gradePreset = id;
          state.grade = { ...DATA.colorGrades[id] };
          saveState();
          renderInspector();
          engine.renderFrame();
        };
      });
      const bindGrade = (id, key, lbl, fmt) => {
        $(id).oninput = (e) => {
          state.grade[key] = Number(e.target.value);
          $(lbl).textContent = fmt(state.grade[key]);
          saveState();
          engine.renderFrame();
        };
      };
      bindGrade('#grBri', 'brightness', '#gvBri', (v) => `${v}%`);
      bindGrade('#grCon', 'contrast', '#gvCon', (v) => `${v}%`);
      bindGrade('#grSat', 'saturate', '#gvSat', (v) => `${v}%`);
      bindGrade('#grTemp', 'temp', '#gvTemp', (v) => `${v > 0 ? '+' : ''}${v}`);
      bindGrade('#grVig', 'vignette', '#gvVig', (v) => `${Math.round(v * 100)}%`);
      bindGrade('#grGrn', 'grain', '#gvGrn', (v) => `${Math.round(v * 100)}%`);
      $('#chkCompare').onchange = (e) => { state.compareBeforeAfter = e.target.checked; engine.renderFrame(); };
    } else if (activeInspTab === 'gfx') {
      body.innerHTML = `
        <div class="field" style="margin-bottom:12px;">
          <label>Caption Style</label>
          <div class="grade-grid" style="margin-bottom:0;">
            ${Object.entries(DATA.captionStyles).map(([id, st]) =>
              `<button class="grade-btn ${state.captionStyle === id ? 'active' : ''}" data-cap="${id}">
                <div>${escapeHtml(st.name)}</div>
                <div style="font-size:10px;color:var(--text-muted);margin-top:2px;">${escapeHtml(st.desc)}</div>
              </button>`
            ).join('')}
          </div>
        </div>
        <div class="field" style="margin-bottom:10px;">
          <label>Aspect Ratio</label>
          <select class="select" id="edRatio">
            ${Object.entries(DATA.aspectRatios).map(([id, r]) => `<option value="${id}" ${state.project.ratio === id ? 'selected' : ''}>${r.label}</option>`).join('')}
          </select>
        </div>
        <div style="display:flex;flex-direction:column;gap:8px;font-size:13px;">
          <label style="display:flex;align-items:center;gap:8px;cursor:pointer;"><input type="checkbox" id="ovHook" ${state.overlays.hookCard ? 'checked' : ''} style="accent-color:var(--amber);" /> Hook Title Card (0–2.2s)</label>
          <label style="display:flex;align-items:center;gap:8px;cursor:pointer;"><input type="checkbox" id="ovLower" ${state.overlays.lowerThird ? 'checked' : ''} style="accent-color:var(--amber);" /> Scene Beat Lower-Third Badge</label>
          <label style="display:flex;align-items:center;gap:8px;cursor:pointer;"><input type="checkbox" id="ovProg" ${state.overlays.progressBar ? 'checked' : ''} style="accent-color:var(--amber);" /> Retention Progress Bar</label>
          <label style="display:flex;align-items:center;gap:8px;cursor:pointer;"><input type="checkbox" id="ovLetter" ${state.overlays.letterbox ? 'checked' : ''} style="accent-color:var(--amber);" /> Cinematic Letterbox Bars</label>
        </div>`;

      $$('[data-cap]', body).forEach((btn) => {
        btn.onclick = () => {
          state.captionStyle = btn.dataset.cap;
          saveState();
          renderInspector();
          renderTimeline();
          engine.renderFrame();
        };
      });
      $('#edRatio').onchange = (e) => {
        state.project.ratio = e.target.value;
        syncHeader();
        saveState();
        engine.syncCanvasSize();
        engine.renderFrame();
      };
      const bindOv = (id, key) => {
        $(id).onchange = (e) => { state.overlays[key] = e.target.checked; saveState(); engine.renderFrame(); };
      };
      bindOv('#ovHook', 'hookCard');
      bindOv('#ovLower', 'lowerThird');
      bindOv('#ovProg', 'progressBar');
      bindOv('#ovLetter', 'letterbox');
    } else if (activeInspTab === 'sfx') {
      body.innerHTML = `
        <p class="section-sub">Tap any pad to hear built-in sound effects (no downloads needed). Assign them on cuts inside the Clip tab.</p>
        <div class="sfx-grid">
          ${DATA.sfxList.filter((s) => s.id !== 'none').map((s) =>
            `<button class="sfx-btn" data-play-sfx="${s.id}">
              <div class="sfx-name">▶ ${escapeHtml(s.name)}</div>
              <div class="sfx-tip">${escapeHtml(s.tip)}</div>
            </button>`
          ).join('')}
        </div>
        <button class="btn btn-teal btn-sm btn-block" style="margin-top:12px;" id="btnAutoSfx">Auto-Assign SFX to Every Cut</button>`;

      $$('[data-play-sfx]', body).forEach((btn) => {
        btn.onclick = () => engine.playSFX(btn.dataset.playSfx);
      });
      $('#btnAutoSfx').onclick = () => {
        state.scenes.forEach((sc, i) => {
          sc.sfx = i === 0 ? 'boom' : (sc.transition === 'whip' || sc.transition === 'slide' ? 'whoosh' : (sc.transition === 'flash' ? 'shutter' : (sc.beat === 'RE-HOOK' || sc.beat === 'TWIST' ? 'riser' : 'pop')));
        });
        saveState();
        renderTimeline();
        showToast('Assigned pro sound design to all cuts!');
      };
    }
  }

  function moveScene(id, delta) {
    const idx = state.scenes.findIndex((s) => s.id === id);
    const next = idx + delta;
    if (idx < 0 || next < 0 || next >= state.scenes.length) return;
    const [item] = state.scenes.splice(idx, 1);
    state.scenes.splice(next, 0, item);
    saveState();
    renderScenes();
    renderTimeline();
    renderInspector();
    engine.renderFrame();
  }

  function attachSceneFile(sceneId, file) {
    const sc = state.scenes.find((s) => s.id === sceneId);
    if (!sc) return;
    if (sc.mediaUrl && sc.mediaUrl.startsWith('blob:')) URL.revokeObjectURL(sc.mediaUrl);
    const type = file.type.startsWith('video/') ? 'video' : 'image';
    const url = URL.createObjectURL(file);
    sc.mediaType = type;
    sc.mediaUrl = url;
    sc.mediaName = file.name;
    engine.setSceneMedia(sc.id, type, url);
    renderScenes();
    engine.renderFrame();
    showToast(`Attached ${type}: ${file.name}`);
  }

  // ---------- Guide Tab ----------
  function renderGuide() {
    $('#guideVideoModels').innerHTML = DATA.models.video.map((m) =>
      `<div class="guide-row">
        <div class="guide-row-top">
          <span class="guide-name">${escapeHtml(m.name)}</span>
          <span class="tier-tag">${escapeHtml(m.tier)}</span>
        </div>
        <div class="guide-meta"><strong>Best for:</strong> ${escapeHtml(m.bestFor)}</div>
        <div class="guide-meta"><strong>Watermark / Note:</strong> ${escapeHtml(m.watermark)} · ${escapeHtml(m.region)}</div>
        <div class="guide-meta">${escapeHtml(m.tip)}</div>
        <div style="margin-top:4px;"><a href="${m.url}" target="_blank" rel="noopener">Open ${escapeHtml(m.name)} ↗</a></div>
      </div>`
    ).join('');

    $('#guideImageModels').innerHTML = DATA.models.image.map((m) =>
      `<div class="guide-row">
        <div class="guide-row-top">
          <span class="guide-name">${escapeHtml(m.name)}</span>
          <span class="tier-tag">${escapeHtml(m.tier)}</span>
        </div>
        <div class="guide-meta"><strong>Best for:</strong> ${escapeHtml(m.bestFor)}</div>
        <div class="guide-meta">${escapeHtml(m.watermark)}</div>
        <div style="margin-top:4px;"><a href="${m.url}" target="_blank" rel="noopener">Open ${escapeHtml(m.name)} ↗</a></div>
      </div>`
    ).join('');

    $('#guideVoiceModels').innerHTML = DATA.models.voice.map((m) =>
      `<div class="guide-row">
        <div class="guide-row-top">
          <span class="guide-name">${escapeHtml(m.name)}</span>
          <span class="tier-tag">${escapeHtml(m.tier)}</span>
        </div>
        <div class="guide-meta">${escapeHtml(m.bestFor)}</div>
        <div style="margin-top:4px;"><a href="${m.url}" target="_blank" rel="noopener">Open ↗</a></div>
      </div>`
    ).join('');

    $('#guideAndroidApps').innerHTML = DATA.models.androidApps.map((a) =>
      `<div class="guide-row">
        <div class="guide-name">${escapeHtml(a.name)}</div>
        <div class="guide-meta">${escapeHtml(a.note)}</div>
      </div>`
    ).join('');

    $('#guideMusicSources').innerHTML = DATA.musicSources.map((s) =>
      `<div class="guide-row">
        <div class="guide-row-top">
          <span class="guide-name">${escapeHtml(s.name)}</span>
          <a href="${s.url}" target="_blank" rel="noopener">Browse ↗</a>
        </div>
        <div class="guide-meta">${escapeHtml(s.note)}</div>
      </div>`
    ).join('');
  }

  // ---------- Modals ----------
  function openSettingsModal() {
    $('#keyGemini').value = apiKeys.gemini || '';
    $('#keyPexels').value = apiKeys.pexels || '';
    $('#settingsModal').classList.add('open');
  }

  function closeModal(id) {
    $(id).classList.remove('open');
  }

  function openExportModal() {
    $('#exportProgressBar').style.width = '0%';
    $('#exportStatusText').textContent = 'Ready to render right on your device (0 server cost).';
    $('#exportModal').classList.add('open');
  }

  // ---------- Event Wiring ----------
  function bindEvents() {
    // Tabs
    $$('[data-tab]').forEach((btn) => {
      btn.addEventListener('click', () => switchTab(btn.dataset.tab));
    });

    // Script mode toggle
    $$('[data-script-mode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        scriptMode = btn.dataset.scriptMode;
        $$('[data-script-mode]').forEach((b) => b.classList.toggle('active', b === btn));
        $('#guidedPane').style.display = scriptMode === 'guided' ? 'block' : 'none';
        $('#pastePane').style.display = scriptMode === 'paste' ? 'block' : 'none';
      });
    });

    $('#btnBuildScript').addEventListener('click', buildFromGuided);
    $('#btnSplitPaste').addEventListener('click', buildFromPastedScript);
    $('#btnGeminiScript').addEventListener('click', buildWithGemini);

    // Voiceover tab
    $('#btnRecordMic').addEventListener('click', toggleMicRecording);
    $('#btnAutoSyncVO').addEventListener('click', autoSyncScenesToAudioDuration);
    $('#uploadVoInput').addEventListener('change', (e) => {
      const f = e.target.files?.[0];
      if (!f) return;
      if (state.audio.voUrl && state.audio.voUrl.startsWith('blob:')) URL.revokeObjectURL(state.audio.voUrl);
      state.audio.voUrl = URL.createObjectURL(f);
      state.audio.voName = f.name;
      const el = $('#voAudioEl');
      el.src = state.audio.voUrl;
      renderVoiceTab();
      showToast('Voiceover uploaded!');
    });
    $('#uploadMusicInput').addEventListener('change', (e) => {
      const f = e.target.files?.[0];
      if (!f) return;
      if (state.audio.musicUrl && state.audio.musicUrl.startsWith('blob:')) URL.revokeObjectURL(state.audio.musicUrl);
      state.audio.musicUrl = URL.createObjectURL(f);
      state.audio.musicName = f.name;
      const mel = $('#musicAudioEl');
      mel.src = state.audio.musicUrl;
      renderVoiceTab();
      showToast('Music track added with auto-ducking!');
    });
    $('#btnPreviewTTS').addEventListener('click', () => {
      if (!('speechSynthesis' in window)) { showToast('Built-in voice preview unavailable on this browser.'); return; }
      speechSynthesis.cancel();
      const text = state.scenes.map((s) => s.line).join('. ');
      const utt = new SpeechSynthesisUtterance(text);
      const voices = speechSynthesis.getVoices() || [];
      const vi = Number($('#ttsVoiceSelect').value);
      if (voices[vi]) utt.voice = voices[vi];
      utt.rate = Number($('#ttsRate').value) || 1.05;
      speechSynthesis.speak(utt);
      showToast('Playing built-in voice preview…');
    });
    $('#btnStopTTS').addEventListener('click', () => {
      if ('speechSynthesis' in window) speechSynthesis.cancel();
    });
    $('#btnCopyVoScript').addEventListener('click', () => {
      const txt = state.scenes.map((s) => s.line).join('\n\n');
      copyText(txt, 'Clean voiceover script copied!');
    });
    $('#voVolSlider').addEventListener('input', (e) => {
      state.audio.voVolume = Number(e.target.value) / 100;
      $('#voVolVal').textContent = `${e.target.value}%`;
      saveState();
    });
    $('#musicVolSlider').addEventListener('input', (e) => {
      state.audio.musicVolume = Number(e.target.value) / 100;
      $('#musicVolVal').textContent = `${e.target.value}%`;
      saveState();
    });
    $('#autoDuckToggle').addEventListener('change', (e) => {
      state.audio.autoDuck = e.target.checked;
      saveState();
      renderTimeline();
    });

    // Scenes tab delegation
    $('#btnAddScene').addEventListener('click', () => {
      const style = DATA.styles[state.project.style] || DATA.styles.viral;
      const sc = makeScene({
        beat: 'NEW BEAT',
        line: 'Add your spoken line or caption here.',
        visual: 'cinematic b-roll matching the mood of this moment',
        duration: 3.0,
        idx: state.scenes.length,
        ratio: state.project.ratio,
        styleName: style.name,
        topic: state.project.topic
      });
      state.scenes.push(sc);
      saveState();
      renderScenes();
      renderScriptMetrics();
      showToast('Added new scene.');
    });

    $('#sceneList').addEventListener('click', (e) => {
      const btn = e.target.closest('button');
      if (!btn) return;
      const act = btn.dataset.act;
      const id = btn.dataset.id;
      const sc = state.scenes.find((s) => s.id === id);
      if (!act || !sc) return;

      if (act === 'up') moveScene(id, -1);
      else if (act === 'down') moveScene(id, 1);
      else if (act === 'dup') {
        const clone = { ...sc, id: uid(), mediaUrl: sc.mediaUrl };
        const idx = state.scenes.findIndex((s) => s.id === id);
        state.scenes.splice(idx + 1, 0, clone);
        saveState(); renderScenes(); showToast('Scene duplicated.');
      } else if (act === 'del') {
        if (state.scenes.length <= 1) { showToast('Keep at least 1 scene.'); return; }
        state.scenes = state.scenes.filter((s) => s.id !== id);
        if (state.selectedSceneId === id) state.selectedSceneId = state.scenes[0].id;
        saveState(); renderScenes(); renderScriptMetrics();
      } else if (act === 'copyVideo') copyText(sc.videoPrompt, 'AI video prompt copied!');
      else if (act === 'copyImage') copyText(sc.imagePrompt, 'AI image prompt copied!');
      else if (act === 'searchPexels') searchPexelsForScene(id);
      else if (act === 'useStock') {
        sc.mediaType = 'image';
        sc.mediaUrl = btn.dataset.url;
        sc.mediaName = btn.dataset.name;
        engine.setSceneMedia(sc.id, 'image', sc.mediaUrl);
        renderScenes();
        showToast('Stock image added to scene & editor!');
      }
    });

    $('#sceneList').addEventListener('change', (e) => {
      const el = e.target;
      const id = el.dataset.id;
      if (!id) return;
      if (el.dataset.act === 'upload') {
        const f = el.files?.[0];
        if (f) attachSceneFile(id, f);
        return;
      }
      const field = el.dataset.field;
      const sc = state.scenes.find((s) => s.id === id);
      if (!sc || !field) return;
      sc[field] = el.value;
      const style = DATA.styles[state.project.style] || DATA.styles.viral;
      sc.videoPrompt = buildVideoPrompt(sc.visual, sc.cameraMove, state.project.ratio, style.name);
      sc.imagePrompt = buildImagePrompt(sc.visual, state.project.ratio, style.name);
      saveState();
      if (field === 'assetMode' || field === 'cameraMove') renderScenes();
    });

    // Editor controls
    $('#playPauseBtn').addEventListener('click', () => {
      if (engine.isPlaying) engine.pause();
      else engine.play();
      updatePlayBtn();
    });
    $('#restartBtn').addEventListener('click', () => { engine.seek(0); });
    $('#timelineScrub').addEventListener('input', (e) => { engine.seek(Number(e.target.value)); });
    $('#tlClipsRow').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-tl-select]');
      if (!btn) return;
      state.selectedSceneId = btn.dataset.tlSelect;
      let start = 0;
      for (const s of state.scenes) {
        if (s.id === state.selectedSceneId) break;
        start += Math.max(0.8, Number(s.duration) || 3);
      }
      engine.seek(start);
      renderTimeline();
      renderInspector();
    });
    $$('.insp-tab').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeInspTab = btn.dataset.insp;
        renderInspector();
      });
    });

    // Topbar actions & Modals
    $('#btnOpenSettings').addEventListener('click', openSettingsModal);
    $('#btnOpenExport').addEventListener('click', openExportModal);
    $$('[data-close-modal]').forEach((b) => b.addEventListener('click', () => closeModal(b.dataset.closeModal)));

    $('#btnSaveKeys').addEventListener('click', () => {
      apiKeys = {
        gemini: $('#keyGemini').value.trim(),
        pexels: $('#keyPexels').value.trim()
      };
      saveApiKeys(apiKeys);
      closeModal('#settingsModal');
      renderScenes();
      showToast('Settings saved on this device.');
    });

    $('#btnResetDemo').addEventListener('click', () => {
      state = buildDefaultState();
      saveState();
      hydrateScriptForm();
      syncHeader();
      renderScenes();
      renderVoiceTab();
      renderTimeline();
      renderInspector();
      engine.mediaCache.clear();
      engine.seek(0);
      closeModal('#settingsModal');
      showToast('Loaded fresh sample project.');
    });

    // Exports
    $('#btnExportVideo').addEventListener('click', async () => {
      const btn = $('#btnExportVideo');
      btn.disabled = true;
      try {
        const { blob, ext } = await engine.exportVideo();
        const slug = (state.project.title || 'cutcraft-video').toLowerCase().replace(/[^a-z0-9]+/g, '-');
        downloadBlob(blob, `${slug}.${ext}`);
        $('#exportStatusText').textContent = `Done! Saved ${slug}.${ext} (${(blob.size / 1024 / 1024).toFixed(1)} MB).`;
        showToast(`Exported ${slug}.${ext}!`);
      } catch (err) {
        $('#exportStatusText').textContent = err.message || 'Export failed on this browser.';
        showToast('Export error — try Chrome or download the Edit Sheet.');
      } finally {
        btn.disabled = false;
      }
    });

    $('#btnExportSRT').addEventListener('click', () => {
      const srt = buildSRT(state.scenes);
      downloadBlob(new Blob([srt], { type: 'text/plain' }), 'cutcraft-captions.srt');
      showToast('Downloaded .SRT subtitle file!');
    });

    $('#btnExportSheet').addEventListener('click', () => {
      const md = buildEditSheetMarkdown(state);
      downloadBlob(new Blob([md], { type: 'text/markdown' }), 'cutcraft-edit-blueprint.md');
      showToast('Downloaded full prompt pack & edit sheet!');
    });

    $('#btnExportJSON').addEventListener('click', () => {
      downloadBlob(new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' }), 'cutcraft-project.json');
      showToast('Saved project backup (.json)!');
    });

    $('#importProjectInput').addEventListener('change', (e) => {
      const f = e.target.files?.[0];
      if (!f) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(String(reader.result));
          if (!parsed || !Array.isArray(parsed.scenes)) throw new Error('Invalid project file');
          state = parsed;
          saveState();
          hydrateScriptForm();
          syncHeader();
          renderScenes();
          renderTimeline();
          renderInspector();
          engine.seek(0);
          closeModal('#exportModal');
          showToast('Project loaded!');
        } catch (_) {
          showToast('Could not read that JSON file.');
        }
      };
      reader.readAsText(f);
    });
  }

  // ---------- Boot ----------
  function init() {
    syncHeader();
    hydrateScriptForm();
    renderScenes();
    renderVoiceTab();
    renderTimeline();
    renderInspector();
    renderGuide();
    engine.syncCanvasSize();
    engine.renderFrame();
    bindEvents();

    if ('speechSynthesis' in window) {
      populateVoices();
      speechSynthesis.onvoiceschanged = populateVoices;
    }

    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    }
  }

  init();
})();
