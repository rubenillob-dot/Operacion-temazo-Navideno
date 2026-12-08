import { useSyncExternalStore } from 'react';
import type { ChatStar } from '../types/gala';

export interface StarPaletteEntry {
  readonly name: string;
  readonly color: string;
  readonly glowColor: string;
}

/** Paleta festiva navideña de 8 colores vibrantes para las estrellas del chat. */
export const FESTIVE_STAR_PALETTE: readonly StarPaletteEntry[] = [
  { name: 'Oro champán', color: '#F5DB96', glowColor: 'rgba(245, 219, 150, 0.72)' },
  { name: 'Rojo rubí', color: '#E63946', glowColor: 'rgba(230, 57, 70, 0.72)' },
  { name: 'Menta esmeralda', color: '#34D399', glowColor: 'rgba(52, 211, 153, 0.72)' },
  { name: 'Cian hielo', color: '#56CCF2', glowColor: 'rgba(86, 204, 242, 0.72)' },
  { name: 'Rosa festivo', color: '#F472B6', glowColor: 'rgba(244, 114, 182, 0.72)' },
  { name: 'Ámbar cálido', color: '#F59E0B', glowColor: 'rgba(245, 158, 11, 0.72)' },
  { name: 'Violeta estelar', color: '#C084FC', glowColor: 'rgba(192, 132, 252, 0.72)' },
  { name: 'Perla nieve', color: '#FFF3D1', glowColor: 'rgba(255, 243, 209, 0.78)' },
];

/** Tope estricto de estrellas simultáneas en el DOM para garantizar 60 FPS en directo. */
export const MAX_CONCURRENT_STARS = 32;

type Listener = () => void;

const listeners = new Set<Listener>();
const removalTimers = new Map<string, ReturnType<typeof setTimeout>>();

let activeStars: ChatStar[] = [];
let paletteCursor = 0;
let starSeq = 0;

function randomInRange(min: number, max: number): number {
  return min + Math.random() * (max - min);
}

function notify(): void {
  for (const listener of listeners) {
    listener();
  }
}

function cancelRemovalTimer(id: string): void {
  const timer = removalTimers.get(id);
  if (timer !== undefined) {
    clearTimeout(timer);
    removalTimers.delete(id);
  }
}

function removeStarById(id: string): void {
  removalTimers.delete(id);
  const nextStars = activeStars.filter((star) => star.id !== id);
  if (nextStars.length !== activeStars.length) {
    activeStars = nextStars;
    notify();
  }
}

/**
 * Genera una estrella navideña en posición aleatoria de pantalla con color festivo variado,
 * rotación sutil y auto-eliminación al finalizar su animación.
 * Mantiene un tope estricto de `MAX_CONCURRENT_STARS` (32) desalojando las más antiguas
 * para garantizar 60 FPS incluso bajo ráfagas intensas de chat en Twitch.
 */
export function spawnChatStar(value: number, username: string): ChatStar {
  const paletteIndex =
    (paletteCursor + Math.floor(Math.random() * 3)) % FESTIVE_STAR_PALETTE.length;
  paletteCursor = (paletteIndex + 1) % FESTIVE_STAR_PALETTE.length;
  const swatch = FESTIVE_STAR_PALETTE[paletteIndex];

  const durationMs = Math.round(randomInRange(2200, 3000));
  starSeq += 1;

  const star: ChatStar = {
    id: `star-${Date.now().toString(36)}-${starSeq}`,
    value,
    username: username.trim() || 'Viewer',
    x: Math.round(randomInRange(6, 94) * 10) / 10,
    y: Math.round(randomInRange(10, 88) * 10) / 10,
    color: swatch.color,
    glowColor: swatch.glowColor,
    size: Math.round(randomInRange(58, 82)),
    rotation: Math.round(randomInRange(-16, 16)),
    durationMs,
    paletteIndex,
  };

  let nextStars = [...activeStars, star];

  // Evictar las estrellas más antiguas si se supera el límite concurrente de 32
  if (nextStars.length > MAX_CONCURRENT_STARS) {
    const overflow = nextStars.length - MAX_CONCURRENT_STARS;
    const evicted = nextStars.slice(0, overflow);
    for (const oldStar of evicted) {
      cancelRemovalTimer(oldStar.id);
    }
    nextStars = nextStars.slice(overflow);
  }

  activeStars = nextStars;

  const removalTimer = setTimeout(() => {
    removeStarById(star.id);
  }, durationMs + 50);
  removalTimers.set(star.id, removalTimer);

  notify();
  return star;
}

/** Limpia inmediatamente todas las estrellas visibles y cancela todos los temporizadores. */
export function clearAllChatStars(): void {
  for (const timer of removalTimers.values()) {
    clearTimeout(timer);
  }
  removalTimers.clear();

  if (activeStars.length > 0) {
    activeStars = [];
    notify();
  }
}

function subscribe(listener: Listener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** Snapshot actual del store externo (útil para `useSyncExternalStore` y tests). */
export function getChatStarsSnapshot(): ChatStar[] {
  return activeStars;
}

/** Hook desacoplado: solo re-renderiza el overlay de estrellas, nunca el resto de `App`. */
export function useChatStars(): ChatStar[] {
  return useSyncExternalStore(subscribe, getChatStarsSnapshot, getChatStarsSnapshot);
}
