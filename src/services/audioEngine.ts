import { useEffect, useState, useSyncExternalStore } from 'react';

export type SfxKind =
  | 'reveal'
  | 'golden-pass'
  | 'vote-tick'
  | 'vote-end'
  | 'victory';

export interface AudioEngineState {
  readonly activeTrackId: string | null;
  readonly isPlaying: boolean;
  readonly currentTime: number;
  readonly duration: number;
  readonly isFallbackSynth: boolean;
  readonly volume: number;
}

export interface AudioEngineControls extends AudioEngineState {
  setVolume: (volume: number) => void;
  playTrack: (trackId: string, src: string, songIndex?: number) => void;
  pause: () => void;
  toggleTrack: (trackId: string, src: string, songIndex?: number) => void;
  seek: (ratio: number) => void;
  stop: () => void;
  playSfx: (kind: SfxKind) => void;
}

interface SynthPattern {
  readonly stepSeconds: number;
  readonly melodyMidi: readonly number[];
  readonly bassMidi: readonly number[];
  readonly bellWave: OscillatorType;
}

const VOLUME_STORAGE_KEY = 'ot-navidad:audio-volume';
const DEFAULT_VOLUME = 0.7;
const SYNTH_DURATION_SECONDS = 18;
const SYNTH_TICK_MS = 60;
const SYNTH_LOOKAHEAD_SECONDS = 0.2;

/**
 * 16 distinct festive holiday melody & chord patterns so each song slot
 * has its own recognizable Christmas preview when an MP3 is not yet placed.
 */
const CHRISTMAS_PATTERNS: readonly SynthPattern[] = [
  // #01 Classic C Major Carol
  { stepSeconds: 0.34, melodyMidi: [72, 76, 79, 84, 79, 76, 74, 79, 77, 74, 72, 76, 79, 81, 79, 72], bassMidi: [48, 55, 53, 55], bellWave: 'triangle' },
  // #02 Warm F Major Snowfall
  { stepSeconds: 0.36, melodyMidi: [69, 72, 77, 81, 79, 77, 74, 77, 76, 72, 69, 72, 74, 79, 77, 72], bassMidi: [53, 50, 58, 60], bellWave: 'sine' },
  // #03 Bright G Major Sleigh Bells
  { stepSeconds: 0.30, melodyMidi: [71, 71, 71, 71, 71, 71, 71, 74, 67, 69, 71, 74, 76, 74, 71, 67], bassMidi: [55, 55, 60, 50], bellWave: 'triangle' },
  // #04 Starlight D Major Waltz
  { stepSeconds: 0.38, melodyMidi: [74, 78, 81, 86, 83, 81, 78, 76, 74, 78, 79, 83, 81, 78, 76, 74], bassMidi: [50, 57, 55, 57], bellWave: 'sine' },
  // #05 Frosted Bb Major Music Box
  { stepSeconds: 0.33, melodyMidi: [70, 74, 77, 82, 81, 77, 75, 79, 77, 74, 70, 74, 75, 77, 74, 70], bassMidi: [46, 53, 51, 53], bellWave: 'triangle' },
  // #06 Cozy Eb Major Fireplace
  { stepSeconds: 0.37, melodyMidi: [75, 79, 82, 87, 84, 82, 79, 77, 75, 79, 80, 84, 82, 79, 77, 75], bassMidi: [51, 48, 56, 58], bellWave: 'sine' },
  // #07 Festive A Major Chimes
  { stepSeconds: 0.32, melodyMidi: [69, 73, 76, 81, 79, 76, 74, 78, 76, 73, 71, 76, 81, 78, 76, 69], bassMidi: [57, 54, 50, 52], bellWave: 'triangle' },
  // #08 Velvet Ab Major Lullaby
  { stepSeconds: 0.40, melodyMidi: [68, 72, 75, 80, 79, 75, 73, 77, 75, 72, 70, 75, 77, 80, 79, 75], bassMidi: [56, 53, 49, 51], bellWave: 'sine' },
  // #09 Swingin' C Major Gala
  { stepSeconds: 0.29, melodyMidi: [76, 79, 84, 83, 79, 76, 77, 81, 79, 74, 76, 79, 83, 84, 79, 72], bassMidi: [48, 57, 53, 55], bellWave: 'triangle' },
  // #10 Crimson E Major Joy
  { stepSeconds: 0.34, melodyMidi: [76, 80, 83, 88, 85, 83, 80, 78, 76, 80, 81, 85, 83, 80, 78, 76], bassMidi: [52, 49, 57, 59], bellWave: 'sine' },
  // #11 Polar G Major Crystal
  { stepSeconds: 0.35, melodyMidi: [79, 74, 71, 74, 79, 83, 81, 78, 76, 79, 74, 71, 72, 76, 74, 67], bassMidi: [55, 52, 48, 50], bellWave: 'triangle' },
  // #12 Champagne F Major Sparkle
  { stepSeconds: 0.31, melodyMidi: [77, 81, 84, 86, 84, 81, 79, 77, 74, 77, 81, 79, 76, 79, 81, 77], bassMidi: [53, 57, 58, 60], bellWave: 'sine' },
  // #13 Pine Wreath D Major Folk
  { stepSeconds: 0.33, melodyMidi: [74, 76, 78, 81, 79, 78, 76, 74, 71, 74, 78, 76, 74, 73, 74, 81], bassMidi: [50, 55, 57, 50], bellWave: 'triangle' },
  // #14 Midnight Lantern C Major
  { stepSeconds: 0.39, melodyMidi: [72, 74, 76, 79, 84, 81, 79, 76, 77, 74, 72, 71, 72, 76, 79, 72], bassMidi: [48, 52, 53, 55], bellWave: 'sine' },
  // #15 Candy Cane Bb Major Bounce
  { stepSeconds: 0.28, melodyMidi: [70, 74, 77, 74, 79, 77, 75, 74, 72, 75, 79, 77, 74, 72, 70, 77], bassMidi: [46, 51, 53, 46], bellWave: 'triangle' },
  // #16 Imperial Finale G Major
  { stepSeconds: 0.32, melodyMidi: [74, 79, 83, 86, 84, 83, 81, 79, 76, 79, 83, 81, 78, 81, 86, 79], bassMidi: [55, 48, 50, 55], bellWave: 'triangle' },
];

