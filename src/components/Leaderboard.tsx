/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { TranslationDictionary } from '../i18n/translations';
import { Trophy, Medal, Filter, Search } from 'lucide-react';

interface LeaderboardProps {
  t: TranslationDictionary;
}

interface RankedPlayer {
  rank: number;
  name: string;
  country: string;
  flag: string;
  rating: number;
  winRate: string;
  title: string;
  isUser?: boolean;
}

export const Leaderboard: React.FC<LeaderboardProps> = ({ t }) => {
  const [selectedCountry, setSelectedCountry] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const players: RankedPlayer[] = [
    { rank: 1, name: 'Jean-Paul Habimana', country: 'Rwanda', flag: '🇷🇼', rating: 2180, winRate: '88%', title: 'Umwami (Grandmaster)' },
    { rank: 2, name: 'Dieudonné Ndayishimiye', country: 'Burundi', flag: '🇧🇮', rating: 2110, winRate: '84%', title: 'Grandmaster' },
    { rank: 3, name: 'Amina Mwamba', country: 'DR Congo', flag: '🇨🇩', rating: 2065, winRate: '82%', title: 'Grandmaster' },
    { rank: 4, name: 'Kiprotich Koech', country: 'Kenya', flag: '🇰🇪', rating: 1980, winRate: '79%', title: 'Master' },
    { rank: 5, name: 'Keziah Uwase', country: 'Rwanda', flag: '🇷🇼', rating: 1940, winRate: '77%', title: 'Master' },
    { rank: 6, name: 'Kenji Takahashi', country: 'Japan', flag: '🇯🇵', rating: 1890, winRate: '75%', title: 'Expert' },
    { rank: 7, name: 'Marc Dubois', country: 'France', flag: '🇫🇷', rating: 1845, winRate: '73%', title: 'Expert' },
    { rank: 8, name: 'Marcus Bennett', country: 'USA', flag: '🇺🇸', rating: 1810, winRate: '71%', title: 'Expert' },
    { rank: 9, name: 'You (Player)', country: 'Rwanda', flag: '🇷🇼', rating: 1650, winRate: '68%', title: 'Veteran', isUser: true },
    { rank: 10, name: 'Clara Santos', country: 'Brazil', flag: '🇧🇷', rating: 1620, winRate: '65%', title: 'Veteran' },
  ];

  const filtered = players.filter((p) => {
    const matchCountry = selectedCountry === 'all' || p.country.toLowerCase() === selectedCountry.toLowerCase();
    const matchSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) || p.country.toLowerCase().includes(searchQuery.toLowerCase());
    return matchCountry && matchSearch;
  });

  return (
    <div className="w-full max-w-5xl mx-auto flex flex-col gap-5 p-4 sm:p-6 bg-stone-950/80 border border-stone-800 rounded-3xl shadow-2xl">
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 border-b border-stone-800 pb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-600/20 border border-amber-500/40 flex items-center justify-center text-amber-400">
            <Trophy size={22} />
          </div>
          <div>
            <h2 className="font-display text-lg sm:text-xl font-bold text-amber-100">
              {t.rankingsTitle}
            </h2>
            <p className="text-xs text-stone-400">
              Official World Igisoro Rating Standings (Elo Rating)
            </p>
          </div>
        </div>

        {/* Filter Controls */}
        <div className="flex items-center gap-2">
          <select
            value={selectedCountry}
            onChange={(e) => setSelectedCountry(e.target.value)}
            className="px-3 py-1.5 rounded-xl bg-stone-900 border border-stone-800 text-xs text-stone-200 focus:outline-none focus:border-amber-600"
          >
            <option value="all">🌍 Global Rankings</option>
            <option value="rwanda">🇷🇼 Rwanda</option>
            <option value="burundi">🇧🇮 Burundi</option>
            <option value="dr congo">🇨🇩 DR Congo</option>
            <option value="kenya">🇰🇪 Kenya</option>
            <option value="france">🇫🇷 France</option>
            <option value="usa">🇺🇸 USA</option>
            <option value="japan">🇯🇵 Japan</option>
          </select>
        </div>
      </div>

      {/* Leaderboard Table */}
      <div className="overflow-x-auto rounded-2xl border border-stone-800 bg-stone-900/90">
        <table className="w-full text-left text-xs sm:text-sm">
          <thead className="bg-stone-950/80 text-[11px] uppercase tracking-wider text-stone-400 border-b border-stone-800">
            <tr>
              <th className="py-3 px-4">Rank</th>
              <th className="py-3 px-4">Player</th>
              <th className="py-3 px-4">Country</th>
              <th className="py-3 px-4">Title</th>
              <th className="py-3 px-4 text-right">Elo Rating</th>
              <th className="py-3 px-4 text-right">Win Rate</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-800">
            {filtered.map((player) => (
              <tr
                key={player.rank}
                className={`transition-colors ${
                  player.isUser
                    ? 'bg-amber-950/40 text-amber-200 font-bold border-l-4 border-amber-500'
                    : 'hover:bg-stone-850/50 text-stone-200'
                }`}
              >
                <td className="py-3 px-4 font-mono font-bold">
                  {player.rank === 1 ? (
                    <span className="text-amber-400 flex items-center gap-1">🥇 1</span>
                  ) : player.rank === 2 ? (
                    <span className="text-stone-300 flex items-center gap-1">🥈 2</span>
                  ) : player.rank === 3 ? (
                    <span className="text-amber-600 flex items-center gap-1">🥉 3</span>
                  ) : (
                    `#${player.rank}`
                  )}
                </td>
                <td className="py-3 px-4">
                  <div className="flex items-center gap-2">
                    <span>{player.name}</span>
                    {player.isUser && (
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-600/30 text-amber-300 font-medium border border-amber-600/40">
                        YOU
                      </span>
                    )}
                  </div>
                </td>
                <td className="py-3 px-4">
                  <span className="flex items-center gap-1.5">
                    <span>{player.flag}</span>
                    <span className="text-stone-400">{player.country}</span>
                  </span>
                </td>
                <td className="py-3 px-4 text-stone-400 text-xs">
                  {player.title}
                </td>
                <td className="py-3 px-4 text-right font-mono font-bold text-amber-400 tabular-nums">
                  {player.rating}
                </td>
                <td className="py-3 px-4 text-right font-mono text-stone-300 tabular-nums">
                  {player.winRate}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
