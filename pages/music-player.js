/* =============================================================
   music-player.js  —  SUOMSIANG Music Player
   MP3 + MP4 + WAV + OGG + FLAC + AAC
   Web Audio API visualizer · playlist · shuffle · loop
   ไม่มี inline script → ผ่าน CSP MV3
   ============================================================= */

/* ── STATE ── */
const state = {
  tracks:  [],        // { id, name, type, url, duration }
  current: -1,
  playing: false,
  shuffle: false,
  loop:    false,     // 'none' | 'one' | 'all'
  loopMode: 'none',
  volume:  0.8,
};

/* ── AUDIO ENGINE ── */
const audio   = new Audio();
audio.volume  = state.volume;
audio.preload = 'metadata';

let audioCtx, analyser, source, animFrame;

function initAudioCtx() {
  if (audioCtx) return;
  audioCtx  = new (window.AudioContext || window.webkitAudioContext)();
  analyser  = audioCtx.createAnalyser();
  analyser.fftSize = 64;
  source    = audioCtx.createMediaElementSource(audio);
  source.connect(analyser);
  analyser.connect(audioCtx.destination);
}

/* ── DOM REFS ── */
const $ = id => document.getElementById(id);
const playlistEl  = $('playlistEl');
const emptyState  = $('emptyState');
const activePlayer= $('activePlayer');
const albumArt    = $('albumArt');
const videoWrap   = $('videoWrap');
const videoEl     = $('videoEl');
const nowTitle    = $('nowTitle');
const nowSub      = $('nowSub');
const progressFill= $('progressFill');
const progressBar = $('progressBar');
const curTimeEl   = $('curTime');
const durTimeEl   = $('durTime');
const playBtn     = $('playBtn');
const playIcon    = $('playIcon');
const shuffleBtn  = $('shuffleBtn');
const prevBtn     = $('prevBtn');
const nextBtn     = $('nextBtn');
const loopBtn     = $('loopBtn');
const volSlider   = $('volSlider');
const volPct      = $('volPct');
const volIcon     = $('volIcon');
const visualizer  = $('visualizer');
const trackCount  = $('trackCount');
const dropOverlay = $('dropOverlay');
const toast       = $('toast');
const fileInput   = $('fileInput');

/* ── BUILD VISUALIZER BARS ── */
const BAR_COUNT = 24;
const bars = [];
for (let i = 0; i < BAR_COUNT; i++) {
  const b = document.createElement('div');
  b.className = 'vis-bar';
  b.style.height = '4px';
  visualizer.appendChild(b);
  bars.push(b);
}

/* ── ANIMATE VISUALIZER ── */
const dataArr = new Uint8Array(BAR_COUNT);
function drawVis() {
  if (!state.playing) {
    bars.forEach(b => b.style.height = '4px');
    return;
  }
  animFrame = requestAnimationFrame(drawVis);
  if (!analyser) {
    bars.forEach((b, i) => {
      b.style.height = (Math.sin(Date.now()/300 + i * 0.5) * 15 + 18) + 'px';
    });
    return;
  }
  analyser.getByteFrequencyData(dataArr);
  bars.forEach((b, i) => {
    const val = dataArr[i] || 0;
    b.style.height = Math.max(4, (val / 255) * 40) + 'px';
  });
}

/* ── UTILS ── */
function fmtTime(s) {
  if (!s || isNaN(s)) return '0:00';
  const m = Math.floor(s / 60);
  const sec = Math.floor(s % 60);
  return `${m}:${sec.toString().padStart(2,'0')}`;
}

function showToast(msg) {
  toast.textContent = msg;
  toast.style.display = 'block';
  clearTimeout(toast._t);
  toast._t = setTimeout(() => { toast.style.display = 'none'; }, 2500);
}

function isVideo(name) {
  return /\.(mp4|webm|mkv|mov|avi)$/i.test(name);
}

function isAudio(name) {
  return /\.(mp3|wav|ogg|flac|aac|m4a|opus)$/i.test(name);
}

/* ── ADD TRACKS ── */
function addFiles(files) {
  const newTracks = [];
  Array.from(files).forEach(file => {
    const url  = URL.createObjectURL(file);
    const name = file.name.replace(/\.[^.]+$/, '');
    const type = isVideo(file.name) ? 'video' : 'audio';
    newTracks.push({ id: Date.now() + Math.random(), name, type, url, file, duration: 0 });
  });
  state.tracks.push(...newTracks);
  renderPlaylist();
  if (state.current === -1 && newTracks.length > 0) loadTrack(state.tracks.indexOf(newTracks[0]));
  showToast(`➕ เพิ่ม ${newTracks.length} เพลง`);
}

