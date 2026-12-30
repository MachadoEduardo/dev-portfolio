import { clamp } from "./browser";

/** Efeitos sonoros sintetizados no navegador, sem arquivos de áudio. */

const STORAGE_KEY = "sound";
const SCALE = [
  261.6, 293.7, 329.6, 392, 440, 523.3, 587.3, 659.3, 784, 880, 1046.5, 1174.7,
  1318.5, 1568, 1760,
];

let context: AudioContext | null = null;
let output: GainNode;
let isEnabled: boolean | null = null;
const listeners = new Set<() => void>();
const lastPlayedAt = new Map<string, number>();

export function isSoundEnabled() {
  if (isEnabled === null) {
    try {
      isEnabled = localStorage.getItem(STORAGE_KEY) !== "off";
    } catch {
      isEnabled = true;
    }
  }
  return isEnabled;
}

export function subscribeToSound(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** O navegador só libera áudio depois de um gesto: chamar em clique ou tecla. */
export function unlockSound() {
  if (!isSoundEnabled()) return;
  if (!context) {
    context = new AudioContext();
    output = context.createGain();
    output.gain.value = 0.55;
    output
      .connect(context.createDynamicsCompressor())
      .connect(context.destination);
  }
  if (context.state === "suspended") void context.resume();
}

/** Devolve o contexto se o canal puder tocar agora, sem atropelar o som anterior. */
function openChannel(channel: string, minimumGap: number) {
  if (!isSoundEnabled() || context?.state !== "running") return null;
  const now = performance.now();
  if (now - (lastPlayedAt.get(channel) ?? -Infinity) < minimumGap) return null;
  lastPlayedAt.set(channel, now);
  return context;
}

function createEnvelope(
  audio: AudioContext,
  duration: number,
  volume: number,
  delay: number,
) {
  const gain = audio.createGain();
  const start = audio.currentTime + delay;
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(volume, start + 0.006);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  gain.connect(output);
  return { gain, start };
}

type ToneOptions = {
  from: number;
  to?: number;
  duration: number;
  volume: number;
  type?: OscillatorType;
  delay?: number;
};

function playTone(audio: AudioContext, options: ToneOptions) {
  const { from, to, duration, volume, type = "sine", delay = 0 } = options;
  const { gain, start } = createEnvelope(audio, duration, volume, delay);
  const oscillator = audio.createOscillator();
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(from, start);
  if (to)
    oscillator.frequency.exponentialRampToValueAtTime(to, start + duration);
  oscillator.connect(gain);
  oscillator.start(start);
  oscillator.stop(start + duration + 0.02);
}

type NoiseOptions = {
  from: number;
  to: number;
  duration: number;
  volume: number;
  resonance?: number;
  delay?: number;
};

function playNoise(audio: AudioContext, options: NoiseOptions) {
  const { from, to, duration, volume, resonance = 1, delay = 0 } = options;
  const { gain, start } = createEnvelope(audio, duration, volume, delay);
  const length = Math.ceil(audio.sampleRate * duration);
  const buffer = audio.createBuffer(1, length, audio.sampleRate);
  const samples = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) samples[i] = Math.random() * 2 - 1;

  const source = audio.createBufferSource();
  source.buffer = buffer;
  const filter = audio.createBiquadFilter();
  filter.type = "bandpass";
  filter.Q.value = resonance;
  filter.frequency.setValueAtTime(from, start);
  filter.frequency.exponentialRampToValueAtTime(to, start + duration);
  source.connect(filter).connect(gain);
  source.start(start);
}

let charge: {
  low: OscillatorNode;
  high: OscillatorNode;
  filter: BiquadFilterNode;
  gain: GainNode;
} | null = null;

