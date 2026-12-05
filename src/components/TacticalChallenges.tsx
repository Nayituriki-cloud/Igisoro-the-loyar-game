/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { TranslationDictionary } from '../i18n/translations';
import { Target, Star, Play, CheckCircle } from 'lucide-react';
import { BoardState } from '../types/game';

interface TacticalChallengesProps {
  t: TranslationDictionary;
  onLoadChallenge: (title: string, board: BoardState, goal: string) => void;
}

interface ChallengeItem {
  id: string;
  title: string;
  difficulty: 'Easy' | 'Medium' | 'Hard' | 'Grandmaster';
  goal: string;
  stars: number;
  board: BoardState;
}

export const TacticalChallenges: React.FC<TacticalChallengesProps> = ({
  t,
  onLoadChallenge,
}) => {
  const challenges: ChallengeItem[] = [
    {
      id: 'c1',
      title: '01. The Frontline Ambush',
      difficulty: 'Easy',
      goal: 'Find the single move that triggers a 6-seed Gusya capture immediately.',
      stars: 1,
      board: (() => {
        const b = Array(4).fill(0).map(() => Array(8).fill(0));
        b[2][1] = 2; // South inner pit
        b[1][3] = 4; // Opponent inner
        b[0][3] = 2; // Opponent outer
        b[2][3] = 1; // South landing pit
        return b;
      })(),
    },
    {
      id: 'c2',
      title: '02. Double-Row Sweep',
      difficulty: 'Medium',
      goal: 'Harvest both the inner and outer opponent pits in a single calculated sow.',
      stars: 2,
      board: (() => {
        const b = Array(4).fill(0).map(() => Array(8).fill(0));
        b[2][0] = 3;
        b[1][3] = 3;
        b[0][3] = 5;
        b[2][3] = 2;
        b[3][1] = 2;
        return b;
      })(),
    },
    {
      id: 'c3',
      title: '03. The Kigali Squeeze',
      difficulty: 'Hard',
      goal: 'Immobilize the opponent by stripping their remaining frontline pits.',
      stars: 3,
      board: (() => {
        const b = Array(4).fill(0).map(() => Array(8).fill(0));
        b[2][4] = 4;
        b[1][5] = 2;
        b[1][7] = 1;
        b[0][7] = 1;
        b[3][2] = 2;
        return b;
      })(),
    },
    {
      id: 'c4',
      title: '04. Multi-Lap Relay Cascade',
      difficulty: 'Hard',
      goal: 'Execute a 3-relay lap (Kutambuka) that finishes with a devastating capture.',
      stars: 3,
      board: (() => {
        const b = Array(4).fill(0).map(() => Array(8).fill(0));
        b[2][0] = 2;
        b[2][2] = 2;
        b[2][4] = 2;
        b[1][6] = 4;
        b[0][6] = 3;
        b[2][6] = 1;
        return b;
      })(),
    },
    {
      id: 'c5',
      title: '05. Royal Fortress Defense',
      difficulty: 'Medium',
      goal: 'Safeguard your valuable frontline seeds while securing a counter-strike.',
      stars: 2,
      board: (() => {
        const b = Array(4).fill(0).map(() => Array(8).fill(0));
        b[2][5] = 3;
        b[3][6] = 2;
        b[1][2] = 3;
        b[1][4] = 2;
        return b;
      })(),
    },
    {
      id: 'c6',
      title: '06. Umwami Grandmaster Harvest',
      difficulty: 'Grandmaster',
      goal: 'Capture 10+ seeds in a single majestic turn.',
      stars: 4,
      board: (() => {
        const b = Array(4).fill(0).map(() => Array(8).fill(0));
        b[2][2] = 3;
        b[1][5] = 6;
        b[0][5] = 5;
        b[2][5] = 2;
        return b;
      })(),
    },
  ];

  return (
    <div className="w-full max-w-5xl mx-auto flex flex-col gap-5 p-4 sm:p-6 bg-stone-950/80 border border-stone-800 rounded-3xl shadow-2xl">
      <div className="flex items-center gap-3 border-b border-stone-800 pb-4">
        <div className="w-10 h-10 rounded-xl bg-amber-600/20 border border-amber-500/40 flex items-center justify-center text-amber-400">
          <Target size={22} />
        </div>
        <div>
          <h2 className="font-display text-lg sm:text-xl font-bold text-amber-100">
            {t.challengeTitle}
          </h2>
          <p className="text-xs text-stone-400">
            Handcrafted Tactical Scenarios · Test Your Strategic Foresight
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {challenges.map((c) => (
          <div
            key={c.id}
            className="p-4 rounded-2xl bg-stone-900 border border-stone-800 hover:border-amber-600/60 transition-all flex flex-col justify-between gap-3 shadow-md group"
          >
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <span
                  className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                    c.difficulty === 'Easy'
                      ? 'bg-emerald-950 text-emerald-400 border border-emerald-800'
                      : c.difficulty === 'Medium'
                      ? 'bg-amber-950 text-amber-400 border border-amber-800'
                      : 'bg-red-950 text-red-400 border border-red-800'
                  }`}
                >
                  {c.difficulty}
                </span>
                <div className="flex items-center gap-0.5 text-amber-400">
                  {Array(c.stars)
                    .fill(0)
                    .map((_, i) => (
                      <Star key={i} size={12} fill="currentColor" />
                    ))}
                </div>
              </div>

              <h3 className="font-bold text-sm text-stone-100 group-hover:text-amber-300 transition-colors">
                {c.title}
              </h3>
              <p className="text-xs text-stone-400 mt-1">{c.goal}</p>
            </div>

            <button
              onClick={() => onLoadChallenge(c.title, c.board, c.goal)}
              className="w-full py-2 rounded-xl bg-stone-800 hover:bg-amber-600 text-stone-200 hover:text-white text-xs font-bold transition-all flex items-center justify-center gap-1.5"
            >
              <Play size={13} />
              <span>Load Puzzle</span>
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};
