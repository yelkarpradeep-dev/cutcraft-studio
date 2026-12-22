/* CutCraft Studio — Canvas Video Engine, WebAudio SFX/Mixer & Exporters */

(function () {
  const DATA = window.CUTCRAFT_DATA;

  class CutCraftEngine {
    constructor(canvas, getState) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.getState = getState;
      this.mediaCache = new Map(); // sceneId -> { type, el, url }
      this.grainPattern = this.buildGrainPattern();

      this.isPlaying = false;
      this.isExporting = false;
      this.currentTime = 0;
      this.lastFrameTs = 0;
      this.rafId = null;
      this.lastSceneIndex = -1;

      this.audioCtx = null;
      this.voEl = null;
      this.musicEl = null;
      this.voGain = null;
      this.musicGain = null;
      this.masterDest = null;
      this.voSource = null;
      this.musicSource = null;

      this.onTimeUpdate = () => {};
      this.onExportProgress = () => {};
      this.onStateStop = () => {};
    }

    buildGrainPattern() {
      const c = document.createElement('canvas');
      c.width = 128;
      c.height = 128;
      const g = c.getContext('2d');
      const img = g.createImageData(128, 128);
      for (let i = 0; i < img.data.length; i += 4) {
        const v = Math.floor(Math.random() * 255);
        img.data[i] = v;
        img.data[i + 1] = v;
        img.data[i + 2] = v;
        img.data[i + 3] = 255;
      }
      g.putImageData(img, 0, 0);
      return c;
    }

    ensureAudio() {
      if (!this.audioCtx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return null;
        this.audioCtx = new AudioCtx();
      }
      if (this.audioCtx.state === 'suspended') {
        this.audioCtx.resume().catch(() => {});
      }
      return this.audioCtx;
    }

    // Play synthesized pro SFX right in browser (zero external files!)
    playSFX(type, targetNode) {
      const ctx = this.ensureAudio();
      if (!ctx || !type || type === 'none') return;
      const dest = targetNode || ctx.destination;
      const now = ctx.currentTime;

      if (type === 'whoosh') {
        const bufSize = Math.floor(ctx.sampleRate * 0.42);
        const buf = ctx.createBuffer(1, bufSize, ctx.sampleRate);
        const data = buf.getChannelData(0);
        for (let i = 0; i < bufSize; i++) data[i] = (Math.random() * 2 - 1);
        const src = ctx.createBufferSource();
        src.buffer = buf;
        const filter = ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(220, now);
        filter.frequency.exponentialRampToValueAtTime(2400, now + 0.18);
        filter.frequency.exponentialRampToValueAtTime(300, now + 0.4);
        filter.Q.value = 1.6;
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(0.32, now + 0.14);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.42);
        src.connect(filter);
        filter.connect(gain);
        gain.connect(dest);
        src.start(now);
      } else if (type === 'boom') {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(140, now);
        osc.frequency.exponentialRampToValueAtTime(36, now + 0.55);
        gain.gain.setValueAtTime(0.55, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.7);
        osc.connect(gain);
        gain.connect(dest);
        osc.start(now);
        osc.stop(now + 0.72);
      } else if (type === 'riser') {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(90, now);
        osc.frequency.exponentialRampToValueAtTime(620, now + 0.65);
        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(300, now);
        filter.frequency.exponentialRampToValueAtTime(2600, now + 0.65);
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(0.18, now + 0.58);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.72);
        osc.connect(filter);
        filter.connect(gain);
        gain.connect(dest);
        osc.start(now);
        osc.stop(now + 0.75);
      } else if (type === 'pop') {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(520, now);
        osc.frequency.exponentialRampToValueAtTime(160, now + 0.08);
        gain.gain.setValueAtTime(0.32, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
        osc.connect(gain);
        gain.connect(dest);
        osc.start(now);
        osc.stop(now + 0.11);
      } else if (type === 'shutter') {
        const bufSize = Math.floor(ctx.sampleRate * 0.09);
        const buf = ctx.createBuffer(1, bufSize, ctx.sampleRate);
        const data = buf.getChannelData(0);
        for (let i = 0; i < bufSize; i++) data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufSize * 0.25));
        const src = ctx.createBufferSource();
        src.buffer = buf;
        const filter = ctx.createBiquadFilter();
        filter.type = 'highpass';
        filter.frequency.value = 1400;
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.38, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
        src.connect(filter);
        filter.connect(gain);
        gain.connect(dest);
        src.start(now);
      } else if (type === 'chime') {
        [880, 1318.5].forEach((freq, idx) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, now + idx * 0.06);
          gain.gain.setValueAtTime(0.001, now + idx * 0.06);
          gain.gain.linearRampToValueAtTime(0.16, now + idx * 0.06 + 0.02);
          gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.06 + 0.55);
          osc.connect(gain);
          gain.connect(dest);
          osc.start(now + idx * 0.06);
          osc.stop(now + idx * 0.06 + 0.58);
        });
      }
    }

    attachAudioElements(voEl, musicEl) {
      this.voEl = voEl;
      this.musicEl = musicEl;
    }

    connectAudioGraph() {
      const ctx = this.ensureAudio();
      if (!ctx) return;
      if (!this.masterDest) {
        this.masterDest = ctx.createMediaStreamDestination();
      }
      if (this.voEl && !this.voSource) {
        try {
          this.voSource = ctx.createMediaElementSource(this.voEl);
          this.voGain = ctx.createGain();
          this.voSource.connect(this.voGain);
          this.voGain.connect(ctx.destination);
          this.voGain.connect(this.masterDest);
        } catch (_) { /* already connected */ }
      }
      if (this.musicEl && !this.musicSource) {
        try {
          this.musicSource = ctx.createMediaElementSource(this.musicEl);
          this.musicGain = ctx.createGain();
          this.musicSource.connect(this.musicGain);
          this.musicGain.connect(ctx.destination);
          this.musicGain.connect(this.masterDest);
        } catch (_) { /* already connected */ }
      }
    }

    setSceneMedia(sceneId, type, url) {
      if (!url) {
        this.mediaCache.delete(sceneId);
        return;
      }
      const existing = this.mediaCache.get(sceneId);
      if (existing && existing.url === url) return;
      if (type === 'video') {
        const v = document.createElement('video');
        v.src = url;
        v.muted = true;
        v.playsInline = true;
        v.crossOrigin = 'anonymous';
        v.preload = 'auto';
        v.onloadeddata = () => this.renderFrame();
        v.load();
        this.mediaCache.set(sceneId, { type: 'video', el: v, url });
      } else {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.onload = () => this.renderFrame();
        img.src = url;
        this.mediaCache.set(sceneId, { type: 'image', el: img, url });
      }
    }

    getTotalDuration() {
      const st = this.getState();
      return st.scenes.reduce((acc, s) => acc + Math.max(0.8, Number(s.duration) || 3), 0);
    }

    getSceneAt(time) {
      const st = this.getState();
      let acc = 0;
      for (let i = 0; i < st.scenes.length; i++) {
        const dur = Math.max(0.8, Number(st.scenes[i].duration) || 3);
        if (time < acc + dur || i === st.scenes.length - 1) {
          return { index: i, scene: st.scenes[i], start: acc, localTime: Math.max(0, time - acc), duration: dur };
        }
        acc += dur;
      }
      return null;
    }

    syncCanvasSize() {
      const st = this.getState();
      const ratio = DATA.aspectRatios[st.project.ratio] || DATA.aspectRatios['9:16'];
      if (this.canvas.width !== ratio.w || this.canvas.height !== ratio.h) {
        this.canvas.width = ratio.w;
        this.canvas.height = ratio.h;
      }
    }

    drawCoverMedia(ctx, el, w, h, scale, offsetX, offsetY) {
      const iw = el.videoWidth || el.naturalWidth || w;
      const ih = el.videoHeight || el.naturalHeight || h;
      if (!iw || !ih) return;
      const base = Math.max(w / iw, h / ih);
      const dw = iw * base * scale;
      const dh = ih * base * scale;
      const dx = (w - dw) / 2 + offsetX;
      const dy = (h - dh) / 2 + offsetY;
      ctx.drawImage(el, dx, dy, dw, dh);
    }

    drawStyledBackdrop(ctx, scene, index, w, h, localProgress) {
      const palettes = [
        ['#181c22', '#2b2016', '#f59e0b'],
        ['#111c21', '#1b2c32', '#2dd4bf'],
        ['#1d1814', '#332418', '#fb923c'],
        ['#131720', '#1e2530', '#93c5fd'],
        ['#1b1718', '#2f2222', '#f59e0b'],
        ['#141917', '#1d2b26', '#34d399']
      ];
      const pal = palettes[index % palettes.length];
      const grad = ctx.createLinearGradient(0, 0, w, h);
      grad.addColorStop(0, pal[0]);
      grad.addColorStop(1, pal[1]);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      // Subtle cinematic radial key light moving gently with progress
      const lx = w * (0.28 + localProgress * 0.44);
      const ly = h * 0.34;
      const rad = ctx.createRadialGradient(lx, ly, 10, lx, ly, Math.max(w, h) * 0.65);
      rad.addColorStop(0, 'rgba(245, 158, 11, 0.16)');
      rad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = rad;
      ctx.fillRect(0, 0, w, h);

      // Subtle framing guides (editorial storyboard card feel when no clip is attached)
      ctx.strokeStyle = 'rgba(255,255,255,0.12)';
      ctx.lineWidth = 1.5;
      const pad = Math.round(Math.min(w, h) * 0.06);
      const corner = 22;
      ctx.beginPath();
      ctx.moveTo(pad, pad + corner); ctx.lineTo(pad, pad); ctx.lineTo(pad + corner, pad);
      ctx.moveTo(w - pad - corner, pad); ctx.lineTo(w - pad, pad); ctx.lineTo(w - pad, pad + corner);
      ctx.moveTo(pad, h - pad - corner); ctx.lineTo(pad, h - pad); ctx.lineTo(pad + corner, h - pad);
      ctx.moveTo(w - pad - corner, h - pad); ctx.lineTo(w - pad, h - pad); ctx.lineTo(w - pad, h - pad - corner);
      ctx.stroke();

      // Beat eyebrow & visual cue text
      ctx.textAlign = 'center';
      ctx.fillStyle = pal[2];
      ctx.font = `700 ${Math.max(12, Math.round(w * 0.028))}px ui-monospace, Menlo, monospace`;
      ctx.fillText(`SCENE ${String(index + 1).padStart(2, '0')} · ${scene.beat || 'SHOT'}`, w / 2, h * 0.37);

      ctx.fillStyle = 'rgba(244,244,245,0.88)';
      const cueSize = Math.max(15, Math.round(w * 0.036));
      ctx.font = `600 ${cueSize}px Inter, -apple-system, sans-serif`;
      this.wrapText(ctx, scene.visual || 'Attach stock clip or AI video to replace preview', w / 2, h * 0.44, w * 0.78, cueSize * 1.32, 3);

      ctx.fillStyle = 'rgba(156,163,175,0.7)';
      ctx.font = `500 ${Math.max(11, Math.round(w * 0.023))}px ui-monospace, Menlo, monospace`;
      ctx.fillText(`[${scene.assetMode.toUpperCase()} · ${scene.cameraMove}]`, w / 2, h * 0.62);
    }

    drawSceneContent(ctx, scene, index, localTime, duration, w, h) {
      const p = Math.min(1, Math.max(0, localTime / duration));
      let scale = 1.04;
      let ox = 0;
      let oy = 0;
      switch (scene.cameraMove) {
        case 'pushIn':  scale = 1.0 + p * 0.14; break;
        case 'pullOut': scale = 1.16 - p * 0.14; break;
        case 'panLeft': scale = 1.14; ox = (0.5 - p) * w * 0.09; break;
        case 'panRight':scale = 1.14; ox = (p - 0.5) * w * 0.09; break;
        case 'punch':   scale = p < 0.15 ? 1.0 + (p / 0.15) * 0.18 : 1.18 - (p - 0.15) * 0.06; break;
        default:        scale = 1.02; break;
      }

      const cached = this.mediaCache.get(scene.id);
      if (cached && cached.type === 'image' && cached.el.complete && cached.el.naturalWidth > 0) {
        this.drawCoverMedia(ctx, cached.el, w, h, scale, ox, oy);
      } else if (cached && cached.type === 'video' && cached.el.readyState >= 2) {
        const trimIn = Math.max(0, Number(scene.trimIn) || 0);
        const speed = Math.max(0.5, Math.min(2.0, Number(scene.speed) || 1));
        const targetT = trimIn + localTime * speed;
        if (Math.abs(cached.el.currentTime - targetT) > (this.isPlaying ? 0.25 : 0.04)) {
          const dur = cached.el.duration || 100;
          try { cached.el.currentTime = Math.min(dur - 0.05, Math.max(0, targetT)); } catch (_) {}
        }
        this.drawCoverMedia(ctx, cached.el, w, h, scale, ox, oy);
      } else {
        this.drawStyledBackdrop(ctx, scene, index, w, h, p);
      }
    }

    drawColorGrade(ctx, w, h, grade, skipCompare) {
      // Vignette
      if (grade.vignette > 0 && !skipCompare) {
        const rad = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.28, w / 2, h / 2, Math.max(w, h) * 0.72);
        rad.addColorStop(0, 'rgba(0,0,0,0)');
        rad.addColorStop(1, `rgba(0,0,0,${Math.min(0.85, grade.vignette)})`);
        ctx.fillStyle = rad;
        ctx.fillRect(0, 0, w, h);
      }

      // Preset color tint
      if (grade.tint && !skipCompare) {
        ctx.save();
        ctx.globalCompositeOperation = 'soft-light';
        ctx.fillStyle = grade.tint;
        ctx.fillRect(0, 0, w, h);
        ctx.restore();
      }

      // Warm / cool temperature shift
      if (grade.temp && !skipCompare) {
        ctx.save();
        ctx.globalCompositeOperation = 'overlay';
        const alpha = Math.min(0.32, Math.abs(grade.temp) / 100);
        ctx.fillStyle = grade.temp > 0 ? `rgba(255,165,65,${alpha})` : `rgba(55,155,255,${alpha})`;
        ctx.fillRect(0, 0, w, h);
        ctx.restore();
      }

      // Film grain
      if (grade.grain > 0 && !skipCompare) {
        ctx.save();
        ctx.globalAlpha = Math.min(0.24, grade.grain * 0.65);
        ctx.globalCompositeOperation = 'overlay';
        const gx = Math.floor(Math.random() * 64);
        const gy = Math.floor(Math.random() * 64);
        ctx.drawImage(this.grainPattern, gx, gy, 64, 64, 0, 0, w, h);
        ctx.restore();
      }
    }

    drawCaptions(ctx, scene, localTime, duration, w, h, styleId) {
      if (!styleId || styleId === 'none' || !scene.line) return;
      const words = scene.line.trim().split(/\s+/).filter(Boolean);
      if (!words.length) return;
      const progress = Math.min(0.999, Math.max(0, localTime / duration));
      const activeIdx = Math.floor(progress * words.length);

      // Show a crisp chunk of 4 words for Hormozi style, full line otherwise
      ctx.save();
      if (styleId === 'hormozi') {
        const chunkSize = 4;
        const startIdx = Math.floor(activeIdx / chunkSize) * chunkSize;
        const chunk = words.slice(startIdx, startIdx + chunkSize);
        const fontSize = Math.round(w * 0.068);
        ctx.font = `900 ${fontSize}px Inter, -apple-system, sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        const y = h * 0.77;

        const textStr = chunk.map((wd) => wd.toUpperCase()).join(' ');
        const totalW = ctx.measureText(textStr).width;
        const scaleFit = totalW > w * 0.88 ? (w * 0.88) / totalW : 1;
        ctx.translate(w / 2, y);
        ctx.scale(scaleFit, scaleFit);

        const widths = chunk.map((wd) => ctx.measureText(wd.toUpperCase() + ' ').width);
        let cursorX = -widths.reduce((a, b) => a + b, 0) / 2;

        chunk.forEach((wd, i) => {
          const upper = wd.toUpperCase();
          const isActive = (startIdx + i) === activeIdx;
          const cx = cursorX + widths[i] / 2;
          ctx.save();
          if (isActive) {
            ctx.translate(cx, -3);
            ctx.scale(1.08, 1.08);
            ctx.lineWidth = Math.max(5, fontSize * 0.16);
            ctx.strokeStyle = '#000000';
            ctx.strokeText(upper, 0, 0);
            ctx.fillStyle = '#f59e0b';
            ctx.fillText(upper, 0, 0);
          } else {
            ctx.lineWidth = Math.max(5, fontSize * 0.15);
            ctx.strokeStyle = '#000000';
            ctx.strokeText(upper, cx, 0);
            ctx.fillStyle = '#ffffff';
            ctx.fillText(upper, cx, 0);
          }
          ctx.restore();
          cursorX += widths[i];
        });
      } else if (styleId === 'netflix') {
        const fontSize = Math.max(15, Math.round(w * 0.036));
        ctx.font = `600 ${fontSize}px Inter, -apple-system, sans-serif`;
        ctx.textAlign = 'center';
        const lines = this.getWrappedLines(ctx, scene.line, w * 0.84, 2);
        const startY = h * 0.86 - (lines.length - 1) * fontSize * 1.25;
        lines.forEach((ln, i) => {
          const y = startY + i * fontSize * 1.28;
          ctx.lineWidth = 4;
          ctx.strokeStyle = 'rgba(0,0,0,0.85)';
          ctx.strokeText(ln, w / 2, y);
          ctx.fillStyle = '#fefefe';
          ctx.fillText(ln, w / 2, y);
        });
      } else if (styleId === 'minimal') {
        const fontSize = Math.max(14, Math.round(w * 0.032));
        ctx.font = `600 ${fontSize}px Inter, -apple-system, sans-serif`;
        const lines = this.getWrappedLines(ctx, scene.line, w * 0.78, 3);
        const padX = Math.round(w * 0.06);
        const boxH = lines.length * fontSize * 1.3 + 22;
        const boxY = h * 0.88 - boxH;
        ctx.fillStyle = 'rgba(14, 15, 17, 0.76)';
        ctx.fillRect(padX, boxY, w - padX * 2, boxH);
        ctx.fillStyle = '#f59e0b';
        ctx.fillRect(padX, boxY, 4, boxH);
        ctx.textAlign = 'left';
        ctx.fillStyle = '#f4f4f5';
        lines.forEach((ln, i) => {
          ctx.fillText(ln, padX + 14, boxY + 11 + (i + 0.82) * fontSize * 1.25);
        });
      } else if (styleId === 'docTape') {
        const fontSize = Math.max(14, Math.round(w * 0.031));
        ctx.font = `500 ${fontSize}px ui-monospace, Menlo, monospace`;
        const lines = this.getWrappedLines(ctx, scene.line, w * 0.82, 2);
        const boxH = lines.length * fontSize * 1.35 + 16;
        const boxY = h * 0.80;
        ctx.fillStyle = 'rgba(10, 12, 15, 0.82)';
        ctx.fillRect(0, boxY, w, boxH);
        ctx.textAlign = 'center';
        ctx.fillStyle = '#e5e7eb';
        lines.forEach((ln, i) => {
          ctx.fillText(ln, w / 2, boxY + 8 + (i + 0.82) * fontSize * 1.25);
        });
      }
      ctx.restore();
    }

    drawMotionGraphics(ctx, state, scene, index, totalTime, localTime, duration, w, h) {
      const ov = state.overlays;
      // Optional cinematic letterbox bars
      if (ov.letterbox) {
        const barH = Math.round(h * 0.08);
        ctx.fillStyle = '#000';
        ctx.fillRect(0, 0, w, barH);
        ctx.fillRect(0, h - barH, w, barH);
      }

      // Lower-third / beat pill
      if (ov.lowerThird) {
        const slideIn = Math.min(1, localTime / 0.25);
        const x = Math.round(w * 0.05) - (1 - slideIn) * 28;
        const y = ov.letterbox ? Math.round(h * 0.11) : Math.round(h * 0.05);
        const label = `${String(index + 1).padStart(2, '0')} · ${scene.beat || 'SCENE'}`;
        ctx.save();
        ctx.globalAlpha = slideIn;
        ctx.font = `700 ${Math.max(11, Math.round(w * 0.024))}px ui-monospace, Menlo, monospace`;
        const tw = ctx.measureText(label).width;
        ctx.fillStyle = 'rgba(14, 15, 17, 0.78)';
        ctx.fillRect(x, y, tw + 20, 26);
        ctx.fillStyle = '#f59e0b';
        ctx.fillRect(x, y, 4, 26);
        ctx.fillStyle = '#f4f4f5';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillText(label, x + 11, y + 13);
        ctx.restore();
      }

      // Hook title card (0 - 2.2s)
      if (ov.hookCard && this.currentTime < 2.2 && state.project.title) {
        const fade = this.currentTime < 1.7 ? Math.min(1, this.currentTime / 0.25) : Math.max(0, (2.2 - this.currentTime) / 0.5);
        ctx.save();
        ctx.globalAlpha = fade;
        const fz = Math.max(18, Math.round(w * 0.052));
        ctx.font = `800 ${fz}px Inter, -apple-system, sans-serif`;
        ctx.textAlign = 'center';
        const lines = this.getWrappedLines(ctx, state.project.title.toUpperCase(), w * 0.82, 2);
        const y0 = h * 0.22;
        lines.forEach((ln, i) => {
          ctx.lineWidth = 6;
          ctx.strokeStyle = 'rgba(0,0,0,0.8)';
          ctx.strokeText(ln, w / 2, y0 + i * fz * 1.15);
          ctx.fillStyle = '#fbbf24';
          ctx.fillText(ln, w / 2, y0 + i * fz * 1.15);
        });
        ctx.restore();
      }

      // Retention progress bar
      if (ov.progressBar && totalTime > 0) {
        const prog = Math.min(1, this.currentTime / totalTime);
        const barH = Math.max(4, Math.round(h * 0.008));
        ctx.fillStyle = 'rgba(255,255,255,0.22)';
        ctx.fillRect(0, h - barH, w, barH);
        ctx.fillStyle = '#f59e0b';
        ctx.fillRect(0, h - barH, w * prog, barH);
      }
    }

    renderFrame() {
      const st = this.getState();
      if (!st.scenes.length) return;
      this.syncCanvasSize();
      const ctx = this.ctx;
      const w = this.canvas.width;
      const h = this.canvas.height;
      const total = this.getTotalDuration();
      const cur = this.getSceneAt(this.currentTime);
      if (!cur) return;

      const g = st.grade;
      const filterStr = `brightness(${g.brightness}%) contrast(${g.contrast}%) saturate(${g.saturate}%)`;

      ctx.save();
      ctx.clearRect(0, 0, w, h);

      // Draw transition when entering a scene (first 0.35s)
      const transDur = 0.35;
      const inTransition = cur.index > 0 && cur.localTime < transDur && cur.scene.transition !== 'cut';
      const tp = inTransition ? cur.localTime / transDur : 1;

      const renderSceneWithFilter = (useFilter) => {
        ctx.save();
        if (useFilter) ctx.filter = filterStr;
        if (inTransition) {
          const prevScene = st.scenes[cur.index - 1];
          const prevDur = Math.max(0.8, Number(prevScene.duration) || 3);
          const tr = cur.scene.transition;
          if (tr === 'dissolve') {
            this.drawSceneContent(ctx, prevScene, cur.index - 1, prevDur - 0.1, prevDur, w, h);
            ctx.globalAlpha = tp;
            this.drawSceneContent(ctx, cur.scene, cur.index, cur.localTime, cur.duration, w, h);
            ctx.globalAlpha = 1;
          } else if (tr === 'whip' || tr === 'slide') {
            const ease = 1 - Math.pow(1 - tp, 3);
            ctx.save();
            ctx.translate(-w * ease, 0);
            this.drawSceneContent(ctx, prevScene, cur.index - 1, prevDur - 0.1, prevDur, w, h);
            ctx.restore();
            ctx.save();
            ctx.translate(w * (1 - ease), 0);
            this.drawSceneContent(ctx, cur.scene, cur.index, cur.localTime, cur.duration, w, h);
            ctx.restore();
          } else if (tr === 'zoomBlur') {
            const ease = 1 - Math.pow(1 - tp, 3);
            ctx.save();
            ctx.translate(w / 2, h / 2);
            const sc = 1.25 - ease * 0.25;
            ctx.scale(sc, sc);
            ctx.translate(-w / 2, -h / 2);
            ctx.globalAlpha = 0.35 + ease * 0.65;
            this.drawSceneContent(ctx, cur.scene, cur.index, cur.localTime, cur.duration, w, h);
            ctx.restore();
          } else if (tr === 'flash') {
            this.drawSceneContent(ctx, cur.scene, cur.index, cur.localTime, cur.duration, w, h);
            ctx.filter = 'none';
            ctx.fillStyle = `rgba(255, 240, 210, ${(1 - tp) * 0.85})`;
            ctx.fillRect(0, 0, w, h);
          } else {
            this.drawSceneContent(ctx, cur.scene, cur.index, cur.localTime, cur.duration, w, h);
          }
        } else {
          this.drawSceneContent(ctx, cur.scene, cur.index, cur.localTime, cur.duration, w, h);
        }
        ctx.restore();
        this.drawColorGrade(ctx, w, h, g, !useFilter);
      };

      if (st.compareBeforeAfter) {
        // Split comparison: Left = Raw, Right = Graded
        ctx.save();
        ctx.beginPath();
        ctx.rect(0, 0, w / 2, h);
        ctx.clip();
        renderSceneWithFilter(false);
        ctx.restore();

        ctx.save();
        ctx.beginPath();
        ctx.rect(w / 2, 0, w / 2, h);
        ctx.clip();
        renderSceneWithFilter(true);
        ctx.restore();

        ctx.strokeStyle = '#f59e0b';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(w / 2, 0);
        ctx.lineTo(w / 2, h);
        ctx.stroke();

        ctx.font = '700 12px ui-monospace, Menlo, monospace';
        ctx.fillStyle = 'rgba(0,0,0,0.65)';
        ctx.fillRect(10, 10, 56, 22);
        ctx.fillRect(w - 76, 10, 66, 22);
        ctx.fillStyle = '#fff';
        ctx.textAlign = 'left';
        ctx.fillText('RAW', 22, 25);
        ctx.fillStyle = '#f59e0b';
        ctx.fillText('GRADE', w - 64, 25);
      } else {
        renderSceneWithFilter(true);
      }

      this.drawMotionGraphics(ctx, st, cur.scene, cur.index, total, cur.localTime, cur.duration, w, h);
      this.drawCaptions(ctx, cur.scene, cur.localTime, cur.duration, w, h, st.captionStyle);
      ctx.restore();
    }

    getWrappedLines(ctx, text, maxW, maxLines) {
      const words = String(text || '').split(/\s+/);
      const lines = [];
      let cur = '';
      for (const word of words) {
        const test = cur ? cur + ' ' + word : word;
        if (ctx.measureText(test).width > maxW && cur) {
          lines.push(cur);
          cur = word;
          if (lines.length === maxLines - 1) break;
        } else {
          cur = test;
        }
      }
      if (cur && lines.length < maxLines) lines.push(cur);
      return lines;
    }

    wrapText(ctx, text, cx, y, maxW, lineH, maxLines) {
      const lines = this.getWrappedLines(ctx, text, maxW, maxLines);
      lines.forEach((ln, i) => ctx.fillText(ln, cx, y + i * lineH));
    }

    syncAudio(playing) {
      const st = this.getState();
      if (this.voEl && st.audio.voUrl) {
        if (Math.abs(this.voEl.currentTime - this.currentTime) > 0.25) {
          try { this.voEl.currentTime = Math.min(this.voEl.duration || 999, this.currentTime); } catch (_) {}
        }
        if (this.voGain) this.voGain.gain.value = st.audio.voVolume;
        else this.voEl.volume = st.audio.voVolume;
        if (playing) this.voEl.play().catch(() => {});
        else this.voEl.pause();
      }
      if (this.musicEl && st.audio.musicUrl) {
        if (Math.abs(this.musicEl.currentTime - this.currentTime) > 0.35) {
          try { this.musicEl.currentTime = this.currentTime % (this.musicEl.duration || 60); } catch (_) {}
        }
        const duckFactor = (st.audio.autoDuck && st.audio.voUrl && this.voEl && !this.voEl.paused && !this.voEl.ended) ? 0.38 : 1;
        const vol = Math.max(0, Math.min(1, st.audio.musicVolume * duckFactor));
        if (this.musicGain) this.musicGain.gain.value = vol;
        else this.musicEl.volume = vol;
        if (playing) this.musicEl.play().catch(() => {});
        else this.musicEl.pause();
      }
    }

    play() {
      if (this.isPlaying) return;
      this.ensureAudio();
      this.connectAudioGraph();
      const total = this.getTotalDuration();
      if (this.currentTime >= total - 0.05) this.currentTime = 0;
      this.isPlaying = true;
      this.lastFrameTs = performance.now();
      this.lastSceneIndex = -1;
      this.syncAudio(true);
      this.loop(this.lastFrameTs);
    }

    pause() {
      this.isPlaying = false;
      if (this.rafId) cancelAnimationFrame(this.rafId);
      this.rafId = null;
      this.syncAudio(false);
      this.onStateStop();
    }

    seek(time) {
      const total = this.getTotalDuration();
      this.currentTime = Math.max(0, Math.min(total, time));
      this.lastSceneIndex = -1;
      this.syncAudio(this.isPlaying);
      this.renderFrame();
      this.onTimeUpdate(this.currentTime, total);
    }

    loop(ts) {
      if (!this.isPlaying) return;
      const dt = Math.min(0.1, (ts - this.lastFrameTs) / 1000);
      this.lastFrameTs = ts;
      const total = this.getTotalDuration();
      this.currentTime += dt;

      if (this.currentTime >= total) {
        this.currentTime = total;
        this.renderFrame();
        this.onTimeUpdate(this.currentTime, total);
        this.pause();
        return;
      }

      const cur = this.getSceneAt(this.currentTime);
      if (cur && cur.index !== this.lastSceneIndex) {
        this.lastSceneIndex = cur.index;
        if (cur.scene.sfx && cur.scene.sfx !== 'none') {
          this.playSFX(cur.scene.sfx, this.isExporting && this.masterDest ? this.masterDest : undefined);
          if (!this.isExporting && this.audioCtx) {
            // already played to destination
          } else if (this.isExporting && this.audioCtx) {
            this.playSFX(cur.scene.sfx, this.audioCtx.destination);
          }
        }
      }

      // Live ducking update
      const st = this.getState();
      if (this.musicEl && st.audio.musicUrl) {
        const duckFactor = (st.audio.autoDuck && st.audio.voUrl && this.voEl && !this.voEl.paused && !this.voEl.ended) ? 0.38 : 1;
        const vol = Math.max(0, Math.min(1, st.audio.musicVolume * duckFactor));
        if (this.musicGain) this.musicGain.gain.value = vol;
        else this.musicEl.volume = vol;
      }

      this.renderFrame();
      this.onTimeUpdate(this.currentTime, total);
      this.rafId = requestAnimationFrame((next) => this.loop(next));
    }

    async exportVideo() {
      if (!this.canvas.captureStream || typeof MediaRecorder === 'undefined') {
        throw new Error('This browser does not support video recording export. Please try Chrome on Android or export the SRT + Edit Sheet instead.');
      }
      this.pause();
      this.ensureAudio();
      this.connectAudioGraph();
      const total = this.getTotalDuration();
      if (total <= 0) throw new Error('Add at least one scene before exporting.');

      const canvasStream = this.canvas.captureStream(30);
      const tracks = [...canvasStream.getVideoTracks()];
      if (this.masterDest && this.masterDest.stream) {
        this.masterDest.stream.getAudioTracks().forEach((t) => tracks.push(t));
      }
      const combined = new MediaStream(tracks);

      const mimeCandidates = [
        'video/webm;codecs=vp9,opus',
        'video/webm;codecs=vp8,opus',
        'video/webm',
        'video/mp4'
      ];
      const mimeType = mimeCandidates.find((m) => MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(m)) || '';
      const recorder = new MediaRecorder(combined, mimeType ? { mimeType, videoBitsPerSecond: 3800000 } : undefined);
      const chunks = [];

      return new Promise((resolve, reject) => {
        recorder.ondataavailable = (e) => { if (e.data && e.data.size > 0) chunks.push(e.data); };
        recorder.onerror = (err) => { this.isExporting = false; reject(err); };
        recorder.onstop = () => {
          this.isExporting = false;
          const type = mimeType || 'video/webm';
          const ext = type.includes('mp4') ? 'mp4' : 'webm';
          const blob = new Blob(chunks, { type });
          resolve({ blob, ext, mimeType: type });
        };

        this.isExporting = true;
        this.currentTime = 0;
        this.lastSceneIndex = -1;
        this.renderFrame();
        recorder.start(250);
        this.play();

        const monitor = setInterval(() => {
          this.onExportProgress(Math.min(100, Math.round((this.currentTime / total) * 100)));
          if (!this.isPlaying || this.currentTime >= total - 0.02) {
            clearInterval(monitor);
            this.onExportProgress(100);
            setTimeout(() => {
              if (recorder.state !== 'inactive') recorder.stop();
            }, 180);
          }
        }, 120);
      });
    }
  }

  // Pure helper exporters
  function fmtSRTTime(sec) {
    const ms = Math.floor((sec % 1) * 1000);
    const totalS = Math.floor(sec);
    const s = totalS % 60;
    const m = Math.floor(totalS / 60) % 60;
    const h = Math.floor(totalS / 3600);
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')},${String(ms).padStart(3, '0')}`;
  }

  function buildSRT(scenes) {
    let t = 0;
    return scenes.map((sc, i) => {
      const start = t;
      const dur = Math.max(0.8, Number(sc.duration) || 3);
      t += dur;
      return `${i + 1}\n${fmtSRTTime(start)} --> ${fmtSRTTime(t)}\n${sc.line || ''}\n`;
    }).join('\n');
  }

  function buildEditSheetMarkdown(state) {
    const style = DATA.styles[state.project.style] || DATA.styles.viral;
    const ratio = DATA.aspectRatios[state.project.ratio] || DATA.aspectRatios['9:16'];
    const grade = DATA.colorGrades[state.gradePreset] || DATA.colorGrades.tealOrange;
    let t = 0;
    const lines = [
      `# ${state.project.title || 'CutCraft Video Plan'}`,
      `- **Format:** ${ratio.label}`,
      `- **Style:** ${style.name}`,
      `- **Color Grade:** ${grade.name} (Brightness ${state.grade.brightness}%, Contrast ${state.grade.contrast}%, Saturation ${state.grade.saturate}%, Temp ${state.grade.temp})`,
      `- **Music Mood:** ${style.musicMood}`,
      `- **Auto-Ducking:** Lower music to ${Math.round(state.audio.musicVolume * 38)}% under voiceover`,
      ``,
      `## Scene-by-Scene Edit Blueprint`,
      ``
    ];
    state.scenes.forEach((sc, i) => {
      const dur = Math.max(0.8, Number(sc.duration) || 3);
      const start = t.toFixed(1);
      t += dur;
      const end = t.toFixed(1);
      lines.push(`### Scene ${i + 1} — ${sc.beat} (${start}s–${end}s | ${dur.toFixed(1)}s)`);
      lines.push(`- **Voiceover / Caption:** ${sc.line}`);
      lines.push(`- **Visual Plan:** ${sc.assetMode} | Camera: ${sc.cameraMove} | Transition: ${sc.transition} | SFX: ${sc.sfx}`);
      lines.push(`- **Best Model Hint:** ${sc.recommendedModel || 'Google Flow (Veo 3.1 Lite)'}`);
      lines.push(`- **AI Video Prompt:** ${sc.videoPrompt}`);
      lines.push(`- **AI Image Prompt:** ${sc.imagePrompt}`);
      lines.push(`- **Stock Search Keywords:** ${sc.stockQuery}`);
      lines.push(``);
    });
    return lines.join('\n');
  }

  window.CutCraftEngine = CutCraftEngine;
  window.CutCraftExport = { buildSRT, buildEditSheetMarkdown };
})();
