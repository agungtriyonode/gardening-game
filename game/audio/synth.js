// TASK: tiny WebAudio synth — original blips for plant / water / harvest /
// day / season / wither / deny. Silent until the first user gesture.

let audioCtx = null;
let mutedFlag = false;

function unlockAudio() {
  if (audioCtx) { if (audioCtx.state === 'suspended') audioCtx.resume(); return; }
  try { audioCtx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { audioCtx = null; }
}
function setMuted(v) { mutedFlag = v; }
function isMuted() { return mutedFlag; }

function blip(freq, dur, type, gain, slideTo) {
  if (!audioCtx || mutedFlag) return;
  const t = audioCtx.currentTime;
  const o = audioCtx.createOscillator();
  const g = audioCtx.createGain();
  o.type = type || 'sine';
  o.frequency.setValueAtTime(freq, t);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  g.gain.setValueAtTime(gain || 0.08, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(audioCtx.destination);
  o.start(t); o.stop(t + dur + 0.02);
}

function playSfx(name) {
  if (!audioCtx || mutedFlag) return;
  if (name === 'plant') { blip(300, 0.09, 'triangle', 0.09, 190); }
  else if (name === 'water') { blip(880, 0.16, 'sine', 0.05, 320); blip(660, 0.2, 'sine', 0.04, 240); }
  else if (name === 'harvest') { blip(660, 0.09, 'triangle', 0.09); setTimeout(function () { blip(990, 0.13, 'triangle', 0.09); }, 55); }
  else if (name === 'day') { blip(440, 0.12, 'sine', 0.06, 560); }
  else if (name === 'season') { blip(523, 0.14, 'triangle', 0.08); setTimeout(function () { blip(784, 0.2, 'triangle', 0.08); }, 90); }
  else if (name === 'wither') { blip(220, 0.25, 'sawtooth', 0.05, 110); }
  else if (name === 'deny') { blip(160, 0.08, 'square', 0.05); }
}
