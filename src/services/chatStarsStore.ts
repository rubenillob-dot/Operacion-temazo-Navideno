import { useSyncExternalStore } from 'react';
import type { ChatStar } from '../types/twitch';

export interface StarPaletteEntry {
  readonly name: string;
  readonly color: string;
  readonly glowColor: string;
}

/** Paleta festiva navideña de 8 colores variados para las estrellas del chat. */
export const FESTIVE_STAR_PALETTE: readonly StarPaletteEntry[] = [
  { name: 'Oro cálido', color: '#F5C451', glowColor: 'rgba(245, 196, 81, 0.72)' },
  { name: 'Rubí', color: '#E63946', glowColor: 'rgba(230, 57, 70, 0.7)' },
  { name: 'Esmeralda', color: '#22C55E', glowColor: 'rgba(34, 197, 94, 0.7)' },
  { name: 'Azul hielo', color: '#56CCF2', glowColor: 'rgba(86, 204, 242, 0.72)' },
  { name: 'Rosa champán', color: '#F48FB1', glowColor: 'rgba(244, 143, 177, 0.7)' },
  { name: 'Amatista', color: '#C084FC', glowColor: 'rgba(192, 132, 252, 0.7)' },
  { name: 'Mandarina festiva', color: '#FB923C', glowColor: 'rgba(251, 146, 60, 0.7)' },
  { name: 'Perla dorada', color: '#FFF3C4', glowColor: 'rgba(255, 243, 196, 0.75)' },
];

/** Límite máximo de estrellas simultáneas en el DOM para garantizar 60 FPS en directo. */
export const MAX_ACTIVE_STARS = 28;

/** Separación mínima (ms) entre estrellas en ráfagas reales de Twitch IRC (~11 estrellas/s). */
const MIN_FLOOD_INTERVAL_MS = 85;
const SWEEP_INTERVAL_MS = 250;
const FLUSH_DELAY_MS = 60;

type Listener = () => void;

const listeners = new Set<Listener>();
let activeStars: ChatStar[] = [];
let pendingBatch: ChatStar[] = [];
let flushTimer: ReturnType<typeof setTimeout> | null = null;
let sweepTimer: ReturnType<typeof setInterval> | null = null;
let paletteCursor = 0;
let lastFloodSpawnAt = 0;
let starSeq = 0;

function randomInRange(min: number, max: number): number {
  return min + Math.random() * (max - min);
}

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function notify(): void {
  for (const listener of listeners) {
    listener();
  }
}

function stopSweepIfEmpty(): void {
  if (activeStars.length === 0 && pendingBatch.length === 0 && sweepTimer !== null) {
    clearInterval(sweepTimer);
    sweepTimer = null;
  }
}

function ensureSweepRunning(): void {
  if (sweepTimer !== null) return;
  sweepTimer = setInterval(() => {
    const now = Date.now();
    let hasExpired = false;
    for (let i = 0; i < activeStars.length; i += 1) {
      if (now - activeStars[i].createdAt >= activeStars[i].durationMs) {
        hasExpired = true;
        break;
      }
    }
    if (hasExpired) {
      activeStars = activeStars.filter((star) => now - star.createdAt < star.durationMs);
      notify();
    }
    stopSweepIfEmpty();
  }, SWEEP_INTERVAL_MS);
}

function commitPendingBatch(): void {
  if (flushTimer !== null) {
    clearTimeout(flushTimer);
    flushTimer = null;
  }
  if (pendingBatch.length === 0) return;

  const now = Date.now();
  const alive = activeStars.filter((star) => now - star.createdAt < star.durationMs);
  const combined = alive.concat(pendingBatch);
  pendingBatch = [];

  activeStars =
    combined.length > MAX_ACTIVE_STARS
      ? combined.slice(combined.length - MAX_ACTIVE_STARS)
      : combined;

  ensureSweepRunning();
  notify();
}

/**
 * Añade una estrella navideña al store externo (sin provocar re-renders en `App`).
 * - Con `immediate: true` (clics del simulador), se publica de inmediato sin throttling.
 * - En tráfico real de Twitch IRC (`immediate: false`), aplica rate-limiting y batching
 *   para mantener 60 FPS estables aunque lleguen decenas de mensajes por segundo.
 */
export function spawnChatStar(
  value: number,
  username: string,
  options?: { immediate?: boolean },
): void {
  const now = Date.now();
  const immediate = Boolean(options?.immediate);

  if (!immediate) {
    if (now - lastFloodSpawnAt < MIN_FLOOD_INTERVAL_MS) {
      return;
    }
    lastFloodSpawnAt = now;
  }

  const paletteIndex =
    (paletteCursor + Math.floor(Math.random() * 3)) % FESTIVE_STAR_PALETTE.length;
  paletteCursor = (paletteIndex + 1) % FESTIVE_STAR_PALETTE.length;
  const swatch = FESTIVE_STAR_PALETTE[paletteIndex];

  const reduced = prefersReducedMotion();
  const durationMs = reduced ? 1600 : Math.round(randomInRange(3850, 4350));

  starSeq += 1;
  const star: ChatStar = {
    id: `star-${now.toString(36)}-${starSeq}`,
    value,
    username,
    x: Math.round(randomInRange(7, 93) * 10) / 10,
    y: Math.round(randomInRange(12, 84) * 10) / 10,
    size: Math.round(randomInRange(52, 76)),
    rotation: Math.round(randomInRange(-20, 20)),
    color: swatch.color,
    glowColor: swatch.glowColor,
    paletteIndex,
    createdAt: now,
    durationMs,
  };

  pendingBatch.push(star);

  if (immediate) {
    commitPendingBatch();
    return;
  }

  if (flushTimer === null) {
    flushTimer = setTimeout(commitPendingBatch, FLUSH_DELAY_MS);
  }
}

/** Limpia inmediatamente todas las estrellas activas y libera timers. */
export function clearAllChatStars(): void {
  if (flushTimer !== null) {
    clearTimeout(flushTimer);
    flushTimer = null;
  }
  pendingBatch = [];
  if (activeStars.length > 0) {
    activeStars = [];
    notify();
  }
  stopSweepIfEmpty();
}

function subscribe(listener: Listener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function getSnapshot(): ChatStar[] {
  return activeStars;
}

function getCountSnapshot(): number {
  return activeStars.length;
}

/** Hook ligero que solo re-renderiza el componente consumidor cuando cambian las estrellas. */
export function useChatStars(): ChatStar[] {
  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
}

/** Hook ligero para leer únicamente el conteo de estrellas (ej. botón "Limpiar estrellas"). */
export function useChatStarsCount(): number {
  return useSyncExternalStore(subscribe, getCountSnapshot, getCountSnapshot);
}
