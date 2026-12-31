// ==================== CLEAN WEB AUDIO DJ SFX ENGINE (NO YOUTUBE AUDIO DEGRADATION) ====================
let sfxCtx = null;
let sfxMaster = null;

function getSfxGraph() {
  if (!sfxCtx) {
    sfxCtx = new (window.AudioContext || window.webkitAudioContext)();
    const comp = sfxCtx.createDynamicsCompressor();
    comp.threshold.value = -16;
    comp.ratio.value = 6;
    sfxMaster = sfxCtx.createGain();
    sfxMaster.gain.value = 0.28; // Clean, balanced level so YouTube audio is never overpowered
    sfxMaster.connect(comp);
    comp.connect(sfxCtx.destination);
  }
  if (sfxCtx.state === 'suspended') sfxCtx.resume();
  return { ctx: sfxCtx, out: sfxMaster };
}

function playDjSfx(type, forceManual = false) {
  if (!state.sfxEnabled && !forceManual) return;
  const nowMs = Date.now();
  // Strict 20s cooldown for automatic SFX so it only accents key moments, never all places
  if (!forceManual && nowMs - state.lastSfxAt < 20000) return;
  state.lastSfxAt = nowMs;

  try {
    const { ctx: ac, out } = getSfxGraph();
    const t = ac.currentTime;

    if (type === 'riser') {
      // Smooth filtered white-noise sweep for song transitions
      const bufSize = ac.sampleRate * 1.4;
      const buf = ac.createBuffer(1, bufSize, ac.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < bufSize; i++) data[i] = Math.random() * 2 - 1;
      const src = ac.createBufferSource();
      src.buffer = buf;
      const filter = ac.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(220, t);
      filter.frequency.exponentialRampToValueAtTime(3200, t + 1.3);
      const g = ac.createGain();
      g.gain.setValueAtTime(0.01, t);
      g.gain.linearRampToValueAtTime(0.45, t + 1.0);
      g.gain.exponentialRampToValueAtTime(0.001, t + 1.4);
      src.connect(filter);
      filter.connect(g);
      g.connect(out);
      src.start(t);
    } else if (type === 'drop') {
      // Clean sub-bass impact drop
      const osc = ac.createOscillator();
      const g = ac.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(140, t);
      osc.frequency.exponentialRampToValueAtTime(36, t + 0.55);
      g.gain.setValueAtTime(0.85, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.65);
      osc.connect(g);
      g.connect(out);
      osc.start(t);
      osc.stop(t + 0.7);
    } else if (type === 'laser') {
      // Studio DJ Filter Sweep (replaces harsh sawtooth)
      const bufSize = ac.sampleRate * 0.45;
      const buf = ac.createBuffer(1, bufSize, ac.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < bufSize; i++) data[i] = Math.random() * 2 - 1;
      const src = ac.createBufferSource();
      src.buffer = buf;
      const filter = ac.createBiquadFilter();
      filter.type = 'lowpass';
      filter.Q.value = 6;
      filter.frequency.setValueAtTime(2400, t);
      filter.frequency.exponentialRampToValueAtTime(180, t + 0.42);
      const g = ac.createGain();
      g.gain.setValueAtTime(0.35, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.45);
      src.connect(filter);
      filter.connect(g);
      g.connect(out);
      src.start(t);
    } else if (type === 'bridge') {
      // Seamless warm swell + air-whoosh bridge during crossfade (no energy dip)
      const osc = ac.createOscillator();
      const og = ac.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(55, t);
      osc.frequency.linearRampToValueAtTime(65, t + 1.5);
      og.gain.setValueAtTime(0.01, t);
      og.gain.linearRampToValueAtTime(0.32, t + 0.8);
      og.gain.exponentialRampToValueAtTime(0.001, t + 2.2);
      osc.connect(og);
      og.connect(out);
      osc.start(t);
      osc.stop(t + 2.3);
    } else if (type === 'cheer') {
      // Warm filtered shimmer for NYE 00:00 countdown
      const bufSize = ac.sampleRate * 1.8;
      const buf = ac.createBuffer(1, bufSize, ac.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < bufSize; i++) data[i] = Math.random() * 2 - 1;
      const src = ac.createBufferSource();
      src.buffer = buf;
      const filter = ac.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1100, t);
      const g = ac.createGain();
      g.gain.setValueAtTime(0.02, t);
      g.gain.linearRampToValueAtTime(0.5, t + 0.35);
      g.gain.exponentialRampToValueAtTime(0.001, t + 1.8);
      src.connect(filter);
      filter.connect(g);
      g.connect(out);
      src.start(t);
    }
  } catch (_) {}
}

const state = {
  queue: [],
  currentIndex: 0,
  activeDeck: 'A', // 'A' or 'B'
  isPlaying: false,
  autoMixEnabled: true,
  ytCaptions: 'off', // 'off' (avoid English translation over Hinglish) | 'native' | 'en'
  skipPromosEnabled: true,
  sfxEnabled: true,
  lastSfxAt: 0,
  peakMode: 'hybrid', // 'hybrid' | 'always' | 'off'
  lyricsEnabled: true,
  eqEnabled: true,
  danceEnabled: true,
  fadeDurationSec: 8,
  outroSkipSec: 25,
  fxStyle: 'fade',
  lighting: 'auto',
  autoLightMode: 'lasers',
  autoLightHue: 320,
  autoPaletteIdx: 0,
  eqStyle: 'bars',
  videoFxMode: 'pulse',
  layoutMode: 'full',
  countdownActive: false,
  countdownSec: 10,
  crossfader: 0, // 0 = A, 100 = B
  isMixing: false,
  lastMixFinishedAt: 0,
  brokenIds: new Set(),
  clipLoop: { active: false, start: 0, end: 0 },
  playersReady: { A: false, B: false },
  confetti: Array.from({ length: 70 }, () => ({
    x: Math.random(),
    y: Math.random(),
    vy: 0.004 + Math.random() * 0.007,
    size: 4 + Math.random() * 5,
    hue: Math.floor(Math.random() * 360)
  }))
};

let playerA = null;
let playerB = null;
let ytApiReady = false;
let hudTimeout = null;

function showHud() {
  document.getElementById('topHud').classList.remove('hud-hidden');
  document.getElementById('bottomHud').classList.remove('hud-hidden');
  clearTimeout(hudTimeout);
  hudTimeout = setTimeout(() => {
    if (state.isPlaying) {
      document.getElementById('topHud').classList.add('hud-hidden');
      document.getElementById('bottomHud').classList.add('hud-hidden');
    }
  }, 3200);
}

['mousemove', 'mousedown', 'touchstart', 'keydown'].forEach((evt) => {
  document.addEventListener(evt, showHud, { passive: true });
});

window.onYouTubeIframeAPIReady = function () {
  ytApiReady = true;
  if (!document.getElementById('playerScreen').classList.contains('hidden')) {
    initPlayersIfNeeded();
  }
};

// Handle case where YT API loaded before app.js
if (window.YT && window.YT.Player) {
  ytApiReady = true;
}

function initPlayersIfNeeded() {
  if (!ytApiReady) return;
  if (!playerA && state.queue[0]) {
    playerA = createDeckPlayer('ytPlayerA', 'A', state.queue[0].id, true);
  }
  if (!playerB && state.queue[1]) {
    playerB = createDeckPlayer('ytPlayerB', 'B', state.queue[1].id, false);
  }
}

let fallbackBeatTimer = null;

function startFallbackBeat(bpm = 126) {
  stopFallbackBeat();
  const track = state.queue[state.currentIndex];
  const stage = document.getElementById('vjFallbackStage');
  if (stage) {
    document.getElementById('vjFallbackTitle').textContent = track ? `${track.title} — ${track.artist}` : 'NYE Party Mix';
    stage.classList.remove('hidden');
  }
  state.isPlaying = true;
  document.getElementById('btnPlayPause').textContent = '❚❚ Pause';

  const ms = Math.round((60 / bpm) * 500);
  let step = 0;
  fallbackBeatTimer = setInterval(() => {
    if (!state.isPlaying) return;
    try {
      const { ctx: ac, out } = getSfxGraph();
      const t = ac.currentTime;
      const osc = ac.createOscillator();
      const g = ac.createGain();
      const isKick = step % 2 === 0;
      osc.type = isKick ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(isKick ? 125 : 320, t);
      if (isKick) osc.frequency.exponentialRampToValueAtTime(42, t + 0.14);
      g.gain.setValueAtTime(isKick ? 0.5 : 0.14, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + (isKick ? 0.18 : 0.09));
      osc.connect(g);
      g.connect(out);
      osc.start(t);
      osc.stop(t + 0.2);
      step++;
    } catch (_) {}
  }, ms);
}

function stopFallbackBeat() {
  if (fallbackBeatTimer) {
    clearInterval(fallbackBeatTimer);
    fallbackBeatTimer = null;
  }
  const stage = document.getElementById('vjFallbackStage');
  if (stage) stage.classList.add('hidden');
}