export function clampVolume(value: number): number {
  if (!Number.isFinite(value)) return DEFAULT_VOLUME;
  return Math.min(1, Math.max(0, value));
}

export function formatAudioTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) {
    return '0:00';
  }
  const totalSeconds = Math.floor(seconds);
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

function midiToFrequency(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

function readStoredVolume(): number {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return DEFAULT_VOLUME;
    }
    const raw = window.localStorage.getItem(VOLUME_STORAGE_KEY);
    if (raw === null) return DEFAULT_VOLUME;
    const parsed = Number.parseFloat(raw);
    return Number.isFinite(parsed) ? clampVolume(parsed) : DEFAULT_VOLUME;
  } catch {
    return DEFAULT_VOLUME;
  }
}

function writeStoredVolume(volume: number): void {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(VOLUME_STORAGE_KEY, String(volume));
    }
  } catch {
    // Ignore storage errors (private mode / quota)
  }
}

type AudioContextConstructor = typeof AudioContext;

function getAudioContextConstructor(): AudioContextConstructor | null {
  if (typeof window === 'undefined') return null;
  if (typeof AudioContext !== 'undefined') return AudioContext;
  const win = window as Window & { webkitAudioContext?: AudioContextConstructor };
  return win.webkitAudioContext ?? null;
}

class GalaAudioEngine {
  private state: AudioEngineState = {
    activeTrackId: null,
    isPlaying: false,
    currentTime: 0,
    duration: 0,
    isFallbackSynth: false,
    volume: readStoredVolume(),
  };

  private readonly listeners = new Set<() => void>();
  private readonly failedSources = new Set<string>();

  private audioEl: HTMLAudioElement | null = null;
  private audioElCleanup: (() => void) | null = null;

  private audioCtx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private synthBusGain: GainNode | null = null;

  private activeSongIndex = 0;
  private playSessionId = 0;

