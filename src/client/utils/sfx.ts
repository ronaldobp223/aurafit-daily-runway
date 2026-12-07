let audioCtx: AudioContext | null = null;
let mutedState: boolean | null = null;

export const isSfxMuted = (): boolean => {
  if (mutedState !== null) return mutedState;
  try {
    mutedState = typeof window !== 'undefined' && window.localStorage.getItem('af_muted') === '1';
  } catch {
    mutedState = false;
  }
  return mutedState;
};

export const setSfxMuted = (next: boolean): boolean => {
  mutedState = next;
  try {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem('af_muted', next ? '1' : '0');
    }
  } catch {
    // Ignore storage restrictions in sandboxed WebViews
  }
  return mutedState;
};

const getCtx = (): AudioContext | null => {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const Ctor = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (Ctor) {
      audioCtx = new Ctor();
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    void audioCtx.resume();
  }
  return audioCtx;
};

const playTone = (freq: number, duration: number, type: OscillatorType = 'sine', volume = 0.08) => {
  if (isSfxMuted()) return;
  try {
    const ctx = getCtx();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    gain.gain.setValueAtTime(volume, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + duration);
  } catch {
    // Ignore audio context blocks in restricted WebViews
  }
};

export const sfx = {
  click: () => playTone(520, 0.06, 'triangle', 0.05),
  equip: () => {
    playTone(440, 0.07, 'sine', 0.06);
    setTimeout(() => playTone(660, 0.09, 'sine', 0.06), 55);
  },
  correct: () => {
    playTone(523.25, 0.09, 'triangle', 0.08);
    setTimeout(() => playTone(659.25, 0.09, 'triangle', 0.08), 80);
    setTimeout(() => playTone(783.99, 0.14, 'triangle', 0.09), 160);
  },
  wrong: () => {
    playTone(260, 0.12, 'sawtooth', 0.06);
    setTimeout(() => playTone(195, 0.18, 'sawtooth', 0.06), 110);
  },
  fanfare: () => {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      setTimeout(() => playTone(n, 0.16, 'triangle', 0.08), idx * 95);
    });
  },
  coins: () => {
    playTone(987.77, 0.07, 'square', 0.05);
    setTimeout(() => playTone(1318.51, 0.14, 'square', 0.06), 65);
  },
  shutter: () => {
    playTone(1480, 0.04, 'square', 0.06);
    setTimeout(() => playTone(440, 0.045, 'triangle', 0.05), 40);
  },
  stamp: (passed: boolean) => {
    if (passed) {
      playTone(146.83, 0.09, 'square', 0.08);
      setTimeout(() => playTone(523.25, 0.11, 'triangle', 0.07), 55);
    } else {
      playTone(130.81, 0.12, 'sawtooth', 0.08);
      setTimeout(() => playTone(98, 0.16, 'sawtooth', 0.08), 80);
    }
  },
  rummage: () => {
    // Playful wooden hanger clack + fabric rustle arpeggio
    const freqs = [240, 310, 275, 420];
    freqs.forEach((f, idx) => {
      setTimeout(() => playTone(f, 0.05, 'triangle', 0.05), idx * 45);
    });
  },
  powerUp: () => {
    // Rising shimmer chord infused into clothes
    const notes = [440, 554.37, 659.25, 880, 1174.66];
    notes.forEach((n, idx) => {
      setTimeout(() => playTone(n, 0.12, 'sine', 0.065), idx * 48);
    });
  },
  lootReveal: () => {
    // Zelda/Stardew treasure chest pop fanfare
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.51];
    notes.forEach((n, idx) => {
      setTimeout(() => playTone(n, idx === 4 ? 0.28 : 0.11, 'triangle', 0.08), idx * 75);
    });
  },
};