function createDeckPlayer(elId, deckName, initialVideoId, shouldAutoplay) {
  const region = document.getElementById('qRegion')?.value || 'india_fusion';
  const nativeLang = region === 'india_marathi' ? 'mr' : region.startsWith('india') ? 'hi' : region === 'latam' ? 'es' : region === 'eastasia' ? 'ko' : 'en';
  const vars = {
    autoplay: shouldAutoplay ? 1 : 0,
    controls: 1,
    disablekb: 0,
    modestbranding: 1,
    rel: 0,
    playsinline: 1,
    enablejsapi: 1
  };
  if (state.ytCaptions === 'off') {
    vars.cc_load_policy = 0;
  } else {
    vars.cc_load_policy = 1;
    vars.cc_lang_pref = state.ytCaptions === 'native' ? nativeLang : 'en';
  }

  return new YT.Player(elId, {
    height: '100%',
    width: '100%',
    videoId: initialVideoId,
    playerVars: vars,
    events: {
      onReady: (event) => {
        state.playersReady[deckName] = true;
        if (deckName === 'A') {
          event.target.setVolume(100);
          event.target.playVideo();
        } else if (deckName === 'B') {
          event.target.setVolume(0);
        }
      },
      onError: () => {
        const failedTrack = deckName === state.activeDeck
          ? state.queue[state.currentIndex]
          : state.queue[(state.currentIndex + 1) % state.queue.length];
        if (failedTrack) state.brokenIds.add(failedTrack.id);

        // Remove broken track from queue so neither deck ever cues it again
        state.queue = state.queue.filter((t) => !state.brokenIds.has(t.id));
        if (state.currentIndex >= state.queue.length) state.currentIndex = 0;
        renderQueue();

        // If standby deck failed while pre-buffering, immediately pre-buffer the next valid track
        if (deckName !== state.activeDeck) {
          const nextTrack = state.queue[(state.currentIndex + 1) % state.queue.length];
          if (nextTrack) prebufferDeck(deckName, nextTrack);
          return;
        }

        // Active deck failed: hide unavailable screen, keep beat alive, and load next valid track
        const layerEl = document.getElementById(deckName === 'A' ? 'layerA' : 'layerB');
        if (layerEl) layerEl.style.opacity = '0';
        if (!state.isMixing && state.queue.length > 0) {
          const nextTrack = state.queue[state.currentIndex];
          startFallbackBeat(nextTrack ? nextTrack.bpm : 126);
          setTimeout(() => {
            if (state.queue.length > 0) {
              cueDeck(state.activeDeck, state.queue[state.currentIndex], true);
              updateNowPlayingUI();
            }
          }, 500);
        }
      },
      onStateChange: (e) => {
        if (deckName !== state.activeDeck) return;
        if (e.data === YT.PlayerState.PLAYING) {
          stopFallbackBeat();
          const layerEl = document.getElementById(deckName === 'A' ? 'layerA' : 'layerB');
          if (layerEl) layerEl.style.opacity = '1';
          state.isPlaying = true;
          document.getElementById('btnPlayPause').textContent = '❚❚ Pause';
        } else if (
          e.data === YT.PlayerState.PAUSED ||
          e.data === YT.PlayerState.ENDED ||
          e.data === YT.PlayerState.BUFFERING ||
          e.data === YT.PlayerState.UNSTARTED
        ) {
          state.isPlaying = false;
          document.getElementById('btnPlayPause').textContent = '▶ Play';
        }
        if (e.data === YT.PlayerState.ENDED) {
          triggerAutoMixNow();
        }
      }
    }
  });
}

function getDeckPlayer(deck) {
  return deck === 'A' ? playerA : playerB;
}

// Curated Broadcast-Grade Lighting Modes & Studio Color Palettes
const LIGHT_MODES = [
  'lasers', 'spotlights', 'floor-mirror', 'garrix-cross',
  'co2-geyser', 'rings', 'horizon', 'wash', 'thousand-rays', 'disco-ball'
];

const LIGHT_PALETTES = [
  [345, 210], // Crimson & Ice Blue
  [38, 220],  // Warm Gold & Deep Indigo
  [185, 275], // Cyan & Ultraviolet
  [320, 195], // Magenta & Teal
  [15, 205],  // Amber & Slate Blue
  [160, 200]  // Emerald & Ocean
];

const VIDEO_FX_MODES = ['beat-zoom', 'rgb-pop', 'neon-glow', 'clean'];

// Refined Broadcast Stage Layouts & Slide Transitions
const PRESENTATION_LAYOUTS = [
  'full',
  'quad-frame',
  'cinema-21-9',
  'split-left',
  'picture-caption'
];
const SLIDE_TRANSITIONS = ['fade', 'wipe', 'push-up', 'cover', 'morph-zoom'];
const TEXT_FX_CLASSES = ['ppt-anim-fly', 'ppt-anim-float', 'ppt-anim-zoom'];

function applyPresentationTextFx(el) {
  if (!el) return;
  TEXT_FX_CLASSES.forEach((c) => el.classList.remove(c));
  void el.offsetWidth; // restart CSS animation
  const cls = TEXT_FX_CLASSES[Math.floor(Math.random() * TEXT_FX_CLASSES.length)];
  el.classList.add(cls);
}

function isTrackPeakActive(track) {
  if (!track || state.peakMode === 'off') return false;
  if (state.peakMode === 'always') return true;
  // In hybrid mode, assign each track a random 'peak' (~60%) or 'full' (~40%) mode once
  if (typeof track._hybridPeak !== 'boolean') {
    track._hybridPeak = Math.random() < 0.6;
  }
  return track._hybridPeak;
}

const skipSegmentsCache = new Map();

async function fetchSkipSegments(videoId) {
  if (!state.skipPromosEnabled || !videoId || skipSegmentsCache.has(videoId)) return;
  skipSegmentsCache.set(videoId, []); // mark in-flight
  try {
    const cats = encodeURIComponent(JSON.stringify(['sponsor', 'selfpromo', 'interaction', 'intro', 'outro', 'music_offtopic']));
    const res = await fetch(`https://sponsor.ajay.app/api/skipSegments?videoID=${encodeURIComponent(videoId)}&categories=${cats}`);
    if (!res.ok) return;
    const data = await res.json();
    if (Array.isArray(data)) {
      skipSegmentsCache.set(videoId, data.map((s) => s.segment)); // [[start, end], ...]
    }
  } catch (_) {}
}

function getTrackStartSeconds(track) {
  if (!isTrackPeakActive(track) || track?.isShort) return 0;
  return track.peakStart || 20; // Skip slow intro/dialogue straight to high-beat section
}

function prebufferDeck(deck, track) {
  const p = getDeckPlayer(deck);
  if (!p || !state.playersReady[deck] || !track) return;
  fetchSkipSegments(track.id);
  const startSec = getTrackStartSeconds(track);
  p.setVolume(0);
  p.loadVideoById({ videoId: track.id, startSeconds: startSec });
  // Pause shortly after buffering starts so it is primed with zero delay
  setTimeout(() => {
    if (deck !== state.activeDeck && !state.isMixing && p.pauseVideo) {
      p.pauseVideo();
      p.seekTo(startSec, true);
    }
  }, 1400);
}

function cueDeck(deck, track, autoPlay = false) {
  const p = getDeckPlayer(deck);
  if (!p || !state.playersReady[deck] || !track) return;
  fetchSkipSegments(track.id);
  const startSec = getTrackStartSeconds(track);
  if (autoPlay) {
    p.loadVideoById({ videoId: track.id, startSeconds: startSec });
  } else {
    prebufferDeck(deck, track);
  }
}

// ==================== SCREEN 1 -> SCREEN 2 ====================
document.getElementById('btnStartParty').onclick = () => {
  const region = document.getElementById('qRegion').value;
  const crowd = document.getElementById('qCrowd').value;
  const mood = document.getElementById('qMood').value;

  state.queue = recommendPlaylist({ region, crowd, mood });
  state.currentIndex = 0;
  state.activeDeck = 'A';
  state.crossfader = 0;
  document.getElementById('crossfader').value = 0;

  const rLabel = document.getElementById('qRegion').selectedOptions[0].text.split('—')[0].trim();
  const cLabel = document.getElementById('qCrowd').selectedOptions[0].text.split('(')[0].trim();
  const mLabel = document.getElementById('qMood').selectedOptions[0].text.split('/')[0].trim();
  state.profileLabel = `${rLabel} · ${cLabel} · ${mLabel}`;

  document.getElementById('setupScreen').classList.add('hidden');
  document.getElementById('playerScreen').classList.remove('hidden');

  renderQueue();
  updateNowPlayingUI();
  applyCrossfadeVisuals(0);
  showHud();

  state.isPlaying = false;
  state.lastMixFinishedAt = Date.now();
  document.getElementById('btnPlayPause').textContent = '▶ Play';

  if (!playerA || !playerB) {
    initPlayersIfNeeded();
  } else {
    if (state.playersReady.A) cueDeck('A', state.queue[0], true);
    if (state.playersReady.B && state.queue[1]) cueDeck('B', state.queue[1], false);
  }
};

document.getElementById('btnBackSetup').onclick = () => {
  stopFallbackBeat();
  state.isPlaying = false;
  state.isMixing = false;
  state.clipLoop.active = false;
  state.countdownActive = false;

  if (playerA && state.playersReady.A && playerA.pauseVideo) playerA.pauseVideo();
  if (playerB && state.playersReady.B && playerB.pauseVideo) playerB.pauseVideo();

  const localVid = document.getElementById('localVideo');
  if (localVid) {
    localVid.pause();
    localVid.classList.add('hidden');
  }

  document.getElementById('btnPlayPause').textContent = '▶ Play';
  document.getElementById('btnClip').textContent = 'Clip 8s';
  document.getElementById('nextUpCard').classList.add('hidden');
  document.getElementById('queueDrawer').classList.add('hidden');

  document.getElementById('playerScreen').classList.add('hidden');
  document.getElementById('setupScreen').classList.remove('hidden');
};

// ==================== MIXING & DECK CONTROLS ====================
function applyCrossfadeVisuals(val) {
  state.crossfader = val;
  const bRatio = val / 100;
  const aRatio = 1 - bRatio;

  const layerA = document.getElementById('layerA');
  const layerB = document.getElementById('layerB');

  if (state.fxStyle === 'wipe') {
    layerA.style.opacity = 1;
    layerB.style.opacity = 1;
    layerB.style.clipPath = `inset(0 0 0 ${100 - val}%)`;
  } else if (state.fxStyle === 'push-up') {
    layerA.style.opacity = 1;
    layerB.style.opacity = 1;
    layerB.style.clipPath = `inset(${100 - val}% 0 0 0)`;
  } else if (state.fxStyle === 'split') {
    const half = (100 - val) / 2;
    layerA.style.opacity = 1;
    layerB.style.opacity = 1;
    layerB.style.clipPath = `inset(0 ${half}% 0 ${half}%)`;
  } else if (state.fxStyle === 'cover') {
    layerA.style.opacity = 1;
    layerB.style.opacity = 1;
    layerB.style.clipPath = 'none';
    layerB.style.transform = `translateX(${100 - val}%)`;
  } else if (state.fxStyle === 'reveal') {
    layerA.style.opacity = aRatio;
    layerB.style.opacity = 1;
    layerB.style.clipPath = 'none';
    layerA.style.transform = `translateX(${-val}%)`;
  } else if (state.fxStyle === 'flip') {
    layerB.style.clipPath = 'none';
    layerA.style.opacity = val < 50 ? 1 : 0;
    layerB.style.opacity = val >= 50 ? 1 : 0;
    const deg = val < 50 ? (val / 50) * 90 : ((100 - val) / 50) * -90;
    (val < 50 ? layerA : layerB).style.transform = `perspective(1000px) rotateY(${deg}deg)`;
  } else if (state.fxStyle === 'morph-zoom') {
    layerB.style.clipPath = 'none';
    layerA.style.opacity = aRatio;
    layerB.style.opacity = bRatio;
    layerB.style.transform = `scale(${0.85 + 0.15 * bRatio})`;
  } else {
    layerB.style.clipPath = 'none';
    layerA.style.opacity = aRatio;
    layerB.style.opacity = bRatio;
  }

  // Equal-Power Crossfade Curve (prevents -3dB volume dip in the middle)
  const aVol = Math.round(Math.cos(bRatio * Math.PI * 0.5) * 100);
  const bVol = Math.round(Math.sin(bRatio * Math.PI * 0.5) * 100);
  if (playerA && state.playersReady.A) playerA.setVolume(aVol);
  if (playerB && state.playersReady.B) playerB.setVolume(bVol);
}

