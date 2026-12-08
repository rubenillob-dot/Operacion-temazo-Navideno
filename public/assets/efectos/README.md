# Efectos de Sonido (SFX) — Operación Temazo: Edición Navidad

Esta carpeta está reservada para efectos de sonido personalizados opcionales de la gala:

- `revelar.mp3` — Sonido al destapar un regalo / revelar un temazo.
- `pase-oro.mp3` — Fanfarria al activar el **Pase de Oro** de Ari.
- `victoria.mp3` — Fanfarria final al proclamar un ganador de batalla o de la gala.

## Efectos listos de fábrica

No es obligatorio subir archivos aquí: el motor de audio (`src/services/audioEngine.ts`) genera **efectos procedurales navideños en tiempo real con Web Audio API** (`reveal`, `golden-pass`, `vote-tick`, `vote-end` y `victory`) que funcionan desde el primer momento y respetan el volumen maestro de la gala.
