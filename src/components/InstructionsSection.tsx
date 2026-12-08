import { memo } from 'react';
import { BookOpen, FileText, Gift, MessageCircle, Sparkles, SlidersHorizontal } from 'lucide-react';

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
            <span>Guía Rápida de Participación y Directo</span>
          </span>
          <h2 id="instructions-heading" className="section-heading__title">
            Instrucciones de la Gala
          </h2>
          <p className="section-heading__subtitle">
            Todo lo que necesitas saber sobre cómo nacen las canciones y cómo se utilizan los
            controles interactivos de cada casilla en directo.
          </p>
        </div>

        <div className="instructions-grid">
          <article className="instruction-card">
            <span className="instruction-card__badge">Paso 1 · Creación</span>
            <Sparkles size={26} className="text-gold" aria-hidden="true" />
            <h3 className="instruction-card__title">Canciones creadas con SUNO AI</h3>
            <p className="instruction-card__text">
              Todas las canciones participantes están generadas con <strong>SUNO AI</strong> a
              partir de las letras, estilos e ideas originales de la comunidad.
            </p>
            <ul className="instruction-card__list">
              <li>Cualquier género musical es válido (pop, rock, synthwave, jazz, lo-fi...).</li>
              <li>Audio listo para reproducir directamente desde cada tarjeta.</li>
            </ul>
          </article>

          <article className="instruction-card">
            <span className="instruction-card__badge">Paso 2 · Temática</span>
            <Gift size={26} className="text-crimson" aria-hidden="true" />
            <h3 className="instruction-card__title">Temática obligatoria: Navidad</h3>
            <p className="instruction-card__text">
              La <strong>temática navideña es obligatoria</strong> en todas las propuestas:
              villancicos modernos, historias de invierno, Nochebuena, nieve, turrón o humor
              navideño.
            </p>
            <ul className="instruction-card__list">
              <li>Espíritu navideño presente en la letra y el ambiente del tema.</li>
              <li>Las 16 propuestas se descubren paso a paso como casillas de Adviento.</li>
            </ul>
          </article>

          <article className="instruction-card">
            <span className="instruction-card__badge">Paso 3 · Envío</span>
            <MessageCircle size={26} className="text-twitch" aria-hidden="true" />
            <h3 className="instruction-card__title">Propuestas enviadas por Discord</h3>
            <p className="instruction-card__text">
              Los participantes envían su canción, título, letra y pista misteriosa a través del
              servidor de <strong>Discord</strong> de la comunidad de ImArixu.
            </p>
            <ul className="instruction-card__list">
              <li>Cada tarjeta muestra el usuario de Discord autor del temazo.</li>
              <li>Catálogo editable fácilmente en <code>src/data/songs.ts</code>.</li>
            </ul>
          </article>

          <article className="instruction-card">
            <span className="instruction-card__badge">Paso 4 · Controles en Vivo</span>
            <SlidersHorizontal size={26} className="text-emerald" aria-hidden="true" />
            <h3 className="instruction-card__title">Ari (60%), Twitch (40%) y Letra</h3>
            <p className="instruction-card__text">
              Dentro de cada tarjeta revelada tienes tres controles clave para dirigir el directo:
            </p>
            <ul className="instruction-card__list">
              <li>
                <strong>Botón Ari (60%):</strong> abre el modal horizontal del <code>0</code> al{' '}
                <code>10</code> (paso <code>0.1</code>).
              </li>
              <li>
                <strong>Botón Twitch (40%):</strong> abre 30s en <strong>#imarixu</strong> con
                estrellas de colores por cada voto.
              </li>
              <li>
                <strong>
                  <FileText
                    size={13}
                    style={{ display: 'inline', verticalAlign: '-2px', marginRight: '4px' }}
                    aria-hidden="true"
                  />
                  Botón Letra:
                </strong>{' '}
                abre la letra con cortina <strong>anti-spoilers</strong> ocultable.
              </li>
            </ul>
          </article>
        </div>
      </div>
    </section>
  );
});
