import { memo } from 'react';
import { BookOpen, Clock, Gift, MessageCircle, Sparkles } from 'lucide-react';

export const InstructionsSection = memo(function InstructionsSection() {
  return (
    <section className="gala-section" id="como-participar" aria-labelledby="instructions-heading">
      <div className="instructions-container illuminated-box">
        <span className="corner-glow corner-glow--tl" aria-hidden="true" />
        <span className="corner-glow corner-glow--tr" aria-hidden="true" />
        <span className="corner-glow corner-glow--bl" aria-hidden="true" />
        <span className="corner-glow corner-glow--br" aria-hidden="true" />

        <div className="section-heading">
          <span className="section-heading__eyebrow">
            <BookOpen size={14} aria-hidden="true" />
            <span>Cómo Participar · Requisitos de las Canciones</span>
          </span>
          <h2 id="instructions-heading" className="section-heading__title">
            El Taller de Elfos
          </h2>
          <p className="section-heading__subtitle">
            Todo lo que necesitas saber para crear tu canción navideña y enviarla antes de la gala.
          </p>
        </div>

        <div className="instructions-grid">
          {/* Paso 1: Creación y duración máxima */}
          <article className="instruction-card">
            <span className="instruction-card__badge">Paso 1 · Creación y Duración</span>
            <Sparkles size={26} className="text-gold" aria-hidden="true" />
            <h3 className="instruction-card__title">Creada con SUNO AI · Máx. 2 min 30 s</h3>
            <p className="instruction-card__text">
              Todas las propuestas deben producirse con <strong>SUNO AI</strong> a partir de tus
              letras, prompts e ideas originales, con una{' '}
              <strong>duración máxima de 2 minutos y medio</strong>.
            </p>
            <span className="rule-pill">
              <Clock size={13} aria-hidden="true" />
              <span>Duración máxima: 2 min 30 s</span>
            </span>
            <ul className="instruction-card__list">
              <li>Cualquier género musical vale: pop, rock, synthwave, jazz, lo-fi o rap.</li>
              <li>Las canciones que superen los 2 minutos y medio no podrán entrar en la gala.</li>
            </ul>
          </article>

          {/* Paso 2: Temática */}
          <article className="instruction-card">
            <span className="instruction-card__badge">Paso 2 · Temática</span>
            <Gift size={26} className="text-crimson" aria-hidden="true" />
            <h3 className="instruction-card__title">Temática obligatoria: Navidad</h3>
            <p className="instruction-card__text">
              La <strong>temática navideña es obligatoria</strong> en todos los temas: villancicos
              modernos, Nochebuena, nieve, cenas familiares, turrón o humor invernal.
            </p>
            <ul className="instruction-card__list">
              <li>El espíritu festivo debe reflejarse tanto en la letra como en el ambiente.</li>
              <li>Originalidad, ritmo y toque personal suman puntos ante Ari y el chat.</li>
            </ul>
          </article>

          {/* Paso 3: Envío */}
          <article className="instruction-card">
            <span className="instruction-card__badge">Paso 3 · Envío</span>
            <MessageCircle size={26} className="text-twitch" aria-hidden="true" />
            <h3 className="instruction-card__title">Envío por Discord</h3>
            <p className="instruction-card__text">
              Habrá que enviar una <strong>foto</strong> (carátula) y el{' '}
              <strong>enlace de la canción</strong> al moderador <strong>Rubén</strong> por{' '}
              <strong>Discord</strong> antes de la gala.
            </p>
            <ul className="instruction-card__list">
              <li>Cada tarjeta acredita al usuario de Discord autor del regalo.</li>
              <li>Recuerda revisar que el enlace funcione y no supere los 2 minutos y medio.</li>
            </ul>
          </article>
        </div>
      </div>
    </section>
  );
});
