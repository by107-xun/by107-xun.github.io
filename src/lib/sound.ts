let ctx: AudioContext | null = null;
let ambientActive = false;
let ambientGain: GainNode | null = null;
let ambientTimer: number | null = null;
let ambientNoiseNode: AudioBufferSourceNode | null = null;

function ensureAudio(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const AudioCtor =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtor) return null;
  if (!ctx) ctx = new AudioCtor();
  if (ctx.state === "suspended") void ctx.resume();
  return ctx;
}

/** Crisp P3R / Arknights crystalline glass-tick on hover & confirm */
export function playTacticalClick(pitch = 880): void {
  const audio = ensureAudio();
  if (!audio) return;
  const now = audio.currentTime;
  const osc = audio.createOscillator();
  const osc2 = audio.createOscillator();
  const gain = audio.createGain();
  osc.type = "triangle";
  osc.frequency.setValueAtTime(pitch, now);
  osc.frequency.exponentialRampToValueAtTime(pitch * 0.56, now + 0.048);

  osc2.type = "sine";
  osc2.frequency.setValueAtTime(pitch * 1.98, now);
  osc2.frequency.exponentialRampToValueAtTime(pitch * 1.25, now + 0.032);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(0.028, now + 0.004);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.058);

  osc.connect(gain);
  osc2.connect(gain);
  gain.connect(audio.destination);
  osc.start(now);
  osc2.start(now);
  osc.stop(now + 0.062);
  osc2.stop(now + 0.042);
}

/** P3R water-glass / diagonal blade transition whoosh-chime */
export function playShutterSlash(mode: "liquid" | "clock" | "zebra" | "snap" = "liquid"): void {
  const audio = ensureAudio();
  if (!audio) return;
  const now = audio.currentTime;
  const dur = mode === "zebra" ? 0.14 : 0.2;
  const buf = audio.createBuffer(1, Math.floor(audio.sampleRate * dur), audio.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < data.length; i++) {
    const env = Math.sin((i / data.length) * Math.PI);
    data[i] = (Math.random() * 2 - 1) * env * 0.42;
  }
  const src = audio.createBufferSource();
  src.buffer = buf;

  const filter = audio.createBiquadFilter();
  filter.type = "bandpass";
  const fStart = mode === "liquid" ? 900 : mode === "clock" ? 1600 : 2400;
  const fEnd = mode === "liquid" ? 2600 : 480;
  filter.frequency.setValueAtTime(fStart, now);
  filter.frequency.exponentialRampToValueAtTime(fEnd, now + dur);
  filter.Q.value = mode === "liquid" ? 2.2 : 1.5;

  const gain = audio.createGain();
  gain.gain.setValueAtTime(0.038, now);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);

  src.connect(filter);
  filter.connect(gain);
  gain.connect(audio.destination);
  src.start(now);

  // Subtle crystalline harmonic ping on arrival
  const ping = audio.createOscillator();
  const pingGain = audio.createGain();
  ping.type = "sine";
  ping.frequency.setValueAtTime(mode === "clock" ? 1046.5 : 1318.5, now + 0.03);
  pingGain.gain.setValueAtTime(0.0001, now + 0.03);
  pingGain.gain.linearRampToValueAtTime(0.018, now + 0.045);
  pingGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);
  ping.connect(pingGain);
  pingGain.connect(audio.destination);
  ping.start(now + 0.03);
  ping.stop(now + 0.24);
}

export function playSoftChime(freq = 587.33): void {
  playTacticalClick(freq * 1.4);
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
  osc.frequency.exponentialRampToValueAtTime(490, now + 0.25);

  filter.type = "lowpass";
  filter.frequency.setValueAtTime(1600, now);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(0.048, now + 0.03);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.27);

  osc.connect(filter);
  filter.connect(gain);
  gain.connect(audio.destination);
  osc.start(now);
  osc.stop(now + 0.29);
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
  lfoGain.gain.setValueAtTime(0.016, now);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(0.03, now + 0.08);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.42);

  lfo.connect(lfoGain);
  lfoGain.connect(gain.gain);
  osc.connect(gain);
  gain.connect(audio.destination);

  osc.start(now);
  lfo.start(now);
  osc.stop(now + 0.44);
  lfo.stop(now + 0.44);
}

const RADIO_NOTES = [220, 261.63, 329.63, 392.0, 440, 523.25];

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
      ambientGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.35);
    }
    const oldNoise = ambientNoiseNode;
    ambientNoiseNode = null;
    window.setTimeout(() => {
      try { oldNoise?.stop(); } catch { /* noop */ }
    }, 400);
    return false;
  }

  ambientActive = true;
  const master = audio.createGain();
  master.gain.setValueAtTime(0.0001, audio.currentTime);
  master.gain.exponentialRampToValueAtTime(0.085, audio.currentTime + 0.7);
  master.connect(audio.destination);
  ambientGain = master;

  const bufferSize = audio.sampleRate * 3;
  const buffer = audio.createBuffer(1, bufferSize, audio.sampleRate);
  const data = buffer.getChannelData(0);
  let b0 = 0, b1 = 0, b2 = 0;
  for (let i = 0; i < bufferSize; i++) {
    const white = Math.random() * 2 - 1;
    b0 = 0.997 * b0 + white * 0.029;
    b1 = 0.985 * b1 + white * 0.032;
    b2 = 0.950 * b2 + white * 0.048;
    data[i] = (b0 + b1 + b2 + white * 0.015) * 0.36;
  }

  const noise = audio.createBufferSource();
  noise.buffer = buffer;
  noise.loop = true;
  const filter = audio.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = 620;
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
    const freq = RADIO_NOTES[Math.floor(Math.random() * RADIO_NOTES.length)];
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, now);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(0.12, now + 0.04);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 2.2);
    osc.connect(g);
    g.connect(ambientGain);
    osc.start(now);
    osc.stop(now + 2.3);
  };

  strikeBell();
  ambientTimer = window.setInterval(strikeBell, 2900);
  return true;
}

export function isAmbientPlaying(): boolean {
  return ambientActive;
}
