/* CutCraft Studio — Curated Editing Intelligence & Dec 2026 Model Guide */

window.CUTCRAFT_DATA = {
  aspectRatios: {
    '9:16': { label: '9:16 Shorts / Reels', w: 540, h: 960, promptTag: 'vertical 9:16 framing, mobile-first composition' },
    '16:9': { label: '16:9 YouTube', w: 960, h: 540, promptTag: 'widescreen 16:9 cinematic framing' },
    '1:1':  { label: '1:1 Square', w: 720, h: 720, promptTag: 'centered 1:1 square framing' }
  },

  styles: {
    viral: {
      name: 'Fast Viral Hook',
      wpm: 165,
      cutMin: 2.0,
      cutMax: 3.4,
      defaultGrade: 'tealOrange',
      defaultCaption: 'hormozi',
      defaultTransition: 'whip',
      musicMood: 'Punchy Trap / Hybrid Electronic (122–135 BPM)',
      musicQuery: 'energetic cinematic trap beat no copyright',
      duckLevel: 0.16,
      hookNote: 'Open mid-action in frame 1 with bold kinetic text and a sub-boom hit.'
    },
    documentary: {
      name: 'Moody Documentary',
      wpm: 138,
      cutMin: 3.5,
      cutMax: 6.0,
      defaultGrade: 'moodyDoc',
      defaultCaption: 'docTape',
      defaultTransition: 'dissolve',
      musicMood: 'Minimal Atmospheric Pulse / Piano & Strings (78–96 BPM)',
      musicQuery: 'dark atmospheric documentary background music no copyright',
      duckLevel: 0.18,
      hookNote: 'Start with a haunting question, slow push-in, and silence before the drop.'
    },
    cinematic: {
      name: 'Cinematic Story',
      wpm: 132,
      cutMin: 3.2,
      cutMax: 5.5,
      defaultGrade: 'warmFilm',
      defaultCaption: 'netflix',
      defaultTransition: 'dissolve',
      musicMood: 'Emotional Ambient Build / Orchestral Swell (72–92 BPM)',
      musicQuery: 'emotional cinematic ambient music no copyright',
      duckLevel: 0.20,
      hookNote: 'Match-cut light or movement across scenes; let natural pauses breathe.'
    },
    educational: {
      name: 'Student / Explainer',
      wpm: 152,
      cutMin: 2.8,
      cutMax: 4.5,
      defaultGrade: 'crispTech',
      defaultCaption: 'minimal',
      defaultTransition: 'slide',
      musicMood: 'Clean Lo-Fi / Upbeat Tech Marimba (95–112 BPM)',
      musicQuery: 'clean upbeat tech explainer lo-fi background music',
      duckLevel: 0.14,
      hookNote: 'State the exact payoff immediately, then show visual proof every 3 seconds.'
    },
    product: {
      name: 'Product / Ad',
      wpm: 155,
      cutMin: 1.8,
      cutMax: 3.0,
      defaultGrade: 'golden',
      defaultCaption: 'hormozi',
      defaultTransition: 'flash',
      musicMood: 'Modern Commercial Groove / Percussion Stomp (118–128 BPM)',
      musicQuery: 'upbeat modern commercial promo beat no copyright',
      duckLevel: 0.18,
      hookNote: 'Hero macro shot within 0.8s, rhythmic cuts on every percussion hit.'
    },
    motivation: {
      name: 'Motivation / Essay',
      wpm: 135,
      cutMin: 2.8,
      cutMax: 4.8,
      defaultGrade: 'bwContrast',
      defaultCaption: 'netflix',
      defaultTransition: 'zoomBlur',
      musicMood: 'Rising Orchestral Drums / Epic Piano (85–110 BPM)',
      musicQuery: 'inspirational rising piano cinematic drums no copyright',
      duckLevel: 0.19,
      hookNote: 'Contrast struggle vs breakthrough using speed ramps and riser swells.'
    }
  },

  colorGrades: {
    neutral:    { name: 'Neutral Clean',      brightness: 100, contrast: 100, saturate: 100, temp: 0,   vignette: 0.10, grain: 0.00, tint: null },
    tealOrange: { name: 'Teal & Orange',      brightness: 102, contrast: 116, saturate: 118, temp: 8,   vignette: 0.28, grain: 0.08, tint: 'rgba(18, 92, 118, 0.14)' },
    moodyDoc:   { name: 'Moody Documentary',  brightness: 92,  contrast: 122, saturate: 76,  temp: -8,  vignette: 0.42, grain: 0.14, tint: 'rgba(15, 28, 38, 0.18)' },
    warmFilm:   { name: 'Warm Film',          brightness: 104, contrast: 108, saturate: 106, temp: 16,  vignette: 0.26, grain: 0.16, tint: 'rgba(166, 102, 40, 0.12)' },
    crispTech:  { name: 'Crisp Tech',         brightness: 106, contrast: 110, saturate: 108, temp: -10, vignette: 0.12, grain: 0.00, tint: 'rgba(20, 88, 128, 0.08)' },
    golden:     { name: 'Golden Hour',        brightness: 106, contrast: 112, saturate: 122, temp: 22,  vignette: 0.20, grain: 0.06, tint: 'rgba(235, 155, 52, 0.12)' },
    bwContrast: { name: 'High-Contrast B&W',  brightness: 98,  contrast: 138, saturate: 0,   temp: 0,   vignette: 0.40, grain: 0.18, tint: null },
    vibrant:    { name: 'Vibrant Travel',     brightness: 106, contrast: 114, saturate: 132, temp: 6,   vignette: 0.16, grain: 0.03, tint: null }
  },

  captionStyles: {
    hormozi: { name: 'Hormozi Pop',      desc: 'Bold uppercase, amber active word' },
    netflix: { name: 'Netflix Clean',    desc: 'Crisp cinema lower subtitle' },
    minimal: { name: 'Minimal Editorial',desc: 'Clean left-aligned lower card' },
    docTape: { name: 'Documentary Tape', desc: 'Dark translucent bar, calm pacing' },
    none:    { name: 'No Captions',      desc: 'Clean picture only' }
  },

  transitions: [
    { id: 'cut',      name: 'Hard Cut (J/L feel)', tip: 'Fastest retention. Cut slightly early on voice energy.' },
    { id: 'dissolve', name: 'Cross Dissolve',      tip: 'Smooth emotional bridge between time or locations.' },
    { id: 'whip',     name: 'Whip Pan',            tip: 'High-energy lateral swipe with whoosh SFX.' },
    { id: 'flash',    name: 'Flash Cut',           tip: 'Quick white/amber flash on strong beats or reveals.' },
    { id: 'zoomBlur', name: 'Zoom Push',           tip: 'Punch forward into the next scene for tension.' },
    { id: 'slide',    name: 'Slide Wipe',          tip: 'Clean editorial slide ideal for explainers.' }
  ],

  cameraMoves: [
    { id: 'pushIn',   name: 'Slow Push In',   prompt: 'slow smooth dolly push-in, subtle shallow depth of field' },
    { id: 'pullOut',  name: 'Pull Out',       prompt: 'controlled backward pull-out reveal, wide environment framing' },
    { id: 'panLeft',  name: 'Pan Left',       prompt: 'steady motorized lateral truck left, crisp parallax' },
    { id: 'panRight', name: 'Pan Right',      prompt: 'steady motorized lateral truck right, smooth gimbal motion' },
    { id: 'punch',    name: 'Punch Zoom',     prompt: 'quick dramatic zoom-in accent on peak beat' },
    { id: 'static',   name: 'Locked Tripod',  prompt: 'locked tripod composition, subtle natural subject movement' }
  ],

  sfxList: [
    { id: 'none',    name: 'None',            tip: 'Natural audio only' },
    { id: 'whoosh',  name: 'Whoosh Sweep',    tip: 'Pairs with Whip Pan / Slide cuts' },
    { id: 'boom',    name: 'Sub Boom Hit',    tip: 'Great on 0s Hook & twist beats' },
    { id: 'riser',   name: 'Tension Riser',   tip: 'Builds anticipation before payoff' },
    { id: 'pop',     name: 'UI Pop',          tip: 'Snappy accent for text callouts' },
    { id: 'shutter', name: 'Camera Shutter',  tip: 'Freeze-frame / proof screenshot cut' },
    { id: 'chime',   name: 'Insight Chime',   tip: 'Highlights key tip or takeaway' }
  ],

  // Verified December 2026 Free & Low-Cost AI Model Guide
  models: {
    video: [
      {
        id: 'google-flow',
        name: 'Google Flow (Veo 3.1 Lite)',
        tier: 'Free daily (~50 credits)',
        bestFor: 'Best free clips with native sound & cinematic lighting',
        watermark: 'Check capped quality / SynthID',
        region: 'Check availability in your Google account',
        url: 'https://labs.google/fx/tools/flow',
        tip: 'Use short, camera-first prompts (subject + action + lens + lighting). Keep clips 4–6 seconds for best realism.'
      },
      {
        id: 'kling',
        name: 'Kling AI (Kling 3.0)',
        tier: 'Free starter tier + low-cost plans',
        bestFor: 'Most natural human movement & action shots',
        watermark: 'Watermark on free exports',
        region: 'Web access (check current India access)',
        url: 'https://klingai.com/',
        tip: 'Start from a clean AI still image (image-to-video) to cut retries and get much sharper faces.'
      },
      {
        id: 'leonardo-video',
        name: 'Leonardo.Ai Motion',
        tier: 'Free daily credits (~150/day shared)',
        bestFor: 'Animating your own generated still images',
        watermark: 'No watermark on stills; verify video export',
        region: 'Works worldwide',
        url: 'https://leonardo.ai/',
        tip: 'Best budget workflow: make a stunning still first, then add gentle motion (push-in or camera pan).'
      },
      {
        id: 'hailuo',
        name: 'Hailuo AI (MiniMax)',
        tier: 'Free tier volume + paid upgrades',
        bestFor: 'Extra B-roll shots when daily credits run low',
        watermark: 'Watermark on free tier',
        region: 'Web access (availability may vary)',
        url: 'https://hailuoai.video/',
        tip: 'Great for moody B-roll, atmospheric cityscapes, and abstract metaphors.'
      },
      {
        id: 'firefly',
        name: 'Adobe Firefly Video',
        tier: 'Limited free monthly credits',
        bestFor: 'Commercial-safe shots for monetized channels',
        watermark: 'Content credentials attached',
        region: 'Works in India',
        url: 'https://firefly.adobe.com/',
        tip: 'Reserve these credits for brand/client work or clean product hero shots.'
      },
      {
        id: 'wan-local',
        name: 'Wan 2.2 (Open-Weight)',
        tier: '$0 unlimited (needs GPU / Colab)',
        bestFor: 'Zero watermarks & unlimited runs on PC/Colab',
        watermark: 'None',
        region: 'Global (Apache 2.0 open source)',
        url: 'https://huggingface.co/Wan-AI',
        tip: 'Only pick this if you have a gaming laptop GPU or use a free/cheap cloud notebook.'
      },
      {
        id: 'dreamina',
        name: 'Dreamina (Seedance 2.0)',
        tier: 'Free daily credits (region-dependent)',
        bestFor: 'Fast social B-roll clips',
        watermark: 'Check export tier',
        region: 'Note: ByteDance apps may be restricted in India',
        url: 'https://dreamina.capcut.com/',
        tip: 'If blocked in your region, use Google Flow or Leonardo.Ai instead.'
      }
    ],
    image: [
      {
        id: 'leonardo',
        name: 'Leonardo.Ai',
        tier: 'Free (~150 daily credits)',
        bestFor: 'Cinematic keyframes, characters & B-roll stills',
        watermark: 'No watermark',
        url: 'https://leonardo.ai/'
      },
      {
        id: 'ideogram',
        name: 'Ideogram',
        tier: 'Free weekly/daily credits',
        bestFor: 'Thumbnails, posters & readable text inside images',
        watermark: 'No watermark',
        url: 'https://ideogram.ai/'
      },
      {
        id: 'imagen',
        name: 'Google Imagen / Gemini',
        tier: 'Free with Google account',
        bestFor: 'Photoreal scenes & fast concept art',
        watermark: 'May include visible/SynthID mark on free tier',
        url: 'https://gemini.google.com/'
      },
      {
        id: 'bing',
        name: 'Microsoft Designer / Copilot',
        tier: 'Free with Microsoft account',
        bestFor: 'Quick unlimited-style brainstorming stills',
        watermark: 'Clean for drafts',
        url: 'https://designer.microsoft.com/'
      },
      {
        id: 'krea',
        name: 'Krea AI',
        tier: 'Free plan (rate-limited)',
        bestFor: 'Fast real-time style tuning & upscaling',
        watermark: 'No watermark',
        url: 'https://www.krea.ai/'
      }
    ],
    voice: [
      {
        id: 'gemini-tts',
        name: 'Google AI Studio / Gemini TTS',
        tier: 'Free tier (best publishable pick)',
        bestFor: 'Natural voiceovers safe to publish with clear pacing',
        url: 'https://aistudio.google.com/'
      },
      {
        id: 'elevenlabs',
        name: 'ElevenLabs',
        tier: '~10,000 chars/mo (~10 min) free',
        bestFor: 'Ultra-realistic emotional storytelling (non-commercial free tier)',
        url: 'https://elevenlabs.io/'
      },
      {
        id: 'ttsmaker',
        name: 'TTSMaker',
        tier: 'Free with weekly quota',
        bestFor: 'Quick Hindi/English MP3 downloads without complex setup',
        url: 'https://ttsmaker.com/'
      },
      {
        id: 'kokoro',
        name: 'Kokoro-82M (Open-Weight)',
        tier: '$0 Apache-2.0 commercial-safe',
        bestFor: 'Unlimited local voice generation on laptop/PC',
        url: 'https://huggingface.co/hexgrad/Kokoro-82M'
      }
    ],
    androidApps: [
      { name: 'VN Video Editor', note: 'Free, no watermark, smooth 1080p/4K, works great in India' },
      { name: 'YouTube Create', note: 'Official Google Android editor, free music, auto-captions, zero watermark' },
      { name: 'InShot', note: 'Fast mobile trimming, audio sync, and Reels export' },
      { name: 'Alight Motion', note: 'Best on Android for custom keyframes & motion graphics' },
      { name: 'DaVinci Resolve (PC)', note: 'Hollywood-grade free desktop editor if you ever move to laptop' }
    ]
  },

  musicSources: [
    { name: 'YouTube Audio Library', note: '100% monetization-safe for YouTube & Shorts', url: 'https://studio.youtube.com/' },
    { name: 'Pixabay Music', note: 'Free MP3 download, huge cinematic & lo-fi catalog', url: 'https://pixabay.com/music/' },
    { name: 'Mixkit Music', note: 'No signup, clean mood categories', url: 'https://mixkit.co/free-stock-music/' },
    { name: 'FreePD', note: 'Public domain tracks — zero attribution needed', url: 'https://freepd.com/' }
  ],

  sampleScripts: {
    viral: (topic, lang) => {
      if (lang === 'hinglish') {
        return [
          { beat: 'HOOK', line: `99% log ${topic} mein yahi sabse badi galti karte hain.`, visual: `dramatic close-up shock reaction, neon desk lighting, fast zoom on ${topic}` },
          { beat: 'STAKES', line: `Aur isi wajah se unka time aur mehnat dono waste hote hain.`, visual: `time-lapse clock spinning fast, tired student silhouette, moody shadows` },
          { beat: 'POINT 1', line: `Rule number one: pehle 3 second mein seedha result dikhao, intro mat khao.`, visual: `split screen boring intro vs explosive result frame, crisp kinetic UI` },
          { beat: 'POINT 2', line: `Rule number two: har 3 second mein visual angle ya zoom change karo.`, visual: `rapid montage switching wide shot, close-up hands, over-the-shoulder detail` },
          { beat: 'RE-HOOK', line: `Par asli secret abhi baaki hai — aur yeh completely free hai.`, visual: `spotlight beam revealing glowing smartphone screen on dark table` },
          { beat: 'PAYOFF', line: `Sound design aur clean colour grade add karo — video turant pro lagega.`, visual: `side-by-side flat footage transforming into teal and orange cinema grade` },
          { beat: 'CTA', line: `Save karo is reel ko aur kal hi try karo!`, visual: `confident creator smile, subtle push-in, clean end-frame for seamless loop` }
        ];
      }
      if (lang === 'hindi') {
        return [
          { beat: 'HOOK', line: `99% लोग ${topic} शुरू करते ही ये एक बड़ी गलती करते हैं।`, visual: `dramatic close-up contrast shot illustrating ${topic}, moody rim light` },
          { beat: 'STAKES', line: `इसी वजह से उनकी मेहनत लोगों तक पहुंच ही नहीं पाती।`, visual: `slow-motion dim workspace, clock ticking shadows, shallow depth of field` },
          { beat: 'POINT 1', line: `पहला नियम: पहले तीन सेकंड में सीधे मुख्य बात बोलिए।`, visual: `sharp smash cut to high-contrast focal object, rapid push-in` },
          { beat: 'POINT 2', line: `दूसरा नियम: हर कुछ सेकंड में नया शॉट या ज़ूम बदलिए।`, visual: `fast three-angle montage, wide to macro detail, energetic pacing` },
          { beat: 'RE-HOOK', line: `लेकिन सबसे बड़ा सीक्रेट अभी बाकी है, और यह बिल्कुल मुफ्त है।`, visual: `beam of warm light illuminating notebook and smartphone on obsidian desk` },
          { beat: 'PAYOFF', line: `सही साउंड इफेक्ट और कलर ग्रेडिंग से वीडियो तुरंत प्रो जैसा लगता है।`, visual: `flat raw video wiping smoothly into rich cinematic color grade` },
          { beat: 'CTA', line: `इसे सेव कर लीजिए और अपने अगले वीडियो में आज़माइए।`, visual: `warm golden hero shot slowly pulling back for a clean loop` }
        ];
      }
      return [
        { beat: 'HOOK', line: `Stop scrolling — 99% of people get ${topic} completely backwards.`, visual: `dramatic extreme close-up, high-contrast rim light, kinetic reveal about ${topic}` },
        { beat: 'STAKES', line: `And that one mistake silently kills your results before anyone even notices.`, visual: `moody slow-motion silhouette under streetlamp, clock hands accelerating` },
        { beat: 'POINT 1', line: `First, cut the fluff: earn attention in the very first frame.`, visual: `bold split-screen before and after, crisp editorial framing, subtle camera shake` },
        { beat: 'POINT 2', line: `Second, change visual energy every 3 seconds with tight and wide shots.`, visual: `rhythmic rapid montage: wide establishing shot to macro hand detail` },
        { beat: 'RE-HOOK', line: `Wait — here is the part almost nobody actually talks about.`, visual: `dramatic spotlight reveal on glowing smartphone showing timeline bars` },
        { beat: 'PAYOFF', line: `Pair clean sound hits with one cohesive color grade and everything snaps together.`, visual: `flat desaturated clip transforming via smooth wipe into rich teal-and-orange cinema look` },
        { beat: 'CTA', line: `Save this breakdown and try the exact formula on your next upload.`, visual: `confident hero frame with soft golden haze pulling back into opening angle` }
      ];
    },
    documentary: (topic, lang) => {
      if (lang === 'hinglish') {
        return [
          { beat: 'HOOK', line: `Aakhir ${topic} ki asli kahani kisi ne poori kyun nahi batayi?`, visual: `misty dawn aerial shot, slow cinema drift, atmospheric tension about ${topic}` },
          { beat: 'CONTEXT', line: `Bahar se dekho to sab kuch simple lagta hai, par piche ek alag duniya hai.`, visual: `slow dolly through empty hallway with dramatic window shafts` },
          { beat: 'TENSION', line: `Ek chhota sa decision ne poora direction hi badal diya.`, visual: `macro vintage notebook page turning, warm desk lamp glow` },
          { beat: 'PROOF', line: `Jab patterns ko closely dekha, to asli picture samne aayi.`, visual: `minimalist documentary timeline graphics sliding across dark slate` },
          { beat: 'TWIST', line: `Par jo log iska wait kar rahe the, unhone ek detail miss kar di.`, visual: `rack focus from blurred silhouette to crisp ticking watch face` },
          { beat: 'PAYOFF', line: `Isliye ${topic} ko sirf result se nahi, process se samajhna zaroori hai.`, visual: `wide golden horizon silhouette, calm slow pull-out` },
          { beat: 'OUTRO', line: `Aapka kya thought hai? Comment mein likho.`, visual: `quiet fade over atmospheric textured night city lights` }
        ];
      }
      return [
        { beat: 'HOOK', line: `Nobody talks about what really happens behind the scenes of ${topic}.`, visual: `misty aerial establishing shot slowly pushing forward, cool moody cinema lighting` },
        { beat: 'CONTEXT', line: `On the surface, it looks effortless — almost predictable.`, visual: `smooth architectural dolly through minimalist sunlit corridor, long shadows` },
        { beat: 'TENSION', line: `But every breakthrough hides a string of quiet, uncomfortable trade-offs.`, visual: `macro close-up of tired hands working late under single warm tungsten lamp` },
        { beat: 'PROOF', line: `Look closer at the timeline and a clear pattern finally emerges.`, visual: `subtle documentary newspaper texture and timeline markers drifting smoothly` },
        { beat: 'TWIST', line: `The turning point wasn't luck — it was one tiny change in perspective.`, visual: `dramatic rack focus from blurred background lights to sharp subject eye` },
        { beat: 'PAYOFF', line: `Once you see ${topic} this way, you can never unsee it.`, visual: `wide cinematic dusk silhouette overlooking city skyline, slow pull-out` },
        { beat: 'OUTRO', line: `Tell me what you want uncovered next.`, visual: `calm ambient city bokeh fading cleanly to obsidian black` }
      ];
    },
    educational: (topic, lang) => {
      if (lang === 'hinglish') {
        return [
          { beat: 'HOOK', line: `Agar main aaj ${topic} zero se seekhta, to sirf yeh 3 steps follow karta.`, visual: `clean overhead desk setup with notebook and phone, crisp bright key light` },
          { beat: 'STEP 1', line: `Step one: ek simple system banao instead of random hard work.`, visual: `top-down hands sketching clean 3-box flowchart on white card` },
          { beat: 'STEP 2', line: `Step two: har din sirf 20 minutes focused practice — consistency wins.`, visual: `timer counting down next to laptop, clean study aesthetic` },
          { beat: 'EXAMPLE', line: `Yahi exact method students ko half time mein better results deta hai.`, visual: `before-and-after progress bars rising smoothly on crisp slate card` },
          { beat: 'STEP 3', line: `Step three: weekly review karo aur weak spots turant fix karo.`, visual: `close-up highlighter marking key line on clean paper` },
          { beat: 'CTA', line: `Save karke apna Day 1 aaj se start karo!`, visual: `clean upbeat end frame with checklist tick mark animation` }
        ];
      }
      return [
        { beat: 'HOOK', line: `Here is the fastest zero-fluff roadmap to master ${topic} as a student.`, visual: `clean minimalist overhead desk setup with sharp daylight key light` },
        { beat: 'STEP 1', line: `Step one: skip complex gear and lock in one repeatable workflow.`, visual: `macro pen drawing simple 3-step visual diagram on textured paper` },
        { beat: 'STEP 2', line: `Step two: work in tight 25-minute sprints so your quality stays high.`, visual: `sleek timer ticking beside focused student laptop, calm natural light` },
        { beat: 'MISTAKE', line: `Most beginners stall here because they try to copy advanced tricks too early.`, visual: `split comparison cluttered screen vs clean focused workspace` },
        { beat: 'STEP 3', line: `Step three: review one metric every week and improve just 10 percent.`, visual: `crisp rising graph motion graphic over soft blurred studio backdrop` },
        { beat: 'CTA', line: `Bookmark this cheat sheet and execute Step One today.`, visual: `clean editorial closing shot with checklist checkmark lighting up` }
      ];
    },
    cinematic: (topic) => [
      { beat: 'HOOK', line: `Some moments about ${topic} change the way you see everything.`, visual: `golden hour sun flare through swaying trees, slow-motion film grain, 35mm lens` },
      { beat: 'FEEL', line: `At first, it's quiet — just an idea waiting for courage.`, visual: `intimate close-up of window rain droplets with soft warm interior bokeh` },
      { beat: 'BUILD', line: `Then momentum takes over, one small frame at a time.`, visual: `match-cut footsteps striding across bright empty street at sunrise` },
      { beat: 'CLIMAX', line: `And suddenly, the vision in your head becomes real.`, visual: `sweeping low-angle hero reveal bathed in rich golden-orange backlighting` },
      { beat: 'CLOSE', line: `Start small. Stay consistent. Make it unforgettable.`, visual: `peaceful slow pull-out into wide starry twilight skyline` }
    ],
    product: (topic) => [
      { beat: 'HOOK', line: `Meet the smartest way to experience ${topic}.`, visual: `ultra-clean studio macro hero shot rotating softly on matte charcoal pedestal` },
      { beat: 'PAIN', line: `No more clutter, slow setups, or wasted subscriptions.`, visual: `fast whip-cut away from tangled messy desk to sleek open studio surface` },
      { beat: 'FEATURE', line: `Built for speed, clarity, and instant mobile workflow.`, visual: `crisp over-the-shoulder hand tapping glowing minimalist interface` },
      { beat: 'PROOF', line: `Real results in minutes instead of hours.`, visual: `rapid 3-cut beat montage synced to percussion hit with sharp light sweeps` },
      { beat: 'CTA', line: `Try ${topic} free today.`, visual: `hero product lockup bathed in warm amber rim light with clean end slate` }
    ],
    motivation: (topic) => [
      { beat: 'HOOK', line: `Nobody claps while you are quietly building ${topic}.`, visual: `gritty high-contrast black-and-white silhouette training or studying before dawn` },
      { beat: 'DOUBT', line: `There will be late nights when nothing seems to move.`, visual: `rain-streaked window at night, faint blue desk lamp glow, slow push-in` },
      { beat: 'SHIFT', line: `Show up anyway. Five honest minutes beats zero perfect plans.`, visual: `sharp smash cut switching from black-and-white to warm amber sunrise light` },
      { beat: 'CLIMB', line: `Compound effort never lies — it just waits for the right day.`, visual: `low-angle tracking shot climbing concrete stairs into golden horizon` },
      { beat: 'CLOSE', line: `Keep going. Your future self is watching.`, visual: `wide cinematic sunrise mountain vista, gentle pull-out with lens flare` }
    ]
  }
};
