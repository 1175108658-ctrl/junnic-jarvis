'use strict';
/* ---- spoken audio forwarded from the voice service ({"type":"audio"}) ----
   The service synthesizes speech on its own machine; a client that opts in receives
   each sentence as base64 int16 PCM (24 kHz) and plays it here, in sequence, under
   the subtitles. Opt-in happens only inside the app shell (window.Capacitor) or with
   the localStorage toggle jv_audio_out=1, so a desktop HUD never asks for audio it
   would double-play through its own speakers. */
const JV_AUDIO = (() => {
  let ctx = null, nextAt = 0, newestGen = -1;
  const sources = new Set();
  function ac() {
    if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  /* an AudioContext may only start after a user gesture: arm it on the first one */
  addEventListener('pointerdown', () => { try { ac(); } catch (_) {} }, true);
  addEventListener('keydown', () => { try { ac(); } catch (_) {} }, true);
  function want() {
    try { return !!window.Capacitor || localStorage.getItem('jv_audio_out') === '1'; }
    catch (_) { return !!window.Capacitor; }
  }
  function optIn() { if (want()) liveSend({ type: 'audio_out', on: true }); }
  function flush() {
    for (const s of sources) { try { s.stop(); } catch (_) {} }
    sources.clear();
    if (ctx) nextAt = ctx.currentTime;
  }
  function push(m) {
    if (m.gen != null) {
      if (m.gen < newestGen) return;               /* stale chunk of an interrupted line */
      if (m.gen > newestGen) { newestGen = m.gen; flush(); }
    }
    let bin; try { bin = atob(m.data); } catch (_) { return; }
    const n = bin.length >> 1, pcm = new Int16Array(n);
    for (let i = 0; i < n; i++) pcm[i] = bin.charCodeAt(2 * i) | (bin.charCodeAt(2 * i + 1) << 8);
    const c = ac(), buf = c.createBuffer(1, n, m.sr || 24000), ch = buf.getChannelData(0);
    for (let i = 0; i < n; i++) ch[i] = pcm[i] / 32768;
    const src = c.createBufferSource(); src.buffer = buf; src.connect(c.destination);
    nextAt = Math.max(nextAt, c.currentTime + 0.02);
    src.start(nextAt); nextAt += buf.duration;
    sources.add(src); src.onended = () => sources.delete(src);
  }
  return { want, optIn, push, flush };
})();
window.JV_AUDIO = JV_AUDIO;

/* ---- app-shell guards (only inside Capacitor, see want()) ----
   1) The local demo brain must never answer in the app: if the live link is not up yet,
      hold the question, show a connecting note, and send it once the link opens.
   2) The device text-to-speech voice must never speak in the app: the only voice is the
      service's own, delivered as audio. speak() becomes typewriter-only. */
if (JV_AUDIO.want()) {
  try {
    speak = (text, onEnd) => {
      setState('speaking');
      typeOut('jarvis', text, 55);
      setTimeout(() => { if (state === 'speaking') setState('idle'); if (onEnd) onEnd(); }, Math.max(1500, text.length * 120));
    };
  } catch (_) {}
  try {
    const liveHandle = handle;
    handle = q => {
      q = (q || '').trim(); if (!q) return;
      if (typeof live !== 'undefined' && live && live.readyState === 1) return liveHandle(q);
      openTalk(); typeOut('you', q, 12);
      typeOut('jarvis', '正在连接贾维斯…', 20);
      let tries = 0;
      const iv = setInterval(() => {
        tries++;
        if (typeof live !== 'undefined' && live && live.readyState === 1) { clearInterval(iv); liveSend({ type: 'text', text: q }); }
        else if (tries > 8) { clearInterval(iv); typeOut('jarvis', '暂时连不上云端贾维斯，请检查网络后重试。', 20); }
      }, 1200);
    };
  } catch (_) {}
}
