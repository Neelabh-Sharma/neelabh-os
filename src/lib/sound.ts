import { useOS } from '../store/os';

/** Tiny synthesized UI sounds (no audio files). Silent unless the user enables sound. */
let ctx: AudioContext | null = null;

type Sfx = 'click' | 'open' | 'close' | 'notify' | 'error' | 'startup';

const SHAPES: Record<Sfx, { f: number[]; d: number; type: OscillatorType; g: number }> = {
  click: { f: [1400], d: 0.03, type: 'sine', g: 0.08 },
  open: { f: [520, 780], d: 0.09, type: 'sine', g: 0.1 },
  close: { f: [700, 460], d: 0.08, type: 'sine', g: 0.08 },
  notify: { f: [880, 1320], d: 0.14, type: 'triangle', g: 0.09 },
  error: { f: [220, 180], d: 0.14, type: 'square', g: 0.04 },
  startup: { f: [392, 523, 659, 784], d: 0.5, type: 'sine', g: 0.08 },
};

export function play(name: Sfx) {
  const { sound, volume } = useOS.getState();
  if (!sound || volume <= 0) return;
  try {
    ctx ??= new AudioContext();
    if (ctx.state === 'suspended') void ctx.resume();
    const shape = SHAPES[name];
    const t0 = ctx.currentTime;
    const step = shape.d / shape.f.length;
    shape.f.forEach((freq, i) => {
      const osc = ctx!.createOscillator();
      const gain = ctx!.createGain();
      osc.type = shape.type;
      osc.frequency.value = freq;
      const start = t0 + i * step;
      gain.gain.setValueAtTime(0, start);
      gain.gain.linearRampToValueAtTime(shape.g * volume, start + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + step + 0.08);
      osc.connect(gain).connect(ctx!.destination);
      osc.start(start);
      osc.stop(start + step + 0.1);
    });
  } catch {
    /* audio unavailable */
  }
}
