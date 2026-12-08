import { memo } from 'react';
import { Crown, Heart, MessageSquare, Music, Radio } from 'lucide-react';

export const CreditsSection = memo(function CreditsSection() {
  return (
    <section className="gala-section" aria-labelledby="credits-heading">
      <div className="credits-section illuminated-box">
        <span className="corner-glow corner-glow--tl" aria-hidden="true" />
        <span className="corner-glow corner-glow--tr" aria-hidden="true" />
        <span className="corner-glow corner-glow--bl" aria-hidden="true" />
        <span className="corner-glow corner-glow--br" aria-hidden="true" />

        <div className="section-heading">
          <span className="section-heading__eyebrow">
            <Heart size={14} aria-hidden="true" />
            <span>Créditos de la Edición Navidad</span>
          </span>
          <h2 id="credits-heading" className="section-heading__title">
            Quienes hacen posible la Gala
          </h2>
        </div>

        <div className="credits-grid">
          <article className="credit-card credit-card--gold">
            <Crown size={24} className="text-gold" aria-hidden="true" />
            <span className="credit-card__role">Host & Jurado 60%</span>
            <h3 className="credit-card__name">ImArixu</h3>
            <span className="credit-card__handle">twitch.tv/imarixu</span>
            <p className="credit-card__desc">
              Presentadora oficial de Operación Temazo: Edición Navidad y responsable del 60% de la
              valoración y los Pases de Oro.
            </p>
          </article>

          <article className="credit-card credit-card--crimson">
            <MessageSquare size={24} className="text-crimson" aria-hidden="true" />
            <span className="credit-card__role">Compositores</span>
            <h3 className="credit-card__name">Comunidad Discord</h3>
            <span className="credit-card__handle">16 Propuestas Navideñas</span>
            <p className="credit-card__desc">
              Creadores de las letras, prompts, carátulas y pistas misteriosas enviadas al canal de
              Discord para competir en directo.
            </p>
          </article>

          <article className="credit-card credit-card--violet">
            <Radio size={24} className="text-twitch" aria-hidden="true" />
            <span className="credit-card__role">Jurado Popular 40%</span>
            <h3 className="credit-card__name">Chat de Twitch</h3>
            <span className="credit-card__handle">#imarixu en vivo</span>
            <p className="credit-card__desc">
              Cada voto del 0 al 10 durante los 30 segundos ilumina la pantalla con estrellas de
              colores y aporta el 40% de la nota final.
            </p>
          </article>

          <article className="credit-card credit-card--emerald">
            <Music size={24} className="text-emerald" aria-hidden="true" />
            <span className="credit-card__role">Producción Musical</span>
            <h3 className="credit-card__name">SUNO AI</h3>
            <span className="credit-card__handle">Motor creativo navideño</span>
            <p className="credit-card__desc">
              Herramienta con la que se generan todas las canciones navideñas originales que
              protagonizan la gala.
            </p>
          </article>
        </div>
      </div>
    </section>
  );
});
