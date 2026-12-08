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
  balatroTrigger: (stepIndex: number, kind: 'chips' | 'mult' | 'xmult' | 'coins') => {
    // Semitone pitch escalation (+1.45 semitones per consecutive trigger in the chain!)
    const pitch = Math.pow(2, Math.min(18, stepIndex * 1.45) / 12);
    if (kind === 'chips') {
      playTone(1180 * pitch, 0.026, 'square', 0.045);
      setTimeout(() => playTone(440 * pitch, 0.095, 'triangle', 0.075), 16);
    } else if (kind === 'mult') {
      playTone(349.23 * pitch, 0.11, 'triangle', 0.08);
      setTimeout(() => playTone(523.25 * pitch, 0.1, 'sine', 0.07), 24);
    } else if (kind === 'xmult') {
      // Exponential X-Mult overclock power chord
      playTone(392 * pitch, 0.14, 'sawtooth', 0.065);
      setTimeout(() => playTone(587.33 * pitch, 0.14, 'triangle', 0.085), 22);
      setTimeout(() => playTone(783.99 * pitch, 0.16, 'triangle', 0.08), 48);
    } else {
      playTone(987.77 * pitch, 0.055, 'square', 0.05);
      setTimeout(() => playTone(1318.51 * pitch, 0.1, 'square', 0.06), 42);
    }
  },
  balatroSlam: (overdrive: boolean) => {
    // Heavy table thump + rapid cash-register ticks + blazing overdrive chord
    playTone(116.54, 0.14, 'square', 0.085);
    playTone(233.08, 0.11, 'triangle', 0.08);
    [0, 38, 76, 114].forEach((ms, i) => {
      setTimeout(() => playTone(740 + i * 135, 0.045, 'square', 0.045), ms);
    });
    if (overdrive) {
      const blaze = [523.25, 659.25, 783.99, 987.77, 1174.66];
      blaze.forEach((n, idx) => {
        setTimeout(() => playTone(n, 0.18, 'triangle', 0.075), 90 + idx * 45);
      });
    }
  },
  streakBreak: () => {
    playTone(311.13, 0.11, 'sawtooth', 0.07);
    setTimeout(() => playTone(220, 0.13, 'sawtooth', 0.07), 85);
    setTimeout(() => playTone(146.83, 0.2, 'sawtooth', 0.065), 170);
  },
  garmentForge: (toLevel: number) => {
    // Crisp crystal-anvil strike + ascending mythic shimmer tailored to Lv.2 / Lv.3 / Lv.4
    const root = toLevel >= 4 ? 659.25 : toLevel === 3 ? 587.33 : 523.25;
    playTone(1760, 0.03, 'square', 0.055);
    setTimeout(() => playTone(root, 0.11, 'triangle', 0.08), 18);
    setTimeout(() => playTone(root * 1.25, 0.11, 'triangle', 0.08), 62);
    setTimeout(() => playTone(root * 1.5, 0.16, 'sine', 0.085), 108);
  },
  talkBlip: (baseHz = 420, charCode = 65, robotic = false) => {
    // Undertale / Ace Attorney rhythmic character speech blip synced to typewriter cadence!
    const jitter = ((charCode * 17) % 11) - 5;
    const freq = Math.max(150, baseHz + jitter * 7);
    playTone(freq, robotic ? 0.032 : 0.038, robotic ? 'square' : 'triangle', 0.034);
  },
  chestDrumroll: () => {
    // Escalating pixel lock-rumble drumroll building suspense right before chest explosion!
    const steps = [196, 220, 246.94, 277.18, 311.13, 349.23, 392, 466.16, 554.37];
    steps.forEach((hz, idx) => {
      setTimeout(() => {
        playTone(hz, 0.048, idx % 2 === 0 ? 'square' : 'triangle', 0.055 + idx * 0.003);
      }, idx * 66);
    });
  },
  chestCreakOpen: () => {
    // Wooden latch click + golden harp arpeggio
    playTone(220, 0.06, 'square', 0.065);
    setTimeout(() => playTone(330, 0.07, 'triangle', 0.07), 55);
    [523.25, 659.25, 783.99, 1046.5, 1318.51, 1567.98].forEach((n, idx) => {
      setTimeout(() => playTone(n, 0.16, 'triangle', 0.075), 120 + idx * 55);
    });
  },
};
