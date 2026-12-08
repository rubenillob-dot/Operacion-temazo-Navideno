import { memo, useState } from 'react';
import { Check, ChevronDown, ChevronUp, ShieldCheck, Sparkles, X } from 'lucide-react';
import type { CookieConsentChoice } from '../hooks/useCookieConsent';

export interface ChristmasCookieBannerProps {
  isVisible: boolean;
  isClosing: boolean;
  currentChoice: CookieConsentChoice | null;
  onAcceptAll: () => void;
  onAcceptEssential: () => void;
  onDismiss: () => void;
}

function GingerbreadCookieSvg() {
  return (
    <svg
      className="cookie-banner__icon-svg"
      viewBox="0 0 64 64"
      width="44"
      height="44"
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="gingerbread-grad" x1="12%" y1="8%" x2="88%" y2="92%">
          <stop offset="0%" stopColor="#e5a864" />
          <stop offset="55%" stopColor="#c27a38" />
          <stop offset="100%" stopColor="#8c4f1d" />
        </linearGradient>
      </defs>
      {/* Silueta galleta de jengibre / estrella festiva */}
      <circle
        cx="32"
        cy="32"
        r="27"
        fill="url(#gingerbread-grad)"
        stroke="#f4d58d"
        strokeWidth="2.4"
      />
      {/* Glaseado ondulado navideño */}
      <circle
        cx="32"
        cy="32"
        r="21.5"
        stroke="#fff6e6"
        strokeWidth="1.8"
        strokeDasharray="4 4"
        opacity="0.88"
      />
      {/* Estrella glaseada central */}
      <path
        d="M32 16 L35.6 25.4 L45.6 26.2 L37.9 32.8 L40.3 42.6 L32 37.2 L23.7 42.6 L26.1 32.8 L18.4 26.2 L28.4 25.4 Z"
        fill="#fff8eb"
        stroke="#f4d58d"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      {/* Bolitas de caramelo rubí y esmeralda */}
      <circle cx="32" cy="31" r="2.8" fill="#d92d4b" />
      <circle cx="20" cy="19" r="2" fill="#22a06b" />
      <circle cx="44" cy="19" r="2" fill="#d92d4b" />
      <circle cx="21" cy="45" r="2" fill="#d92d4b" />
      <circle cx="43" cy="45" r="2" fill="#22a06b" />
    </svg>
  );
}

export const ChristmasCookieBanner = memo(function ChristmasCookieBanner({
  isVisible,
  isClosing,
  currentChoice,
  onAcceptAll,
  onAcceptEssential,
  onDismiss,
}: ChristmasCookieBannerProps) {
  const [showDetails, setShowDetails] = useState(false);

  if (!isVisible) return null;

  return (
    <aside
      className={`cookie-banner ${isClosing ? 'cookie-banner--closing' : ''}`}
      role="region"
      aria-label="Aviso de Galletas Navideñas y almacenamiento local"
    >
      <div className="cookie-banner__card illuminated-box">
        <span className="corner-glow corner-glow--tl" aria-hidden="true" />
        <span className="corner-glow corner-glow--tr" aria-hidden="true" />
        <span className="corner-glow corner-glow--bl" aria-hidden="true" />
        <span className="corner-glow corner-glow--br" aria-hidden="true" />

        <div className="cookie-banner__top">
          <div className="cookie-banner__brand">
            <div className="cookie-banner__icon">
              <GingerbreadCookieSvg />
            </div>

            <div className="cookie-banner__copy">
              <div className="cookie-banner__eyebrow">
                <Sparkles size={12} aria-hidden="true" />
                <span>Cookies del Taller · 100% Local</span>
                {currentChoice && (
                  <span className="cookie-banner__current">
                    Actual: {currentChoice === 'accepted' ? 'Todas aceptadas' : 'Solo esenciales'}
                  </span>
                )}
              </div>

              <h2 className="cookie-banner__title">Galletas Navideñas del Taller</h2>

              <p className="cookie-banner__text">
                Usamos almacenamiento local en tu navegador (<code>localStorage</code>) para recordar
                el volumen, los Regalos de Adviento abiertos, las puntuaciones 60/40 y tus
                preferencias de la gala sin enviar datos a servidores externos.
              </p>
            </div>
          </div>

          {currentChoice !== null && (
            <button
              type="button"
              className="cookie-banner__close"
              onClick={onDismiss}
              aria-label="Cerrar aviso de galletas sin cambiar la preferencia"
              title="Cerrar"
            >
              <X size={16} aria-hidden="true" />
            </button>
          )}
        </div>

        {showDetails && (
          <div className="cookie-banner__details">
            <div className="cookie-banner__detail-item">
              <ShieldCheck size={15} className="text-emerald" aria-hidden="true" />
              <span>
                <strong>Esenciales del Taller:</strong> guardan tu elección de cookies y el progreso
                local de la gala (regalos abiertos, notas 60/40 y cruces) para que no se pierda al
                recargar en GitHub Pages.
              </span>
            </div>
            <div className="cookie-banner__detail-item">
              <Sparkles size={15} className="text-gold" aria-hidden="true" />
              <span>
                <strong>Preferencias festivas:</strong> recuerdan el nivel de volumen del trineo y
                ajustes visuales en tu propio dispositivo. Sin anuncios ni rastreadores de terceros.
              </span>
            </div>
          </div>
        )}

        <div className="cookie-banner__footer">
          <button
            type="button"
            className="cookie-banner__details-toggle"
            onClick={() => setShowDetails((prev) => !prev)}
            aria-expanded={showDetails}
          >
            {showDetails ? (
              <>
                <ChevronUp size={15} aria-hidden="true" />
                <span>Ocultar detalles</span>
              </>
            ) : (
              <>
                <ChevronDown size={15} aria-hidden="true" />
                <span>¿Qué guardamos en tu navegador?</span>
              </>
            )}
          </button>

          <div className="cookie-banner__actions">
            <button
              type="button"
              className="btn btn--glass btn--sm"
              onClick={onAcceptEssential}
            >
              <span>Solo esenciales</span>
            </button>

            <button
              type="button"
              className="btn btn--gold btn--sm"
              onClick={onAcceptAll}
            >
              <Check size={15} aria-hidden="true" />
              <span>Aceptar galletas</span>
            </button>
          </div>
        </div>
      </div>
    </aside>
  );
});
