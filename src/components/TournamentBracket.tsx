/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { TranslationDictionary } from '../i18n/translations';
import { Trophy, Award, Play, CheckCircle2, ChevronRight, Crown } from 'lucide-react';
import confetti from 'canvas-confetti';
import { soundEffects } from '../utils/soundEffects';

interface TournamentBracketProps {
  t: TranslationDictionary;
  onStartTournamentMatch: (opponentName: string, difficulty: 'intermediate' | 'advanced' | 'expert' | 'master') => void;
}

interface Participant {
  id: string;
  name: string;
  country: string;
  flag: string;
  rating: number;
  isUser?: boolean;
}

export const TournamentBracket: React.FC<TournamentBracketProps> = ({
  t,
  onStartTournamentMatch,
}) => {
  const [currentRound, setCurrentRound] = useState<'quarters' | 'semis' | 'final' | 'champion'>('quarters');
  const [userScore, setUserScore] = useState<{ qf: boolean; sf: boolean; f: boolean }>({
    qf: false,
    sf: false,
    f: false,
  });

  const participants: Participant[] = [
    { id: 'user', name: 'You (Rwanda Representative)', country: 'Rwanda', flag: '🇷🇼', rating: 1650, isUser: true },
    { id: 'p1', name: 'Jean-Paul Habimana', country: 'Rwanda', flag: '🇷🇼', rating: 1720 },
    { id: 'p2', name: 'Ndayishimiye Dieudonné', country: 'Burundi', flag: '🇧🇮', rating: 1680 },
    { id: 'p3', name: 'Amina Mwamba', country: 'DR Congo', flag: '🇨🇩', rating: 1710 },
    { id: 'p4', name: 'Kiprotich Koech', country: 'Kenya', flag: '🇰🇪', rating: 1640 },
    { id: 'p5', name: 'Marc Dubois', country: 'France', flag: '🇫🇷', rating: 1590 },
    { id: 'p6', name: 'Kenji Takahashi', country: 'Japan', flag: '🇯🇵', rating: 1620 },
    { id: 'p7', name: 'Marcus Bennett', country: 'USA', flag: '🇺🇸', rating: 1580 },
  ];

  const handlePlayQuarterFinal = () => {
    onStartTournamentMatch('Ndayishimiye Dieudonné (Burundi)', 'intermediate');
  };

  const handleSimulateWinQF = () => {
    setUserScore((prev) => ({ ...prev, qf: true }));
    setCurrentRound('semis');
    soundEffects.playCaptureChime();
  };

  const handlePlaySemiFinal = () => {
    onStartTournamentMatch('Amina Mwamba (DR Congo)', 'expert');
  };

  const handleSimulateWinSF = () => {
    setUserScore((prev) => ({ ...prev, sf: true }));
    setCurrentRound('final');
    soundEffects.playCaptureChime();
  };

  const handlePlayFinal = () => {
    onStartTournamentMatch('Jean-Paul Habimana (Rwanda Champion)', 'master');
  };

  const handleSimulateWinFinal = () => {
    setUserScore((prev) => ({ ...prev, f: true }));
    setCurrentRound('champion');
    soundEffects.playVictoryFanfare();
    confetti({
      particleCount: 120,
      spread: 70,
      origin: { y: 0.6 },
    });
  };

  const resetTournament = () => {
    setUserScore({ qf: false, sf: false, f: false });
    setCurrentRound('quarters');
  };

  return (
    <div className="w-full max-w-5xl mx-auto flex flex-col gap-6 p-4 sm:p-6 bg-stone-950/80 border border-stone-800 rounded-3xl shadow-2xl">
      {/* Tournament Header */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 border-b border-stone-800 pb-5">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-amber-600/20 border border-amber-500/40 flex items-center justify-center text-amber-400">
            <Trophy size={26} />
          </div>
          <div>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-amber-100">
              {t.tournamentTitle}
            </h2>
            <p className="text-xs sm:text-sm text-stone-400">
              8 Grandmasters · 3 Elimination Rounds · Official FERWAS Cup
            </p>
          </div>
        </div>

        <button
          onClick={resetTournament}
          className="text-xs px-3 py-1.5 rounded-lg bg-stone-900 border border-stone-700 text-stone-300 hover:text-white"
        >
          Reset Bracket
        </button>
      </div>

      {/* Champion Celebration View */}
      {currentRound === 'champion' && (
        <div className="flex flex-col items-center justify-center p-8 bg-gradient-to-b from-amber-950/40 to-stone-900/90 rounded-2xl border-2 border-amber-500 text-center gap-4 animate-fade-in">
          <div className="w-48 h-48 rounded-2xl overflow-hidden shadow-2xl border-2 border-amber-400 mb-2">
            <img
              src="/src/assets/images/igisoro_trophy_cup_1794376151614.jpg"
              alt="Igisoro Championship Trophy"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="flex items-center gap-2 text-amber-400 font-display text-2xl font-black">
            <Crown size={28} />
            <span>KIGALI INTERNATIONAL CHAMPION!</span>
          </div>
          <p className="text-stone-300 max-w-lg text-sm">
            Congratulations! You conquered the Quarterfinals, Semifinals, and Grand Final, proving your mastery of Rwandan Igisoro strategy to the world.
          </p>
          <button
            onClick={resetTournament}
            className="mt-2 px-6 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-bold text-sm shadow-lg"
          >
            Play Another Tournament
          </button>
        </div>
      )}

      {/* Interactive Bracket Display */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
        {/* Column 1: Quarterfinals */}
        <div className="flex flex-col gap-4">
          <div className="flex items-center justify-between text-xs font-semibold text-amber-400 uppercase tracking-wider border-b border-stone-800 pb-2">
            <span>Quarterfinals</span>
            <span>4 Matches</span>
          </div>

          {/* Match 1: User vs Ndayishimiye */}
          <div
            className={`p-3.5 rounded-xl border transition-all ${
              currentRound === 'quarters'
                ? 'bg-amber-950/30 border-amber-500 shadow-md ring-1 ring-amber-500/50'
                : userScore.qf
                ? 'bg-stone-900/90 border-emerald-600/50'
                : 'bg-stone-900/60 border-stone-800'
            }`}
          >
            <div className="flex justify-between items-center text-xs mb-2">
              <span className="font-semibold text-stone-200">Match 1</span>
              {userScore.qf ? (
                <span className="text-emerald-400 flex items-center gap-1 font-bold">
                  <CheckCircle2 size={13} /> Won
                </span>
              ) : (
                <span className="text-amber-400">Ready to Play</span>
              )}
            </div>

            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between p-2 rounded bg-stone-950 border border-stone-800 text-xs">
                <span className="flex items-center gap-1.5 font-bold text-amber-300">
                  <span>🇷🇼</span> <span>You</span>
                </span>
                <span className="text-stone-400 font-mono">1650</span>
              </div>
              <div className="flex items-center justify-between p-2 rounded bg-stone-950 border border-stone-800 text-xs">
                <span className="flex items-center gap-1.5 text-stone-300">
                  <span>🇧🇮</span> <span>Ndayishimiye D.</span>
                </span>
                <span className="text-stone-400 font-mono">1680</span>
              </div>
            </div>

            {!userScore.qf && currentRound === 'quarters' && (
              <div className="mt-3 flex gap-2">
                <button
                  onClick={handlePlayQuarterFinal}
                  className="flex-1 py-1.5 px-2 bg-amber-600 hover:bg-amber-500 text-white rounded-lg text-xs font-bold flex items-center justify-center gap-1"
                >
                  <Play size={12} /> Play Match
                </button>
                <button
                  onClick={handleSimulateWinQF}
                  className="py-1.5 px-2 bg-stone-800 hover:bg-stone-700 text-stone-300 rounded-lg text-xs"
                >
                  Quick Sim
                </button>
              </div>
            )}
          </div>

          {/* Simulated Match 2 */}
          <div className="p-3 rounded-xl border border-stone-800/80 bg-stone-900/40 text-xs opacity-80">
            <div className="text-stone-400 mb-1">Match 2 · Completed</div>
            <div className="text-stone-300">🇨🇩 Amina M. (1710) def. 🇰🇪 Kiprotich K.</div>
          </div>
          <div className="p-3 rounded-xl border border-stone-800/80 bg-stone-900/40 text-xs opacity-80">
            <div className="text-stone-400 mb-1">Match 3 · Completed</div>
            <div className="text-stone-300">🇷🇼 Habimana J. (1720) def. 🇫🇷 Marc D.</div>
          </div>
          <div className="p-3 rounded-xl border border-stone-800/80 bg-stone-900/40 text-xs opacity-80">
            <div className="text-stone-400 mb-1">Match 4 · Completed</div>
            <div className="text-stone-300">🇯🇵 Takahashi K. (1620) def. 🇺🇸 Bennett M.</div>
          </div>
        </div>

        {/* Column 2: Semifinals */}
        <div className="flex flex-col gap-4">
          <div className="flex items-center justify-between text-xs font-semibold text-amber-400 uppercase tracking-wider border-b border-stone-800 pb-2">
            <span>Semifinals</span>
            <span>2 Matches</span>
          </div>

          {/* User Semi */}
          <div
            className={`p-3.5 rounded-xl border transition-all ${
              currentRound === 'semis'
                ? 'bg-amber-950/30 border-amber-500 shadow-md ring-1 ring-amber-500/50'
                : userScore.sf
                ? 'bg-stone-900/90 border-emerald-600/50'
                : 'bg-stone-900/50 border-stone-800 opacity-60'
            }`}
          >
            <div className="flex justify-between items-center text-xs mb-2">
              <span className="font-semibold text-stone-200">Semi-Final A</span>
              {userScore.sf ? (
                <span className="text-emerald-400 flex items-center gap-1 font-bold">
                  <CheckCircle2 size={13} /> Won
                </span>
              ) : currentRound === 'semis' ? (
                <span className="text-amber-400">Your Match</span>
              ) : (
                <span className="text-stone-500">Locked</span>
              )}
            </div>

            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between p-2 rounded bg-stone-950 border border-stone-800 text-xs">
                <span className="flex items-center gap-1.5 font-bold text-amber-300">
                  <span>🇷🇼</span> <span>You</span>
                </span>
                <span className="text-stone-400 font-mono">1650</span>
              </div>
              <div className="flex items-center justify-between p-2 rounded bg-stone-950 border border-stone-800 text-xs">
                <span className="flex items-center gap-1.5 text-stone-300">
                  <span>🇨🇩</span> <span>Amina Mwamba</span>
                </span>
                <span className="text-stone-400 font-mono">1710</span>
              </div>
            </div>

            {currentRound === 'semis' && !userScore.sf && (
              <div className="mt-3 flex gap-2">
                <button
                  onClick={handlePlaySemiFinal}
                  className="flex-1 py-1.5 px-2 bg-amber-600 hover:bg-amber-500 text-white rounded-lg text-xs font-bold flex items-center justify-center gap-1"
                >
                  <Play size={12} /> Play Match
                </button>
                <button
                  onClick={handleSimulateWinSF}
                  className="py-1.5 px-2 bg-stone-800 hover:bg-stone-700 text-stone-300 rounded-lg text-xs"
                >
                  Quick Sim
                </button>
              </div>
            )}
          </div>

          <div className="p-3 rounded-xl border border-stone-800/80 bg-stone-900/40 text-xs opacity-80">
            <div className="text-stone-400 mb-1">Semi-Final B · Completed</div>
            <div className="text-stone-300">🇷🇼 Habimana J. (1720) def. 🇯🇵 Takahashi K.</div>
          </div>
        </div>

        {/* Column 3: Grand Final */}
        <div className="flex flex-col gap-4">
          <div className="flex items-center justify-between text-xs font-semibold text-amber-400 uppercase tracking-wider border-b border-stone-800 pb-2">
            <span>Grand Final</span>
            <span>Championship</span>
          </div>

          <div
            className={`p-4 rounded-xl border transition-all ${
              currentRound === 'final'
                ? 'bg-amber-950/40 border-amber-400 shadow-xl ring-2 ring-amber-500/60'
                : userScore.f
                ? 'bg-stone-900/90 border-emerald-500'
                : 'bg-stone-900/40 border-stone-800 opacity-60'
            }`}
          >
            <div className="flex justify-between items-center text-xs mb-3">
              <span className="font-bold text-amber-300 flex items-center gap-1">
                <Trophy size={14} /> Kigali Trophy Match
              </span>
              {userScore.f ? (
                <span className="text-emerald-400 font-bold">Champion</span>
              ) : currentRound === 'final' ? (
                <span className="text-amber-400 font-semibold animate-pulse">Grand Final</span>
              ) : (
                <span className="text-stone-500">Locked</span>
              )}
            </div>

            <div className="flex flex-col gap-2.5">
              <div className="flex items-center justify-between p-2.5 rounded bg-stone-950 border border-stone-800 text-xs">
                <span className="flex items-center gap-1.5 font-bold text-amber-300">
                  <span>🇷🇼</span> <span>You</span>
                </span>
                <span className="text-stone-400 font-mono">1650</span>
              </div>
              <div className="flex items-center justify-between p-2.5 rounded bg-stone-950 border border-stone-800 text-xs">
                <span className="flex items-center gap-1.5 font-bold text-stone-200">
                  <span>🇷🇼</span> <span>Jean-Paul Habimana</span>
                </span>
                <span className="text-stone-400 font-mono">1720</span>
              </div>
            </div>

            {currentRound === 'final' && !userScore.f && (
              <div className="mt-4 flex gap-2">
                <button
                  onClick={handlePlayFinal}
                  className="flex-1 py-2 px-3 bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-400 text-white rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 shadow-lg"
                >
                  <Crown size={14} /> Play Grand Final
                </button>
                <button
                  onClick={handleSimulateWinFinal}
                  className="py-2 px-3 bg-stone-800 hover:bg-stone-700 text-stone-300 rounded-lg text-xs"
                >
                  Claim Cup
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
