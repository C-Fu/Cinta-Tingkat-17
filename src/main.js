import * as THREE from 'three';
import './styles.css';
import { SHOTS, TOTAL_DURATION, getShotAtTime, getActiveLine } from './shots.js';
import { createEnvironment } from './environment.js';
import { createCharacters } from './characters.js';
import { applyShotAtTime } from './director.js';
import { EpisodeAudio } from './audio.js';

// ── DOM References ──
const canvas = document.getElementById('scene-canvas');
const viewportFrame = document.getElementById('viewport-frame');
const startOverlay = document.getElementById('start-overlay');
const btnHeroPlay = document.getElementById('btn-hero-play');
const btnPlay = document.getElementById('btn-play');
const iconPlay = document.getElementById('icon-play');
const iconPause = document.getElementById('icon-pause');
const btnRestart = document.getElementById('btn-restart');
const btnPrev = document.getElementById('btn-prev');
const btnNext = document.getElementById('btn-next');
const btnSubtitles = document.getElementById('btn-subtitles');
const btnVoice = document.getElementById('btn-voice');
const btnAudio = document.getElementById('btn-audio');
const btnAspect = document.getElementById('btn-aspect');
const btnSpeed = document.getElementById('btn-speed');
const scrubberWrap = document.getElementById('scrubber-wrap');
const scrubberFill = document.getElementById('scrubber-fill');
const scrubberThumb = document.getElementById('scrubber-thumb');
const shotMarkersEl = document.getElementById('shot-markers');
const timeCurrentEl = document.getElementById('time-current');
const activeShotLabel = document.getElementById('active-shot-label');
const recDot = document.getElementById('rec-dot');
const cutFlash = document.getElementById('cut-flash');
const endCard = document.getElementById('end-card');

const hudShot = document.getElementById('hud-shot');
const hudLens = document.getElementById('hud-lens');
const hudTitle = document.getElementById('hud-title');
const hudDesc = document.getElementById('hud-desc');
const hudMood = document.getElementById('hud-mood');
const hudMoodDot = document.getElementById('hud-mood-dot');
const frameShotBadge = document.getElementById('frame-shot-badge');
const frameLensBadge = document.getElementById('frame-lens-badge');

const subBox = document.getElementById('subtitle-box');
const subSpeaker = document.getElementById('sub-speaker');
const subBm = document.getElementById('sub-bm');
const subEn = document.getElementById('sub-en');

// ── Three.js Renderer & Scene ──
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.08;
renderer.outputColorSpace = THREE.SRGBColorSpace;

const scene = new THREE.Scene();
scene.background = new THREE.Color('#2a2220');
scene.fog = new THREE.Fog('#5d423a', 26, 98);

const camera = new THREE.PerspectiveCamera(54, 9 / 16, 0.1, 180);

const env = createEnvironment(scene);
const chars = createCharacters(scene);
const audio = new EpisodeAudio();

// ── Build Shot Markers along Timeline ──
for (const shot of SHOTS) {
  if (shot.start === 0) continue;
  const mark = document.createElement('div');
  mark.className = 'shot-marker';
  mark.style.left = `${(shot.start / TOTAL_DURATION) * 100}%`;
  mark.title = `${shot.code} (${shot.title})`;
  shotMarkersEl.appendChild(mark);
}

// ── Player State ──
const SPEEDS = [0.5, 1, 1.5, 2];
let speedIdx = 1;
let isPlaying = false;
let currentTime = 0.0;
let lastShotId = -1;
let lastFrameTs = performance.now();
let showSubtitles = true;
let isWide = false;
let isScrubbing = false;