/* ── RENDER PLAYLIST ── */
function renderPlaylist() {
  playlistEl.innerHTML = '';
  trackCount.textContent = `${state.tracks.length} เพลง`;
  state.tracks.forEach((t, i) => {
    const item = document.createElement('div');
    item.className = 'track-item' + (i === state.current ? ' active' : '');
    item.innerHTML = `
      <div class="track-num">${i + 1}</div>
      <div class="track-info">
        <div class="track-name">${escH(t.name)}</div>
        <div class="track-type">${t.type === 'video' ? '🎬 วิดีโอ' : '🎵 เพลง'}</div>
      </div>
      <div class="track-dur">${t.duration ? fmtTime(t.duration) : '--:--'}</div>`;
    item.onclick = () => loadTrack(i, true);
    playlistEl.appendChild(item);
  });
  if (state.tracks.length === 0) {
    playlistEl.innerHTML = '<div style="text-align:center;color:var(--muted);padding:30px;font-size:13px;">ยังไม่มีเพลง</div>';
  }
}

function escH(s) { return String(s||'').replace(/&/g,'&amp;').replace(/</g,'&lt;'); }

/* ── LOAD TRACK ── */
function loadTrack(index, autoPlay = false) {
  if (index < 0 || index >= state.tracks.length) return;
  state.current = index;
  const t = state.tracks[index];

  const isVid = t.type === 'video';

  /* switch player mode */
  videoWrap.classList.toggle('show', isVid);
  albumArt.style.display = isVid ? 'none' : 'flex';

  if (isVid) {
    videoEl.src = t.url;
    videoEl.volume = state.volume;
    /* sync video events */
    videoEl.ontimeupdate = () => syncProgress(videoEl);
    videoEl.onloadedmetadata = () => {
      t.duration = videoEl.duration;
      durTimeEl.textContent = fmtTime(t.duration);
      renderPlaylist();
    };
    videoEl.onended = onTrackEnd;
    audio.src = '';
    if (autoPlay || state.playing) {
      state.playing = true;
      videoEl.play().catch(() => {});
    }
  } else {
    videoEl.pause(); videoEl.src = '';
    audio.src = t.url;
    audio.onloadedmetadata = () => {
      t.duration = audio.duration;
      durTimeEl.textContent = fmtTime(t.duration);
      renderPlaylist();
    };
    audio.ontimeupdate = () => syncProgress(audio);
    audio.onended = onTrackEnd;
    if (autoPlay || state.playing) {
      state.playing = true;
      initAudioCtx();
      audioCtx?.resume();
      audio.play().catch(() => {});
    }
  }

  nowTitle.textContent = t.name;
  nowSub.textContent   = isVid ? '🎬 วิดีโอ' : '🎵 เพลง';
  albumArt.textContent = isVid ? '🎬' : '🎵';

  emptyState.style.display   = 'none';
  activePlayer.style.display = 'flex';

  updatePlayIcon();
  renderPlaylist();

  if (state.playing) {
    albumArt.classList.add('spinning');
    cancelAnimationFrame(animFrame);
    drawVis();
  }
}

function syncProgress(el) {
  const pct = el.duration ? (el.currentTime / el.duration) * 100 : 0;
  progressFill.style.width = pct + '%';
  curTimeEl.textContent    = fmtTime(el.currentTime);
  durTimeEl.textContent    = fmtTime(el.duration);
}

function onTrackEnd() {
  if (state.loopMode === 'one') {
    currentEl().currentTime = 0;
    currentEl().play();
    return;
  }
  if (state.loopMode === 'all' || state.current < state.tracks.length - 1) {
    playNext();
  } else {
    state.playing = false;
    albumArt.classList.remove('spinning');
    updatePlayIcon();
  }
}

function currentEl() {
  const t = state.tracks[state.current];
  return t?.type === 'video' ? videoEl : audio;
}

/* ── PLAY / PAUSE ── */
function togglePlay() {
  if (state.current === -1 && state.tracks.length > 0) { loadTrack(0, true); return; }
  if (state.current === -1) return;
  const el = currentEl();
  if (state.playing) {
    el.pause();
    state.playing = false;
    albumArt.classList.remove('spinning');
    cancelAnimationFrame(animFrame);
    bars.forEach(b => b.style.height = '4px');
  } else {
    if (el === audio) { initAudioCtx(); audioCtx?.resume(); }
    el.play().catch(() => {});
    state.playing = true;
    albumArt.classList.add('spinning');
    drawVis();
  }
  updatePlayIcon();
}

function updatePlayIcon() {
  playIcon.className = state.playing ? 'ti ti-player-pause-filled' : 'ti ti-player-play-filled';
}

