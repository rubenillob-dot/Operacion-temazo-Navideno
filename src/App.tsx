import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Sparkles } from 'lucide-react';
import { BracketMain } from './components/BracketMain';
import { ChatStarsOverlay } from './components/ChatStarsOverlay';
import { ConsolationBracket } from './components/ConsolationBracket';
import { Header } from './components/Header';
import { InstructionsSection } from './components/InstructionsSection';
import { RevealBoard } from './components/RevealBoard';
import { SnowOverlay } from './components/SnowOverlay';
import { SongEditorModal } from './components/SongEditorModal';
import { VotingPanel } from './components/VotingPanel';
import { useTournament } from './hooks/useTournament';
import { useTwitchVoting } from './hooks/useTwitchVoting';
import type { ActiveTab, DiscordSongImportEntry, Song } from './types/tournament';
import type { VotingSummary } from './types/twitch';

export function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('revelacion');
  const [isVotingPanelOpen, setIsVotingPanelOpen] = useState(false);
  const [snowEnabled, setSnowEnabled] = useState(true);
  const [editorState, setEditorState] = useState<{
    isOpen: boolean;
    initialSongId: string | null;
  }>({
    isOpen: false,
    initialSongId: null,
  });
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const tournament = useTournament();
  const voting = useTwitchVoting();
  const { startVotingRound, channel: votingChannel } = voting;
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showToast = useCallback((message: string) => {
    if (toastTimerRef.current !== null) {
      clearTimeout(toastTimerRef.current);
    }
    setToastMessage(message);
    toastTimerRef.current = setTimeout(() => {
      toastTimerRef.current = null;
      setToastMessage((prev) => (prev === message ? null : prev));
    }, 3600);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const revealedCount = useMemo(
    () => tournament.songs.filter((song) => song.revealStage === 3).length,
    [tournament.songs],
  );

  const activeMainMatch = useMemo(() => {
    if (tournament.activeMatch && tournament.activeMatch.bracket === 'main') {
      return tournament.activeMatch;
    }
    return null;
  }, [tournament.activeMatch]);

  const activeConsolationMatch = useMemo(() => {
    if (tournament.activeMatch && tournament.activeMatch.bracket === 'consolation') {
      return tournament.activeMatch;
    }
    return null;
  }, [tournament.activeMatch]);

  const currentTabActiveMatch =
    activeTab === 'consolacion'
      ? activeConsolationMatch
      : activeTab === 'torneo'
        ? activeMainMatch
        : tournament.activeMatch;

  const activeSongA = currentTabActiveMatch?.songAId
    ? tournament.songsById[currentTabActiveMatch.songAId] ?? null
    : null;
  const activeSongB = currentTabActiveMatch?.songBId
    ? tournament.songsById[currentTabActiveMatch.songBId] ?? null
    : null;

  const activeDuelLabel = currentTabActiveMatch
    ? `${currentTabActiveMatch.roundLabel} · Duelo #${currentTabActiveMatch.matchNumber}`
    : null;

  const activeTargetSong = voting.voteSongId
    ? tournament.songsById[voting.voteSongId] ?? null
    : null;
  const activeTargetSongLabel = activeTargetSong
    ? activeTargetSong.revealStage >= 3
      ? activeTargetSong.title
      : `Casilla #${String(activeTargetSong.slotNumber).padStart(2, '0')}`
    : null;

  const handleOpenEditor = useCallback((song?: Song) => {
    setEditorState({
      isOpen: true,
      initialSongId: song?.id ?? null,
    });
  }, []);

  const handleCloseEditor = useCallback(() => {
    setEditorState({
      isOpen: false,
      initialSongId: null,
    });
  }, []);

  const handleRequestChatVote = useCallback(
    (target: 'songA' | 'songB' | 'duel-1-2', label: string) => {
      const mode = target === 'duel-1-2' ? 'duel-1-2' : 'rating-1-10';
      setIsVotingPanelOpen(true);
      startVotingRound({
        mode,
        target,
        label,
        duration: 30,
      });
      showToast(`Votación de 30s abierta en #${votingChannel}: ${label}`);
    },
    [showToast, startVotingRound, votingChannel],
  );

  const handleRequestSongTwitchVote = useCallback(
    (song: Song) => {
      const slotLabel = `Casilla #${String(song.slotNumber).padStart(2, '0')}`;
      const displayLabel = song.revealStage >= 3 ? `${slotLabel} · ${song.title}` : slotLabel;
      setIsVotingPanelOpen(true);
      startVotingRound({
        mode: 'rating-1-10',
        target: 'song',
        targetSongId: song.id,
        label: `Votación Twitch (40%): ${displayLabel}`,
        duration: 30,
      });
      showToast(`Votación de 30s abierta en #${votingChannel} para ${displayLabel}.`);
    },
    [showToast, startVotingRound, votingChannel],
  );

  const handleSetSongAriScore = useCallback(
    (songId: string, score: number) => {
      tournament.setSongAriScore(songId, score);
    },
    [tournament],
  );

  const handleApplyVotesToSong = useCallback(
    (songId: string, summary: VotingSummary) => {
      const targetSong = tournament.songsById[songId];
      tournament.applyChatVotesToSong(songId, summary);
      const label = targetSong
        ? targetSong.revealStage >= 3
          ? targetSong.title
          : `Casilla #${String(targetSong.slotNumber).padStart(2, '0')}`
        : 'la canción';
      showToast(`40% de Twitch aplicado a ${label} (${summary.totalVotes} votos).`);
    },
    [showToast, tournament],
  );

  const handleGoToReveal = useCallback(() => {
    setActiveTab('revelacion');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleGoToInstructions = useCallback(() => {
    setActiveTab('instrucciones');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleImportDiscordSongs = useCallback(
    (entries: DiscordSongImportEntry[]) => {
      const count = tournament.importDiscordSongs(entries);
      if (count > 0) {
        showToast(
          `Cargadas ${count} ${count === 1 ? 'propuesta' : 'propuestas'} de Discord (ocultas para revelación clic a clic).`,
        );
      }
      return count;
    },
    [showToast, tournament],
  );

  const handleApplyVotesToActiveDuel = useCallback(
    (target: 'songA' | 'songB' | 'duel-1-2', summary: VotingSummary) => {
      if (!currentTabActiveMatch) {
        showToast('Selecciona primero un duelo activo en el torneo para aplicar los votos.');
        return;
      }
      tournament.applyChatVotesToMatch(currentTabActiveMatch.id, target, summary);
      const targetName =
        target === 'duel-1-2'
          ? 'Duelo 1 vs 2'
          : target === 'songA'
            ? activeSongA?.title ?? 'Canción 1'
            : activeSongB?.title ?? 'Canción 2';
      showToast(`40% del Chat aplicado a ${targetName} (${summary.totalVotes} votos).`);
    },
    [activeSongA?.title, activeSongB?.title, currentTabActiveMatch, showToast, tournament],
  );

  const handleConfirmWinner = useCallback(
    (matchId: string) => {
      const targetMatch = tournament.matches.find((m) => m.id === matchId);
      tournament.confirmMatchWinner(matchId);
      if (targetMatch?.round === 'octavos') {
        showToast(
          'Ganador clasificado al Top 8 · La canción eliminada pasa a la Copa Villancico.',
        );
      } else {
        showToast('Ganador confirmado y avanzado a la siguiente ronda.');
      }
    },
    [showToast, tournament],
  );

  const handleRevealSongImmediately = useCallback(
    (songId: string) => {
      tournament.updateSong(songId, { revealStage: 3 });
    },
    [tournament],
  );

  const handleGoToTournament = useCallback(() => {
    setActiveTab('torneo');
    if (!activeMainMatch) {
      const firstReadyMain = tournament.mainMatches.find(
        (m) => m.status === 'active' || m.status === 'ready',
      );
      if (firstReadyMain) {
        tournament.selectMatch(firstReadyMain.id);
      }
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [activeMainMatch, tournament]);

  const handleGoToConsolation = useCallback(() => {
    setActiveTab('consolacion');
    if (!activeConsolationMatch) {
      const firstReadyConsolation = tournament.consolationMatches.find(
        (m) => m.status === 'active' || m.status === 'ready',
      );
      if (firstReadyConsolation) {
        tournament.selectMatch(firstReadyConsolation.id);
      }
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [activeConsolationMatch, tournament]);

  const handleTabChange = useCallback(
    (tab: ActiveTab) => {
      setActiveTab(tab);
      if (tab === 'torneo' && !activeMainMatch) {
        const firstReadyMain = tournament.mainMatches.find(
          (m) => m.status === 'active' || m.status === 'ready',
        );
        if (firstReadyMain) {
          tournament.selectMatch(firstReadyMain.id);
        }
      } else if (tab === 'consolacion' && !activeConsolationMatch) {
        const firstReadyConsolation = tournament.consolationMatches.find(
          (m) => m.status === 'active' || m.status === 'ready',
        );
        if (firstReadyConsolation) {
          tournament.selectMatch(firstReadyConsolation.id);
        }
      }
    },
    [activeConsolationMatch, activeMainMatch, tournament],
  );

  const handleToggleVotingPanel = useCallback(() => {
    setIsVotingPanelOpen((open) => !open);
  }, []);

  const handleCloseVotingPanel = useCallback(() => {
    setIsVotingPanelOpen(false);
  }, []);

  const handleToggleSnow = useCallback(() => {
    setSnowEnabled((prev) => !prev);
  }, []);

  const handleShuffleOctavos = useCallback(() => {
    tournament.shuffleOctavos();
    showToast('Cruces de Octavos (16 → 8) mezclados aleatoriamente.');
  }, [showToast, tournament]);

  const handleResetBrackets = useCallback(() => {
    tournament.resetBrackets();
    showToast('Torneo reiniciado manteniendo las 16 canciones.');
  }, [showToast, tournament]);

  const handleSaveSong = useCallback(
    (songId: string, updates: Partial<Song>) => {
      tournament.updateSong(songId, updates);
      showToast('Ficha de canción actualizada.');
    },
    [showToast, tournament],
  );

  const handleResetSongs = useCallback(() => {
    tournament.resetSongsToDefault();
    showToast('Cartel de 16 canciones navideñas restaurado.');
  }, [showToast, tournament]);

  const octavosCompletedCount = useMemo(
    () =>
      tournament.mainMatches.filter(
        (m) => m.round === 'octavos' && m.status === 'completed',
      ).length,
    [tournament.mainMatches],
  );

  return (
    <div className="gala-app">
      <SnowOverlay enabled={snowEnabled} />
      <ChatStarsOverlay />

      <Header
        activeTab={activeTab}
        onTabChange={handleTabChange}
        twitchStatus={voting.connectionStatus}
        channelName={voting.channel}
        isVotingOpen={voting.isVotingOpen}
        votingSecondsLeft={voting.countdown.secondsLeft}
        onToggleVotingPanel={handleToggleVotingPanel}
        revealedCount={revealedCount}
        totalSongs={tournament.songs.length}
        eliminatedCount={tournament.eliminatedSongs.length}
        snowEnabled={snowEnabled}
        onToggleSnow={handleToggleSnow}
      />

      <main className="gala-main">
        <div className="gala-container">
          {activeTab === 'revelacion' && (
            <RevealBoard
              songs={tournament.songs}
              onAdvanceReveal={tournament.advanceSongReveal}
              onRevertReveal={tournament.revertSongReveal}
              onRevealAll={tournament.revealAllSongs}
              onHideAll={tournament.hideAllSongs}
              onOpenEditor={handleOpenEditor}
              onGoToTournament={handleGoToTournament}
              onSetSongAriScore={handleSetSongAriScore}
              onRequestSongTwitchVote={handleRequestSongTwitchVote}
              onGoToInstructions={handleGoToInstructions}
              isChatVotingOpen={voting.isVotingOpen}
              activeVoteSongId={voting.voteSongId}
            />
          )}

          {activeTab === 'torneo' && (
            <BracketMain
              matches={tournament.mainMatches}
              songsById={tournament.songsById}
              activeMatch={activeMainMatch}
              qualifiedSongs={tournament.qualifiedSongs}
              eliminatedSongs={tournament.eliminatedSongs}
              champion={tournament.mainChampion}
              onSelectMatch={tournament.selectMatch}
              onShuffleOctavos={handleShuffleOctavos}
              onResetBrackets={handleResetBrackets}
              onSetScoringMode={tournament.setMatchScoringMode}
              onSetAriScore={tournament.setAriScore}
              onSetAriDuelPick={tournament.setAriDuelPick}
              onSetTieBreaker={tournament.setTieBreaker}
              onConfirmWinner={handleConfirmWinner}
              onReopenMatch={tournament.reopenMatch}
              onRevealSong={handleRevealSongImmediately}
              onRequestChatVote={handleRequestChatVote}
              isChatVotingOpen={voting.isVotingOpen}
              activeVoteTarget={voting.voteTarget}
              onGoToConsolation={handleGoToConsolation}
            />
          )}

          {activeTab === 'consolacion' && (
            <ConsolationBracket
              matches={tournament.consolationMatches}
              songsById={tournament.songsById}
              activeMatch={activeConsolationMatch}
              eliminatedSongs={tournament.eliminatedSongs}
              octavosCompletedCount={octavosCompletedCount}
              champion={tournament.consolationChampion}
              onSelectMatch={tournament.selectMatch}
              onSetScoringMode={tournament.setMatchScoringMode}
              onSetAriScore={tournament.setAriScore}
              onSetAriDuelPick={tournament.setAriDuelPick}
              onSetTieBreaker={tournament.setTieBreaker}
              onConfirmWinner={handleConfirmWinner}
              onReopenMatch={tournament.reopenMatch}
              onRevealSong={handleRevealSongImmediately}
              onRequestChatVote={handleRequestChatVote}
              isChatVotingOpen={voting.isVotingOpen}
              activeVoteTarget={voting.voteTarget}
              onGoToMainBracket={handleGoToTournament}
            />
          )}

          {activeTab === 'instrucciones' && (
            <InstructionsSection
              onGoToReveal={handleGoToReveal}
              onOpenEditor={() => handleOpenEditor()}
              onGoToTournament={handleGoToTournament}
            />
          )}
        </div>
      </main>

      <footer className="app-footer">
        <div className="gala-container app-footer__inner">
          <span className="app-footer__brand">
            <Sparkles size={14} aria-hidden="true" />
            Operación Temazo: Edición Navidad
          </span>
          <span className="app-footer__meta">
            Propuestas Discord · SUNO AI para{' '}
            <a
              href="https://www.twitch.tv/imarixu"
              target="_blank"
              rel="noreferrer"
              className="app-footer__link"
            >
              twitch.tv/imarixu
            </a>{' '}
            · Ponderación oficial 60% Ari / 40% Chat
          </span>
        </div>
      </footer>

      {isVotingPanelOpen && (
        <VotingPanel
          isOpen={isVotingPanelOpen}
          onClose={handleCloseVotingPanel}
          voting={voting}
          activeDuelLabel={activeDuelLabel}
          activeSongALabel={activeSongA?.title ?? null}
          activeSongBLabel={activeSongB?.title ?? null}
          activeTargetSongLabel={activeTargetSongLabel}
          onApplyToActiveDuel={handleApplyVotesToActiveDuel}
          onApplyToSong={handleApplyVotesToSong}
        />
      )}

      {editorState.isOpen && (
        <SongEditorModal
          isOpen={editorState.isOpen}
          songs={tournament.songs}
          initialSongId={editorState.initialSongId}
          onClose={handleCloseEditor}
          onSaveSong={handleSaveSong}
          onResetSongs={handleResetSongs}
          onImportDiscordSongs={handleImportDiscordSongs}
        />
      )}

      {toastMessage && (
        <div className="gala-toast" role="status" aria-live="polite">
          <Sparkles size={15} aria-hidden="true" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}

export default App;
