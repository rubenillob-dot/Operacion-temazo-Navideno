import { memo } from 'react';
import { Award, Gift, Scale, Swords, Users } from 'lucide-react';

export const RulesSection = memo(function RulesSection() {
  return (
    <section className="gala-section" aria-labelledby="rules-heading">
      <div className="rules-container illuminated-box">
        <span className="corner-glow corner-glow--tl" aria-hidden="true" />
        <span className="corner-glow corner-glow--tr" aria-hidden="true" />
        <span className="corner-glow corner-glow--bl" aria-hidden="true" />
        <span className="corner-glow corner-glow--br" aria-hidden="true" />

        <div className="section-heading">
          <span className="section-heading__eyebrow">
            <Scale size={14} aria-hidden="true" />
            <span>Primera Fase · Normas de la Gala Navideña</span>
          </span>
          <h2 id="rules-heading" className="section-heading__title">
            El Pergamino de Papá Noel
          </h2>
          <p className="section-heading__subtitle">
            Las reglas oficiales de la noche: 16 canciones navideñas, ponderación 60/40 en directo,
            Estrella Mágica y doble torneo para que ningún temazo quede olvidado.
          </p>
        </div>

        <div className="rules-grid">
          <article className="rule-card">
            <div className="rule-card__head">
              <span className="rule-card__icon" aria-hidden="true">
                <Gift size={24} className="text-crimson" />
              </span>
              <span className="rule-pill">16 Regalos de Adviento</span>
            </div>
            <h3 className="rule-card__title">Un clic para desenvolver cada temazo</h3>
            <p className="rule-card__text">
              Las <strong>16 canciones</strong> comienzan envueltas como Paquetes Sorpresa. Con un
              solo clic se abre suavemente el regalo para mostrar su carátula, autor de Discord,
              reproductor, letra y botones de puntuación.
            </p>
          </article>

          <article className="rule-card">
            <div className="rule-card__head">
              <span className="rule-card__icon" aria-hidden="true">
                <Users size={24} className="text-twitch" />
              </span>
              <span className="rule-pill">60% Ari · 40% Chat</span>
            </div>
            <h3 className="rule-card__title">Voto del Trineo de Ari + Campanada del Chat</h3>
            <p className="rule-card__text">
              Ari puntúa del <strong>0 al 10</strong> (paso 0.1) y el chat de{' '}
              <strong>#imarixu</strong> vota durante 30 segundos admitiendo decimales (por ejemplo{' '}
              <code>8,5</code> o <code>9.2</code>) mientras caen estrellas de colores.
            </p>
            <span className="rule-card__formula">
              Nota Final = (Ari × 0.60) + (Chat × 0.40)
            </span>
          </article>

          <article className="rule-card">
            <div className="rule-card__head">
              <span className="rule-card__icon" aria-hidden="true">
                <Award size={24} className="text-gold" />
              </span>
              <span className="rule-pill">Estrella Mágica · Pase directo</span>
            </div>
            <h3 className="rule-card__title">Pase directo al Top 8</h3>
            <p className="rule-card__text">
              Si un temazo navideño brilla con luz propia, Ari puede concederle la{' '}
              <strong>Estrella Mágica</strong> (pase directo) desde su tarjeta para asegurar su
              plaza automática en los Duelos bajo el Muérdago.
            </p>
          </article>

          <article className="rule-card">
            <div className="rule-card__head">
              <span className="rule-card__icon" aria-hidden="true">
                <Swords size={24} className="text-emerald" />
              </span>
              <span className="rule-pill">Top 8 1vs1 + Copa Villancico</span>
            </div>
            <h3 className="rule-card__title">Duelos bajo el Muérdago y Torneo de los Duendes</h3>
            <p className="rule-card__text">
              Al <strong>Encender el Árbol Final</strong>, las <strong>8 mejores canciones</strong>{' '}
              compiten en el cuadro 1vs1 (Cuartos → Semis → Final), y las{' '}
              <strong>8 eliminadas</strong> pasan automáticamente a la{' '}
              <strong>Copa Villancico · Torneo de los Duendes</strong>.
            </p>
          </article>
        </div>
      </div>
    </section>
  );
});
