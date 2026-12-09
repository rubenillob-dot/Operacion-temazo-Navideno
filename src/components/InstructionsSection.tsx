import { memo } from 'react';
import {
  BookOpen,
  FileText,
  Gift,
  MessageCircle,
  Radio,
  SlidersHorizontal,
  Sparkles,
  Star,
} from 'lucide-react';

export const InstructionsSection = memo(function InstructionsSection() {
  return (
    <section className="gala-section" aria-labelledby="instructions-heading">
      <div className="instructions-container illuminated-box">
        <span className="corner-glow corner-glow--tl" aria-hidden="true" />
        <span className="corner-glow corner-glow--tr" aria-hidden="true" />
        <span className="corner-glow corner-glow--bl" aria-hidden="true" />
        <span className="corner-glow corner-glow--br" aria-hidden="true" />

        <div className="section-heading">
          <span className="section-heading__eyebrow">
            <BookOpen size={14} aria-hidden="true" />
            <span>Guía del Taller Navideño · Instrucciones</span>
          </span>
          <h2 id="instructions-heading" className="section-heading__title">
            El Taller de Elfos
          </h2>
          <p className="section-heading__subtitle">
            Cómo se crean los Regalos de Adviento de la comunidad y cómo funciona cada control del
            directo para valorar las canciones sin spoilers.
          </p>
        </div>

        <div className="instructions-grid">
          {/* Casilla 1 */}
          <article className="instruction-card">
            <span className="instruction-card__badge">Paso 1 · Creación</span>
            <Sparkles size={26} className="text-gold" aria-hidden="true" />
            <h3 className="instruction-card__title">Canciones creadas con SUNO AI</h3>
            <p className="instruction-card__text">
              Todas las canciones participantes están producidas con <strong>SUNO AI</strong> a
              partir de las letras, prompts e ideas originales de los espectadores.
            </p>
            <ul className="instruction-card__list">
              <li>Cualquier estilo es bienvenido: pop, rock, synthwave, jazz, lo-fi o rap.</li>
              <li>Reproductor integrado listo en cada regalo desenvuelto.</li>
            </ul>
          </article>

          {/* Casilla 2 */}
          <article className="instruction-card">
            <span className="instruction-card__badge">Paso 2 · Temática</span>
            <Gift size={26} className="text-crimson" aria-hidden="true" />
            <h3 className="instruction-card__title">Temática obligatoria: Navidad</h3>
            <p className="instruction-card__text">
              La <strong>temática navideña es obligatoria</strong> en todas las propuestas:
              villancicos modernos, Nochebuena, nieve, cenas familiares, turrón o humor invernal.
            </p>
            <ul className="instruction-card__list">
              <li>El espíritu festivo debe reflejarse en la letra y el ambiente del tema.</li>
              <li>Un clic sobre cada Paquete Sorpresa desenvuelve el temazo completo.</li>
            </ul>
          </article>

          {/* Casilla 3 */}
          <article className="instruction-card">
            <span className="instruction-card__badge">Paso 3 · Envío</span>
            <MessageCircle size={26} className="text-twitch" aria-hidden="true" />
            <h3 className="instruction-card__title">Propuestas enviadas por Discord</h3>
            <p className="instruction-card__text">
              Habrá que enviar una foto y el enlace de la canción al moderador{' '}
              <strong>Rubén</strong> por <strong>Discord</strong> antes de la gala.
            </p>
            <ul className="instruction-card__list">
              <li>Cada tarjeta acredita el usuario de Discord autor del regalo.</li>
            </ul>
          </article>

          {/* Casilla 4: Horizontal a ancho completo */}
          <article className="instruction-card instruction-card--wide">
            <div className="instruction-wide__top">
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
                <span className="instruction-card__badge">Paso 4 · Controles en Directo</span>
                <h3 className="instruction-card__title">
                  Cómo puntuar cada Regalo de Adviento en vivo
                </h3>
              </div>
              <p className="instruction-card__text">
                Cada temazo desenvuelto incluye controles dedicados para Ari, el chat, la letra sin
                spoilers y las Estrellas Mágicas.
              </p>
            </div>

            <div className="instruction-controls-row">
              <div className="instruction-control-pill instruction-control-pill--ari">
                <div className="instruction-control-pill__head">
                  <SlidersHorizontal size={18} className="text-gold" aria-hidden="true" />
                  <span>Voto del Trineo de Ari (60%)</span>
                </div>
                <p className="instruction-control-pill__desc">
                  Abre el selector horizontal del <code>0</code> al <code>10</code> (paso{' '}
                  <code>0.1</code>) para asignar el 60% de la nota oficial de cada canción.
                </p>
              </div>

              <div className="instruction-control-pill instruction-control-pill--twitch">
                <div className="instruction-control-pill__head">
                  <Radio size={18} className="text-twitch" aria-hidden="true" />
                  <span>Campanada del Chat (40%)</span>
                </div>
                <p className="instruction-control-pill__desc">
                  Abre 30 segundos de votación en <strong>#imarixu</strong> (números del 0 al 10 con
                  punto o coma) con <strong>Lluvia de Estrellas de colores</strong> y aplica la
                  media automáticamente.
                </p>
              </div>

              <div className="instruction-control-pill instruction-control-pill--lyrics">
                <div className="instruction-control-pill__head">
                  <FileText size={18} className="text-emerald" aria-hidden="true" />
                  <span>Botón de Letra (Anti-spoilers)</span>
                </div>
                <p className="instruction-control-pill__desc">
                  Abre la letra completa protegida por una <strong>cortina anti-spoilers</strong>{' '}
                  que puedes mostrar u ocultar con un clic en cualquier momento del directo.
                </p>
              </div>

              <div className="instruction-control-pill instruction-control-pill--star">
                <div className="instruction-control-pill__head">
                  <Star size={18} className="text-crimson" aria-hidden="true" />
                  <span>Estrellas Mágicas (2 en todo el concurso)</span>
                </div>
                <p className="instruction-control-pill__desc">
                  Solo habrá <strong>2 Estrellas Mágicas</strong> en toda la gala. No necesitan
                  nota, tienen prioridad absoluta y pasan <strong>directas a Semifinales</strong>{' '}
                  saltándose Cuartos de forma distribuida (1 en cada semifinal).
                </p>
              </div>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
});
