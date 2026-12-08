import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

export interface UseCountdownOptions {
  onComplete?: () => void;
}

export interface UseCountdownReturn {
  /** Segundos enteros restantes (`0..totalSeconds`). */
  secondsLeft: number;
  /** Progreso suave normalizado de `1` (inicio) a `0` (finalizado) para el anillo SVG. */
  progress: number;
  totalSeconds: number;
  isRunning: boolean;
  isFinished: boolean;
  start: (durationSeconds?: number) => void;
  stop: () => void;
  reset: (durationSeconds?: number) => void;
}

const TICK_INTERVAL_MS = 100;

/**
 * Temporizador de cuenta atrás sin drift basado en `Date.now()` con resolución suave de 100 ms.
 * Garantiza que `onComplete` se dispare exactamente una vez al llegar a `0`.
 */
export function useCountdown(
  defaultDurationSeconds = 30,
  onCompleteOrOptions?: (() => void) | UseCountdownOptions,
): UseCountdownReturn {
  const safeDefault = Math.max(1, Math.round(defaultDurationSeconds));
  const onCompleteCallback =
    typeof onCompleteOrOptions === 'function'
      ? onCompleteOrOptions
      : onCompleteOrOptions?.onComplete;

  const [totalSeconds, setTotalSeconds] = useState<number>(safeDefault);
  const [secondsLeft, setSecondsLeft] = useState<number>(safeDefault);
  const [progress, setProgress] = useState<number>(1);
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [isFinished, setIsFinished] = useState<boolean>(false);

  const onCompleteRef = useRef<(() => void) | undefined>(onCompleteCallback);
  const deadlineRef = useRef<number>(0);
  const totalMsRef = useRef<number>(safeDefault * 1000);
  const completedRef = useRef<boolean>(false);

  useEffect(() => {
    onCompleteRef.current = onCompleteCallback;
  }, [onCompleteCallback]);

  useEffect(() => {
    if (!isRunning) return;

    const tick = () => {
      const remainingMs = Math.max(0, deadlineRef.current - Date.now());
      const nextSeconds = Math.ceil(remainingMs / 1000);
      const nextProgress =
        totalMsRef.current > 0 ? Math.max(0, Math.min(1, remainingMs / totalMsRef.current)) : 0;

      setSecondsLeft((prev) => (prev === nextSeconds ? prev : nextSeconds));
      setProgress(nextProgress);

      if (remainingMs <= 0 && !completedRef.current) {
        completedRef.current = true;
        setIsRunning(false);
        setIsFinished(true);
        setSecondsLeft(0);
        setProgress(0);
        onCompleteRef.current?.();
      }
    };

    tick();
    const intervalId = setInterval(tick, TICK_INTERVAL_MS);
    return () => {
      clearInterval(intervalId);
    };
  }, [isRunning]);

  const start = useCallback(
    (durationSeconds?: number) => {
      const targetDuration = Math.max(1, Math.round(durationSeconds ?? safeDefault));
      const targetMs = targetDuration * 1000;
      totalMsRef.current = targetMs;
      deadlineRef.current = Date.now() + targetMs;
      completedRef.current = false;

      setTotalSeconds(targetDuration);
      setSecondsLeft(targetDuration);
      setProgress(1);
      setIsFinished(false);
      setIsRunning(true);
    },
    [safeDefault],
  );

  const stop = useCallback(() => {
    setIsRunning(false);
  }, []);

  const reset = useCallback(
    (durationSeconds?: number) => {
      const targetDuration = Math.max(1, Math.round(durationSeconds ?? safeDefault));
      totalMsRef.current = targetDuration * 1000;
      deadlineRef.current = 0;
      completedRef.current = false;

      setIsRunning(false);
      setIsFinished(false);
      setTotalSeconds(targetDuration);
      setSecondsLeft(targetDuration);
      setProgress(1);
    },
    [safeDefault],
  );

  return useMemo(
    () => ({
      secondsLeft,
      progress,
      totalSeconds,
      isRunning,
      isFinished,
      start,
      stop,
      reset,
    }),
    [secondsLeft, progress, totalSeconds, isRunning, isFinished, start, stop, reset],
  );
}
