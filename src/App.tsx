import { useCallback, useEffect, useRef, useState } from 'react';
import { Cookie, ShieldCheck, Sparkles } from 'lucide-react';
import { AmbientBackdrop } from './components/AmbientBackdrop';
import { AriScoreModal } from './components/AriScoreModal';
import { BattleModal } from './components/BattleModal';
import { ChatStarsOverlay } from './components/ChatStarsOverlay';
import { ChristmasCookieBanner } from './components/ChristmasCookieBanner';
import { CoverLightboxModal } from './components/CoverLightboxModal';
import { CreditsSection } from './components/CreditsSection';
import { EmpecemosBanner } from './components/EmpecemosBanner';
import { FinalPhaseSection } from './components/FinalPhaseSection';
import { Header } from './components/Header';
import { InstructionsSection } from './components/InstructionsSection';
import { LyricsModal } from './components/LyricsModal';
import { RulesSection } from './components/RulesSection';
import { SocialFloatingBar } from './components/SocialFloatingBar';
import { SongsGrid } from './components/SongsGrid';
import { TopControls } from './components/TopControls';
import { TwitchVotingOverlay } from './components/TwitchVotingOverlay';
import { WinnerModal } from './components/WinnerModal';
import { useCookieConsent } from './hooks/useCookieConsent';
import { MAX_PASE_DE_ORO, useGalaState } from './hooks/useGalaState';
import { useTwitchVoting } from './hooks/useTwitchVoting';
import { playSfx, stop as stopAudio } from './services/audioEngine';
import type { ActiveVotingSession, DuelMatch, GalaSong, VotingSummary } from './types/gala';