  // Fallback synth playback state
  private synthTimer: ReturnType<typeof setInterval> | null = null;
  private synthOffsetSeconds = 0;
  private synthStartPerfSeconds = 0;
  private synthLastScheduledTrackTime = -1;

  public getState = (): AudioEngineState => {
    return this.state;
  };

  public subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  private setState(patch: Partial<AudioEngineState>): void {
    const next: AudioEngineState = { ...this.state, ...patch };
    if (
      next.activeTrackId === this.state.activeTrackId &&
      next.isPlaying === this.state.isPlaying &&
      next.currentTime === this.state.currentTime &&
      next.duration === this.state.duration &&
      next.isFallbackSynth === this.state.isFallbackSynth &&
      next.volume === this.state.volume
    ) {
      return;
    }
    this.state = next;
    for (const listener of this.listeners) {
      listener();
    }
  }

  private ensureAudioContext(): AudioContext | null {
    const Ctor = getAudioContextConstructor();
    if (!Ctor) return null;

    try {
      if (!this.audioCtx) {
        this.audioCtx = new Ctor();
        this.masterGain = this.audioCtx.createGain();
        this.masterGain.gain.value = this.state.volume;
        this.masterGain.connect(this.audioCtx.destination);
      }
      if (this.audioCtx.state === 'suspended') {
        void this.audioCtx.resume().catch(() => {
          // Ignore autoplay resume errors
        });
      }
      return this.audioCtx;
    } catch {
      return null;
    }
  }

  private resetSynthBus(ctx: AudioContext): GainNode | null {
    if (!this.masterGain) return null;
    if (this.synthBusGain) {
      const oldBus = this.synthBusGain;
      try {
        const now = ctx.currentTime;
        oldBus.gain.cancelScheduledValues(now);
        oldBus.gain.setValueAtTime(oldBus.gain.value, now);
        oldBus.gain.linearRampToValueAtTime(0, now + 0.03);
        setTimeout(() => {
          try {
            oldBus.disconnect();
          } catch {
            // Ignore already disconnected node
          }
        }, 60);
      } catch {
        // Ignore
      }
    }
    const bus = ctx.createGain();
    bus.gain.value = 1;
    bus.connect(this.masterGain);
    this.synthBusGain = bus;
    return bus;
  }

  private teardownAudioElement(): void {
    if (this.audioElCleanup) {
      this.audioElCleanup();
      this.audioElCleanup = null;
    }
    if (this.audioEl) {
      try {
        this.audioEl.pause();
        this.audioEl.removeAttribute('src');
        this.audioEl.load();
      } catch {
        // Ignore teardown errors
      }
      this.audioEl = null;
    }
  }

  private stopSynthTimerOnly(): void {
    if (this.synthTimer !== null) {
      clearInterval(this.synthTimer);
      this.synthTimer = null;
    }
    if (this.audioCtx && this.synthBusGain) {
      const oldBus = this.synthBusGain;
      this.synthBusGain = null;
      try {
        const now = this.audioCtx.currentTime;
        oldBus.gain.cancelScheduledValues(now);
        oldBus.gain.setValueAtTime(oldBus.gain.value, now);
        oldBus.gain.linearRampToValueAtTime(0, now + 0.03);
        setTimeout(() => {
          try {
            oldBus.disconnect();
          } catch {
            // Ignore
          }
        }, 60);
      } catch {
        // Ignore
      }
    }
  }

  public setVolume = (volume: number): void => {
    const clamped = clampVolume(volume);
    writeStoredVolume(clamped);

    if (this.audioEl) {
      this.audioEl.volume = clamped;
    }
    if (this.audioCtx && this.masterGain) {
      try {
        this.masterGain.gain.setTargetAtTime(clamped, this.audioCtx.currentTime, 0.02);
      } catch {
        this.masterGain.gain.value = clamped;
      }
    }

    this.setState({ volume: clamped });
  };

