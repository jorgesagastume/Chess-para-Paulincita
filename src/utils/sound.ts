// Synthesized Web Audio API chess sound effects (no external audio assets required)

let audioCtx: AudioContext | null = null;
let isMuted = false;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined' || isMuted) return null;
  if (!audioCtx) {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (AudioCtx) {
      audioCtx = new AudioCtx();
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function setSoundMuted(muted: boolean) {
  isMuted = muted;
}

export function getSoundMuted(): boolean {
  return isMuted;
}

function playTone(
  freq: number,
  duration: number,
  type: OscillatorType = 'sine',
  gainPeak = 0.08,
  delay = 0
) {
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);

  gain.gain.setValueAtTime(0.001, now);
  gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + duration + 0.02);
}

export function playMoveSound() {
  playTone(210, 0.075, 'triangle', 0.11);
  playTone(145, 0.055, 'sine', 0.07, 0.01);
}

export function playCaptureSound() {
  playTone(320, 0.06, 'triangle', 0.14);
  playTone(170, 0.1, 'sawtooth', 0.05, 0.015);
}

export function playCastleSound() {
  playTone(220, 0.065, 'triangle', 0.1);
  playTone(260, 0.075, 'triangle', 0.1, 0.075);
}

export function playCheckSound() {
  playTone(520, 0.1, 'sine', 0.11);
  playTone(680, 0.14, 'triangle', 0.09, 0.06);
}

export function playSuccessSound() {
  playTone(523.25, 0.12, 'sine', 0.09, 0);
  playTone(659.25, 0.12, 'sine', 0.09, 0.09);
  playTone(783.99, 0.22, 'sine', 0.11, 0.18);
}

export function playErrorSound() {
  playTone(220, 0.12, 'triangle', 0.08, 0);
  playTone(185, 0.16, 'triangle', 0.08, 0.09);
}

export function playVictorySound() {
  playTone(523.25, 0.12, 'triangle', 0.1, 0);
  playTone(659.25, 0.12, 'triangle', 0.1, 0.1);
  playTone(783.99, 0.14, 'triangle', 0.11, 0.2);
  playTone(1046.5, 0.32, 'sine', 0.12, 0.32);
}
