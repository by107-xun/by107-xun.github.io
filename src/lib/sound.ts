let ctx: AudioContext | null = null;
let ambientActive = false;
let ambientGain: GainNode | null = null;
let ambientTimer: number | null = null;
let ambientNoiseNode: AudioBufferSourceNode | null = null;

function ensureAudio(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const AudioCtor = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtor) return null;
  if (!ctx) ctx = new AudioCtor();
  if (ctx.state === "suspended") void ctx.resume();
  return ctx;
}

export function playSoftChime(freq = 587.33): void {
  const audio = ensureAudio();
  if (!audio) return;
  const now = audio.currentTime;
  const osc = audio.createOscillator();
  const gain = audio.createGain();
  osc.type = "sine";
  osc.frequency.setValueAtTime(freq, now);
  osc.frequency.exponentialRampToValueAtTime(freq * 1.015, now + 0.22);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(0.045, now + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.32);
  osc.connect(gain);
  gain.connect(audio.destination);
  osc.start(now);
  osc.stop(now + 0.34);
}

export function playCatMeow(): void {
  const audio = ensureAudio();
  if (!audio) return;
  const now = audio.currentTime;
  const osc = audio.createOscillator();
  const filter = audio.createBiquadFilter();
  const gain = audio.createGain();

  osc.type = "triangle";
  osc.frequency.setValueAtTime(520, now);
  osc.frequency.exponentialRampToValueAtTime(760, now + 0.09);
  osc.frequency.exponentialRampToValueAtTime(490, now + 0.26);

  filter.type = "lowpass";
  filter.frequency.setValueAtTime(1600, now);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(0.05, now + 0.03);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.28);

  osc.connect(filter);
  filter.connect(gain);
  gain.connect(audio.destination);
  osc.start(now);
  osc.stop(now + 0.3);
}

export function playCatPurr(): void {
  const audio = ensureAudio();
  if (!audio) return;
  const now = audio.currentTime;
  const osc = audio.createOscillator();
  const lfo = audio.createOscillator();
  const lfoGain = audio.createGain();
  const gain = audio.createGain();

  osc.type = "sine";
  osc.frequency.setValueAtTime(84, now);
  lfo.type = "sine";
  lfo.frequency.setValueAtTime(24, now);
  lfoGain.gain.setValueAtTime(0.018, now);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(0.032, now + 0.08);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.45);

  lfo.connect(lfoGain);
  lfoGain.connect(gain.gain);
  osc.connect(gain);
  gain.connect(audio.destination);

  osc.start(now);
  lfo.start(now);
  osc.stop(now + 0.46);
  lfo.stop(now + 0.46);
}

const LOFI_NOTES = [261.63, 329.63, 392.0, 493.88, 523.25, 587.33, 659.25];

export function toggleAmbientSoundscape(): boolean {
  const audio = ensureAudio();
  if (!audio) return false;

  if (ambientActive) {
    ambientActive = false;
    if (ambientTimer !== null) {
      window.clearInterval(ambientTimer);
      ambientTimer = null;
    }
    if (ambientGain) {
      const now = audio.currentTime;
      ambientGain.gain.cancelScheduledValues(now);
      ambientGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.4);
    }
    const oldNoise = ambientNoiseNode;
    ambientNoiseNode = null;
    window.setTimeout(() => {
      try { oldNoise?.stop(); } catch { /* noop */ }
    }, 450);
    return false;
  }

  ambientActive = true;
  const master = audio.createGain();
  master.gain.setValueAtTime(0.0001, audio.currentTime);
  master.gain.exponentialRampToValueAtTime(0.09, audio.currentTime + 0.8);
  master.connect(audio.destination);
  ambientGain = master;

  // Gentle midnight rain pink-ish noise
  const bufferSize = audio.sampleRate * 3;
  const buffer = audio.createBuffer(1, bufferSize, audio.sampleRate);
  const data = buffer.getChannelData(0);
  let b0 = 0, b1 = 0, b2 = 0;
  for (let i = 0; i < bufferSize; i++) {
    const white = Math.random() * 2 - 1;
    b0 = 0.997 * b0 + white * 0.029;
    b1 = 0.985 * b1 + white * 0.032;
    b2 = 0.950 * b2 + white * 0.048;
    data[i] = (b0 + b1 + b2 + white * 0.015) * 0.38;
  }

  const noise = audio.createBufferSource();
  noise.buffer = buffer;
  noise.loop = true;
  const filter = audio.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = 640;
  const rainGain = audio.createGain();
  rainGain.gain.value = 0.34;
  noise.connect(filter);
  filter.connect(rainGain);
  rainGain.connect(master);
  noise.start();
  ambientNoiseNode = noise;

  const strikeBell = () => {
    if (!ambientActive || !ctx || !ambientGain) return;
    const now = ctx.currentTime;
    const freq = LOFI_NOTES[Math.floor(Math.random() * LOFI_NOTES.length)];
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, now);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(0.14, now + 0.05);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 2.4);
    osc.connect(g);
    g.connect(ambientGain);
    osc.start(now);
    osc.stop(now + 2.5);
  };

  strikeBell();
  ambientTimer = window.setInterval(strikeBell, 2800);
  return true;
}

export function isAmbientPlaying(): boolean {
  return ambientActive;
}
