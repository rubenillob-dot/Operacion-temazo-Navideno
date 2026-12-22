import { memo, useEffect, type MouseEvent } from 'react';
import { Crown, Pause, Play, Radio, Swords, X, ZoomIn } from 'lucide-react';
import { formatAudioTime, playSfx, useAudioState, useTrackDuration } from '../services/audioEngine';
import { calculateFinalScore } from '../services/scoring';
import type { DuelMatch, GalaSong } from '../types/gala';

export interface BattleModalProps {
  match: DuelMatch | null;
  songA: GalaSong | null;
  songB: GalaSong | null;
  onClose: () => void;
  onSelectWinner: (matchId: string, winnerId: string) => void;
  onStartDuelTwitchVote: (match: DuelMatch, songA: GalaSong, songB: GalaSong) => void;
  onOpenCover?: (song: GalaSong) => void;
}

export const BattleModal = memo(function BattleModal({
  match,
  songA,
  songB,
  onClose,
  onSelectWinner,
  onStartDuelTwitchVote,
  onOpenCover,
}: BattleModalProps) {
  const audio = useAudioState();
  const durationA = useTrackDuration(songA?.audio ?? '', Boolean(match && songA));
  const durationB = useTrackDuration(songB?.audio ?? '', Boolean(match && songB));

  useEffect(() => {
    if (!match) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [match, onClose]);

  if (!match || !songA || !songB) return null;

  const totalVotes = match.battleVotesA + match.battleVotesB;
  const pctA = totalVotes > 0 ? Math.round((match.battleVotesA / totalVotes) * 100) : 50;
  const pctB = 100 - pctA;

  const renderContender = (song: GalaSong, side: 'a' | 'b', optionNum: 1 | 2) => {
    const trackId = `battle-${match.id}-${song.id}`;
    const isCurrent = audio.activeTrackId === trackId;
    const isPlaying = isCurrent && audio.isPlaying;
    const progress =
      isCurrent && audio.duration > 0
        ? Math.min(100, (audio.currentTime / audio.duration) * 100)
        : 0;
    const finalScore = calculateFinalScore(song.notaAri, song.notaChat);
    const isWinner = match.winnerId === song.id;
    const votes = side === 'a' ? match.battleVotesA : match.battleVotesB;
    const songIndex = Math.max(0, song.numero - 1);

    const handleSeek = (event: MouseEvent<HTMLDivElement>) => {
      const rect = event.currentTarget.getBoundingClientRect();
      if (rect.width <= 0) return;
      const ratio = Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width));
      if (!isCurrent) {
        audio.playTrack(trackId, song.audio, songIndex);
      }
      audio.seek(ratio);
    };

    return (
      <div
        className={`battle-card battle-card--${side} ${isWinner ? 'battle-card--winner' : ''}`}
      >
        <span className="battle-card__corner-badge">
          Opción {optionNum} · {finalScore !== null ? `Nota ${finalScore.toFixed(2)}` : `#${song.numero}`}
        </span>

        <div className="battle-card__header">
          <button
            type="button"
            className="battle-card__cover cover-zoom-btn"
            onClick={() => onOpenCover?.(song)}
            title="Ver imagen en grande"
            aria-label={`Ver carátula de ${song.titulo} en grande`}
          >
            <img
              src={song.caratula}
              alt={`Carátula de ${song.titulo}`}
              onError={(e) => {
                e.currentTarget.src = './assets/imagen/cover-default.svg';
              }}
            />
            <span className="cover-zoom-overlay" aria-hidden="true">
              <span className="cover-zoom-overlay__badge">
                <ZoomIn size={18} strokeWidth={2.2} />
              </span>
            </span>
          </button>
          <div>
            <h4 className="battle-card__title">{song.titulo}</h4>
            <p className="battle-card__author">{song.autor}</p>
            <p className="battle-card__author">{song.genero}</p>
          </div>
        </div>

        <div className="audio-player">
          <button
            type="button"
            className="audio-player__play"
            onClick={() => audio.toggleTrack(trackId, song.audio, songIndex)}
            aria-label={isPlaying ? `Pausar ${song.titulo}` : `Reproducir ${song.titulo}`}
          >
            {isPlaying ? <Pause size={15} aria-hidden="true" /> : <Play size={15} aria-hidden="true" />}
          </button>

          <div
            className="audio-player__bar"
            role="slider"
            tabIndex={0}
            aria-label={`Progreso de ${song.titulo}`}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(progress)}
            onClick={handleSeek}
          >
            <div className="audio-player__fill" style={{ width: `${progress.toFixed(1)}%` }} />
          </div>

          <span className="audio-player__time">
            {isCurrent ? formatAudioTime(audio.currentTime) : '0:00'} /{' '}
            {isCurrent && audio.duration > 0
              ? formatAudioTime(audio.duration)
              : (side === 'a' ? durationA : durationB) !== null
                ? formatAudioTime((side === 'a' ? durationA : durationB) as number)
                : '--:--'}
          </span>
        </div>

        {totalVotes > 0 && (
          <p className="battle-card__author">
            Campanada del Chat (opción {optionNum}): <strong className="text-gold">{votes}</strong> (
            {side === 'a' ? pctA : pctB}%)
          </p>
        )}

        <button
          type="button"
          className={`btn ${side === 'a' ? 'btn--gold' : 'btn--crimson'}`}
          onClick={() => {
            playSfx('victory');
            onSelectWinner(match.id, song.id);
            onClose();
          }}
        >
          <Crown size={16} aria-hidden="true" />
          <span>{isWinner ? 'Ganador actual ✓' : `Coronar ganador (Opción ${optionNum})`}</span>
        </button>
      </div>
    );
  };

  return (
    <div
      className="gala-modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="battle-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="gala-modal__dialog battle-modal__dialog illuminated-box">
        <span className="corner-glow corner-glow--tl" aria-hidden="true" />
        <span className="corner-glow corner-glow--tr" aria-hidden="true" />
        <span className="corner-glow corner-glow--bl" aria-hidden="true" />
        <span className="corner-glow corner-glow--br" aria-hidden="true" />

        <div className="gala-modal__header">
          <div>
            <h3 id="battle-modal-title" className="gala-modal__title">
              <Swords
                size={18}
                style={{ display: 'inline', verticalAlign: '-3px', marginRight: '8px' }}
                aria-hidden="true"
              />
              {match.roundLabel} · Duelo #{match.matchNumber}
            </h3>
            <p className="gala-modal__subtitle">
              Escucha ambos temazos, abre la Campanada del Chat 1 vs 2 si quieres y corona al
              vencedor del cruce.
            </p>
          </div>

          <button
            type="button"
            className="gala-modal__close"
            onClick={onClose}
            aria-label="Cerrar duelo"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        <div className="battle-vs-grid">
          {renderContender(songA, 'a', 1)}
          <div className="battle-vs-crest" aria-hidden="true">
            VS
          </div>
          {renderContender(songB, 'b', 2)}
        </div>

        {totalVotes > 0 && (
          <div className="battle-vote-bar" aria-label={`Reparto de votos: ${pctA}% frente a ${pctB}%`}>
            <div className="battle-vote-bar__fill-a" style={{ width: `${pctA}%` }} />
            <div className="battle-vote-bar__fill-b" style={{ width: `${pctB}%` }} />
          </div>
        )}

        <div className="battle-modal__twitch-bar">
          <span className="gala-modal__subtitle" style={{ margin: 0 }}>
            ¿Quieres abrir la <strong>Campanada del Chat (1 vs 2)</strong> en{' '}
            <strong>#imarixu</strong> durante 30 segundos?
          </span>
          <button
            type="button"
            className="btn btn--twitch btn--sm"
            onClick={() => onStartDuelTwitchVote(match, songA, songB)}
          >
            <Radio size={15} aria-hidden="true" />
            <span>Campanada del Chat 1 vs 2 (30s)</span>
          </button>
        </div>
      </div>
    </div>
  );
});
