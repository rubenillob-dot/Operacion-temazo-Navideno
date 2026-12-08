import { memo, useCallback, useEffect, useRef, useState } from 'react';
import {
  BookOpen,
  Check,
  Copy,
  Crown,
  ExternalLink,
  Gift,
  MessageSquare,
  Music2,
  PencilLine,
  Radio,
  Snowflake,
  Sparkles,
  Swords,
  Trophy,
} from 'lucide-react';

export interface InstructionsSectionProps {
  onGoToReveal: () => void;
  onOpenEditor: () => void;
  onGoToTournament: () => void;
}

const DISCORD_TEMPLATE = `🎄 PROPUESTA OPERACIÓN TEMAZO: EDICIÓN NAVIDAD (SUNO AI)
• Título del temazo: [Nombre de tu canción navideña]
• Autor Discord: @tu_usuario
• Enlace SUNO AI: https://suno.com/song/...
• Estilo / Género: [Pop / Rock / Metal / Synthwave / Lo-fi / Villancico / Jazz...]
• Pista misteriosa (sin spoiler): [Frase divertida para la fase 1 de revelación]
• Nota para la gala: [Curiosidad breve sobre cómo la creaste en SUNO AI]`;

const ACCEPTED_GENRES = [
  'Pop navideño',
  'Rock / Metal',
  'Synthwave',
  'Lo-fi invernal',
  'Villancico moderno',
  'Jazz / Swing',
  'Electrónica',
  'Cualquier género',
] as const;

const CHRISTMAS_THEMES = [
  'Navidad & Nochebuena',
  'Invierno & nieve',
  'Turrón & cenas',
  'Regalos & árbol',
  'Reyes Magos',
  'Espíritu festivo',
] as const;

