import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

export interface UseCountdownOptions {
  onComplete?: () => void;
  initialSoundEnabled?: boolean;
}

export interface UseCountdownReturn {
  secondsLeft: number;
  totalSeconds: number;
  isRunning: boolean;
  isFinished: boolean;
  /** Progreso restante normalizado entre 0 y 1 (1 = tiempo lleno, 0 = agotado). */
  progress: number;
  soundEnabled: boolean;
  start: (duration?: number) => void;
  pause: () => void;
  resume: () => void;
  reset: (duration?: number) => void;
  toggleSound: () => void;
}

/** Obtiene o reutiliza un AudioContext seguro para síntesis festiva sin archivos externos. */
function getOrCreateAudioContext(ref: React.MutableRefObject<AudioContext | null>): AudioContext | null {
  if (typeof window === 'undefined') return null;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;

    if (!ref.current) {
      ref.current = new AudioCtx();
    }
    if (ref.current.state === 'suspended') {
      void ref.current.resume().catch(() => {
        /* Ignorar restricciones de autoplay */
      });
    }
    return ref.current;
  } catch {
    return null;
  }
}

/** Toca una nota tipo campanilla navideña (senoidal + armónico cristalino). */
function playBellTone(
  ctx: AudioContext,
  frequency: number,
  startOffsetSec: number,
  durationSec: number,
  peakGain: number,
): void {
  const now = ctx.currentTime + startOffsetSec;

  const oscMain = ctx.createOscillator();
  const oscShimmer = ctx.createOscillator();
  const gain = ctx.createGain();

  oscMain.type = 'sine';
  oscMain.frequency.setValueAtTime(frequency, now);

  oscShimmer.type = 'triangle';
  oscShimmer.frequency.setValueAtTime(frequency * 2, now);

  const shimmerGain = ctx.createGain();
  shimmerGain.gain.setValueAtTime(0.18, now);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(peakGain, now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

  oscMain.connect(gain);
  oscShimmer.connect(shimmerGain);
  shimmerGain.connect(gain);
  gain.connect(ctx.destination);

  oscMain.start(now);
  oscShimmer.start(now);
  oscMain.stop(now + durationSec + 0.02);
  oscShimmer.stop(now + durationSec + 0.02);
}

/** Campanilla navideña suave al abrir la votación. */
function playStartChime(ctxRef: React.MutableRefObject<AudioContext | null>): void {
  try {
    const ctx = getOrCreateAudioContext(ctxRef);
    if (!ctx) return;
    playBellTone(ctx, 1046.5, 0, 0.42, 0.08);
    playBellTone(ctx, 1318.5, 0.09, 0.48, 0.07);
    playBellTone(ctx, 1568.0, 0.18, 0.65, 0.085);
  } catch {
    // Silencioso si Web Audio no está disponible
  }
}

/** Tic cristalino suave en los últimos 5 segundos. */
function playCrystalTick(ctxRef: React.MutableRefObject<AudioContext | null>, secondRemaining: number): void {
  try {
    const ctx = getOrCreateAudioContext(ctxRef);
    if (!ctx) return;
    const pitchBoost = (6 - Math.max(1, Math.min(5, secondRemaining))) * 55;
    playBellTone(ctx, 1180 + pitchBoost, 0, 0.16, 0.065);
  } catch {
    // Ignorar errores de audio
  }
}

/** Acorde festivo navideño al concluir la cuenta atrás. */
function playFinishChord(ctxRef: React.MutableRefObject<AudioContext | null>): void {
  try {
    const ctx = getOrCreateAudioContext(ctxRef);
    if (!ctx) return;
    const notes = [523.25, 659.25, 783.99, 987.77, 1046.5];
    notes.forEach((freq, idx) => {
      playBellTone(ctx, freq, idx * 0.055, 0.95, 0.065);
    });
  } catch {
    // Ignorar errores de audio
  }
}

/**
 * Hook reutilizable para el contador navideño de 30 segundos sin drift temporal
 * (basado en timestamp real) y sin side-effects dentro de updaters de estado.
 */
export function useCountdown(
  defaultDuration = 30,
  onCompleteOrOptions?: (() => void) | UseCountdownOptions,
): UseCountdownReturn {
  const safeDefault = Math.max(1, Math.round(defaultDuration));
  const initialSound =
    typeof onCompleteOrOptions === 'object' && onCompleteOrOptions !== null
      ? (onCompleteOrOptions.initialSoundEnabled ?? true)
      : true;

  const onCompleteCallback =
    typeof onCompleteOrOptions === 'function'
      ? onCompleteOrOptions
      : onCompleteOrOptions?.onComplete;

  const [totalSeconds, setTotalSeconds] = useState<number>(safeDefault);
  const [secondsLeft, setSecondsLeft] = useState<number>(safeDefault);
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [isFinished, setIsFinished] = useState<boolean>(false);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(initialSound);

  const onCompleteRef = useRef<(() => void) | undefined>(onCompleteCallback);
  const soundEnabledRef = useRef<boolean>(soundEnabled);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const endTimeRef = useRef<number>(0);
  const remainingMsRef = useRef<number>(safeDefault * 1000);
  const lastReportedSecRef = useRef<number>(safeDefault);

  useEffect(() => {
    onCompleteRef.current = onCompleteCallback;
  }, [onCompleteCallback]);

  useEffect(() => {
    soundEnabledRef.current = soundEnabled;
  }, [soundEnabled]);

  useEffect(() => {
    return () => {
      if (audioCtxRef.current) {
        void audioCtxRef.current.close().catch(() => {
          /* Ignorar */
        });
        audioCtxRef.current = null;
      }
    };
  }, []);

  // Comprobación ligera cada 200ms contra timestamp real (cero drift aunque la pestaña pierda foco)
  useEffect(() => {
    if (!isRunning) return;

    const tick = () => {
      const remainingMs = Math.max(0, endTimeRef.current - Date.now());
      remainingMsRef.current = remainingMs;
      const nextSec = Math.ceil(remainingMs / 1000);

      if (nextSec === lastReportedSecRef.current) {
        return;
      }

      lastReportedSecRef.current = nextSec;
      setSecondsLeft(nextSec);

      if (nextSec <= 0) {
        setIsRunning(false);
        setIsFinished(true);
        if (soundEnabledRef.current) {
          playFinishChord(audioCtxRef);
        }
        onCompleteRef.current?.();
      } else if (nextSec <= 5 && soundEnabledRef.current) {
        playCrystalTick(audioCtxRef, nextSec);
      }
    };

    const intervalId = setInterval(tick, 200);
    return () => {
      clearInterval(intervalId);
    };
  }, [isRunning]);

  const start = useCallback(
    (duration?: number) => {
      const targetDuration = Math.max(1, Math.round(duration ?? safeDefault));
      remainingMsRef.current = targetDuration * 1000;
      endTimeRef.current = Date.now() + remainingMsRef.current;
      lastReportedSecRef.current = targetDuration;
      setTotalSeconds(targetDuration);
      setSecondsLeft(targetDuration);
      setIsFinished(false);
      setIsRunning(true);
      if (soundEnabledRef.current) {
        playStartChime(audioCtxRef);
      }
    },
    [safeDefault],
  );

  const pause = useCallback(() => {
    if (endTimeRef.current > 0) {
      remainingMsRef.current = Math.max(0, endTimeRef.current - Date.now());
    }
    setIsRunning(false);
  }, []);

  const resume = useCallback(() => {
    if (remainingMsRef.current <= 0) return;
    endTimeRef.current = Date.now() + remainingMsRef.current;
    setIsFinished(false);
    setIsRunning(true);
  }, []);

  const reset = useCallback(
    (duration?: number) => {
      const targetDuration = Math.max(1, Math.round(duration ?? safeDefault));
      remainingMsRef.current = targetDuration * 1000;
      endTimeRef.current = 0;
      lastReportedSecRef.current = targetDuration;
      setIsRunning(false);
      setIsFinished(false);
      setTotalSeconds(targetDuration);
      setSecondsLeft(targetDuration);
    },
    [safeDefault],
  );

  const toggleSound = useCallback(() => {
    setSoundEnabled((prev) => !prev);
  }, []);

  const progress = totalSeconds > 0 ? Math.max(0, Math.min(1, secondsLeft / totalSeconds)) : 0;

  return useMemo(
    () => ({
      secondsLeft,
      totalSeconds,
      isRunning,
      isFinished,
      progress,
      soundEnabled,
      start,
      pause,
      resume,
      reset,
      toggleSound,
    }),
    [secondsLeft, totalSeconds, isRunning, isFinished, progress, soundEnabled, start, pause, resume, reset, toggleSound],
  );
}
