/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { BoardCoordinate, BoardState, Direction, GameMode, PlayerId, AIDifficulty, PlayerProfile } from './types/game';
import { cloneBoard, executeMove, getInitialBoard, getPlayerSeedCount, isLegalMove } from './game/igisoroEngine';
import { getAIMove, getCoachHint } from './game/aiEngine';
import { getTranslation } from './i18n/translations';
import { soundEffects } from './utils/soundEffects';
import { Header } from './components/Header';
import { Board } from './components/Board';
import { GameHUD } from './components/GameHUD';
import { TournamentBracket } from './components/TournamentBracket';
import { InteractiveTutorial } from './components/InteractiveTutorial';
import { OnlineMultiplayer } from './components/OnlineMultiplayer';
import { TacticalChallenges } from './components/TacticalChallenges';
import { Leaderboard } from './components/Leaderboard';
import { CulturalHeritageModal } from './components/CulturalHeritageModal';
import { UserProfileModal } from './components/UserProfileModal';
import { AdminDashboard } from './components/AdminDashboard';
import confetti from 'canvas-confetti';
import { Sparkles, Trophy, BookOpen, Users, Bot, Target, Shield, Heart } from 'lucide-react';

export default function App() {
  // Persistent language
  const [lang, setLang] = useState<string>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('igisoro_lang');
      if (saved) return saved;
      // Auto-detect browser language
      const navLang = navigator.language.slice(0, 2);
      if (['rw', 'fr', 'sw', 'es', 'pt', 'ar', 'zh', 'ja', 'ko', 'de', 'it', 'ru', 'hi', 'tr', 'nl'].includes(navLang)) {
        return navLang;
      }
    }
    return 'rw'; // Default to authentic Kinyarwanda
  });

  const t = getTranslation(lang);

  const handleSelectLang = (code: string) => {
    setLang(code);
    if (typeof window !== 'undefined') {
      localStorage.setItem('igisoro_lang', code);
    }
  };

  // Game Engine State
  const [boardVariant, setBoardVariant] = useState<'classic' | 'traditional' | 'fast'>('classic');
  const [board, setBoard] = useState<BoardState>(() => getInitialBoard('classic'));
  const [activePlayer, setActivePlayer] = useState<PlayerId>(2); // 2 = User / South, 1 = Opponent / North
  const [winner, setWinner] = useState<PlayerId | null>(null);
  const [gameMode, setGameMode] = useState<GameMode>('ai');
  const [aiDifficulty, setAiDifficulty] = useState<AIDifficulty>('intermediate');
  const [direction, setDirection] = useState<Direction>('CCW');

  // Animation & Visual Highlights
  const [selectedPit, setSelectedPit] = useState<BoardCoordinate | null>(null);
  const [sowingCoord, setSowingCoord] = useState<BoardCoordinate | null>(null);
  const [capturedCoords, setCapturedCoords] = useState<BoardCoordinate[]>([]);
  const [hintCoord, setHintCoord] = useState<BoardCoordinate | null>(null);
  const [hint, setHint] = useState<{ title: string; advice: string } | null>(null);
  const [isAnimating, setIsAnimating] = useState<boolean>(false);
  const [isAIThinking, setIsAIThinking] = useState<boolean>(false);
  const [isGusyaHappened, setIsGusyaHappened] = useState<boolean>(false);
  const [lastActionMessage, setLastActionMessage] = useState<string>('Game ready. Make your opening sow.');

  // Undo Stack
  const [history, setHistory] = useState<BoardState[]>([]);

  // Modals
  const [isProfileOpen, setIsProfileOpen] = useState<boolean>(false);
  const [isHeritageOpen, setIsHeritageOpen] = useState<boolean>(false);

  // Online / Tournament active context
  const [onlineOpponent, setOnlineOpponent] = useState<{ name: string; country: string } | null>(null);

  // User Profile
  const [profile, setProfile] = useState<PlayerProfile>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('igisoro_profile');
      if (saved) {
        try {
          return JSON.parse(saved);
        } catch {}
      }
    }
    return {
      name: 'Rwandan Player',
      country: 'Rwanda',
      countryCode: 'rw',
      avatarId: 'intore',
      rating: 1650,
      wins: 12,
      losses: 5,
      gamesPlayed: 17,
      achievements: ['first_win', 'gusya_master'],
    };
  });

  const handleUpdateProfile = (updated: Partial<PlayerProfile>) => {
    setProfile((prev) => {
      const next = { ...prev, ...updated };
      if (typeof window !== 'undefined') {
        localStorage.setItem('igisoro_profile', JSON.stringify(next));
      }
      return next;
    });
  };

  // Reset / New Match
  const handleResetMatch = (variant = boardVariant) => {
    setBoard(getInitialBoard(variant));
    setActivePlayer(2);
    setWinner(null);
    setSelectedPit(null);
    setSowingCoord(null);
    setCapturedCoords([]);
    setHintCoord(null);
    setHint(null);
    setIsAnimating(false);
    setIsAIThinking(false);
    setIsGusyaHappened(false);
    setHistory([]);
    setLastActionMessage('New match initialized.');
    soundEffects.playSeedDrop(1);
  };

  // Undo Move
  const handleUndo = () => {
    if (history.length > 0 && !isAnimating && !isAIThinking) {
      const prevBoard = history[history.length - 1];
      setHistory((prev) => prev.slice(0, -1));
      setBoard(prevBoard);
      setActivePlayer(2);
      setWinner(null);
      setSelectedPit(null);
      setSowingCoord(null);
      setCapturedCoords([]);
      setHintCoord(null);
      setHint(null);
      setLastActionMessage('Move undone.');
      soundEffects.playSeedDrop(2);
    }
  };

  // Request Coach Hint
  const handleRequestHint = () => {
    const hintData = getCoachHint(board, activePlayer);
    if (hintData) {
      setHintCoord(hintData.coord);
      setHint({ title: hintData.title, advice: hintData.advice });
      soundEffects.playSeedDrop(3);
    }
  };

  // Animate a full move sequence smoothly step-by-step
  const animateMove = async (
    startRow: number,
    startCol: number,
    player: PlayerId,
    dir: Direction
  ) => {
    if (isAnimating) return;
    setIsAnimating(true);
    setSelectedPit({ row: startRow, col: startCol });
    setHint(null);
    setHintCoord(null);

    // Save history for human player
    if (player === 2) {
      setHistory((prev) => [...prev, cloneBoard(board)]);
    }

    const result = executeMove(board, player, startRow, startCol, dir);
    if (!result.valid) {
      setIsAnimating(false);
      setSelectedPit(null);
      return;
    }

    // Play initial pickup sound
    soundEffects.playSeedDrop(1);

    // Step-by-step animation loop
    let currentTempBoard = cloneBoard(board);
    currentTempBoard[startRow][startCol] = 0;

    for (let i = 0; i < result.steps.length; i++) {
      const step = result.steps[i];

      if (step.type === 'sow') {
        currentTempBoard[step.coord.row][step.coord.col] += 1;
        setBoard(cloneBoard(currentTempBoard));
        setSowingCoord(step.coord);
        soundEffects.playSeedDrop(step.seedsInHand || 1);
        await new Promise((r) => setTimeout(r, 90));
      } else if (step.type === 'capture') {
        setIsGusyaHappened(true);
        setCapturedCoords(step.capturedCoords || []);
        if (step.capturedCoords) {
          step.capturedCoords.forEach((c) => {
            currentTempBoard[c.row][c.col] = 0;
          });
        }
        setBoard(cloneBoard(currentTempBoard));
        soundEffects.playCaptureChime();
        await new Promise((r) => setTimeout(r, 280));
        setIsGusyaHappened(false);
        setCapturedCoords([]);
      } else if (step.type === 'pickup') {
        currentTempBoard[step.coord.row][step.coord.col] = 0;
        setBoard(cloneBoard(currentTempBoard));
        soundEffects.playRelayPickup();
        await new Promise((r) => setTimeout(r, 140));
      }
    }

    // Move complete: apply final board
    setBoard(result.finalBoard);
    setSelectedPit(null);
    setSowingCoord(null);
    setCapturedCoords([]);
    setIsAnimating(false);

    if (result.capturedTotal > 0) {
      setLastActionMessage(
        `Player ${player} performed GUSYA capture, harvesting ${result.capturedTotal} seeds!`
      );
    } else {
      setLastActionMessage(`Player ${player} completed loop.`);
    }

    // Check victory
    if (result.winner) {
      setWinner(result.winner);
      if (result.winner === 2) {
        soundEffects.playVictoryFanfare();
        confetti({
          particleCount: 100,
          spread: 60,
          origin: { y: 0.6 },
        });
        handleUpdateProfile({
          wins: profile.wins + 1,
          gamesPlayed: profile.gamesPlayed + 1,
          rating: profile.rating + 25,
        });
      } else {
        handleUpdateProfile({
          losses: profile.losses + 1,
          gamesPlayed: profile.gamesPlayed + 1,
          rating: Math.max(1200, profile.rating - 15),
        });
      }
      return;
    }

    setActivePlayer(result.nextPlayer);

    // If game mode is AI and it's now Player 1's turn, trigger AI turn
    if (gameMode === 'ai' && result.nextPlayer === 1) {
      triggerAITurn(result.finalBoard);
    }
  };

  // AI Decision & Execution Loop
  const triggerAITurn = (currentBoard: BoardState) => {
    setIsAIThinking(true);

    const thinkTime = aiDifficulty === 'beginner' ? 500 : aiDifficulty === 'intermediate' ? 800 : 1100;

    setTimeout(() => {
      const decision = getAIMove(currentBoard, 1, aiDifficulty);
      setIsAIThinking(false);

      if (decision) {
        setLastActionMessage(`AI (${aiDifficulty}): ${decision.reason}`);
        animateMove(decision.coord.row, decision.coord.col, 1, 'CCW');
      } else {
        // AI has no moves -> Player 2 wins!
        setWinner(2);
        soundEffects.playVictoryFanfare();
      }
    }, thinkTime);
  };

  // Handle user pit click
  const handlePitClick = (coord: BoardCoordinate) => {
    if (isAnimating || isAIThinking || winner) return;

    if (gameMode === 'ai' && activePlayer !== 2) return;

    if (isLegalMove(board, activePlayer, coord.row, coord.col)) {
      animateMove(coord.row, coord.col, activePlayer, direction);
    }
  };

  // Handlers for switching modes from external components
  const handleStartTournamentMatch = (
    opponentName: string,
    difficulty: 'intermediate' | 'advanced' | 'expert' | 'master'
  ) => {
    setGameMode('ai');
    setAiDifficulty(difficulty);
    handleResetMatch();
    setLastActionMessage(`Tournament Round: Vs ${opponentName}`);
  };

  const handleStartOnlineMatch = (roomCode: string, oppName: string, oppCountry: string) => {
    setGameMode('ai'); // Play against online bot with chosen persona
    setOnlineOpponent({ name: oppName, country: oppCountry });
    handleResetMatch();
    setLastActionMessage(`Online Room ${roomCode} matched against ${oppName} (${oppCountry})`);
  };

  const handleLoadChallenge = (title: string, customBoard: BoardState, goal: string) => {
    setGameMode('challenges');
    setBoard(cloneBoard(customBoard));
    setActivePlayer(2);
    setWinner(null);
    setHistory([]);
    setLastActionMessage(`Challenge loaded: ${title} · ${goal}`);
    soundEffects.playSeedDrop(1);
  };

  const p1Seeds = getPlayerSeedCount(board, 1);
  const p2Seeds = getPlayerSeedCount(board, 2);

  return (
    <div className="min-h-screen bg-stone-950 text-stone-100 flex flex-col justify-between selection:bg-amber-600 selection:text-white">
      {/* Top Bar Header adhering strictly to Top Bar Contract */}
      <Header
        currentMode={gameMode}
        onSelectMode={(mode) => {
          setGameMode(mode);
          soundEffects.playSeedDrop(1);
        }}
        currentLang={lang}
        onSelectLang={handleSelectLang}
        t={t}
        onOpenProfile={() => setIsProfileOpen(true)}
        onOpenHeritage={() => setIsHeritageOpen(true)}
      />

      {/* Main Content Area */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-3 sm:px-6 py-4 flex flex-col items-center">
        {/* Cultural Welcome Strip when in main play mode */}
        {(gameMode === 'ai' || gameMode === 'local2p') && (
          <div className="w-full max-w-5xl mb-3 flex items-center justify-between px-4 py-2.5 rounded-2xl bg-gradient-to-r from-amber-950/40 via-stone-900/60 to-amber-950/40 border border-amber-900/40">
            <div className="flex items-center gap-3">
              <span className="text-xl">🇷🇼</span>
              <div>
                <h1 className="font-display text-sm sm:text-base font-bold text-amber-100 tracking-wide">
                  {t.tagline}
                </h1>
                <p className="text-[11px] text-amber-400/80">
                  {t.culturalOrigin} · 4 Rows · 64 Seeds · Gusya Frontline Strategy
                </p>
              </div>
            </div>

            <button
              onClick={() => setIsHeritageOpen(true)}
              className="text-xs px-3 py-1 rounded-lg bg-stone-800/80 hover:bg-stone-700 text-amber-300 font-medium transition-colors"
            >
              Heritage Story
            </button>
          </div>
        )}

        {/* View Routing based on current mode */}
        {gameMode === 'tournament' ? (
          <TournamentBracket t={t} onStartTournamentMatch={handleStartTournamentMatch} />
        ) : gameMode === 'tutorial' ? (
          <InteractiveTutorial
            t={t}
            onFinishTutorial={() => {
              setGameMode('ai');
              handleResetMatch();
            }}
          />
        ) : gameMode === 'multiplayer' ? (
          <OnlineMultiplayer t={t} onStartOnlineMatch={handleStartOnlineMatch} />
        ) : gameMode === 'challenges' ? (
          <div className="w-full flex flex-col gap-6">
            <TacticalChallenges t={t} onLoadChallenge={handleLoadChallenge} />
            <div className="w-full max-w-5xl mx-auto">
              <Board
                board={board}
                activePlayer={activePlayer}
                selectedPit={selectedPit}
                sowingCoord={sowingCoord}
                capturedCoords={capturedCoords}
                hintCoord={hintCoord}
                isAnimating={isAnimating}
                onPitSelect={handlePitClick}
                player1Name="Opponent Defensive Position"
                player2Name={`${profile.name} (Find the Winning Move!)`}
                player1Seeds={p1Seeds}
                player2Seeds={p2Seeds}
              />
              <GameHUD
                mode={gameMode}
                activePlayer={activePlayer}
                winner={winner}
                isAIThinking={isAIThinking}
                aiDifficulty={aiDifficulty}
                onChangeAIDifficulty={setAiDifficulty}
                direction={direction}
                onToggleDirection={() => setDirection((d) => (d === 'CCW' ? 'CW' : 'CCW'))}
                onUndo={handleUndo}
                canUndo={history.length > 0}
                onReset={() => handleResetMatch()}
                onRequestHint={handleRequestHint}
                hint={hint}
                onDismissHint={() => setHint(null)}
                lastActionMessage={lastActionMessage}
                isGusyaHappened={isGusyaHappened}
                t={t}
              />
            </div>
          </div>
        ) : gameMode === 'leaderboard' ? (
          <Leaderboard t={t} />
        ) : gameMode === 'admin' ? (
          <AdminDashboard
            t={t}
            onUpdateVariant={(variant) => {
              setBoardVariant(variant);
              handleResetMatch(variant);
            }}
            currentVariant={boardVariant}
          />
        ) : (
          /* Main Interactive Play Screen: AI or Local 2-Player */
          <div className="w-full flex flex-col items-center">
            <Board
              board={board}
              activePlayer={activePlayer}
              selectedPit={selectedPit}
              sowingCoord={sowingCoord}
              capturedCoords={capturedCoords}
              hintCoord={hintCoord}
              isAnimating={isAnimating}
              direction={direction}
              onPitSelect={handlePitClick}
              player1Name={
                onlineOpponent
                  ? `${onlineOpponent.name} (${onlineOpponent.country})`
                  : gameMode === 'ai'
                  ? `Umwami AI (${aiDifficulty.toUpperCase()})`
                  : 'Player 1 (North)'
              }
              player2Name={`${profile.name} (You · South)`}
              player1Seeds={p1Seeds}
              player2Seeds={p2Seeds}
            />

            <GameHUD
              mode={gameMode}
              activePlayer={activePlayer}
              winner={winner}
              isAIThinking={isAIThinking}
              aiDifficulty={aiDifficulty}
              onChangeAIDifficulty={setAiDifficulty}
              direction={direction}
              onToggleDirection={() => setDirection((d) => (d === 'CCW' ? 'CW' : 'CCW'))}
              onUndo={handleUndo}
              canUndo={history.length > 0}
              onReset={() => handleResetMatch()}
              onRequestHint={handleRequestHint}
              hint={hint}
              onDismissHint={() => setHint(null)}
              lastActionMessage={lastActionMessage}
              isGusyaHappened={isGusyaHappened}
              t={t}
            />
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="w-full border-t border-stone-900 bg-stone-950/80 py-4 px-6 text-xs text-stone-500 mt-6">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="font-display font-bold text-amber-200/80">IGISORO</span>
            <span>·</span>
            <span>Rwandan Traditional Mancala Board Game</span>
            <span>·</span>
            <span>20 Languages</span>
          </div>

          <div className="flex items-center gap-4">
            <button
              onClick={() => setGameMode('admin')}
              className="hover:text-amber-300 transition-colors"
            >
              {t.navAdmin}
            </button>
            <button
              onClick={() => setIsHeritageOpen(true)}
              className="hover:text-amber-300 transition-colors"
            >
              {t.navHeritage}
            </button>
            <button
              onClick={() => setIsProfileOpen(true)}
              className="hover:text-amber-300 transition-colors"
            >
              {t.navProfile}
            </button>
          </div>
        </div>
      </footer>

      {/* Modals */}
      <CulturalHeritageModal
        isOpen={isHeritageOpen}
        onClose={() => setIsHeritageOpen(false)}
        t={t}
      />

      <UserProfileModal
        isOpen={isProfileOpen}
        onClose={() => setIsProfileOpen(false)}
        profile={profile}
        onUpdateProfile={handleUpdateProfile}
        t={t}
      />
    </div>
  );
}