function updateNowPlayingUI() {
  const track = state.queue[state.currentIndex];
  if (!track) return;
  document.getElementById('activeDeckBadge').textContent = `DECK ${state.activeDeck}`;
  const titleEl = document.getElementById('nowTitle');
  titleEl.textContent = `${track.title} — ${track.artist}`;
  const modeTag = isTrackPeakActive(track) ? 'Peak Drop' : 'Full Song';
  document.getElementById('nowMeta').textContent = `${track.lang} · ${track.bpm} BPM · ${modeTag}`;
  applyPresentationTextFx(titleEl);
  applyPresentationTextFx(document.getElementById('danceMoveName'));

  // Customize lighting, equalizer, video FX & stage layout to match each song's mood & energy
  const isHighEnergy = track.energy >= 9;
  const moodModes = isHighEnergy
    ? ['lasers', 'floorgrid', 'rings', 'starburst', 'strobe', 'confetti']
    : ['wash', 'spotlights', 'horizon', 'rings', 'confetti'];
  state.autoLightMode = moodModes[Math.floor(Math.random() * moodModes.length)];
  state.autoPaletteIdx = Math.floor(Math.random() * LIGHT_PALETTES.length);
  state.autoLightHue = LIGHT_PALETTES[state.autoPaletteIdx][0];

  const eqModes = ['bars', 'mirror', 'dots', 'wave'];
  state.eqStyle = eqModes[Math.floor(Math.random() * eqModes.length)];

  const fxPool = isHighEnergy
    ? ['beat-zoom', 'rgb-pop', 'flash-drop', 'tilt-groove', 'neon-glow']
    : ['hue-shift', 'retro-warm', 'beat-zoom', 'clean'];
  state.videoFxMode = fxPool[Math.floor(Math.random() * fxPool.length)];

  const layoutPool = isHighEnergy
    ? ['full', 'quad-frame', 'spotlight-circle', 'diamond-stage', 'tilted-deck']
    : ['full', 'cinema-21-9', 'picture-caption', 'split-left', 'quad-frame'];
  state.layoutMode = layoutPool[Math.floor(Math.random() * layoutPool.length)];
  state.fxStyle = SLIDE_TRANSITIONS[Math.floor(Math.random() * SLIDE_TRANSITIONS.length)];

  // Randomize dance move sequence per song
  for (let i = DANCE_MOVES.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [DANCE_MOVES[i], DANCE_MOVES[j]] = [DANCE_MOVES[j], DANCE_MOVES[i]];
  }
}

function renderQueue() {
  const list = document.getElementById('queueList');
  list.innerHTML = '';
  state.queue.forEach((t, idx) => {
    const isCurrent = idx === state.currentIndex;
    const item = document.createElement('button');
    item.className = `w-full text-left p-2.5 rounded-lg border transition ${
      isCurrent
        ? 'bg-pink-500/15 border-pink-500/50 text-white'
        : 'bg-white/[0.03] border-white/10 text-zinc-300 hover:bg-white/10'
    }`;
    item.innerHTML = `
      <div class="text-xs font-semibold truncate">${idx + 1}. ${t.title}</div>
      <div class="text-[11px] text-zinc-400 truncate">${t.artist} · ${t.lang} · ${t.bpm} BPM</div>
    `;
    item.onclick = () => jumpToTrack(idx);
    list.appendChild(item);
  });
}

function jumpToTrack(idx) {
  state.currentIndex = idx;
  state.lastMixFinishedAt = Date.now();
  const p = getDeckPlayer(state.activeDeck);
  cueDeck(state.activeDeck, state.queue[idx], true);
  if (p && state.playersReady[state.activeDeck]) p.playVideo();
  state.isPlaying = true;
  document.getElementById('btnPlayPause').textContent = 'Pause';
  updateNowPlayingUI();
  renderQueue();
}

function triggerAutoMixNow() {
  if (state.isMixing || state.queue.length < 2) return;
  state.isMixing = true;
  state.clipLoop.active = false;
  document.getElementById('btnClip').textContent = 'Clip 8s';
  playDjSfx('riser', false); // Subtle transition riser (respects 20s cooldown)

  const nextDeck = state.activeDeck === 'A' ? 'B' : 'A';
  const nextIndex = (state.currentIndex + 1) % state.queue.length;
  const nextTrack = state.queue[nextIndex];
  const nextPlayer = getDeckPlayer(nextDeck);

  // Start pre-buffered standby deck immediately so there is zero dead-air delay
  if (nextPlayer && state.playersReady[nextDeck]) {
    nextPlayer.setVolume(0);
    nextPlayer.playVideo();
  } else {
    cueDeck(nextDeck, nextTrack, true);
  }

  if (state.fxStyle === 'cut') {
    const targetVal = nextDeck === 'B' ? 100 : 0;
    document.getElementById('crossfader').value = targetVal;
    applyCrossfadeVisuals(targetVal);
    finishMix(nextDeck, nextIndex);
    return;
  }

  const startVal = state.crossfader;
  const targetVal = nextDeck === 'B' ? 100 : 0;
  const steps = state.fadeDurationSec * 20;
  let step = 0;

  const beginFade = () => {
    playDjSfx('bridge', true); // Warm transition fill so energy never dips
    const timer = setInterval(() => {
      step++;
      const progress = step / steps;
      const val = Math.round(startVal + (targetVal - startVal) * progress);
      document.getElementById('crossfader').value = val;
      applyCrossfadeVisuals(val);

      if (step >= steps) {
        clearInterval(timer);
        finishMix(nextDeck, nextIndex);
      }
    }, 50);
  };

  // Wait until incoming deck actually starts playing (up to 900ms) so outgoing song never dips into silence
  let waited = 0;
  const waitReady = setInterval(() => {
    waited += 100;
    const pState = nextPlayer && nextPlayer.getPlayerState ? nextPlayer.getPlayerState() : 1;
    if (pState === 1 || waited >= 900) {
      clearInterval(waitReady);
      beginFade();
    }
  }, 100);
}

function finishMix(nextDeck, nextIndex) {
  const oldDeck = state.activeDeck;
  const oldPlayer = getDeckPlayer(oldDeck);
  if (oldPlayer && state.playersReady[oldDeck]) oldPlayer.pauseVideo();

  state.activeDeck = nextDeck;
  state.currentIndex = nextIndex;
  state.isMixing = false;
  state.lastMixFinishedAt = Date.now();
  updateNowPlayingUI();
  renderQueue();

  // Pre-cue following track on standby deck
  const upcomingIdx = (nextIndex + 1) % state.queue.length;
  cueDeck(oldDeck, state.queue[upcomingIdx], false);
}

// Transport & DJ Buttons
document.getElementById('btnPlayPause').onclick = () => {
  const p = getDeckPlayer(state.activeDeck);
  state.isPlaying = !state.isPlaying;
  if (p && state.playersReady[state.activeDeck]) {
    state.isPlaying ? p.playVideo() : p.pauseVideo();
  }
  document.getElementById('btnPlayPause').textContent = state.isPlaying ? '❚❚ Pause' : '▶ Play';
};

document.getElementById('btnSkipBack').onclick = () => {
  const p = getDeckPlayer(state.activeDeck);
  if (p && state.playersReady[state.activeDeck] && p.getCurrentTime) {
    p.seekTo(Math.max(0, p.getCurrentTime() - 10), true);
  }
};

document.getElementById('btnAutoMixNow').onclick = triggerAutoMixNow;
document.getElementById('btnMixNowCard').onclick = triggerAutoMixNow;

document.getElementById('progressScrubber').oninput = (e) => {
  const p = getDeckPlayer(state.activeDeck);
  if (p && state.playersReady[state.activeDeck] && p.getDuration) {
    const dur = p.getDuration();
    if (dur > 0) p.seekTo((Number(e.target.value) / 100) * dur, true);
  }
};

document.getElementById('btnFullscreen').onclick = () => {
  if (!document.fullscreenElement) {
    document.getElementById('playerScreen').requestFullscreen?.();
  } else {
    document.exitFullscreen?.();
  }
};

document.getElementById('btnCut').onclick = () => {
  const prevStyle = state.fxStyle;
  state.fxStyle = 'cut';
  triggerAutoMixNow();
  state.fxStyle = prevStyle;
};

document.getElementById('btnFade').onclick = () => {
  const prevStyle = state.fxStyle;
  state.fxStyle = 'fade';
  triggerAutoMixNow();
  state.fxStyle = prevStyle;
};

document.getElementById('btnClip').onclick = () => {
  const p = getDeckPlayer(state.activeDeck);
  if (!state.clipLoop.active && p && state.playersReady[state.activeDeck]) {
    const now = p.getCurrentTime ? p.getCurrentTime() : 0;
    state.clipLoop = { active: true, start: now, end: now + 8 };
    document.getElementById('btnClip').textContent = 'Looping 8s';
  } else {
    state.clipLoop.active = false;
    document.getElementById('btnClip').textContent = 'Clip 8s';
  }
};