  public playTrack = (trackId: string, src: string, songIndex = 0): void => {
    // Resume if same track is paused
    if (this.state.activeTrackId === trackId && !this.state.isPlaying) {
      if (this.state.isFallbackSynth) {
        const resumeAt =
          this.state.currentTime >= SYNTH_DURATION_SECONDS ? 0 : this.state.currentTime;
        this.startFallbackSynth(trackId, this.activeSongIndex, resumeAt);
        return;
      }
      if (this.audioEl) {
        this.audioEl.volume = this.state.volume;
        const session = ++this.playSessionId;
        this.setState({ isPlaying: true });
        void this.audioEl.play().catch((err: unknown) => {
          if (session !== this.playSessionId) return;
          this.handleAudioPlayRejection(err, trackId, src, songIndex);
        });
        return;
      }
    }

    // Switching to a new track or restarting
    const session = ++this.playSessionId;
    this.stopSynthTimerOnly();
    this.teardownAudioElement();

    this.activeSongIndex = Math.max(0, Math.floor(songIndex));

    // Non-browser environment (SSR / Node tests): update state safely
    if (typeof window === 'undefined' || typeof Audio === 'undefined') {
      this.setState({
        activeTrackId: trackId,
        isPlaying: true,
        currentTime: 0,
        duration: SYNTH_DURATION_SECONDS,
        isFallbackSynth: true,
      });
      return;
    }

    // If source is empty or previously failed, jump straight to festive synth preview
    if (!src || this.failedSources.has(src)) {
      this.startFallbackSynth(trackId, this.activeSongIndex, 0);
      return;
    }

    const audio = new Audio();
    audio.preload = 'metadata';
    audio.volume = this.state.volume;
    audio.src = src;
    this.audioEl = audio;

    const onLoadedMetadata = (): void => {
      if (session !== this.playSessionId) return;
      const dur = Number.isFinite(audio.duration) ? audio.duration : 0;
      if (dur > 0) {
        rememberTrackDuration(src, dur);
      }
      this.setState({ duration: dur });
    };

    const onTimeUpdate = (): void => {
      if (session !== this.playSessionId) return;
      const dur = Number.isFinite(audio.duration) ? audio.duration : this.state.duration;
      this.setState({
        currentTime: audio.currentTime,
        duration: dur,
      });
    };

    const onEnded = (): void => {
      if (session !== this.playSessionId) return;
      this.setState({
        isPlaying: false,
        currentTime: 0,
      });
    };

    const onError = (): void => {
      if (session !== this.playSessionId) return;
      this.failedSources.add(src);
      rememberTrackDuration(src, SYNTH_DURATION_SECONDS);
      this.teardownAudioElement();
      this.startFallbackSynth(trackId, this.activeSongIndex, 0);
    };

    audio.addEventListener('loadedmetadata', onLoadedMetadata);
    audio.addEventListener('timeupdate', onTimeUpdate);
    audio.addEventListener('ended', onEnded);
    audio.addEventListener('error', onError);

    this.audioElCleanup = () => {
      audio.removeEventListener('loadedmetadata', onLoadedMetadata);
      audio.removeEventListener('timeupdate', onTimeUpdate);
      audio.removeEventListener('ended', onEnded);
      audio.removeEventListener('error', onError);
    };

    this.setState({
      activeTrackId: trackId,
      isPlaying: true,
      currentTime: 0,
      duration: 0,
      isFallbackSynth: false,
    });

    void audio.play().catch((err: unknown) => {
      if (session !== this.playSessionId) return;
      this.handleAudioPlayRejection(err, trackId, src, this.activeSongIndex);
    });
  };

  private handleAudioPlayRejection(
    err: unknown,
    trackId: string,
    src: string,
    songIndex: number,
  ): void {
    const errorName = err instanceof Error ? err.name : '';
    if (errorName === 'AbortError') {
      return;
    }
    if (errorName === 'NotAllowedError') {
      this.setState({ isPlaying: false });
      return;
    }
    // Missing file / unsupported source -> seamlessly play festive Web Audio preview
    if (src) {
      this.failedSources.add(src);
    }
    this.teardownAudioElement();
    this.startFallbackSynth(trackId, songIndex, 0);
  }

