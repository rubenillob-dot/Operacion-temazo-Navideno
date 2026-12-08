import { memo } from 'react';
import { Award, Scale, Sparkles, Swords, Users } from 'lucide-react';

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
            <span>Primera Fase · Normativa Oficial</span>
          </span>
          <h2 id="rules-heading" className="section-heading__title">
            Reglas de la Gala Navideña
          </h2>
          <p className="section-heading__subtitle">
            16 temazos navideños compiten por entrar al Top 8 de la Gran Fase Final 1vs1. Ninguna
            canción se queda atrás: las 8 restantes disputarán la Copa Villancico.
          </p>
        </div>

        <div className="rules-grid">
          <article className="rule-card">
            <span className="rule-card__icon" aria-hidden="true">
              <Sparkles size={22} className="text-gold" />
            </span>
            <span className="rule-pill">16 Participantes</span>
            <h3 className="rule-card__title">Revelación clic a clic</h3>
            <p className="rule-card__text">
              Las 16 canciones comienzan envueltas como regalos de Adviento. Cada clic sobre la
              casilla revela pista, autor de Discord con carátula y, finalmente, el temazo completo.
            </p>
          </article>

          <article className="rule-card">
            <span className="rule-card__icon" aria-hidden="true">
              <Users size={22} className="text-twitch" />
            </span>
            <span className="rule-pill">60% Ari · 40% Chat</span>
            <h3 className="rule-card__title">Puntuación de 0 a 10</h3>
            <p className="rule-card__text">
              Ari puntúa del <strong>0 al 10</strong> (paso 0.1) y el chat de{' '}
              <strong>#imarixu</strong> vota durante 30s admitiendo decimales (ej.{' '}
              <code>8,5</code> o <code>9.2</code>). Nota final:{' '}
              <code>(Ari × 0.60) + (Chat × 0.40)</code>.
            </p>
          </article>

          <article className="rule-card">
            <span className="rule-card__icon" aria-hidden="true">
              <Award size={22} className="text-gold" />
            </span>
            <span className="rule-pill">Pase de Oro opcional</span>
            <h3 className="rule-card__title">Billete directo al Top 8</h3>
            <p className="rule-card__text">
              Si un temazo conquista el corazón de la gala, Ari puede activar su{' '}
              <strong>Pase de Oro</strong> en la tarjeta para garantizarle plaza automática en la
              Fase Final.
            </p>
          </article>

          <article className="rule-card">
            <span className="rule-card__icon" aria-hidden="true">
              <Swords size={22} className="text-emerald" />
            </span>
            <span className="rule-pill">Top 8 + Copa Villancico</span>
            <h3 className="rule-card__title">Doble cuadro 1vs1</h3>
            <p className="rule-card__text">
              Las <strong>8 mejores</strong> pasan al cuadro principal (Cuartos → Semis → Final) y
              las <strong>8 eliminadas</strong> entran automáticamente en la{' '}
              <strong>Copa Villancico</strong> de consolación.
            </p>
          </article>
        </div>
      </div>
    </section>
  );
});