function formatTime(s) {
  const clamped = Math.max(0, Math.min(TOTAL_DURATION, s));
  const m = Math.floor(clamped / 60);
  const sec = Math.floor(clamped % 60);
  return `${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
}

function resizeRenderer() {
  const rect = viewportFrame.getBoundingClientRect();
  const w = Math.max(100, Math.floor(rect.width));
  const h = Math.max(100, Math.floor(rect.height));
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
}

window.addEventListener('resize', resizeRenderer);
resizeRenderer();

function updateUI(t, shot, activeLine) {
  const pct = (t / TOTAL_DURATION) * 100;
  scrubberFill.style.width = `${pct}%`;
  scrubberThumb.style.left = `${pct}%`;
  scrubberWrap.setAttribute('aria-valuenow', String(t.toFixed(1)));
  timeCurrentEl.textContent = formatTime(t);

  // Update Shot Metadata HUD on shot change
  if (shot.id !== lastShotId) {
    if (lastShotId !== -1 && isPlaying) {
      cutFlash.style.opacity = '0.26';
      setTimeout(() => { cutFlash.style.opacity = '0'; }, 90);
    }
    lastShotId = shot.id;
    hudShot.textContent = `SHOT ${String(shot.id).padStart(2, '0')} / ${SHOTS.length}`;
    hudLens.textContent = `${shot.lens} · ${shot.type}`;
    hudTitle.textContent = shot.title;
    hudDesc.textContent = shot.desc;
    hudMood.textContent = shot.mood;
    hudMoodDot.style.background = shot.moodColor;
    hudMoodDot.style.boxShadow = `0 0 8px ${shot.moodColor}`;
    frameShotBadge.textContent = `EP1 · ${shot.code}`;
    frameLensBadge.textContent = `${shot.lens} · ${shot.type}`;
    activeShotLabel.textContent = `${shot.code} · ${shot.title}`;
  }

  // Subtitles
  if (showSubtitles && activeLine) {
    subSpeaker.textContent = activeLine.speaker;
    subBm.textContent = activeLine.bm;
    subEn.textContent = activeLine.en;
  } else {
    subSpeaker.textContent = '';
    subBm.textContent = '';
    subEn.textContent = '';
  }

  // Cliffhanger End Title Card fade-in (58.0s -> 60.0s)
  if (t >= 58.0) {
    const endAlpha = Math.min(1, (t - 58.0) / 0.65);
    endCard.style.opacity = String(endAlpha);
  } else {
    endCard.style.opacity = '0';
  }
}

function renderAt(t) {
  currentTime = Math.max(0, Math.min(TOTAL_DURATION, t));
  const shot = applyShotAtTime(currentTime, env, chars, camera, camera.aspect);
  const activeLine = getActiveLine(currentTime);
  audio.update(currentTime, isPlaying, activeLine);
  updateUI(currentTime, shot, activeLine);
  renderer.render(scene, camera);
}

function setPlaying(play) {
  isPlaying = play;
  if (play) {
    audio.ensureContext();
    startOverlay.classList.add('hidden');
    if (currentTime >= TOTAL_DURATION - 0.05) {
      currentTime = 0;
      audio.resetTriggers(0);
    }
  }
  iconPlay.style.display = play ? 'none' : 'block';
  iconPause.style.display = play ? 'block' : 'none';
  recDot.classList.toggle('playing', play);
}

function seekTo(t) {
  const clamped = Math.max(0, Math.min(TOTAL_DURATION, t));
  audio.resetTriggers(clamped);
  startOverlay.classList.add('hidden');
  renderAt(clamped);
}

// ── Controls Wiring ──
btnHeroPlay.addEventListener('click', () => setPlaying(true));
btnPlay.addEventListener('click', () => setPlaying(!isPlaying));
btnRestart.addEventListener('click', () => {
  seekTo(0);
  setPlaying(true);
});

btnPrev.addEventListener('click', () => {
  const cur = getShotAtTime(currentTime);
  const idx = SHOTS.findIndex((s) => s.id === cur.id);
  const target = currentTime - cur.start > 1.2 || idx === 0 ? SHOTS[idx] : SHOTS[idx - 1];
  seekTo(target.start);
});

btnNext.addEventListener('click', () => {
  const cur = getShotAtTime(currentTime);
  const idx = SHOTS.findIndex((s) => s.id === cur.id);
  if (idx < SHOTS.length - 1) {
    seekTo(SHOTS[idx + 1].start);
  } else {
    seekTo(TOTAL_DURATION);
  }
});

btnSubtitles.addEventListener('click', () => {
  showSubtitles = !showSubtitles;
  btnSubtitles.classList.toggle('active', showSubtitles);
  subBox.classList.toggle('hidden', !showSubtitles);
});

btnVoice.addEventListener('click', () => {
  const next = !audio.voiceEnabled;
  audio.ensureContext();
  audio.setVoiceEnabled(next);
  btnVoice.classList.toggle('active', next);
});

btnAudio.addEventListener('click', () => {
  const next = !audio.enabled;
  audio.ensureContext();
  audio.setEnabled(next);
  btnAudio.classList.toggle('active', next);
});

btnAspect.addEventListener('click', () => {
  isWide = !isWide;
  viewportFrame.classList.toggle('aspect-9-16', !isWide);
  viewportFrame.classList.toggle('aspect-16-9', isWide);
  btnAspect.textContent = isWide ? '16:9' : '9:16';
  btnAspect.classList.toggle('active', isWide);
  setTimeout(() => {
    resizeRenderer();
    renderAt(currentTime);
  }, 60);
  setTimeout(() => {
    resizeRenderer();
    renderAt(currentTime);
  }, 380);
});

btnSpeed.addEventListener('click', () => {
  speedIdx = (speedIdx + 1) % SPEEDS.length;
  btnSpeed.textContent = `${SPEEDS[speedIdx]}×`;
});

// Scrubber pointer drag
function scrubFromClientX(clientX) {
  const rect = scrubberWrap.getBoundingClientRect();
  const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
  seekTo(ratio * TOTAL_DURATION);
}

scrubberWrap.addEventListener('pointerdown', (e) => {
  isScrubbing = true;
  scrubberWrap.setPointerCapture(e.pointerId);
  scrubFromClientX(e.clientX);
});
scrubberWrap.addEventListener('pointermove', (e) => {
  if (isScrubbing) scrubFromClientX(e.clientX);
});
scrubberWrap.addEventListener('pointerup', () => {
  isScrubbing = false;
});

// Keyboard shortcuts
window.addEventListener('keydown', (e) => {
  if (e.code === 'Space') {
    e.preventDefault();
    setPlaying(!isPlaying);
  } else if (e.code === 'ArrowRight') {
    seekTo(currentTime + 2.0);
  } else if (e.code === 'ArrowLeft') {
    seekTo(currentTime - 2.0);
  } else if (e.key.toLowerCase() === 'r') {
    seekTo(0);
    setPlaying(true);
  } else if (e.key.toLowerCase() === 'm') {
    btnAudio.click();
  } else if (e.key.toLowerCase() === 's') {
    btnSubtitles.click();
  }
});

// Main Animation Loop
function animate(now) {
  requestAnimationFrame(animate);
  const dt = Math.min(0.1, (now - lastFrameTs) / 1000);
  lastFrameTs = now;

  if (isPlaying && !isScrubbing) {
    currentTime += dt * SPEEDS[speedIdx];
    if (currentTime >= TOTAL_DURATION) {
      currentTime = TOTAL_DURATION;
      setPlaying(false);
    }
    renderAt(currentTime);
  }
}

// Debug helper for deterministic automated screenshot verification
window.__CINTA_DEBUG__ = {
  seek(t) {
    setPlaying(false);
    seekTo(t);
  },
  getState() {
    const shot = getShotAtTime(currentTime);
    return { currentTime, shotId: shot.id, code: shot.code, title: shot.title, isWide };
  },
  toggleAspect() {
    btnAspect.click();
  },
};

// Initial frame render (golden hour Shot 01 preview)
renderAt(0.2);
requestAnimationFrame(animate);