export function App() {
  const gala = useGalaState();
  const cookies = useCookieConsent();
  const [floatersEnabled, setFloatersEnabled] = useState(true);
  const [ariModalSongId, setAriModalSongId] = useState<string | null>(null);
  const [lyricsModalSongId, setLyricsModalSongId] = useState<string | null>(null);
  const [coverModalSongId, setCoverModalSongId] = useState<string | null>(null);
  const [battleMatchId, setBattleMatchId] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showToast = useCallback((message: string) => {
    if (toastTimerRef.current !== null) {
      clearTimeout(toastTimerRef.current);
    }
    setToast(message);
    toastTimerRef.current = setTimeout(() => {
      toastTimerRef.current = null;
      setToast((prev) => (prev === message ? null : prev));
    }, 3600);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const handleVotingRoundComplete = useCallback(
    (session: ActiveVotingSession, summary: VotingSummary) => {
      playSfx('vote-end');

      if (session.mode === 'rating-0-10' && session.songId) {
        if (summary.average !== null && summary.totalVotes > 0) {
          gala.setTwitchScore(session.songId, summary.average, summary.totalVotes);
          showToast(
            `Campanada del Chat (40%) aplicada a "${session.title}": ${summary.average.toFixed(2)} (${summary.totalVotes} votos).`,
          );
        } else {
          showToast(`Campanada del Chat finalizada para "${session.title}" sin votos registrados.`);
        }
        return;
      }

      if (session.mode === 'duel-1-2' && session.matchId) {
        gala.recordBattleVotes(session.matchId, summary.votesFor1, summary.votesFor2);
        showToast(
          `Campanada del Chat 1 vs 2 cerrada: Opción 1 (${summary.votesFor1}) vs Opción 2 (${summary.votesFor2}).`,
        );
      }
    },
    [gala, showToast],
  );

  const voting = useTwitchVoting({
    onRoundComplete: handleVotingRoundComplete,
    defaultDurationSeconds: 30,
  });

  const handleOpenAriModal = useCallback((song: GalaSong) => {
    setAriModalSongId(song.id);
  }, []);

  const handleSaveAriScore = useCallback(
    (songId: string, score: number) => {
      gala.setAriScore(songId, score);
      const song = gala.songsById[songId];
      showToast(
        `Voto del Trineo de Ari (60%) guardado para "${song?.titulo ?? 'canción'}": ${score.toFixed(1)} / 10.`,
      );
    },
    [gala, showToast],
  );

  const handleTogglePaseDeOro = useCallback(
    (songId: string) => {
      const song = gala.songsById[songId];
      if (!song) return;

      if (!song.paseDeOro && gala.paseDeOroCount >= MAX_PASE_DE_ORO) {
        showToast(
          `Ya has concedido las ${MAX_PASE_DE_ORO} Estrellas Mágicas del concurso. Quita una si quieres reasignarla.`,
        );
        return;
      }

      const willActivate = !song.paseDeOro;
      gala.togglePaseDeOro(songId);
      if (willActivate) {
        const nextCount = gala.paseDeOroCount + 1;
        showToast(
          `Estrella Mágica concedida a "${song.titulo}" (${nextCount}/${MAX_PASE_DE_ORO}) · Pase directo a Semifinales sin necesidad de nota.`,
        );
      } else {
        const nextCount = Math.max(0, gala.paseDeOroCount - 1);
        showToast(
          `Estrella Mágica retirada de "${song.titulo}" (${nextCount}/${MAX_PASE_DE_ORO}).`,
        );
      }
    },
    [gala, showToast],
  );

  const handleOpenLyrics = useCallback((song: GalaSong) => {
    setLyricsModalSongId(song.id);
  }, []);

  const handleOpenCover = useCallback((song: GalaSong) => {
    setCoverModalSongId(song.id);
  }, []);

  const handleStartSongTwitchVote = useCallback(
    (song: GalaSong) => {
      voting.openSessionAndStart(
        {
          mode: 'rating-0-10',
          songId: song.id,
          title: song.titulo,
          subtitle: `Regalo #${String(song.numero).padStart(2, '0')} · ${song.autor} · Lluvia de Estrellas del Chat (40%, 0 a 10 con decimales)`,
        },
        true,
      );
    },
    [voting],
  );

  const handleStartDuelTwitchVote = useCallback(
    (match: DuelMatch, songA: GalaSong, songB: GalaSong) => {
      voting.openSessionAndStart(
        {
          mode: 'duel-1-2',
          matchId: match.id,
          title: `${match.roundLabel} · Duelo #${match.matchNumber}`,
          subtitle: 'Campanada del Chat: escribe 1 o 2 en #imarixu',
          songATitle: songA.titulo,
          songBTitle: songB.titulo,
        },
        true,
      );
    },
    [voting],
  );

  const handleStartFinalPhase = useCallback(() => {
    playSfx('golden-pass');
    gala.startFinalPhase();
    const starNotice =
      gala.paseDeOroCount > 0
        ? ` Las ${gala.paseDeOroCount} Estrella${gala.paseDeOroCount === 1 ? '' : 's'} Mágica${gala.paseDeOroCount === 1 ? '' : 's'} pasan directas a Semifinales.`
        : '';
    showToast(`¡Duelos bajo el Muérdago revelados! El Árbol del Muérdago ya está listo.${starNotice}`);
  }, [gala, showToast]);

  const handleHideFinalPhase = useCallback(() => {
    setBattleMatchId((prev) => (prev && !prev.startsWith('copa-') ? null : prev));
    gala.hideFinalPhase();
    showToast('Duelos bajo el Muérdago ocultados. Pulsa "Revelar Duelos bajo el Muérdago" cuando quieras abrirlos.');
  }, [gala, showToast]);

  const handleReshuffleFinalPhase = useCallback(() => {
    playSfx('reveal');
    gala.reshuffleFinalPhase();
    showToast('Cruces recalculados para Duelos bajo el Muérdago.');
  }, [gala, showToast]);

  const handleStartCopaPhase = useCallback(() => {
    playSfx('golden-pass');
    gala.startCopaPhase();
    showToast(
      '¡Copa Villancico revelada! Los 4 temazos del Árbol de los Duendes ya están listos para competir.',
    );
  }, [gala, showToast]);

  const handleHideCopaPhase = useCallback(() => {
    setBattleMatchId((prev) => (prev && prev.startsWith('copa-') ? null : prev));
    gala.hideCopaPhase();
    showToast('Copa Villancico ocultada. Pulsa "Revelar Copa Villancico" cuando quieras abrirla.');
  }, [gala, showToast]);

  const handleReshuffleCopaPhase = useCallback(() => {
    playSfx('reveal');
    gala.reshuffleCopaPhase();
    showToast('Cruces recalculados para la Copa Villancico · Árbol de los Duendes.');
  }, [gala, showToast]);

  const handleToggleMatchReveal = useCallback(
    (matchId: string) => {
      const target = gala.matches.find((m) => m.id === matchId);
      if (target && !target.revealed) {
        playSfx('reveal');
      }
      gala.toggleMatchReveal(matchId);
    },
    [gala],
  );

  const handleRevealAllBracketMatches = useCallback(
    (bracket: 'main' | 'consolation') => {
      playSfx('reveal');
      gala.revealAllBracketMatches(bracket);
    },
    [gala],
  );

  const handleResetGala = useCallback(() => {
    stopAudio();
    voting.clearStars();
    setAriModalSongId(null);
    setLyricsModalSongId(null);
    setCoverModalSongId(null);
    setBattleMatchId(null);
    gala.resetGala();
    showToast('Gala reiniciada: los 12 Regalos de Adviento vuelven a estar envueltos.');
  }, [gala, showToast, voting]);

  const activeAriSong = ariModalSongId ? gala.songsById[ariModalSongId] ?? null : null;
  const activeLyricsSong = lyricsModalSongId ? gala.songsById[lyricsModalSongId] ?? null : null;
  const activeCoverSong = coverModalSongId ? gala.songsById[coverModalSongId] ?? null : null;
  const activeBattleMatch = battleMatchId
    ? gala.matches.find((m) => m.id === battleMatchId) ?? null
    : null;
  const battleSongA = activeBattleMatch?.songAId
    ? gala.songsById[activeBattleMatch.songAId] ?? null
    : null;
  const battleSongB = activeBattleMatch?.songBId
    ? gala.songsById[activeBattleMatch.songBId] ?? null
    : null;
  const winnerModalSong = gala.latestChampionModal
    ? gala.songsById[gala.latestChampionModal.songId] ?? null
    : null;

  return (
    <div className="gala-page">
      <AmbientBackdrop floatersEnabled={floatersEnabled} />
      <ChatStarsOverlay />

      <div className="gala-container">
        {/* 1. Header */}
        <Header channel={voting.channel} twitchStatus={voting.connectionStatus} />

        <main>
          {/* Controles superiores (Volumen general y efectos) */}
          <TopControls
            floatersEnabled={floatersEnabled}
            onToggleFloaters={() => setFloatersEnabled((prev) => !prev)}
            onResetGala={handleResetGala}
          />

          {/* 2. Cómo participar y requisitos de las canciones (SUNO AI, máx. 2 min 30 s, Discord) */}
          <InstructionsSection />

          {/* 3. Normas de la gala, sistema 60/40 y guía de la Estrella Mágica */}
          <RulesSection />

          {/* 4. Transición "EMPECEMOS" justo antes del concurso */}
          <EmpecemosBanner />

          {/* 5. Grid de 12 Canciones (Regalos de Adviento) */}
          <SongsGrid
            songs={gala.songs}
            paseDeOroCount={gala.paseDeOroCount}
            scoredSongsCount={gala.scoredSongsCount}
            activeTwitchSongId={voting.activeSession?.songId ?? null}
            isTwitchVotingOpen={voting.isVotingOpen}
            onAdvanceReveal={gala.advanceReveal}
            onRevertReveal={gala.revertReveal}
            onRevealAll={gala.revealAll}
            onHideAll={gala.hideAll}
            onTogglePaseDeOro={handleTogglePaseDeOro}
            onOpenLyrics={handleOpenLyrics}
            onOpenCover={handleOpenCover}
            onOpenAriModal={handleOpenAriModal}
            onStartTwitchVote={handleStartSongTwitchVote}
          />

          {/* 6. Fase Final (Árbol del Muérdago) + Sección independiente Copa Villancico */}
          <FinalPhaseSection
            finalPhaseStarted={gala.finalPhaseStarted}
            copaPhaseStarted={gala.copaPhaseStarted}
            mainMatches={gala.mainMatches}
            consolationMatches={gala.consolationMatches}
            qualifiedSongs={gala.qualifiedSongs}
            eliminatedSongs={gala.eliminatedSongs}
            songsById={gala.songsById}
            mainChampion={gala.mainChampion}
            consolationChampion={gala.consolationChampion}
            onStartFinalPhase={handleStartFinalPhase}
            onHideFinalPhase={handleHideFinalPhase}
            onReshuffleFinalPhase={handleReshuffleFinalPhase}
            onStartCopaPhase={handleStartCopaPhase}
            onHideCopaPhase={handleHideCopaPhase}
            onReshuffleCopaPhase={handleReshuffleCopaPhase}
            onToggleMatchReveal={handleToggleMatchReveal}
            onRevealAllMatches={handleRevealAllBracketMatches}
            onHideAllMatches={gala.hideAllBracketMatches}
            onOpenBattle={(match) => setBattleMatchId(match.id)}
          />

          {/* 7. Créditos de la gala */}
          <CreditsSection />
        </main>
      </div>

      {/* 10. Barra flotante lateral de redes sociales de ImArixu */}
      <SocialFloatingBar />

      <footer className="gala-footer">
        <div className="gala-footer__inner">
          <span className="gala-footer__brand">Operación Temazo · Edición Navidad</span>
          <p className="gala-footer__note">
            Gala navideña interactiva de la comunidad Discord con SUNO AI para{' '}
            <a
              href="https://www.twitch.tv/imarixu"
              target="_blank"
              rel="noopener noreferrer"
              className="text-gold"
            >
              twitch.tv/imarixu
            </a>{' '}
            · Ponderación oficial 60% Ari / 40% Chat.
          </p>
          <button
            type="button"
            className="footer-cookie-btn"
            onClick={cookies.reopenPreferences}
            title="Abrir o cambiar las preferencias de Galletas Navideñas (cookies locales)"
          >
            <Cookie size={14} className="text-gold" aria-hidden="true" />
            <span>
              Galletas Navideñas (Cookies)
              {cookies.choice
                ? ` · ${cookies.choice === 'accepted' ? 'Aceptadas' : 'Solo esenciales'}`
                : ''}
            </span>
          </button>

          <div className="gala-footer__legal" aria-label="Aviso de copyright y propiedad intelectual">
            <span className="gala-footer__legal-badge">
              <ShieldCheck size={14} className="text-gold" aria-hidden="true" />
              <span>Proyecto Oficial · Propiedad Intelectual Registrada</span>
            </span>

            <p className="gala-footer__copyright">
              © {new Date().getFullYear()}{' '}
              <a
                href="https://github.com/rubenillob-dot"
                target="_blank"
                rel="noopener noreferrer"
                className="gala-footer__legal-link"
              >
                rubenillob-dot
              </a>{' '}
              — Operación Temazo: Edición Navidad. Todos los derechos reservados.
            </p>

            <p className="gala-footer__legal-text">
              Esta aplicación web, su código fuente, diseño visual, sistema interactivo y recursos
              originales son propiedad oficial y exclusiva de{' '}
              <a
                href="https://github.com/rubenillob-dot"
                target="_blank"
                rel="noopener noreferrer"
                className="gala-footer__legal-link"
              >
                rubenillob-dot
              </a>{' '}
              en GitHub, con autoría, historial de desarrollo y titularidad acreditados públicamente
              en el repositorio oficial{' '}
              <a
                href="https://github.com/rubenillob-dot/Operacion-temazo-Navideno"
                target="_blank"
                rel="noopener noreferrer"
                className="gala-footer__legal-link"
              >
                github.com/rubenillob-dot/Operacion-temazo-Navideno
              </a>
              . Queda prohibida la reproducción, copia, redistribución o uso comercial total o
              parcial sin autorización previa y expresa de su autor.
            </p>

            <p className="gala-footer__disclaimer">
              Las canciones participantes corresponden a sus respectivos creadores de la comunidad.
              Twitch, Discord y SUNO AI son marcas registradas de sus respectivos propietarios.
            </p>
          </div>
        </div>
      </footer>

      {/* Aviso navideño de cookies (no intrusivo, debajo de modales) */}
      <ChristmasCookieBanner
        isVisible={cookies.isVisible}
        isClosing={cookies.isClosing}
        currentChoice={cookies.choice}
        onAcceptAll={() => {
          cookies.acceptAll();
          showToast('¡Galletas Navideñas aceptadas! Preferencias guardadas en tu navegador.');
        }}
        onAcceptEssential={() => {
          cookies.acceptEssential();
          showToast('Preferencia guardada: solo galletas esenciales del taller.');
        }}
        onDismiss={cookies.dismissWithoutChange}
      />

      {/* Modales interactivos y Overlay de votación Twitch */}
      <AriScoreModal
        song={activeAriSong}
        onClose={() => setAriModalSongId(null)}
        onSave={handleSaveAriScore}
        onOpenCover={handleOpenCover}
      />

      <LyricsModal song={activeLyricsSong} onClose={() => setLyricsModalSongId(null)} />

      <BattleModal
        match={activeBattleMatch}
        songA={battleSongA}
        songB={battleSongB}
        onClose={() => setBattleMatchId(null)}
        onSelectWinner={gala.selectMatchWinner}
        onStartDuelTwitchVote={handleStartDuelTwitchVote}
        onOpenCover={handleOpenCover}
      />

      <WinnerModal
        bracket={gala.latestChampionModal?.bracket ?? null}
        champion={winnerModalSong}
        podiumEntries={gala.podiumEntries}
        onClose={gala.dismissChampionModal}
        onOpenCover={handleOpenCover}
      />

      <CoverLightboxModal song={activeCoverSong} onClose={() => setCoverModalSongId(null)} />

      <TwitchVotingOverlay voting={voting} />

      {toast && (
        <div className="toast-banner" role="status" aria-live="polite">
          <Sparkles size={16} className="text-gold" aria-hidden="true" />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}

export default App;