export const sound = {
  key(index: number) {
    const audio = openChannel("key", 35);
    if (!audio) return;
    playTone(audio, {
      from: SCALE[index % SCALE.length],
      duration: 0.35,
      volume: 0.07,
      type: "triangle",
    });
  },
  hover(index = 0) {
    const audio = openChannel("hover", 60);
    if (audio)
      playTone(audio, { from: 520 + index * 70, duration: 0.05, volume: 0.03 });
  },
  click() {
    const audio = openChannel("click", 40);
    if (!audio) return;
    playTone(audio, { from: 900, to: 480, duration: 0.035, volume: 0.07 });
    playNoise(audio, { from: 3200, to: 1800, duration: 0.025, volume: 0.05 });
  },
  page() {
    const audio = openChannel("page", 120);
    if (!audio) return;
    playNoise(audio, {
      from: 900,
      to: 4200,
      duration: 0.26,
      volume: 0.16,
      resonance: 0.8,
    });
    playNoise(audio, {
      from: 2600,
      to: 700,
      duration: 0.16,
      volume: 0.07,
      resonance: 0.8,
      delay: 0.16,
    });
  },
  highlight(index = 0) {
    const audio = openChannel("highlight", 60);
    if (!audio) return;
    playNoise(audio, {
      from: 2200,
      to: 3800,
      duration: 0.1,
      volume: 0.06,
      resonance: 3,
    });
    playTone(audio, {
      from: SCALE[4 + index],
      duration: 0.16,
      volume: 0.045,
      delay: 0.08,
    });
  },
  stamp() {
    const audio = openChannel("stamp", 70);
    if (!audio) return;
    playTone(audio, { from: 150, to: 62, duration: 0.1, volume: 0.2 });
    playNoise(audio, { from: 1300, to: 400, duration: 0.05, volume: 0.1 });
  },
  success() {
    const audio = openChannel("success", 200);
    if (!audio) return;
    [523.3, 659.3, 784].forEach((from, i) =>
      playTone(audio, {
        from,
        duration: 0.22,
        volume: 0.055,
        type: "triangle",
        delay: i * 0.07,
      }),
    );
  },
  remove() {
    const audio = openChannel("remove", 60);
    if (audio)
      playTone(audio, {
        from: 330,
        to: 210,
        duration: 0.12,
        volume: 0.07,
        type: "triangle",
      });
  },
  bump(strength: number) {
    const audio = openChannel("bump", 45);
    if (!audio) return;
    playTone(audio, {
      from: 170 + Math.random() * 90,
      to: 90,
      duration: 0.06,
      volume: clamp(strength * 0.012, 0.008, 0.09),
      type: "triangle",
    });
  },
  tick() {
    const audio = openChannel("tick", 70);
    if (audio)
      playTone(audio, {
        from: 1500,
        duration: 0.018,
        volume: 0.022,
        type: "square",
      });
  },
  hop() {
    const audio = openChannel("hop", 120);
    if (audio)
      playTone(audio, { from: 260, to: 680, duration: 0.2, volume: 0.1 });
  },
  theme(isDark: boolean) {
    const audio = openChannel("theme", 200);
    if (!audio) return;
    playTone(audio, {
      from: isDark ? 620 : 320,
      to: isDark ? 240 : 760,
      duration: 0.22,
      volume: 0.09,
    });
  },
  fly() {
    const audio = openChannel("fly", 300);
    if (!audio) return;
    playNoise(audio, {
      from: 500,
      to: 2600,
      duration: 0.45,
      volume: 0.1,
      resonance: 1.4,
    });
    playNoise(audio, {
      from: 2400,
      to: 500,
      duration: 0.4,
      volume: 0.07,
      resonance: 1.4,
      delay: 0.4,
    });
    playTone(audio, { from: 392, to: 988, duration: 0.5, volume: 0.05 });
  },
  drop() {
    const audio = openChannel("drop", 90);
    if (audio)
      playTone(audio, {
        from: 880 + Math.random() * 300,
        to: 420,
        duration: 0.16,
        volume: 0.06,
      });
  },
  startCharge() {
    const audio = openChannel("charge", 100);
    if (!audio) return;
    this.stopCharge();
    const low = audio.createOscillator();
    const high = audio.createOscillator();
    const filter = audio.createBiquadFilter();
    const gain = audio.createGain();
    low.type = "sawtooth";
    low.frequency.value = 55;
    high.frequency.value = 110;
    filter.type = "lowpass";
    filter.frequency.value = 200;
    gain.gain.value = 0.0001;
    low.connect(filter);
    high.connect(filter);
    filter.connect(gain).connect(output);
    low.start();
    high.start();
    charge = { low, high, filter, gain };
  },
  setChargeLevel(level: number) {
    if (!charge || !context) return;
    const now = context.currentTime;
    charge.low.frequency.setTargetAtTime(55 + level * 120, now, 0.05);
    charge.high.frequency.setTargetAtTime(110 + level * 480, now, 0.05);
    charge.filter.frequency.setTargetAtTime(200 + level * 2200, now, 0.05);
    charge.gain.gain.setTargetAtTime(0.012 + level * 0.06, now, 0.05);
  },
  stopCharge() {
    if (!charge || !context) return;
    const now = context.currentTime;
    charge.gain.gain.setTargetAtTime(0.0001, now, 0.03);
    charge.low.stop(now + 0.2);
    charge.high.stop(now + 0.2);
    charge = null;
  },
  explode() {
    this.stopCharge();
    const audio = openChannel("explode", 200);
    if (!audio) return;
    playTone(audio, { from: 190, to: 32, duration: 0.95, volume: 0.5 });
    playTone(audio, {
      from: 95,
      to: 30,
      duration: 0.6,
      volume: 0.2,
      type: "square",
    });
    playNoise(audio, {
      from: 2600,
      to: 90,
      duration: 0.8,
      volume: 0.4,
      resonance: 0.5,
    });
    playNoise(audio, {
      from: 6000,
      to: 900,
      duration: 0.2,
      volume: 0.16,
      resonance: 0.7,
    });
  },
};

export function toggleSound() {
  if (isSoundEnabled()) {
    sound.click();
    sound.stopCharge();
  }
  isEnabled = !isSoundEnabled();
  try {
    localStorage.setItem(STORAGE_KEY, isEnabled ? "on" : "off");
  } catch {
    // Sem armazenamento, a escolha vale só para esta visita.
  }
  if (isEnabled) {
    unlockSound();
    // Espera o áudio acordar para confirmar que foi ligado.
    setTimeout(() => sound.success(), 60);
  }
  listeners.forEach((listener) => listener());
}
