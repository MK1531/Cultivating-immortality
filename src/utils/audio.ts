// Traditional Chinese Guzheng & Temple Bell Synth (Native Web Audio API)
let audioCtx: AudioContext | null = null;
let ambientTimer: number | null = null;

// Pentatonic D-major scale (宫商角徵羽: D, E, F#, A, B)
const GUZHENG_NOTES = [293.66, 329.63, 369.99, 440.0, 493.88, 587.33, 659.25, 739.99];
let noteCursor = 0;

function getCtx(): AudioContext | null {
  try {
    if (!audioCtx) {
      const AudioCtor = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtor) return null;
      audioCtx = new AudioCtor();
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  } catch {
    return null;
  }
}

function pluckGuzheng(ctx: AudioContext, freq: number, volume = 0.045, duration = 0.9, delay = 0) {
  const now = ctx.currentTime + delay;
  const master = ctx.createGain();
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(freq * 4.5, now);
  filter.frequency.exponentialRampToValueAtTime(freq * 1.4, now + duration);

  const osc1 = ctx.createOscillator();
  osc1.type = 'triangle';
  osc1.frequency.setValueAtTime(freq, now);

  const osc2 = ctx.createOscillator();
  osc2.type = 'sine';
  osc2.frequency.setValueAtTime(freq * 2, now);

  const harmGain = ctx.createGain();
  harmGain.gain.setValueAtTime(0.32, now);
  harmGain.gain.exponentialRampToValueAtTime(0.01, now + duration * 0.6);

  master.gain.setValueAtTime(0.0001, now);
  master.gain.linearRampToValueAtTime(volume, now + 0.012);
  master.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  osc1.connect(filter);
  osc2.connect(harmGain);
  harmGain.connect(filter);
  filter.connect(master);
  master.connect(ctx.destination);

  osc1.start(now);
  osc2.start(now);
  osc1.stop(now + duration + 0.05);
  osc2.stop(now + duration + 0.05);
}

function strikeTempleBell(ctx: AudioContext, baseFreq = 220, volume = 0.06, duration = 1.6) {
  const now = ctx.currentTime;
  const partials = [
    { ratio: 1, amp: 1.0, dec: 1.0 },
    { ratio: 2.0, amp: 0.45, dec: 0.7 },
    { ratio: 2.756, amp: 0.25, dec: 0.45 },
    { ratio: 4.07, amp: 0.14, dec: 0.3 },
  ];
  partials.forEach(p => {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(baseFreq * p.ratio, now);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(volume * p.amp, now + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, now + duration * p.dec);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.05);
  });
}

export type SoundKind = 'meditate' | 'breakthrough' | 'fail' | 'loot' | 'click' | 'battle' | 'chime';

export const playSound = (type: SoundKind, isMuted: boolean) => {
  if (isMuted) return;
  const ctx = getCtx();
  if (!ctx) return;
  try {
    if (type === 'meditate') {
      const note = GUZHENG_NOTES[noteCursor % 5];
      noteCursor = (noteCursor + 1) % GUZHENG_NOTES.length;
      pluckGuzheng(ctx, note, 0.038, 0.85);
    } else if (type === 'breakthrough') {
      strikeTempleBell(ctx, 220, 0.065, 1.9);
      pluckGuzheng(ctx, 440, 0.04, 1.1, 0.09);
      pluckGuzheng(ctx, 587.33, 0.04, 1.2, 0.2);
      pluckGuzheng(ctx, 739.99, 0.045, 1.4, 0.32);
    } else if (type === 'fail') {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sawtooth';
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(340, now);
      osc.frequency.setValueAtTime(146.83, now);
      osc.frequency.exponentialRampToValueAtTime(73.42, now + 0.42);
      g.gain.setValueAtTime(0.055, now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.46);
      osc.connect(filter);
      filter.connect(g);
      g.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.48);
    } else if (type === 'loot' || type === 'chime') {
      pluckGuzheng(ctx, 587.33, 0.036, 0.65, 0);
      pluckGuzheng(ctx, 739.99, 0.034, 0.78, 0.08);
    } else if (type === 'battle') {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(185, now);
      osc.frequency.exponentialRampToValueAtTime(62, now + 0.14);
      g.gain.setValueAtTime(0.065, now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.18);
      pluckGuzheng(ctx, 293.66, 0.02, 0.28, 0.02);
    } else {
      // Soft bamboo woodblock click
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(660, now);
      osc.frequency.exponentialRampToValueAtTime(420, now + 0.045);
      g.gain.setValueAtTime(0.016, now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.05);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.055);
    }
  } catch {
    // AudioContext blocked or unavailable
  }
};

export function setAmbientSound(enabled: boolean) {
  if (ambientTimer !== null) {
    window.clearInterval(ambientTimer);
    ambientTimer = null;
  }
  if (!enabled) return;
  const playDrift = () => {
    const ctx = getCtx();
    if (!ctx || ctx.state !== 'running') return;
    const f = GUZHENG_NOTES[Math.floor(Math.random() * GUZHENG_NOTES.length)];
    pluckGuzheng(ctx, f, 0.012, 2.2, 0);
    if (Math.random() < 0.45) {
      const f2 = GUZHENG_NOTES[Math.floor(Math.random() * GUZHENG_NOTES.length)];
      pluckGuzheng(ctx, f2, 0.009, 2.0, 0.42);
    }
  };
  ambientTimer = window.setInterval(playDrift, 5600);
}
