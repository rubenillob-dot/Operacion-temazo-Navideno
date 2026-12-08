# Música de la Gala — Operación Temazo: Edición Navidad

Coloca aquí los archivos MP3 exportados desde **SUNO AI** (u otra fuente) siguiendo exactamente esta nomenclatura:

- `cancion-01.mp3`
- `cancion-02.mp3`
- ...
- `cancion-16.mp3`

## Cómo funciona

- Cada reproductor (tarjetas de los 16 temazos, batallas 1vs1 y Salón de la Fama) busca automáticamente `./assets/musica/cancion-XX.mp3`.
- **Vista previa instantánea sin MP3:** mientras un archivo `.mp3` no exista en esta carpeta, el motor de audio reproduce automáticamente una **melodía navideña sintetizada única** para esa ranura, permitiendo probar controles de play/pausa, barra de progreso y volumen desde el primer segundo.
- Al añadir el `.mp3` correspondiente y recargar (o publicar en GitHub Pages), la canción real sonará de forma automática sin tocar el código.

## Recomendaciones para GitHub Pages

- Mantén los archivos en formato `.mp3` (128–192 kbps) para una carga rápida durante el directo.
- Respeta siempre las minúsculas y el cero inicial (`cancion-01.mp3`, no `Cancion-1.mp3`).