  private startFallbackSynth(trackId: string, songIndex: number, offsetSeconds: number): void {
    this.stopSynthTimerOnly();
    const clampedOffset = Math.min(SYNTH_DURATION_SECONDS, Math.max(0, offsetSeconds));
    const ctx = this.ensureAudioContext();
    const bus = ctx ? this.resetSynthBus(ctx) : null;

    this.synthOffsetSeconds = clampedOffset;
    this.synthStartPerfSeconds = (typeof performance !== 'undefined' ? performance.now() : Date.now()) / 1000;
    this.synthLastScheduledTrackTime = clampedOffset - 0.001;

    this.setState({
      activeTrackId: trackId,
      isPlaying: true,
      currentTime: clampedOffset,
      duration: SYNTH_DURATION_SECONDS,
      isFallbackSynth: true,
    });

    const pattern = CHRISTMAS_PATTERNS[Math.abs(songIndex) % CHRISTMAS_PATTERNS.length];

    const scheduleWindow = (nowTrackTime: number): void => {
      if (!ctx || !bus) return;
      const windowEnd = Math.min(SYNTH_DURATION_SECONDS, nowTrackTime + SYNTH_LOOKAHEAD_SECONDS);
      const step = pattern.stepSeconds;
      const firstStepIndex = Math.max(0, Math.floor((this.synthLastScheduledTrackTime + 0.0001) / step) + 1);
      const lastStepIndex = Math.floor(windowEnd / step);

      for (let idx = firstStepIndex; idx <= lastStepIndex; idx++) {
        const noteTrackTime = idx * step;
        if (noteTrackTime >= SYNTH_DURATION_SECONDS) break;
        const delta = Math.max(0, noteTrackTime - nowTrackTime);
        const startAt = ctx.currentTime + delta;

        // Festive bell/melody voice
        const midi = pattern.melodyMidi[idx % pattern.melodyMidi.length];
        this.scheduleSynthVoice(
          ctx,
          bus,
          midiToFrequency(midi),
          startAt,
          step * 1.15,
          0.16,
          pattern.bellWave,
        );

        // Soft sparkle harmonic overtone on accented beats
        if (idx % 2 === 0) {
          this.scheduleSynthVoice(
            ctx,
            bus,
            midiToFrequency(midi + 12),
            startAt,
            step * 0.7,
            0.045,
            'sine',
          );
        }

        // Warm holiday bass pad every 4 steps
        if (idx % 4 === 0) {
          const bassMidi = pattern.bassMidi[Math.floor(idx / 4) % pattern.bassMidi.length];
          this.scheduleSynthVoice(
            ctx,
            bus,
            midiToFrequency(bassMidi),
            startAt,
            step * 3.6,
            0.12,
            'sine',
          );
        }
      }

      this.synthLastScheduledTrackTime = windowEnd;
    };

    // Schedule initial beat immediately for instant feedback
    scheduleWindow(clampedOffset);

    this.synthTimer = setInterval(() => {
      const nowPerf = (typeof performance !== 'undefined' ? performance.now() : Date.now()) / 1000;
      const elapsed = nowPerf - this.synthStartPerfSeconds;
      const current = this.synthOffsetSeconds + elapsed;

      if (current >= SYNTH_DURATION_SECONDS) {
        this.stopSynthTimerOnly();
        this.synthOffsetSeconds = 0;
        this.setState({
          isPlaying: false,
          currentTime: 0,
          duration: SYNTH_DURATION_SECONDS,
        });
        return;
      }

      scheduleWindow(current);
      this.setState({ currentTime: current });
    }, SYNTH_TICK_MS);
  }