document.getElementById('crossfader').oninput = (e) => {
  applyCrossfadeVisuals(Number(e.target.value));
};

function formatTime(sec) {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${m}:${String(rem).padStart(2, '0')}`;
}

// ==================== SYNCED LYRICS, SCRUBBER & AUTO-MIX MONITOR ====================
setInterval(() => {
  const p = getDeckPlayer(state.activeDeck);
  const track = state.queue[state.currentIndex];
  if (!p || !state.playersReady[state.activeDeck] || !track) return;

  const t = p.getCurrentTime ? p.getCurrentTime() : 0;
  const dur = p.getDuration ? p.getDuration() : 0;

  if (dur > 0) {
    document.getElementById('timeCurrent').textContent = formatTime(t);
    document.getElementById('timeTotal').textContent = formatTime(dur);
    document.getElementById('progressScrubber').value = Math.min(100, (t / dur) * 100);
  }

  // Trigger mix before slow outro, OR right after peak-beat section ends when this track is in Peak mode
  const usePeak = isTrackPeakActive(track);
  const startSec = getTrackStartSeconds(track);
  const rawPeakCutoff = usePeak
    ? (track.peakEnd || (dur > 90 ? Math.round(dur * 0.58) : dur))
    : dur;
  const peakCutoff = Math.max(startSec + 20, rawPeakCutoff);
  const effectiveEnd = Math.min(dur, peakCutoff);
  const mixTriggerRemaining = state.fadeDurationSec + (!usePeak && dur > 90 ? state.outroSkipSec : 0);

  // Netflix-style "Next Up" card 8s before auto-mix starts
  const nextTrack = state.queue[(state.currentIndex + 1) % state.queue.length];
  const nextCard = document.getElementById('nextUpCard');
  if (state.isPlaying && state.autoMixEnabled && dur > 30 && t > 2 && effectiveEnd - t <= mixTriggerRemaining + 8 && effectiveEnd - t > mixTriggerRemaining && nextTrack) {
    document.getElementById('nextUpTitle').textContent = `${nextTrack.title} — ${nextTrack.artist}`;
    nextCard.classList.remove('hidden');
  } else {
    nextCard.classList.add('hidden');
  }

  // Auto-skip in-video sponsor/promo/intro/outro/non-music segments (via SponsorBlock)
  if (state.skipPromosEnabled && state.isPlaying && !state.isMixing) {
    const segs = skipSegmentsCache.get(track.id);
    if (segs && segs.length > 0) {
      for (const [sStart, sEnd] of segs) {
        if (t >= sStart && t < sEnd - 0.5) {
          p.seekTo(sEnd, true);
          showToast('Skipped promo / non-music section');
          break;
        }
      }
    }
  }

  // 8s Clip loop enforcement
  if (state.clipLoop.active && t >= state.clipLoop.end) {
    p.seekTo(state.clipLoop.start, true);
  }

  // Auto-mix only when actively playing, at least 12s after last mix, and valid playhead
  const cooldownOk = Date.now() - state.lastMixFinishedAt > 12000;
  if (state.isPlaying && state.autoMixEnabled && !state.isMixing && cooldownOk && dur > 30 && t > 2 && effectiveEnd - t <= mixTriggerRemaining) {
    triggerAutoMixNow();
  }
}, 400);

// ==================== LIGHTING, BEAT EQUALIZER, DANCE COACH & NYE COUNTDOWN ====================
const canvas = document.getElementById('lightingCanvas');
const ctx = canvas.getContext('2d');
const danceCanvas = document.getElementById('danceCanvas');
const dCtx = danceCanvas.getContext('2d');

const DANCE_MOVES = [
  { name: 'Side Step Groove', cue: 'Step L-R on beat', type: 'sidestep' },
  { name: 'Hands Up & Bounce', cue: 'Raise hands + bounce', type: 'handsup' },
  { name: 'Shoulder Pop', cue: 'Alternate shoulders', type: 'shoulder' },
  { name: 'Bhangra / Thumka', cue: 'Lift knees + twist', type: 'bhangra' },
  { name: 'Fist Pump Drop', cue: 'Jump on beat 1 & 3', type: 'fistpump' }
];

let eqHeights = Array.from({ length: 64 }, () => 4);
let lastBeatIdx = -1;
let lastBarIdx = -1;

const dancerImg = new Image();
dancerImg.src = 'assets/dancer-sheet.jpg';

const POSE_QUADRANTS = {
  sidestep: [0, 0],
  handsup: [1, 0],
  bhangra: [0, 1],
  fistpump: [1, 1]
};

function drawDancer(beatPhase, beatNum, moveType) {
  const w = danceCanvas.width;
  const h = danceCanvas.height;
  dCtx.clearRect(0, 0, w, h);

  if (!dancerImg.complete || dancerImg.naturalWidth === 0) return;

  const qw = dancerImg.naturalWidth / 2;
  const qh = dancerImg.naturalHeight / 2;

  // Pick quadrant for current move; shoulder alternates left/right poses on beat
  let [col, row] = POSE_QUADRANTS[moveType] || [0, 0];
  if (moveType === 'shoulder') {
    col = beatNum % 2;
    row = 0;
  }

  // Beat-synced bounce & mirror groove so the real person dances left-right on beat
  const bounce = state.isPlaying ? Math.abs(Math.sin(beatPhase * Math.PI)) * 3 : 0;
  const scale = state.isPlaying ? (1 + Math.pow(1 - beatPhase, 2) * 0.06) : 1;
  const flipX = state.isPlaying && (beatNum % 2 === 1);

  dCtx.save();
  dCtx.translate(w / 2, h / 2 + bounce);
  dCtx.scale(flipX ? -scale : scale, scale);
  dCtx.drawImage(
    dancerImg,
    col * qw, row * qh, qw, qh,
    -w / 2, -h / 2, w, h
  );
  dCtx.restore();
}

let tick = 0;

function renderLighting() {
  const track = state.queue[state.currentIndex];
  const bpm = track ? track.bpm : 126;
  const beatsPerSec = bpm / 60;

  // Use actual song playback time (YouTube or local video); freeze when not playing
  const localVid = document.getElementById('localVideo');
  const p = getDeckPlayer(state.activeDeck);
  let songTime = 0;
  if (localVid && !localVid.classList.contains('hidden')) {
    songTime = localVid.currentTime || 0;
    state.isPlaying = !localVid.paused && !localVid.ended;
  } else if (fallbackBeatTimer) {
    songTime = performance.now() / 1000;
  } else if (p && state.playersReady[state.activeDeck] && p.getCurrentTime) {
    songTime = p.getCurrentTime() || 0;
  }

  const totalBeats = songTime * beatsPerSec;
  const beatPhase = totalBeats % 1;
  const beatNum = Math.floor(totalBeats) % 4;
  const barIdx = Math.floor(totalBeats / 16);
  const moveIdx = barIdx % DANCE_MOVES.length;

  // Randomize light effect, equalizer, video FX & stage layout every 16 beats
  if (state.isPlaying && barIdx !== lastBarIdx) {
    lastBarIdx = barIdx;
    if (state.lighting === 'auto') {
      state.autoLightMode = LIGHT_MODES[Math.floor(Math.random() * LIGHT_MODES.length)];
      state.autoPaletteIdx = Math.floor(Math.random() * LIGHT_PALETTES.length);
      state.autoLightHue = LIGHT_PALETTES[state.autoPaletteIdx][0];
      const eqModes = ['bars', 'mirror', 'dots', 'wave'];
      state.eqStyle = eqModes[Math.floor(Math.random() * eqModes.length)];
      state.videoFxMode = VIDEO_FX_MODES[Math.floor(Math.random() * VIDEO_FX_MODES.length)];
      state.layoutMode = PRESENTATION_LAYOUTS[Math.floor(Math.random() * PRESENTATION_LAYOUTS.length)];
    }
  }

  const activeLight = state.lighting === 'auto' ? state.autoLightMode : state.lighting;
  const beatPulse = state.isPlaying ? Math.pow(1 - beatPhase, 2) : 0;
  const [palA, palB] = LIGHT_PALETTES[state.autoPaletteIdx] || [330, 190];

  // Pro-DJ Video Layouts + Beat-Synced Video FX on active deck layer
  const activeLayer = document.getElementById(state.activeDeck === 'A' ? 'layerA' : 'layerB');
  if (activeLayer && !state.isMixing) {
    if (state.isPlaying) {
      let baseScale = 1.0;
      let tx = 0;
      let ty = 0;
      let baseRot = 0;
      let radius = '0px';
      let clip = 'none';
      let border = 'none';
      let shadow = 'none';

      if (state.layoutMode === 'quad-frame') {
        baseScale = 0.86;
        radius = '22px';
        border = `2px solid hsla(${palA}, 95%, 65%, ${0.4 + beatPulse * 0.5})`;
        shadow = `0 0 ${24 + beatPulse * 30}px hsla(${palA}, 95%, 55%, 0.45)`;
      } else if (state.layoutMode === 'cinema-21-9') {
        baseScale = 1.03;
        clip = 'inset(11% 0 11% 0)';
      } else if (state.layoutMode === 'spotlight-circle') {
        const rPct = 40 + beatPulse * 8;
        clip = `circle(${rPct.toFixed(1)}% at 50% 50%)`;
      } else if (state.layoutMode === 'diamond-stage') {
        const inset = (12 - beatPulse * 4).toFixed(1);
        clip = `polygon(${inset}% 0%, ${100 - inset}% 0%, 100% ${inset}%, 100% ${100 - inset}%, ${100 - inset}% 100%, ${inset}% 100%, 0% ${100 - inset}%, 0% ${inset}%)`;
      } else if (state.layoutMode === 'hexagon-mask') {
        clip = 'polygon(25% 2%, 75% 2%, 98% 50%, 75% 98%, 25% 98%, 2% 50%)';
      } else if (state.layoutMode === 'star-mask') {
        clip = 'polygon(50% 0%, 63% 32%, 98% 35%, 71% 57%, 80% 95%, 50% 74%, 20% 95%, 29% 57%, 2% 35%, 37% 32%)';
      } else if (state.layoutMode === 'pentagon-mask') {
        clip = 'polygon(50% 2%, 98% 38%, 80% 96%, 20% 96%, 2% 38%)';
      } else if (state.layoutMode === 'arch-frame') {
        baseScale = 0.88;
        radius = '50% 50% 18px 18px';
        border = `3px solid hsla(${palA}, 100%, 68%, ${0.45 + beatPulse * 0.45})`;
      } else if (state.layoutMode === 'tilted-deck') {
        baseScale = 0.9;
        baseRot = (beatNum % 2 === 0 ? 1.5 : -1.5);
        radius = '18px';
        border = `2px solid hsla(${palB}, 95%, 65%, 0.5)`;
      } else if (state.layoutMode === 'split-left') {
        baseScale = 0.82;
        tx = -7;
        radius = '18px';
        border = `2px solid hsla(${palA}, 90%, 60%, 0.45)`;
      } else if (state.layoutMode === 'picture-caption') {
        baseScale = 0.88;
        ty = -18;
        radius = '22px';
        shadow = `0 18px 40px hsla(${palB}, 90%, 40%, 0.4)`;
      }

      // Apply Beat-Synced Video FX
      let fxScale = baseScale;
      let fxTilt = baseRot;
      let fxFilter = 'none';

      if (state.videoFxMode === 'beat-zoom') {
        fxScale = baseScale + beatPulse * 0.06;
      } else if (state.videoFxMode === 'rgb-pop') {
        fxScale = baseScale + beatPulse * 0.025;
        fxFilter = `saturate(${1.25 + beatPulse * 0.45}) contrast(${1.05 + beatPulse * 0.15})`;
      } else if (state.videoFxMode === 'hue-shift') {
        fxFilter = `hue-rotate(${Math.round((beatNum * 18 + beatPulse * 20) % 360)}deg) saturate(1.2)`;
      } else if (state.videoFxMode === 'flash-drop') {
        const dropBoost = beatNum === 0 ? beatPulse * 0.35 : beatPulse * 0.1;
        fxFilter = `brightness(${1 + dropBoost}) contrast(${1 + dropBoost * 0.3})`;
      } else if (state.videoFxMode === 'retro-warm') {
        fxFilter = `sepia(${0.22 + beatPulse * 0.15}) contrast(1.12) saturate(1.2)`;
      } else if (state.videoFxMode === 'tilt-groove') {
        fxTilt = baseRot + Math.sin(totalBeats * Math.PI * 0.5) * 1.4;
      } else if (state.videoFxMode === 'neon-glow') {
        fxScale = baseScale + beatPulse * 0.03;
        fxFilter = `saturate(1.35) brightness(${1.02 + beatPulse * 0.12})`;
      }

      activeLayer.style.transform = `translate(${tx}%, ${ty}px) scale(${fxScale.toFixed(3)}) rotate(${fxTilt.toFixed(2)}deg)`;
      activeLayer.style.filter = fxFilter;
      activeLayer.style.borderRadius = radius;
      activeLayer.style.clipPath = clip;
      activeLayer.style.border = border;
      activeLayer.style.boxShadow = shadow;
    } else {
      activeLayer.style.transform = 'scale(1) rotate(0deg)';
      activeLayer.style.filter = 'none';
      activeLayer.style.borderRadius = '0px';
      activeLayer.style.clipPath = 'none';
      activeLayer.style.border = 'none';
      activeLayer.style.boxShadow = 'none';
    }
  }

  // Subtle beat-reactive audio volume swell (92% - 100%) when not crossfading
  if (state.isPlaying && !state.isMixing && p && state.playersReady[state.activeDeck] && p.setVolume) {
    const vol = Math.round(92 + beatPulse * 8);
    p.setVolume(vol);
  }

  if (state.isPlaying) {
    tick += 0.04;
  }
  if (canvas.width !== canvas.clientWidth || canvas.height !== canvas.clientHeight) {
    canvas.width = canvas.clientWidth || 640;
    canvas.height = canvas.clientHeight || 360;
  }
  const w = canvas.width;
  const h = canvas.height;
  ctx.clearRect(0, 0, w, h);

  // Only render dynamic floor & stage lighting when the song is actually playing
  if (state.isPlaying) {
    // Edge-only ambient vignette glow (keeps center video & bottom lyrics crisp and vivid)
    const amb = ctx.createRadialGradient(w * 0.5, h * 0.5, Math.min(w, h) * 0.35, w * 0.5, h * 0.5, Math.max(w, h) * 0.78);
    amb.addColorStop(0, 'transparent');
    amb.addColorStop(1, `hsla(${palB}, 100%, 55%, ${0.06 + beatPulse * 0.12})`);
    ctx.fillStyle = amb;
    ctx.fillRect(0, 0, w, h);

    if (activeLight === 'lasers') {
      // Soft volumetric concert beams (fade smoothly to transparent)
      for (let i = 0; i < 6; i++) {
        const tx = w * (0.08 + 0.84 * ((Math.sin(tick * 1.1 + i * 1.1) + 1) / 2));
        const grad = ctx.createLinearGradient(w * 0.5, 0, tx, h);
        const hue = (i % 2 === 0 ? palA : palB);
        grad.addColorStop(0, `hsla(${hue}, 95%, 70%, ${0.22 + beatPulse * 0.24})`);
        grad.addColorStop(1, 'transparent');
        ctx.strokeStyle = grad;
        ctx.lineWidth = 10 + beatPulse * 14;
        ctx.beginPath();
        ctx.moveTo(w * 0.5, 0);
        ctx.lineTo(tx, h);
        ctx.stroke();
      }
    } else if (activeLight === 'floorgrid') {
      ctx.lineWidth = 2 + beatPulse * 2.5;
      const horizonY = h * 0.55;
      ctx.strokeStyle = `hsla(${palA}, 100%, 68%, ${0.4 + beatPulse * 0.45})`;
      for (let i = -7; i <= 7; i++) {
        ctx.beginPath();
        ctx.moveTo(w * 0.5 + i * 28, horizonY);
        ctx.lineTo(w * 0.5 + i * 155, h);
        ctx.stroke();
      }
      for (let r = 0; r < 7; r++) {
        const prog = ((r / 7) + (totalBeats * 0.15)) % 1;
        const y = horizonY + Math.pow(prog, 1.8) * (h - horizonY);
        ctx.strokeStyle = `hsla(${palB}, 100%, 68%, ${0.35 + beatPulse * 0.45})`;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }
    } else if (activeLight === 'rings') {
      const rMax = Math.max(w, h) * 0.65;
      for (let k = 0; k < 4; k++) {
        const pRing = (beatPhase + k * 0.25) % 1;
        ctx.strokeStyle = `hsla(${k % 2 === 0 ? palA : palB}, 100%, 70%, ${(1 - pRing) * 0.8})`;
        ctx.lineWidth = 3.5 + beatPulse * 4;
        ctx.beginPath();
        ctx.arc(w * 0.5, h * 0.55, pRing * rMax, 0, Math.PI * 2);
        ctx.stroke();
      }
    } else if (activeLight === 'spotlights') {
      for (let s = 0; s < 4; s++) {
        const sx = w * (0.15 + 0.23 * s + Math.sin(tick + s * 1.8) * 0.12);
        const sy = h * (0.35 + 0.35 * ((s % 2)));
        const grad = ctx.createRadialGradient(sx, sy, 12, sx, sy, w * 0.35);
        grad.addColorStop(0, `hsla(${s % 2 === 0 ? palA : palB}, 100%, 68%, ${0.42 + beatPulse * 0.38})`);
        grad.addColorStop(1, 'transparent');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, w, h);
      }
    } else if (activeLight === 'starburst') {
      ctx.lineWidth = 2.5 + beatPulse * 3.5;
      for (let i = 0; i < 16; i++) {
        const ang = (i / 16) * Math.PI * 2 + tick * 0.5;
        ctx.strokeStyle = `hsla(${i % 2 === 0 ? palA : palB}, 100%, 70%, ${0.45 + beatPulse * 0.45})`;
        ctx.beginPath();
        ctx.moveTo(w * 0.5, h * 0.5);
        ctx.lineTo(w * 0.5 + Math.cos(ang) * Math.max(w, h) * 0.8, h * 0.5 + Math.sin(ang) * Math.max(w, h) * 0.8);
        ctx.stroke();
      }
    } else if (activeLight === 'horizon') {
      ctx.lineWidth = 3 + beatPulse * 3.5;
      for (let i = 0; i < 6; i++) {
        const y = h * (0.12 + 0.15 * i + Math.sin(tick * 1.5 + i) * 0.08);
        ctx.strokeStyle = `hsla(${palA}, 100%, 68%, ${0.45 + beatPulse * 0.45})`;
        ctx.beginPath(); ctx.moveTo(0, h * 0.5); ctx.lineTo(w * 0.65, y); ctx.stroke();
        ctx.strokeStyle = `hsla(${palB}, 100%, 68%, ${0.45 + beatPulse * 0.45})`;
        ctx.beginPath(); ctx.moveTo(w, h * 0.5); ctx.lineTo(w * 0.35, y); ctx.stroke();
      }
    } else if (activeLight === 'matrix') {
      ctx.fillStyle = `hsla(${palA}, 100%, 70%, ${0.55 + beatPulse * 0.4})`;
      for (let i = 0; i < 32; i++) {
        const x = (i / 32) * w + 8;
        const y = ((tick * 140 + i * 73) % h);
        ctx.fillRect(x, y, 4, 24 + beatPulse * 20);
      }
    } else if (activeLight === 'wash') {
      const hue = (palA + beatNum * 25 + tick * 20) % 360;
      ctx.fillStyle = `hsla(${hue}, 95%, 58%, ${0.07 + beatPulse * 0.11})`;
      ctx.fillRect(0, 0, w, h);
    } else if (activeLight === 'strobe') {
      if (beatPhase < 0.16) {
        const hue = (beatNum % 2 === 0 ? palA : palB);
        ctx.fillStyle = `hsla(${hue}, 100%, 75%, 0.18)`;
        ctx.fillRect(0, 0, w, h);
      }
    } else if (activeLight === 'garrix-cross') {
      // Martin Garrix-inspired geometric plus-sign truss + 360 rotating flower beams
      ctx.save();
      ctx.translate(w * 0.5, h * 0.5);
      ctx.rotate(tick * 0.6);
      ctx.lineWidth = 4 + beatPulse * 6;
      const arm = Math.min(w, h) * (0.28 + beatPulse * 0.14);
      ctx.strokeStyle = `hsla(${palA}, 100%, 72%, ${0.55 + beatPulse * 0.45})`;
      ctx.beginPath();
      ctx.moveTo(-arm, 0); ctx.lineTo(arm, 0);
      ctx.moveTo(0, -arm); ctx.lineTo(0, arm);
      ctx.stroke();
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        ctx.lineWidth = 2 + beatPulse * 3;
        ctx.strokeStyle = `hsla(${palB}, 100%, 68%, ${0.4 + beatPulse * 0.45})`;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(a) * arm * 1.8, Math.sin(a) * arm * 1.8);
        ctx.stroke();
      }
      ctx.restore();
    } else if (activeLight === 'co2-geyser') {
      // Tomorrowland / Nucleya CO2 cryo plumes + Beat-1 Blinder Flash
      if (beatNum === 0 && beatPhase < 0.22) {
        ctx.fillStyle = `hsla(${palA}, 100%, 88%, 0.45)`;
        ctx.fillRect(0, 0, w, h);
      }
      const plumeH = h * (0.45 + beatPulse * 0.4);
      [w * 0.15, w * 0.85].forEach((px) => {
        const g = ctx.createLinearGradient(px, h, px, h - plumeH);
        g.addColorStop(0, `hsla(${palB}, 100%, 85%, ${0.6 + beatPulse * 0.35})`);
        g.addColorStop(1, 'transparent');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(px - 18, h);
        ctx.lineTo(px - 70, h - plumeH);
        ctx.lineTo(px + 70, h - plumeH);
        ctx.lineTo(px + 18, h);
        ctx.closePath();
        ctx.fill();
      });
    } else if (activeLight === 'fireworks') {
      // Tomorrowland NYE radial firework bursts synced to beats
      const burstP = (beatPhase + (beatNum % 2) * 0.5) % 1;
      const cx = w * (0.25 + (beatNum % 3) * 0.25);
      const cy = h * 0.35;
      const r = burstP * Math.min(w, h) * 0.38;
      for (let i = 0; i < 18; i++) {
        const ang = (i / 18) * Math.PI * 2;
        ctx.fillStyle = `hsla(${(palA + i * 18) % 360}, 100%, 72%, ${1 - burstP})`;
        ctx.beginPath();
        ctx.arc(cx + Math.cos(ang) * r, cy + Math.sin(ang) * r, 3 + (1 - burstP) * 4, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (activeLight === 'kaleidoscope') {
      // Mandala / Sacred Geometry Kaleidoscope
      ctx.save();
      ctx.translate(w * 0.5, h * 0.5);
      const layers = 3;
      for (let l = 0; l < layers; l++) {
        ctx.save();
        ctx.rotate(tick * (l % 2 === 0 ? 0.4 : -0.4));
        const sides = 6 + l * 2;
        const rad = Math.min(w, h) * (0.16 + l * 0.13 + beatPulse * 0.05);
        ctx.lineWidth = 2.5 + beatPulse * 2.5;
        ctx.strokeStyle = `hsla(${(palA + l * 45) % 360}, 100%, 70%, ${0.45 + beatPulse * 0.4})`;
        ctx.beginPath();
        for (let s = 0; s <= sides; s++) {
          const a = (s / sides) * Math.PI * 2;
          const px = Math.cos(a) * rad;
          const py = Math.sin(a) * rad;
          s === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
        }
        ctx.stroke();
        ctx.restore();
      }
      ctx.restore();
    } else if (activeLight === 'triangles') {
      // Floating Neon Triangles & Pyramids
      for (let i = 0; i < 10; i++) {
        const cx = w * ((0.1 + 0.8 * ((i * 0.37 + tick * 0.06) % 1)));
        const cy = h * (0.2 + 0.6 * ((Math.sin(tick + i) + 1) / 2));
        const sz = 24 + beatPulse * 24 + (i % 3) * 12;
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(tick * 0.7 + i);
        ctx.lineWidth = 2.5;
        ctx.strokeStyle = `hsla(${(i % 2 === 0 ? palA : palB) + beatNum * 15}, 100%, 68%, ${0.45 + beatPulse * 0.45})`;
        ctx.beginPath();
        for (let v = 0; v <= 3; v++) {
          const a = (v / 3) * Math.PI * 2;
          v === 0 ? ctx.moveTo(Math.cos(a) * sz, Math.sin(a) * sz) : ctx.lineTo(Math.cos(a) * sz, Math.sin(a) * sz);
        }
        ctx.stroke();
        ctx.restore();
      }
    } else if (activeLight === 'hexgrid') {
      // Cyber Honeycomb Hexagons
      const r = 46 + beatPulse * 8;
      ctx.lineWidth = 2;
      for (let gx = 0; gx < 6; gx++) {
        for (let gy = 0; gy < 4; gy++) {
          const cx = (gx + (gy % 2) * 0.5) * (w / 5);
          const cy = gy * (h / 3.2) + 40;
          ctx.strokeStyle = `hsla(${((gx + gy) % 2 === 0 ? palA : palB)}, 100%, 66%, ${0.28 + beatPulse * 0.4})`;
          ctx.beginPath();
          for (let s = 0; s <= 6; s++) {
            const a = (s / 6) * Math.PI * 2;
            s === 0 ? ctx.moveTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r) : ctx.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
          }
          ctx.stroke();
        }
      }
    } else if (activeLight === 'stars') {
      // Pop-Art Stars & Diamonds
      for (let i = 0; i < 9; i++) {
        const cx = w * (0.12 + 0.76 * ((i * 0.29 + tick * 0.04) % 1));
        const cy = h * (0.18 + 0.64 * ((Math.cos(tick * 0.8 + i * 1.4) + 1) / 2));
        const outer = 18 + beatPulse * 20;
        const inner = outer * 0.45;
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(tick + i);
        ctx.strokeStyle = `hsla(${(palA + i * 32) % 360}, 100%, 72%, ${0.5 + beatPulse * 0.45})`;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        for (let p = 0; p <= 10; p++) {
          const r = p % 2 === 0 ? outer : inner;
          const a = (p / 10) * Math.PI * 2;
          p === 0 ? ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r) : ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
        }
        ctx.stroke();
        ctx.restore();
      }
    } else if (activeLight === 'spirals') {
      // Hypnotic Concentric Rotating Polygons
      ctx.save();
      ctx.translate(w * 0.5, h * 0.5);
      for (let k = 1; k <= 5; k++) {
        ctx.save();
        ctx.rotate(tick * (k % 2 === 0 ? 0.5 : -0.5) + k * 0.2);
        const rad = k * (Math.min(w, h) * 0.085) * (1 + beatPulse * 0.12);
        const sides = 3 + k;
        ctx.strokeStyle = `hsla(${(palB + k * 38) % 360}, 100%, 70%, ${0.35 + beatPulse * 0.45})`;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        for (let s = 0; s <= sides; s++) {
          const a = (s / sides) * Math.PI * 2;
          s === 0 ? ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad) : ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
        }
        ctx.stroke();
        ctx.restore();
      }
      ctx.restore();
    } else if (activeLight === 'thousand-rays') {
      // 1,080+ Volumetric Micro-Rays from 3 stage emitters
      const emitters = [
        [w * 0.5, 0],
        [w * 0.15, 0],
        [w * 0.85, 0]
      ];
      ctx.lineWidth = 1;
      const diag = Math.hypot(w, h);
      emitters.forEach(([ex, ey], eIdx) => {
        for (let i = 0; i < 360; i++) {
          const ang = (i / 360) * Math.PI + tick * (eIdx % 2 === 0 ? 0.25 : -0.25);
          const len = diag * (0.45 + 0.55 * Math.abs(Math.sin(i * 0.37 + tick * 2))) * (0.7 + beatPulse * 0.3);
          const hue = (i % 2 === 0 ? palA : palB) + (i % 30);
          ctx.strokeStyle = `hsla(${hue % 360}, 100%, 68%, ${0.025 + beatPulse * 0.05})`;
          ctx.beginPath();
          ctx.moveTo(ex, ey);
          ctx.lineTo(ex + Math.cos(ang) * len, ey + Math.sin(ang) * len);
          ctx.stroke();
        }
      });
    } else if (activeLight === 'disco-ball') {
      // Spinning Mirror Disco Ball + Sweeping Floor Reflection Spots
      const bx = w * 0.5;
      const by = h * 0.16;
      const br = Math.min(w, h) * 0.085 * (1 + beatPulse * 0.08);
      ctx.save();
      // Disco ball glow
      const bGrad = ctx.createRadialGradient(bx, by, br * 0.2, bx, by, br * 2.4);
      bGrad.addColorStop(0, `hsla(${palA}, 100%, 88%, 0.9)`);
      bGrad.addColorStop(1, 'transparent');
      ctx.fillStyle = bGrad;
      ctx.beginPath();
      ctx.arc(bx, by, br * 2.4, 0, Math.PI * 2);
      ctx.fill();

      // Rotating mirror facets on the ball
      ctx.strokeStyle = 'rgba(255,255,255,0.65)';
      ctx.lineWidth = 1;
      for (let r = -3; r <= 3; r++) {
        const yOff = (r / 4) * br;
        const rowR = Math.sqrt(Math.max(0, br * br - yOff * yOff));
        ctx.beginPath();
        ctx.ellipse(bx, by + yOff, rowR, Math.max(2, rowR * 0.22), 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      // Reflected light spots sweeping across walls & floor
      for (let s = 0; s < 55; s++) {
        const ang = (s / 55) * Math.PI * 2 + tick * 0.9;
        const dist = (0.25 + ((s * 0.31) % 0.75)) * Math.max(w, h) * 0.65;
        const sx = bx + Math.cos(ang) * dist;
        const sy = by + Math.abs(Math.sin(ang * 0.7 + tick * 0.4)) * h * 0.82;
        const spotR = 4 + beatPulse * 7;
        ctx.fillStyle = `hsla(${(s % 2 === 0 ? palA : palB) + s * 4}, 100%, 78%, ${0.45 + beatPulse * 0.5})`;
        ctx.beginPath();
        ctx.arc(sx, sy, spotR, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    } else if (activeLight === 'floor-mirror') {
      // Reflective Wet Club Floor + Neon Light-Column Reflections
      const floorTop = h * 0.66;
      const fGrad = ctx.createLinearGradient(0, floorTop, 0, h);
      fGrad.addColorStop(0, 'transparent');
      fGrad.addColorStop(0.3, `hsla(${palA}, 100%, 55%, ${0.08 + beatPulse * 0.12})`);
      fGrad.addColorStop(1, `hsla(${palB}, 100%, 50%, ${0.14 + beatPulse * 0.16})`);
      ctx.fillStyle = fGrad;
      ctx.fillRect(0, floorTop, w, h - floorTop);

      for (let c = 0; c < 14; c++) {
        const rx = (c / 13) * w;
        const rw = 12 + beatPulse * 14;
        const cGrad = ctx.createLinearGradient(rx, floorTop, rx, h);
        cGrad.addColorStop(0, `hsla(${(c % 2 === 0 ? palA : palB)}, 100%, 68%, ${0.15 + beatPulse * 0.2})`);
        cGrad.addColorStop(1, 'transparent');
        ctx.fillStyle = cGrad;
        ctx.fillRect(rx - rw / 2, floorTop, rw, h - floorTop);
      }
    } else if (activeLight === 'confetti') {
      state.confetti.forEach((c) => {
        c.y += c.vy * (1 + beatPulse * 1.5);
        if (c.y > 1) c.y = 0;
        ctx.fillStyle = `hsl(${(c.hue + palA) % 360}, 100%, 65%)`;
        ctx.fillRect(c.x * w, c.y * h, c.size * 1.3, c.size * 1.7);
      });
    }
  }

    // Studio 64-Band Spectrum Equalizer (clean rounded bars / smooth curve)
  if (state.eqEnabled) {
    const bars = eqHeights.length;
    const barW = w / bars;
    const energyScale = track ? (0.75 + (track.energy / 10) * 0.4) : 1;
    const hueA = state.autoLightHue;
    const hueB = (state.autoLightHue + 95) % 360;

    for (let i = 0; i < bars; i++) {
      const norm = i / (bars - 1);
      const centerWeight = 1 - Math.abs(norm - 0.5) * 0.55;
      const wave = 0.35 + 0.65 * Math.abs(Math.sin(songTime * (5 + (bpm / 40)) + i * 0.45));
      const targetH = state.isPlaying
        ? Math.max(6, (10 + (28 * beatPulse + 16 * wave) * Math.max(0.25, centerWeight)) * energyScale)
        : 2;
      eqHeights[i] += (targetH - eqHeights[i]) * 0.28;
    }

    if (state.eqStyle === 'wave') {
      ctx.beginPath();
      ctx.moveTo(0, h);
      for (let i = 0; i < bars; i++) {
        ctx.lineTo(i * barW + barW / 2, h - eqHeights[i]);
      }
      ctx.lineTo(w, h);
      ctx.closePath();
      const grad = ctx.createLinearGradient(0, h - 60, 0, h);
      grad.addColorStop(0, `hsla(${hueA}, 90%, 65%, 0.55)`);
      grad.addColorStop(1, `hsla(${hueB}, 90%, 55%, 0.15)`);
      ctx.fillStyle = grad;
      ctx.fill();
    } else {
      for (let i = 0; i < bars; i++) {
        const bh = eqHeights[i];
        const bw = Math.max(2, barW - 3);
        const bx = i * barW + 1.5;
        const grad = ctx.createLinearGradient(0, h - bh, 0, h);
        grad.addColorStop(0, `hsla(${hueA}, 90%, 68%, 0.8)`);
        grad.addColorStop(1, `hsla(${hueB}, 90%, 55%, 0.35)`);
        ctx.fillStyle = grad;
        ctx.beginPath();
        if (ctx.roundRect) ctx.roundRect(bx, h - bh, bw, bh, [3, 3, 0, 0]);
        else ctx.rect(bx, h - bh, bw, bh);
        ctx.fill();
      }
    }
  }

  // Update Follow-Along Dance Coach (freezes in idle pose when paused/stopped)
  if (state.danceEnabled) {
    const curMove = DANCE_MOVES[moveIdx];
    const nextMove = DANCE_MOVES[(moveIdx + 1) % DANCE_MOVES.length];
    drawDancer(state.isPlaying ? beatPhase : 0, state.isPlaying ? beatNum : 0, curMove.type);

    if (state.isPlaying && beatNum !== lastBeatIdx) {
      lastBeatIdx = beatNum;
      document.getElementById('danceMoveName').textContent = curMove.name;
      document.getElementById('danceNextMove').textContent = `Next: ${nextMove.name}`;
      const dots = [1, 2, 3, 4].map((n, i) => (i === beatNum ? `[${n}]` : `${n}`)).join(' · ');
      document.getElementById('danceBeatCount').textContent = `Beat ${dots}`;
    } else if (!state.isPlaying) {
      document.getElementById('danceBeatCount').textContent = 'Paused';
    }
  }

  // Clear a subtle bottom-center strip so YouTube's own bottom lyrics always stay sharp & readable
  if (state.isPlaying) {
    ctx.clearRect(w * 0.12, h - 96, w * 0.76, 62);
  }

  if (state.countdownActive) {
    ctx.fillStyle = 'rgba(0,0,0,0.55)';
    ctx.fillRect(w / 2 - 140, h / 2 - 44, 280, 88);
    ctx.fillStyle = '#fde047';
    ctx.textAlign = 'center';
    ctx.font = state.countdownSec > 0 ? 'bold 34px sans-serif' : 'bold 22px sans-serif';
    const text = state.countdownSec > 0 ? `00:00:${String(state.countdownSec).padStart(2, '0')}` : 'HAPPY NEW YEAR 2027!';
    ctx.fillText(text, w / 2, h / 2 + 10);
  }

  requestAnimationFrame(renderLighting);
}
renderLighting();

// ==================== UI LISTENERS (LIGHTING, QUEUE, SETTINGS) ====================
document.getElementById('lightingSelect').onchange = (e) => {
  state.lighting = e.target.value;
};

let cdTimer = null;
document.getElementById('btnCountdown').onclick = () => {
  state.countdownActive = !state.countdownActive;
  if (cdTimer) clearInterval(cdTimer);
  if (state.countdownActive) {
    state.countdownSec = 10;
    cdTimer = setInterval(() => {
      if (state.countdownSec > 0) state.countdownSec--;
      else {
        state.lighting = 'confetti';
        document.getElementById('lightingSelect').value = 'confetti';
        playDjSfx('cheer', true);
        clearInterval(cdTimer);
      }
    }, 1000);
  }
};

document.getElementById('btnQueueToggle').onclick = () => document.getElementById('queueDrawer').classList.toggle('hidden');
document.getElementById('btnCloseQueue').onclick = () => document.getElementById('queueDrawer').classList.add('hidden');
document.getElementById('btnSettings').onclick = () => document.getElementById('settingsModal').classList.remove('hidden');
document.getElementById('btnCloseSettings').onclick = () => document.getElementById('settingsModal').classList.add('hidden');

document.getElementById('setYtCaptions').onchange = (e) => {
  state.ytCaptions = e.target.value;
  showToast('Caption preference updated for next track');
};
const PEAK_LABELS = { hybrid: 'Peak: Hybrid', always: 'Peak: Always', off: 'Peak: Off' };
document.getElementById('setPeakMode').onchange = (e) => {
  state.peakMode = e.target.value;
  document.getElementById('btnPeakMode').textContent = PEAK_LABELS[state.peakMode];
};
document.getElementById('setSfx').onchange = (e) => {
  state.sfxEnabled = e.target.checked;
};
document.getElementById('btnSfxPad').onclick = () => {
  const fx = ['laser', 'drop', 'riser'];
  const pick = fx[Math.floor(Math.random() * fx.length)];
  playDjSfx(pick, true);
  showToast(`🔊 DJ SFX: ${pick.toUpperCase()}`);
};
document.getElementById('btnBlinderDrop').onclick = () => {
  const prev = state.lighting;
  state.lighting = 'co2-geyser';
  state.autoLightMode = 'co2-geyser';
  playDjSfx('drop', true);
  showToast('⚡ CO2 Geyser + Blinder Drop!');
  setTimeout(() => {
    state.lighting = prev;
  }, 3000);
};
document.getElementById('btnPeakMode').onclick = () => {
  const order = ['hybrid', 'always', 'off'];
  state.peakMode = order[(order.indexOf(state.peakMode) + 1) % order.length];
  document.getElementById('setPeakMode').value = state.peakMode;
  document.getElementById('btnPeakMode').textContent = PEAK_LABELS[state.peakMode];
  showToast(`Peak Mode: ${state.peakMode.toUpperCase()}`);
};
document.getElementById('setAutoMix').onchange = (e) => {
  state.autoMixEnabled = e.target.checked;
};
document.getElementById('btnLayoutNext').onclick = () => {
  const idx = PRESENTATION_LAYOUTS.indexOf(state.layoutMode);
  state.layoutMode = PRESENTATION_LAYOUTS[(idx + 1) % PRESENTATION_LAYOUTS.length];
  document.getElementById('btnLayoutNext').textContent = `Layout: ${state.layoutMode}`;
  showToast(`Slide Layout: ${state.layoutMode}`);
};
document.getElementById('setEq').onchange = (e) => {
  state.eqEnabled = e.target.checked;
};
document.getElementById('setDance').onchange = (e) => {
  state.danceEnabled = e.target.checked;
  document.getElementById('danceCard').classList.toggle('hidden', !state.danceEnabled);
  document.getElementById('btnDanceToggle').textContent = `Dance: ${state.danceEnabled ? 'ON' : 'OFF'}`;
};
document.getElementById('btnDanceToggle').onclick = () => {
  state.danceEnabled = !state.danceEnabled;
  document.getElementById('setDance').checked = state.danceEnabled;
  document.getElementById('danceCard').classList.toggle('hidden', !state.danceEnabled);
  document.getElementById('btnDanceToggle').textContent = `Dance: ${state.danceEnabled ? 'ON' : 'OFF'}`;
};
document.getElementById('setOutroSkip').onchange = (e) => {
  state.outroSkipSec = Number(e.target.value);
};
document.getElementById('setFadeSec').onchange = (e) => {
  state.fadeDurationSec = Number(e.target.value);
};
document.getElementById('setFxStyle').onchange = (e) => {
  state.fxStyle = e.target.value;
};

let toastTimer = null;
function showToast(msg) {
  const el = document.getElementById('toastBanner');
  if (!el) return;
  el.textContent = msg;
  el.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.add('hidden'), 2200);
}

document.getElementById('btnAddCustomYt').onclick = () => {
  const raw = document.getElementById('customYtInput').value.trim();
  if (!raw) return;

  // Check if user pasted a standard YouTube Playlist URL (?list=PL..., skip dynamic RD radio mixes so v= plays)
  const listMatch = raw.match(/[?&]list=([a-zA-Z0-9_-]+)/);
  if (listMatch && !listMatch[1].startsWith('RD')) {
    const listId = listMatch[1];
    const p = getDeckPlayer(state.activeDeck);
    if (p && state.playersReady[state.activeDeck] && p.loadPlaylist) {
      p.loadPlaylist({ list: listId, listType: 'playlist' });
      p.setShuffle(true);
      document.getElementById('customYtInput').value = '';
      document.getElementById('settingsModal').classList.add('hidden');
      showToast('Loaded full YouTube Playlist onto active deck!');
    }
    return;
  }

  const match = raw.match(/(?:v=|youtu\.be\/|embed\/|shorts\/)([a-zA-Z0-9_-]{11})/);
  const id = match ? match[1] : (raw.length === 11 ? raw : null);
  if (!id) {
    showToast('Invalid YouTube Video or Playlist URL');
    return;
  }

  state.queue.splice(state.currentIndex + 1, 0, {
    id,
    title: 'Custom YouTube Track',
    artist: 'Added by DJ',
    lang: 'Custom',
    bpm: 125,
    energy: 8
  });
  document.getElementById('customYtInput').value = '';
  renderQueue();
  showToast('Added custom YouTube track to Up Next');
};

// Load any previously indexed songs from localStorage into TRACK_CATALOG
const INDEXED_KEY = 'nye_dj_indexed_catalog';
function loadIndexedCatalog() {
  try {
    const saved = JSON.parse(localStorage.getItem(INDEXED_KEY) || '[]');
    if (Array.isArray(saved) && saved.length > 0) {
      const existing = new Set(TRACK_CATALOG.map((t) => t.id));
      saved.forEach((t) => {
        if (!existing.has(t.id)) {
          TRACK_CATALOG.push(t);
          existing.add(t.id);
        }
      });
    }
  } catch (_) {}
  const badge = document.getElementById('catalogCountBadge');
  if (badge) badge.textContent = `${TRACK_CATALOG.length} songs`;
}
loadIndexedCatalog();

// Multi-Query, Multi-Page Live YouTube 1,000+ Song Indexer (YouTube Data API v3)
const REGION_CODES = {
  india: 'IN',
  india_marathi: 'IN',
  india_punjabi: 'IN',
  india_south: 'IN',
  global: 'US',
  latam: 'ES',
  europe: 'DE',
  eastasia: 'KR'
};
const INDEX_QUERIES = {
  india_fusion: ['Marathi DJ party songs', 'Bollywood party songs 2026', 'Punjabi party hits', 'Trending Hindi shorts dance', 'Marathi song shorts', 'Viral English dance hits'],
  india: ['Marathi DJ party songs', 'Bollywood party songs 2026', 'Punjabi party hits', 'South Indian dance hits', 'Hindi DJ remix', 'Trending Indian music shorts'],
  india_marathi: ['Marathi DJ party songs', 'Lavani DJ remix', 'Marathi Halgi mix', 'Ajay Atul party hits', 'Marathi dance shorts'],
  india_punjabi: ['Punjabi party hits 2026', 'Karan Aujla AP Dhillon party', 'Bhangra club remix', 'Punjabi dance shorts'],
  india_south: ['Tamil party dance hits', 'Telugu mass party songs', 'Anirudh party hits', 'South Indian dance shorts'],
  global: ['Pop party hits 2026', 'EDM festival hits', 'Dance club hits', '90s 2000s party anthems', 'Viral dance shorts'],
  latam: ['Reggaeton party hits', 'Latin pop dance', 'Salsa party classics', 'Reggaeton dance shorts'],
  europe: ['Eurodance hits', 'European club house', 'Ibiza dance mix', 'Festival EDM shorts'],
  eastasia: ['K-Pop party hits', 'J-Pop dance', 'City pop mix', 'K-Pop dance shorts']
};
const savedKey = localStorage.getItem('yt_api_key');
if (savedKey) document.getElementById('ytApiKeyInput').value = savedKey;

document.getElementById('btnFetchTrending').onclick = async () => {
  const key = document.getElementById('ytApiKeyInput').value.trim();
  if (!key) {
    showToast('Enter a YouTube Data API v3 key to index 1,000+ songs');
    return;
  }
  localStorage.setItem('yt_api_key', key);
  const region = document.getElementById('qRegion').value;
  const cc = REGION_CODES[region] || 'IN';
  const queries = INDEX_QUERIES[region] || INDEX_QUERIES.global;
  const existing = new Set(TRACK_CATALOG.map((t) => t.id));
  const newlyIndexed = [];

  showToast(`Indexing YouTube songs for ${cc}...`);

  try {
    for (const q of queries) {
      let pageToken = '';
      // Fetch up to 4 pages x 50 results per query (~200 songs per query => 1,000+ total)
      for (let page = 0; page < 4; page++) {
        const url = `https://www.googleapis.com/youtube/v3/search?part=snippet&type=video&videoCategoryId=10&videoEmbeddable=true&maxResults=50&regionCode=${cc}&q=${encodeURIComponent(q)}${pageToken ? `&pageToken=${pageToken}` : ''}&key=${encodeURIComponent(key)}`;
        const res = await fetch(url);
        const data = await res.json();
        if (!data.items || data.items.length === 0) break;

        data.items.forEach((item) => {
          const vid = item.id?.videoId;
          if (!vid || existing.has(vid)) return;
          existing.add(vid);
          const track = {
            id: vid,
            title: item.snippet.title.slice(0, 52),
            artist: item.snippet.channelTitle,
            region,
            lang: cc,
            isShort: q.includes('shorts') || /#shorts/i.test(item.snippet.title),
            trending: true,
            crowds: ['friends20s', 'family', 'genz', 'lounge30s', 'marathi_community', 'punjabi_community', 'south_community'],
            moods: ['banger', 'dance', 'desi_dhol', 'throwback', 'chill'],
            bpm: 120 + Math.floor(Math.random() * 14),
            energy: 7 + Math.floor(Math.random() * 4)
          };
          TRACK_CATALOG.push(track);
          newlyIndexed.push(track);
        });

        pageToken = data.nextPageToken;
        if (!pageToken) break;
      }
    }

    const prevSaved = JSON.parse(localStorage.getItem(INDEXED_KEY) || '[]');
    localStorage.setItem(INDEXED_KEY, JSON.stringify([...prevSaved, ...newlyIndexed]));
    document.getElementById('catalogCountBadge').textContent = `${TRACK_CATALOG.length} songs`;
    state.queue = recommendPlaylist({
      region,
      crowd: document.getElementById('qCrowd').value,
      mood: document.getElementById('qMood').value
    });
    renderQueue();
    showToast(`Catalog now has ${TRACK_CATALOG.length} embeddable YouTube songs!`);
  } catch (err) {
    showToast('YouTube indexing failed — check API key or quota');
  }
};

