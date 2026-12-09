import { memo } from 'react';
import { Award, Gift, Info, Scale, Sparkles, Star, Swords, Users } from 'lucide-react';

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
              Ari puntúa del <strong>0 al 10</strong> (paso 0.1) y{' '}
              <strong>los únicos votos del público que cuentan son los del chat de Twitch</strong>{' '}
              (<strong>#imarixu</strong>), que vota durante 30 segundos admitiendo decimales (por
              ejemplo <code>8,5</code> o <code>9.2</code>) mientras caen estrellas de colores.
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
              <span className="rule-pill">Estrella Mágica · Máx. 2 en la gala</span>
            </div>
            <h3 className="rule-card__title">Pase directo a Semifinales (sin nota)</h3>
            <p className="rule-card__text">
              Ari dispone de <strong>2 Estrellas Mágicas</strong> en todo el concurso. Las canciones
              que la reciban <strong>no necesitan puntuación</strong>, tienen prioridad absoluta y
              saltan los Cuartos para pasar <strong>directas a Semifinales</strong> de forma
              distribuida.
            </p>
          </article>

          <article className="rule-card">
            <div className="rule-card__head">
              <span className="rule-card__icon" aria-hidden="true">
                <Swords size={24} className="text-emerald" />
              </span>
              <span className="rule-pill">Árbol del Muérdago + Copa Villancico</span>
            </div>
            <h3 className="rule-card__title">Duelos bajo el Muérdago y Torneo de los Duendes</h3>
            <p className="rule-card__text">
              Al pulsar <strong>Revelar Duelos bajo el Muérdago</strong>, las Estrellas Mágicas
              ocupan su plaza directa en Semifinales, las mejores notas disputan Cuartos para
              retarlas y los <strong>8 mejores no clasificados</strong> pasan a la{' '}
              <strong>Copa Villancico · Torneo de los Duendes</strong>.
            </p>
          </article>
        </div>

        {/* Apartado informativo dedicado: ¿Qué es la Estrella Mágica y qué hace? */}
        <aside
          id="estrella-magica-info"
          className="magic-star-info"
          aria-labelledby="magic-star-info-heading"
        >
          <div className="magic-star-info__head">
            <span className="magic-star-info__eyebrow">
              <Info size={14} aria-hidden="true" />
              <span>Información Oficial · Comodín Dorado de la Gala</span>
            </span>
            <h3 id="magic-star-info-heading" className="magic-star-info__title">
              <Star size={20} className="text-gold" aria-hidden="true" />
              <span>¿Qué es la Estrella Mágica y qué hace?</span>
            </h3>
            <p className="magic-star-info__lead">
              La <strong>Estrella Mágica</strong> es el privilegio navideño más poderoso de{' '}
              <em>Operación Temazo: Edición Navidad</em>. Está pensada para premiar al instante a
              esos temazos que brillan por encima de todo desde la primera escucha, garantizándoles
              un camino privilegiado hacia la Gran Final.
            </p>
          </div>

          <div className="magic-star-info__grid">
            <div className="magic-star-info__item">
              <span className="magic-star-info__tag">
                <Sparkles size={13} aria-hidden="true" />
                <span>1 · Exclusiva (Solo 2 en todo el concurso)</span>
              </span>
              <p className="magic-star-info__text">
                Únicamente existen <strong>2 Estrellas Mágicas</strong> para repartir entre las 16
                canciones participantes. Si ya se han usado ambas, habría que retirar una antes de
                reasignarla a otro temazo.
              </p>
            </div>

            <div className="magic-star-info__item">
              <span className="magic-star-info__tag">
                <Sparkles size={13} aria-hidden="true" />
                <span>2 · Sin necesidad de nota y con prioridad absoluta</span>
              </span>
              <p className="magic-star-info__text">
                Una canción con Estrella Mágica <strong>no necesita recibir nota</strong> ni de Ari
                ni del chat de Twitch para clasificarse. Su estrella prevalece automáticamente por
                encima de cualquier puntuación numérica.
              </p>
            </div>

            <div className="magic-star-info__item">
              <span className="magic-star-info__tag">
                <Sparkles size={13} aria-hidden="true" />
                <span>3 · Salta Cuartos directo a Semifinales</span>
              </span>
              <p className="magic-star-info__text">
                Al pulsar <strong>«Revelar Duelos bajo el Muérdago»</strong>, los temazos con
                Estrella Mágica <strong>se saltan la ronda de Cuartos de Final</strong> y aparecen
                colocados automáticamente en <strong>Semifinales</strong>, esperando a su rival.
              </p>
            </div>

            <div className="magic-star-info__item">
              <span className="magic-star-info__tag">
                <Sparkles size={13} aria-hidden="true" />
                <span>4 · Distribuida para una Gran Final épica</span>
              </span>
              <p className="magic-star-info__text">
                Cuando se conceden las <strong>2 Estrellas Mágicas</strong>, el árbol las reparte de
                manera equilibrada —<strong>una en Semifinal #1 y otra en Semifinal #2</strong>—
                para que nunca se enfrenten antes de tiempo y puedan encontrarse en la Gran Final.
              </p>
            </div>
          </div>
        </aside>
      </div>
    </section>
  );
});
