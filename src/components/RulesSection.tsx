import { memo } from 'react';
import { Gift, Info, Scale, Sparkles, Star, Swords, Trophy, Users } from 'lucide-react';

export const RulesSection = memo(function RulesSection() {
  return (
    <section className="gala-section" id="normas" aria-labelledby="rules-heading">
      <div className="rules-container illuminated-box">
        <span className="corner-glow corner-glow--tl" aria-hidden="true" />
        <span className="corner-glow corner-glow--tr" aria-hidden="true" />
        <span className="corner-glow corner-glow--bl" aria-hidden="true" />
        <span className="corner-glow corner-glow--br" aria-hidden="true" />

        <div className="section-heading">
          <span className="section-heading__eyebrow">
            <Scale size={14} aria-hidden="true" />
            <span>Sistema del Directo · Normas de la Gala</span>
          </span>
          <h2 id="rules-heading" className="section-heading__title">
            El Pergamino de Papá Noel
          </h2>
          <p className="section-heading__subtitle">
            Cómo se revelan las 13 canciones, cómo funciona la votación 60/40 en Twitch y cómo se
            deciden los Duelos bajo el Muérdago.
          </p>
        </div>

        <div className="rules-grid">
          <article className="rule-card">
            <div className="rule-card__head">
              <span className="rule-card__icon" aria-hidden="true">
                <Gift size={24} className="text-crimson" />
              </span>
              <span className="rule-pill">13 Regalos · Anti-spoilers</span>
            </div>
            <h3 className="rule-card__title">Un clic para desenvolver cada temazo</h3>
            <p className="rule-card__text">
              Las <strong>13 canciones</strong> comienzan envueltas como Paquetes Sorpresa. Con un
              clic se abre el regalo con su carátula, reproductor integrado y letra protegida con{' '}
              <strong>cortina anti-spoilers</strong>.
            </p>
          </article>

          <article className="rule-card">
            <div className="rule-card__head">
              <span className="rule-card__icon" aria-hidden="true">
                <Users size={24} className="text-twitch" />
              </span>
              <span className="rule-pill">60% Ari · 40% Twitch</span>
            </div>
            <h3 className="rule-card__title">Voto del Trineo de Ari + Campanada del Chat</h3>
            <p className="rule-card__text">
              Ari puntúa del <strong>0 al 10</strong> (paso <code>0.1</code>) y{' '}
              <strong>los únicos votos del público que cuentan son los del chat de Twitch</strong>{' '}
              (<strong>#imarixu</strong>) durante 30 segundos, admitiendo decimales como{' '}
              <code>8,5</code> o <code>9.2</code>.
            </p>
            <span className="rule-card__formula">
              Nota Final = (Ari × 0.60) + (Chat × 0.40)
            </span>
          </article>

          <article className="rule-card">
            <div className="rule-card__head">
              <span className="rule-card__icon" aria-hidden="true">
                <Trophy size={24} className="text-emerald" />
              </span>
              <span className="rule-pill">4 por Nota + 2 Estrellas</span>
            </div>
            <h3 className="rule-card__title">Clasificación a la Fase Final</h3>
            <p className="rule-card__text">
              Las <strong>2 Estrellas Mágicas</strong> que conceda Ari pasan directas a{' '}
              <strong>Semifinales</strong> sin necesidad de nota, y las{' '}
              <strong>4 mejores canciones por puntuación</strong> entran a disputar los{' '}
              <strong>Cuartos de Final</strong> (6 temazos en total en el árbol).
            </p>
          </article>

          <article className="rule-card">
            <div className="rule-card__head">
              <span className="rule-card__icon" aria-hidden="true">
                <Swords size={24} className="text-gold" />
              </span>
              <span className="rule-pill">Árbol del Muérdago · 1vs1</span>
            </div>
            <h3 className="rule-card__title">Duelos bajo el Muérdago</h3>
            <p className="rule-card__text">
              Al pulsar <strong>«Revelar Duelos bajo el Muérdago»</strong>, las clasificadas suben
              en eliminatorias <strong>1vs1</strong> (Cuartos → Semis → Gran Final). Cada duelo se
              puede revelar o esconder de forma individual hasta coronar al gran campeón navideño.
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
              <em>Operación Temazo: Edición Navidad</em>. Premia al instante a esos temazos que
              brillan por encima de todo desde la primera escucha, dándoles un camino directo hacia
              la Gran Final.
            </p>
          </div>

          <div className="magic-star-info__grid">
            <div className="magic-star-info__item">
              <span className="magic-star-info__tag">
                <Sparkles size={13} aria-hidden="true" />
                <span>1 · Exclusiva (Solo 2 en todo el concurso)</span>
              </span>
              <p className="magic-star-info__text">
                Únicamente existen <strong>2 Estrellas Mágicas</strong> para repartir entre las 13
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
