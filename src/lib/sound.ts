// Sons sintetizados com WebAudio (sem arquivos de áudio).
import { useProgress } from '../store/progress';

let ctx: AudioContext | null = null;

function tone(freq: number, dur: number, type: OscillatorType = 'sine', gain = 0.15, delay = 0) {
  if (!useProgress.getState().settings.sound) return;
  try {
    ctx = ctx ?? new AudioContext();
    const t0 = ctx.currentTime + delay;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t0);
    g.gain.setValueAtTime(gain, t0);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g).connect(ctx.destination);
    o.start(t0);
    o.stop(t0 + dur + 0.02);
  } catch {
    /* sem áudio */
  }
}

export const sound = {
  move: () => tone(420, 0.07, 'triangle', 0.18),
  capture: () => {
    tone(260, 0.09, 'square', 0.08);
    tone(180, 0.08, 'triangle', 0.12, 0.03);
  },
  check: () => tone(760, 0.12, 'sawtooth', 0.06),
  success: () => {
    tone(523, 0.12, 'sine', 0.15);
    tone(659, 0.12, 'sine', 0.15, 0.1);
    tone(784, 0.2, 'sine', 0.15, 0.2);
  },
  fail: () => {
    tone(300, 0.15, 'sawtooth', 0.07);
    tone(220, 0.25, 'sawtooth', 0.07, 0.12);
  },
  end: () => {
    tone(392, 0.2, 'sine', 0.14);
    tone(523, 0.3, 'sine', 0.14, 0.18);
  },
};

export function playMoveSound(san: string) {
  if (san.includes('+') || san.includes('#')) sound.check();
  else if (san.includes('x')) sound.capture();
  else sound.move();
}