document.getElementById('localFileInput').onchange = (e) => {
  const file = e.target.files?.[0];
  if (!file) return;
  const url = URL.createObjectURL(file);
  const localVid = document.getElementById('localVideo');
  const p = getDeckPlayer(state.activeDeck);
  if (p && state.playersReady[state.activeDeck]) p.pauseVideo();

  localVid.src = url;
  localVid.classList.remove('hidden');
  localVid.play();
  state.isPlaying = true;
  document.getElementById('btnPlayPause').textContent = '❚❚ Pause';
  document.getElementById('nowTitle').textContent = file.name.replace(/\.[^/.]+$/, '');
  document.getElementById('nowMeta').textContent = 'Local Media File · Direct Playback';
  document.getElementById('settingsModal').classList.add('hidden');
  showToast(`Playing local file: ${file.name}`);
};

// Netflix-style Keyboard Shortcuts
document.addEventListener('keydown', (e) => {
  if (document.getElementById('playerScreen').classList.contains('hidden')) return;
  if (['INPUT', 'SELECT', 'TEXTAREA'].includes(document.activeElement?.tagName)) return;

  if (e.code === 'Space') {
    e.preventDefault();
    document.getElementById('btnPlayPause').click();
  } else if (e.key === 'f' || e.key === 'F') {
    document.getElementById('btnFullscreen').click();
  } else if (e.key === 'm' || e.key === 'M') {
    document.getElementById('btnAutoMixNow').click();
    showToast('Auto-Mixing to next track...');
  } else if (e.key === 'l' || e.key === 'L') {
    document.getElementById('btnLayoutNext').click();
  } else if (e.key === 'd' || e.key === 'D') {
    document.getElementById('btnDanceToggle').click();
  } else if (e.key === 'x' || e.key === 'X') {
    document.getElementById('btnSfxPad').click();
  } else if (e.key === 'ArrowLeft') {
    document.getElementById('btnSkipBack').click();
  } else if (e.key === 'ArrowRight') {
    const p = getDeckPlayer(state.activeDeck);
    if (p && state.playersReady[state.activeDeck] && p.getCurrentTime) {
      p.seekTo(p.getCurrentTime() + 10, true);
    }
  }
});