export const InstructionsSection = memo(function InstructionsSection({
  onGoToReveal,
  onOpenEditor,
  onGoToTournament,
}: InstructionsSectionProps) {
  const [copied, setCopied] = useState(false);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const handleCopyTemplate = useCallback(async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(DISCORD_TEMPLATE);
      } else {
        const textarea = document.createElement('textarea');
        textarea.value = DISCORD_TEMPLATE;
        textarea.setAttribute('readonly', '');
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
      }

      setCopied(true);
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = window.setTimeout(() => {
        setCopied(false);
        copyTimerRef.current = null;
      }, 2400);
    } catch {
      setCopied(false);
    }
  }, []);

  return (
    <section className="instructions-section" aria-labelledby="instructions-heading">
      <div className="instructions-hero">
        <div className="instructions-hero__content">
          <div className="instructions-hero__kicker text-kicker">
            <BookOpen size={14} aria-hidden="true" />
            <span>Guía Oficial · SUNO AI &amp; Comunidad de Discord</span>
          </div>

          <h2 id="instructions-heading" className="instructions-hero__title">
            Reglas de la Gala <span className="text-gold-gradient">SUNO AI Navideña</span>
          </h2>

          <p className="instructions-hero__desc">
            Las 16 casillas de <strong>Operación Temazo: Edición Navidad</strong> reúnen temazos
            navideños originales creados por la comunidad con <strong>SUNO AI</strong> y enviados a
            través de <strong>Discord</strong>. Aquí tienes todo lo que necesitas para participar,
            revelar las canciones en directo y votar junto al chat de{' '}
            <a
              className="instructions-inline-link"
              href="https://www.twitch.tv/imarixu"
              target="_blank"
              rel="noopener noreferrer"
            >
              twitch.tv/imarixu
            </a>
            .
          </p>

          <div className="instructions-hero__badges" aria-label="Resumen de requisitos">
            <span className="instructions-pill instructions-pill--gold">
              <Music2 size={13} aria-hidden="true" />
              <span>100% Producido con SUNO AI</span>
            </span>
            <span className="instructions-pill instructions-pill--crimson">
              <Snowflake size={13} aria-hidden="true" />
              <span>Temática Navideña Obligatoria</span>
            </span>
            <span className="instructions-pill instructions-pill--emerald">
              <MessageSquare size={13} aria-hidden="true" />
              <span>Propuestas vía Discord</span>
            </span>
            <span className="instructions-pill">
              <Crown size={13} aria-hidden="true" />
              <span>Votación 60% Ari · 40% Twitch</span>
            </span>
          </div>
        </div>
      </div>

      <div className="instructions-grid">
        {/* 1. Producción con SUNO AI */}
        <article className="instructions-card instructions-card--suno">
          <header className="instructions-card__header">
            <div className="instructions-card__icon instructions-card__icon--gold" aria-hidden="true">
              <Sparkles size={20} />
            </div>
            <div>
              <span className="instructions-card__step">Regla 01 · Creación musical</span>
              <h3 className="instructions-card__title">Producción con SUNO AI</h3>
            </div>
          </header>

          <p className="instructions-card__text">
            Todas las canciones del concurso deben crearse y producirse utilizando{' '}
            <strong>SUNO AI</strong>. Puedes escribir tu propia letra navideña, experimentar con
            estilos inesperados o fusionar géneros: <strong>cualquier género musical es bienvenido</strong>.
          </p>

          <div className="instructions-tags" aria-label="Ejemplos de géneros admitidos">
            {ACCEPTED_GENRES.map((genre) => (
              <span key={genre} className="instructions-tag">
                {genre}
              </span>
            ))}
          </div>

          <div className="instructions-card__footer">
            <a
              className="btn btn-secondary btn-sm"
              href="https://suno.com"
              target="_blank"
              rel="noopener noreferrer"
            >
              <Music2 size={14} aria-hidden="true" />
              <span>Ir a SUNO AI</span>
              <ExternalLink size={12} aria-hidden="true" />
            </a>
          </div>
        </article>

        {/* 2. Temática 100% Navideña */}
        <article className="instructions-card instructions-card--christmas">
          <header className="instructions-card__header">
            <div
              className="instructions-card__icon instructions-card__icon--crimson"
              aria-hidden="true"
            >
              <Snowflake size={20} />
            </div>
            <div>
              <span className="instructions-card__step">Regla 02 · Requisito obligatorio</span>
              <h3 className="instructions-card__title">Temática 100% Navideña</h3>
            </div>
          </header>

          <p className="instructions-card__text">
            La letra, la historia o la atmósfera de tu temazo deben girar claramente en torno a la{' '}
            <strong>Navidad</strong>. Vale desde un himno épico de Nochebuena hasta una canción
            divertida sobre cenas familiares, turrón o regalos de última hora.
          </p>

          <div className="instructions-tags" aria-label="Motivos navideños válidos">
            {CHRISTMAS_THEMES.map((theme) => (
              <span key={theme} className="instructions-tag instructions-tag--festive">
                {theme}
              </span>
            ))}
          </div>

          <p className="instructions-card__note">
            Consejo: cuida el estribillo y el toque navideño en los primeros 30 segundos para
            conquistar tanto a Ari como al chat durante la votación en directo.
          </p>
        </article>

        {/* 3. Envío de propuestas por Discord */}
        <article className="instructions-card instructions-card--discord instructions-card--wide">
          <header className="instructions-card__header">
            <div
              className="instructions-card__icon instructions-card__icon--emerald"
              aria-hidden="true"
            >
              <MessageSquare size={20} />
            </div>
            <div>
              <span className="instructions-card__step">Regla 03 · Cómo participar</span>
              <h3 className="instructions-card__title">Envío de propuestas por Discord</h3>
            </div>
          </header>

          <p className="instructions-card__text">
            Para entrar en el tablero de las 16 casillas, publica tu propuesta en el canal oficial
            del concurso dentro del <strong>Discord de la comunidad</strong> siguiendo estos pasos:
          </p>

          <ol className="instructions-steps">
            <li className="instructions-steps__item">
              <span className="instructions-steps__num">1</span>
              <div>
                <strong>Título y @usuario de Discord</strong>
                <span>Indica el nombre del temazo y tu usuario para acreditarte en la gala.</span>
              </div>
            </li>
            <li className="instructions-steps__item">
              <span className="instructions-steps__num">2</span>
              <div>
                <strong>Enlace público de SUNO AI y estilo</strong>
                <span>Comparte la URL de tu canción en SUNO AI y el género musical elegido.</span>
              </div>
            </li>
            <li className="instructions-steps__item">
              <span className="instructions-steps__num">3</span>
              <div>
                <strong>Pista misteriosa sin spoilers</strong>
                <span>
                  Añade una pista divertida para la revelación clic a clic (Paso 1: Pista · Paso 2:
                  Autor Discord y nota · Paso 3: Temazo revelado).
                </span>
              </div>
            </li>
          </ol>

          <div className="instructions-format-box">
            <div className="instructions-format-box__header">
              <span className="instructions-format-box__label">
                Ejemplo de envío listo para Discord
              </span>
              <button
                type="button"
                className={`btn btn-sm ${copied ? 'btn-emerald' : 'btn-secondary'}`}
                onClick={handleCopyTemplate}
              >
                {copied ? (
                  <>
                    <Check size={14} aria-hidden="true" />
                    <span>¡Copiado!</span>
                  </>
                ) : (
                  <>
                    <Copy size={14} aria-hidden="true" />
                    <span>Copiar plantilla</span>
                  </>
                )}
              </button>
            </div>
            <pre className="instructions-format-box__code">
              <code>{DISCORD_TEMPLATE}</code>
            </pre>
          </div>
        </article>

        {/* 4. Sistema de votación de la Gala (60% Ari / 40% Twitch) */}
        <article className="instructions-card instructions-card--voting instructions-card--wide">
          <header className="instructions-card__header">
            <div className="instructions-card__icon instructions-card__icon--gold" aria-hidden="true">
              <Crown size={20} />
            </div>
            <div>
              <span className="instructions-card__step">Regla 04 · Puntuación y Eliminatorias</span>
              <h3 className="instructions-card__title">
                Sistema de Votación de la Gala (60% Ari / 40% Twitch)
              </h3>
            </div>
          </header>

          <p className="instructions-card__text">
            Cada canción del tablero y cada enfrentamiento 1vs1 cuenta con dos botones de votación
            independientes que se combinan automáticamente en la puntuación ponderada oficial:
          </p>

          <div className="instructions-voting-split">
            <div className="instructions-vote-box instructions-vote-box--ari">
              <div className="instructions-vote-box__head">
                <span className="instructions-vote-chip instructions-vote-chip--ari">
                  <Crown size={14} aria-hidden="true" />
                  <span>ARI · 60%</span>
                </span>
                <span className="instructions-vote-box__meta">Nota de 0 a 10</span>
              </div>
              <p>
                Pulsa el botón independiente <strong>ARI 60%</strong> en cualquier tarjeta o duelo
                para asignar la valoración en directo de Ari (con botones rápidos y deslizador de
                precisión).
              </p>
            </div>

            <div className="instructions-vote-box instructions-vote-box--twitch">
              <div className="instructions-vote-box__head">
                <span className="instructions-vote-chip instructions-vote-chip--twitch">
                  <Radio size={14} aria-hidden="true" />
                  <span>TWITCH · 40%</span>
                </span>
                <span className="instructions-vote-box__meta">30s en #imarixu</span>
              </div>
              <p>
                Pulsa <strong>TWITCH 40%</strong> para abrir una ventana de{' '}
                <strong>30 segundos</strong> en{' '}
                <a
                  className="instructions-inline-link"
                  href="https://www.twitch.tv/imarixu"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  twitch.tv/imarixu
                </a>
                . Cada voto válido del chat se celebra en directo con{' '}
                <strong>estrellas de colores</strong> sobre la gala.
              </p>
            </div>
          </div>

          <div className="instructions-roadmap">
            <div className="instructions-roadmap__item">
              <Swords size={16} aria-hidden="true" />
              <div>
                <strong>Torneo Principal (16 → 8 → Semis → Gran Final)</strong>
                <span>
                  Duelos 1vs1 eliminatorios hasta coronar al gran campeón navideño de Operación
                  Temazo.
                </span>
              </div>
            </div>

            <div className="instructions-roadmap__item">
              <Trophy size={16} aria-hidden="true" />
              <div>
                <strong>Repesca: Copa Villancico (8 eliminados)</strong>
                <span>
                  Los 8 temazos que caigan en octavos pasan automáticamente al cuadro de consolación
                  para disputar su propia copa navideña.
                </span>
              </div>
            </div>
          </div>
        </article>
      </div>

      {/* CTA al pie */}
      <footer className="instructions-cta">
        <div className="instructions-cta__copy">
          <h3 className="instructions-cta__title">¿Todo listo para encender las luces de la gala?</h3>
          <p className="instructions-cta__desc">
            Carga las propuestas recibidas en Discord, revela las 16 casillas clic a clic o salta
            directamente al cuadro de duelos 1vs1.
          </p>
        </div>

        <div className="instructions-cta__actions">
          <button type="button" className="btn btn-gold" onClick={onGoToReveal}>
            <Gift size={16} aria-hidden="true" />
            <span>Tablero de 16 Casillas</span>
          </button>

          <button type="button" className="btn btn-secondary" onClick={onOpenEditor}>
            <PencilLine size={16} aria-hidden="true" />
            <span>Gestionar propuestas Discord</span>
          </button>

          <button type="button" className="btn btn-emerald" onClick={onGoToTournament}>
            <Swords size={16} aria-hidden="true" />
            <span>Ir al Torneo 1vs1</span>
          </button>
        </div>
      </footer>
    </section>
  );
});
