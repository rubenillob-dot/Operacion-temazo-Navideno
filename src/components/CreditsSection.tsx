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
            <span className="credit-card__role">Host · Presentadora</span>
            <h3 className="credit-card__name">ImArixu</h3>
            <span className="credit-card__handle">twitch.tv/imarixu</span>
            <p className="credit-card__desc">
              Presentadora de la gala navideña, responsable del Voto del Trineo y guardiana de las
              2 Estrellas Mágicas.
            </p>
          </article>

          <article className="credit-card credit-card--crimson">
            <MessageSquare size={24} className="text-crimson" aria-hidden="true" />
            <span className="credit-card__role">Compositores y Organización</span>
            <h3 className="credit-card__name">Comunidad Discord &amp; Rubén</h3>
            <span className="credit-card__handle">16 Regalos de Adviento</span>
            <p className="credit-card__desc">
              Autores de las 16 propuestas navideñas y moderación de Rubén en Discord encargados de
              dar vida al repertorio de la gala.
            </p>
          </article>

          <article className="credit-card credit-card--violet">
            <Radio size={24} className="text-twitch" aria-hidden="true" />
            <span className="credit-card__role">Jurado Popular en Vivo</span>
            <h3 className="credit-card__name">Chat de Twitch</h3>
            <span className="credit-card__handle">#imarixu en directo</span>
            <p className="credit-card__desc">
              El público oficial del concurso que decide el 40% de cada nota y anima cada duelo
              navideño en directo.
            </p>
          </article>

          <article className="credit-card credit-card--emerald">
            <Music size={24} className="text-emerald" aria-hidden="true" />
            <span className="credit-card__role">Producción Musical</span>
            <h3 className="credit-card__name">SUNO AI</h3>
            <span className="credit-card__handle">Taller sonoro navideño</span>
            <p className="credit-card__desc">
              Herramienta creativa utilizada por la comunidad para producir los temas originales de
              esta edición.
            </p>
          </article>
        </div>
      </div>
    </section>
  );
});
