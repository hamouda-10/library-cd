// Web Audio API procedural vinyl synth:
// - Soft vinyl crackle (sparse clicks in filtered noise)
// - Quiet 3-note triangle pad
// - Gentle plucked sine arpeggio on a 6-note scale
// Root note, note order, and tempo are deterministically derived from shelfIndex.
// Volume fades in over 1.2s and out over 0.25s.

const SCALE_INTERVALS = [0, 2, 4, 7, 9, 12];
const MINOR_INTERVALS = [0, 2, 3, 7, 10, 12];

function midiToFreq(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

class VinylAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private activeNodes: AudioNode[] = [];
  private arpTimer: number | null = null;
  private currentSeed: number | null = null;
  private isPlaying = false;

  private ensureContext(): AudioContext {
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  public start(seedIndex: number): void {
    this.stop(true);

    const ctx = this.ensureContext();
    const now = ctx.currentTime;

    const master = ctx.createGain();
    master.gain.setValueAtTime(0.0001, now);
    master.gain.linearRampToValueAtTime(0.28, now + 1.2);
    master.connect(ctx.destination);

    this.masterGain = master;
    this.currentSeed = seedIndex;
    this.isPlaying = true;
    this.activeNodes = [master];

    // 1. Soft vinyl crackle
    const bufferSize = ctx.sampleRate * 3;
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      let sample = (Math.random() * 2 - 1) * 0.014;
      const r = Math.random();
      if (r > 0.99935) {
        sample += (Math.random() * 2 - 1) * 0.42;
      } else if (r < 0.00045) {
        sample += (Math.random() * 2 - 1) * 0.18;
      }
      data[i] = sample;
    }

    const noiseSrc = ctx.createBufferSource();
    noiseSrc.buffer = noiseBuffer;
    noiseSrc.loop = true;

    const crackleFilter = ctx.createBiquadFilter();
    crackleFilter.type = 'bandpass';
    crackleFilter.frequency.setValueAtTime(2400, now);
    crackleFilter.Q.setValueAtTime(0.85, now);

    const crackleGain = ctx.createGain();
    crackleGain.gain.setValueAtTime(0.24, now);

    noiseSrc.connect(crackleFilter);
    crackleFilter.connect(crackleGain);
    crackleGain.connect(master);
    noiseSrc.start(now);
    this.activeNodes.push(noiseSrc, crackleFilter, crackleGain);

    // 2. Deterministic musical parameters from shelf index
    const rootMidi = 48 + ((seedIndex * 7) % 12);
    const useMinor = seedIndex % 3 === 1;
    const intervals = useMinor ? MINOR_INTERVALS : SCALE_INTERVALS;
    const tempoBpm = 68 + ((seedIndex * 11) % 34);
    const stepMs = Math.round((60 / tempoBpm) * 500);

    // 3. Quiet 3-note triangle pad
    const padFilter = ctx.createBiquadFilter();
    padFilter.type = 'lowpass';
    padFilter.frequency.setValueAtTime(760, now);

    const padGain = ctx.createGain();
    padGain.gain.setValueAtTime(0.11, now);
    padFilter.connect(padGain);
    padGain.connect(master);
    this.activeNodes.push(padFilter, padGain);

    const chordDegrees = [0, 2, 3];
    chordDegrees.forEach((deg, idx) => {
      const osc = ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(midiToFreq(rootMidi + intervals[deg]), now);
      osc.detune.setValueAtTime((idx - 1) * 4.5, now);
      osc.connect(padFilter);
      osc.start(now);
      this.activeNodes.push(osc);
    });

    // 4. Gentle plucked sine arpeggio on a 6-note scale
    const order: number[] = [];
    for (let i = 0; i < 6; i++) {
      order.push((i * ((seedIndex % 4) + 1) + seedIndex) % 6);
    }

    let step = 0;
    const triggerPluck = () => {
      if (!this.isPlaying || !this.ctx || !this.masterGain) return;
      const t = this.ctx.currentTime;
      const degIdx = order[step % order.length];
      const octaveShift = step % 8 === 6 ? 12 : 0;
      const noteMidi = rootMidi + 12 + intervals[degIdx] + octaveShift;

      const osc = this.ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(midiToFreq(noteMidi), t);

      const env = this.ctx.createGain();
      env.gain.setValueAtTime(0.0001, t);
      env.gain.linearRampToValueAtTime(0.19, t + 0.018);
      env.gain.exponentialRampToValueAtTime(0.0008, t + Math.max(0.55, (stepMs / 1000) * 1.9));

      osc.connect(env);
      env.connect(this.masterGain);

      osc.start(t);
      osc.stop(t + Math.max(0.6, (stepMs / 1000) * 2));
      step++;
    };

    triggerPluck();
    this.arpTimer = window.setInterval(triggerPluck, stepMs);
  }

  public stop(immediate = false): void {
    this.isPlaying = false;
    this.currentSeed = null;

    if (this.arpTimer !== null) {
      clearInterval(this.arpTimer);
      this.arpTimer = null;
    }

    const master = this.masterGain;
    const nodes = this.activeNodes;
    const ctx = this.ctx;

    this.masterGain = null;
    this.activeNodes = [];

    if (!master || !ctx) return;

    const now = ctx.currentTime;
    const fadeSec = immediate ? 0.04 : 0.25;

    try {
      master.gain.cancelScheduledValues(now);
      master.gain.setValueAtTime(Math.max(0.0001, master.gain.value), now);
      master.gain.linearRampToValueAtTime(0.0001, now + fadeSec);
    } catch {
      // Ignore audio state errors on teardown
    }

    window.setTimeout(() => {
      nodes.forEach((n) => {
        try {
          if ('stop' in n && typeof (n as OscillatorNode).stop === 'function') {
            (n as OscillatorNode).stop();
          }
          n.disconnect();
        } catch {
          // Already stopped
        }
      });
    }, Math.round(fadeSec * 1000) + 40);
  }

  public getActiveSeed(): number | null {
    return this.isPlaying ? this.currentSeed : null;
  }
}

export const vinylAudio = new VinylAudioEngine();