  private scheduleSynthVoice(
    ctx: AudioContext,
    destination: GainNode,
    frequency: number,
    startAt: number,
    duration: number,
    peakGain: number,
    wave: OscillatorType,
  ): void {
    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = wave;
      osc.frequency.setValueAtTime(frequency, startAt);

      gain.gain.setValueAtTime(0.0001, startAt);
      gain.gain.linearRampToValueAtTime(peakGain, startAt + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, startAt + Math.max(0.08, duration));

      osc.connect(gain);
      gain.connect(destination);

      osc.start(startAt);
      osc.stop(startAt + Math.max(0.09, duration) + 0.02);
    } catch {
      // Ignore Web Audio scheduling errors
    }
  }

  public pause = (): void => {
    if (!this.state.isPlaying) return;
    this.playSessionId++;

    if (this.state.isFallbackSynth) {
      this.synthOffsetSeconds = this.state.currentTime;
      this.stopSynthTimerOnly();
      this.setState({ isPlaying: false });
      return;
    }

    if (this.audioEl) {
      try {
        this.audioEl.pause();
      } catch {
        // Ignore
      }
    }
    this.setState({ isPlaying: false });
  };

  public toggleTrack = (trackId: string, src: string, songIndex = 0): void => {
    if (this.state.activeTrackId === trackId && this.state.isPlaying) {
      this.pause();
    } else {
      this.playTrack(trackId, src, songIndex);
    }
  };

  public seek = (ratio: number): void => {
    if (!this.state.activeTrackId) return;
    const clampedRatio = Number.isFinite(ratio) ? Math.min(1, Math.max(0, ratio)) : 0;

    if (this.state.isFallbackSynth) {
      const targetTime = clampedRatio * SYNTH_DURATION_SECONDS;
      this.synthOffsetSeconds = targetTime;
      if (this.state.isPlaying) {
        this.startFallbackSynth(this.state.activeTrackId, this.activeSongIndex, targetTime);
      } else {
        this.setState({ currentTime: targetTime, duration: SYNTH_DURATION_SECONDS });
      }
      return;
    }

    if (this.audioEl && Number.isFinite(this.audioEl.duration) && this.audioEl.duration > 0) {
      const targetTime = clampedRatio * this.audioEl.duration;
      this.audioEl.currentTime = targetTime;
      this.setState({ currentTime: targetTime });
    }
  };

  public stop = (): void => {
    this.playSessionId++;
    this.stopSynthTimerOnly();
    this.teardownAudioElement();
    this.synthOffsetSeconds = 0;

    this.setState({
      activeTrackId: null,
      isPlaying: false,
      currentTime: 0,
      duration: 0,
      isFallbackSynth: false,
    });
  };

  public playSfx = (kind: SfxKind): void => {
    if (this.state.volume <= 0) return;
    const ctx = this.ensureAudioContext();
    if (!ctx || !this.masterGain) return;

    const now = ctx.currentTime;
    const destination = this.masterGain;

    switch (kind) {
      case 'reveal': {
        // Crisp magical sleigh-bell sparkle arpeggio (C6-E6-G6-C7)
        const notes = [1046.5, 1318.5, 1568.0, 2093.0];
        notes.forEach((freq, i) => {
          this.scheduleSynthVoice(ctx, destination, freq, now + i * 0.065, 0.42, 0.18, 'triangle');
        });
        break;
      }
      case 'golden-pass': {
        // Radiant golden fanfare chord cascade
        const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5, 1568.0];
        notes.forEach((freq, i) => {
          this.scheduleSynthVoice(ctx, destination, freq, now + i * 0.075, 0.7, 0.2, 'triangle');
          this.scheduleSynthVoice(ctx, destination, freq * 1.5, now + i * 0.075 + 0.03, 0.45, 0.08, 'sine');
        });
        break;
      }
      case 'vote-tick': {
        // Subtle crisp clock/bell tick
        this.scheduleSynthVoice(ctx, destination, 880, now, 0.08, 0.14, 'sine');
        break;
      }
      case 'vote-end': {
        // Warm two-tone gong / chime
        this.scheduleSynthVoice(ctx, destination, 783.99, now, 0.35, 0.22, 'triangle');
        this.scheduleSynthVoice(ctx, destination, 1046.5, now + 0.14, 0.55, 0.24, 'triangle');
        break;
      }
      case 'victory': {
        // Grand Christmas victory fanfare
        const sequence: readonly { freq: number; delay: number; dur: number }[] = [
          { freq: 523.25, delay: 0.0, dur: 0.22 },
          { freq: 659.25, delay: 0.12, dur: 0.22 },
          { freq: 783.99, delay: 0.24, dur: 0.24 },
          { freq: 1046.5, delay: 0.38, dur: 0.85 },
          { freq: 1318.5, delay: 0.42, dur: 0.8 },
          { freq: 1568.0, delay: 0.46, dur: 0.9 },
        ];
        for (const item of sequence) {
          this.scheduleSynthVoice(ctx, destination, item.freq, now + item.delay, item.dur, 0.22, 'triangle');
        }
        break;
      }
    }
  };
}