/* ── PREV / NEXT ── */
function playPrev() {
  if (!state.tracks.length) return;
  let idx = state.current - 1;
  if (state.shuffle) idx = Math.floor(Math.random() * state.tracks.length);
  if (idx < 0) idx = state.tracks.length - 1;
  loadTrack(idx, true);
}

function playNext() {
  if (!state.tracks.length) return;
  let idx;
  if (state.shuffle) {
    idx = Math.floor(Math.random() * state.tracks.length);
  } else {
    idx = state.current + 1;
    if (idx >= state.tracks.length) idx = 0;
  }
  loadTrack(idx, true);
}

/* ── PROGRESS SEEK ── */
progressBar.addEventListener('click', e => {
  const rect = progressBar.getBoundingClientRect();
  const pct  = (e.clientX - rect.left) / rect.width;
  const el   = currentEl();
  if (el && el.duration) el.currentTime = pct * el.duration;
});

/* ── VOLUME ── */
volSlider.addEventListener('input', e => {
  const v = parseFloat(e.target.value);
  state.volume = v;
  audio.volume = v;
  videoEl.volume = v;
  volPct.textContent = Math.round(v * 100) + '%';
  volIcon.textContent = v === 0 ? '🔇' : v < 0.4 ? '🔉' : '🔊';
});

/* ── SHUFFLE ── */
shuffleBtn.addEventListener('click', () => {
  state.shuffle = !state.shuffle;
  shuffleBtn.classList.toggle('active', state.shuffle);
  showToast(state.shuffle ? '🔀 สุ่มเพลง ON' : '▶️ เล่นตามลำดับ');
});

/* ── LOOP ── */
loopBtn.addEventListener('click', () => {
  const modes = ['none','all','one'];
  const icons = ['ti-repeat','ti-repeat','ti-repeat-once'];
  const msgs  = ['▶️ ปิดวนซ้ำ','🔁 วนทั้งหมด','🔂 วนเพลงนี้'];
  const next  = (modes.indexOf(state.loopMode) + 1) % 3;
  state.loopMode = modes[next];
  loopBtn.querySelector('i').className = `ti ${icons[next]}`;
  loopBtn.classList.toggle('active', next > 0);
  showToast(msgs[next]);
});

/* ── CONTROLS ── */
playBtn.addEventListener('click', togglePlay);
prevBtn.addEventListener('click', playPrev);
nextBtn.addEventListener('click', playNext);

/* ── KEYBOARD ── */
document.addEventListener('keydown', e => {
  if (e.target.tagName === 'INPUT') return;
  if (e.code === 'Space')       { e.preventDefault(); togglePlay(); }
  if (e.code === 'ArrowRight')  currentEl() && (currentEl().currentTime += 5);
  if (e.code === 'ArrowLeft')   currentEl() && (currentEl().currentTime -= 5);
  if (e.code === 'ArrowUp')     { volSlider.value = Math.min(1, +volSlider.value + 0.1); volSlider.dispatchEvent(new Event('input')); }
  if (e.code === 'ArrowDown')   { volSlider.value = Math.max(0, +volSlider.value - 0.1); volSlider.dispatchEvent(new Event('input')); }
  if (e.code === 'KeyN')        playNext();
  if (e.code === 'KeyP')        playPrev();
});

/* ── FILE INPUT ── */
$('addBtn').addEventListener('click', () => fileInput.click());
fileInput.addEventListener('change', e => { if (e.target.files.length) addFiles(e.target.files); });

/* ── DRAG & DROP ── */
document.addEventListener('dragover', e => {
  e.preventDefault();
  dropOverlay.classList.add('show');
});
document.addEventListener('dragleave', e => {
  if (!e.relatedTarget || e.relatedTarget === document.documentElement) {
    dropOverlay.classList.remove('show');
  }
});
document.addEventListener('drop', e => {
  e.preventDefault();
  dropOverlay.classList.remove('show');
  const files = Array.from(e.dataTransfer.files).filter(f =>
    /\.(mp3|mp4|wav|ogg|flac|aac|m4a|webm|opus)$/i.test(f.name)
  );
  if (files.length) addFiles(files);
  else showToast('❌ ไม่รองรับไฟล์นี้');
});

/* ── BACK BUTTON ── */
$('backBtn').addEventListener('click', () => {
  try {
    const appUrl = chrome.runtime.getURL('pages/app.html');
    chrome.tabs.query({}, tabs => {
      const appTab = tabs.find(t => t.url && t.url.includes('app.html'));
      if (appTab) chrome.tabs.update(appTab.id, { active: true });
      else chrome.tabs.create({ url: appUrl });
    });
  } catch(_) {
    window.history.back();
  }
});

/* ── INIT ── */
renderPlaylist();