export const audioEngine = new GalaAudioEngine();

export const getAudioState = audioEngine.getState;
export const subscribeAudioState = audioEngine.subscribe;
export const setVolume = audioEngine.setVolume;
export const playTrack = audioEngine.playTrack;
export const pause = audioEngine.pause;
export const toggleTrack = audioEngine.toggleTrack;
export const seek = audioEngine.seek;
export const stop = audioEngine.stop;
export const playSfx = audioEngine.playSfx;

export function useAudioState(): AudioEngineControls {
  const snapshot = useSyncExternalStore(
    audioEngine.subscribe,
    audioEngine.getState,
    audioEngine.getState,
  );

  return {
    ...snapshot,
    setVolume: audioEngine.setVolume,
    playTrack: audioEngine.playTrack,
    pause: audioEngine.pause,
    toggleTrack: audioEngine.toggleTrack,
    seek: audioEngine.seek,
    stop: audioEngine.stop,
    playSfx: audioEngine.playSfx,
  };
}

const trackDurationCache = new Map<string, number>();
const trackDurationListeners = new Map<string, Set<() => void>>();
const pendingDurationProbes = new Set<string>();

function rememberTrackDuration(src: string, duration: number): void {
  if (!src || !Number.isFinite(duration) || duration <= 0) return;
  if (trackDurationCache.get(src) === duration) return;
  trackDurationCache.set(src, duration);
  const listeners = trackDurationListeners.get(src);
  if (listeners) {
    for (const listener of listeners) {
      listener();
    }
  }
}

function probeTrackDuration(src: string): void {
  if (!src || trackDurationCache.has(src) || pendingDurationProbes.has(src)) return;
  if (typeof window === 'undefined' || typeof Audio === 'undefined') return;

  pendingDurationProbes.add(src);
  const probe = new Audio();
  probe.preload = 'metadata';

  const finish = (duration: number): void => {
    pendingDurationProbes.delete(src);
    probe.removeEventListener('loadedmetadata', onLoaded);
    probe.removeEventListener('error', onError);
    probe.removeAttribute('src');
    probe.load();
    rememberTrackDuration(src, duration);
  };

  const onLoaded = (): void => {
    const dur = Number.isFinite(probe.duration) && probe.duration > 0 ? probe.duration : SYNTH_DURATION_SECONDS;
    finish(dur);
  };

  const onError = (): void => {
    finish(SYNTH_DURATION_SECONDS);
  };

  probe.addEventListener('loadedmetadata', onLoaded);
  probe.addEventListener('error', onError);
  probe.src = src;
}

/**
 * Lee y cachea la duración real de un archivo MP3 a partir de sus metadatos
 * (sin descargar ni reproducir la pista). Si el MP3 aún no existe, usa 0:18 (melodía synth).
 */
export function useTrackDuration(src: string, enabled = true): number | null {
  const [duration, setDuration] = useState<number | null>(() => trackDurationCache.get(src) ?? null);

  useEffect(() => {
    if (!enabled || !src) return;

    const cached = trackDurationCache.get(src);
    if (cached !== undefined) {
      setDuration(cached);
      return;
    }

    const onUpdate = () => {
      const next = trackDurationCache.get(src);
      if (next !== undefined) {
        setDuration(next);
      }
    };

    let set = trackDurationListeners.get(src);
    if (!set) {
      set = new Set();
      trackDurationListeners.set(src, set);
    }
    set.add(onUpdate);
    probeTrackDuration(src);

    return () => {
      const listeners = trackDurationListeners.get(src);
      if (listeners) {
        listeners.delete(onUpdate);
        if (listeners.size === 0) {
          trackDurationListeners.delete(src);
        }
      }
    };
  }, [src, enabled]);

  return duration;
}

/** Alias for convenience across components */
export const useAudioEngine = useAudioState;
