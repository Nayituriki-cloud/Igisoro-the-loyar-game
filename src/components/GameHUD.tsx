/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { AIDifficulty, Direction, GameMode, PlayerId } from '../types/game';
import { TranslationDictionary } from '../i18n/translations';
import { RotateCcw, Lightbulb, RefreshCw, Compass, Bot, Sparkles } from 'lucide-react';

interface GameHUDProps {
  mode: GameMode;
  activePlayer: PlayerId;
  winner: PlayerId | null;
  isAIThinking: boolean;
  aiDifficulty: AIDifficulty;
  onChangeAIDifficulty: (diff: AIDifficulty) => void;
  direction: Direction;
  onToggleDirection: () => void;
  onUndo: () => void;
  canUndo: boolean;
  onReset: () => void;
  onRequestHint: () => void;
  hint: { title: string; advice: string } | null;
  onDismissHint: () => void;
  lastActionMessage?: string;
  isGusyaHappened?: boolean;
  t: TranslationDictionary;
}

export const GameHUD: React.FC<GameHUDProps> = ({
  mode,
  activePlayer,
  winner,
  isAIThinking,
  aiDifficulty,
  onChangeAIDifficulty,
  direction,
  onToggleDirection,
  onUndo,
  canUndo,
  onReset,
  onRequestHint,
  hint,
  onDismissHint,
  lastActionMessage,
  isGusyaHappened,
  t,
}) => {
  return (
    <div className="w-full max-w-5xl mx-auto mt-4 flex flex-col gap-3">
      {/* Gusya / Capture or Combo banner */}
      {isGusyaHappened && (
        <div className="w-full py-2 px-4 rounded-xl bg-gradient-to-r from-red-900/80 via-amber-900/80 to-red-900/80 border border-red-500/50 flex items-center justify-center gap-2 text-amber-200 text-sm font-bold shadow-lg animate-bounce">
          <Sparkles size={16} className="text-amber-400" />
          <span>{t.gusyaCapture}</span>
        </div>
      )}

      {/* Coach Advice Banner */}
      {hint && (
        <div className="w-full p-3 rounded-xl bg-stone-900 border border-emerald-500/50 flex items-start justify-between gap-3 text-xs sm:text-sm text-stone-200 shadow-md">
          <div className="flex items-start gap-2.5">
            <Lightbulb size={18} className="text-emerald-400 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold text-emerald-400 block">{hint.title}</span>
              <span className="text-stone-300">{hint.advice}</span>
            </div>
          </div>
          <button
            onClick={onDismissHint}
            className="text-stone-400 hover:text-white px-2 py-0.5 rounded text-xs bg-stone-800"
          >
            {t.close}
          </button>
        </div>
      )}

      {/* Main Controls & Status Row */}
      <div className="w-full p-3 sm:p-4 rounded-2xl bg-stone-900/90 border border-stone-800 flex flex-wrap items-center justify-between gap-4">
        {/* Status display */}
        <div className="flex items-center gap-3">
          <div className="flex flex-col">
            <span className="text-xs text-stone-400 font-medium uppercase tracking-wider">
              {mode === 'ai' ? 'Vs Umwami AI' : '2-Player Match'}
            </span>
            <div className="flex items-center gap-2">
              <span className="text-base sm:text-lg font-bold text-amber-200">
                {winner ? (
                  winner === 2 ? t.youWin : (mode === 'ai' ? t.youLose : `Player ${winner} Wins!`)
                ) : isAIThinking ? (
                  <span className="flex items-center gap-2 text-amber-400">
                    <RefreshCw size={15} className="animate-spin" />
                    {t.aiThinking}
                  </span>
                ) : activePlayer === 2 ? (
                  <span className="text-emerald-400 font-bold">{t.yourTurn}</span>
                ) : (
                  <span className="text-amber-300">{t.opponentsTurn}</span>
                )}
              </span>
            </div>
            {lastActionMessage && (
              <span className="text-[11px] text-stone-400 truncate max-w-xs sm:max-w-md">
                {lastActionMessage}
              </span>
            )}
          </div>
        </div>

        {/* AI Difficulty Selector (When in AI mode) */}
        {mode === 'ai' && (
          <div className="flex items-center gap-1.5 p-1 bg-stone-950 rounded-xl border border-stone-800 text-xs">
            <Bot size={14} className="text-amber-400 ml-1.5" />
            <select
              value={aiDifficulty}
              onChange={(e) => onChangeAIDifficulty(e.target.value as AIDifficulty)}
              className="bg-transparent text-stone-200 font-medium py-1 px-2 rounded-lg border-0 focus:ring-1 focus:ring-amber-500 cursor-pointer text-xs"
              aria-label="AI Difficulty"
            >
              <option value="beginner" className="bg-stone-900">{t.diffBeginner}</option>
              <option value="intermediate" className="bg-stone-900">{t.diffIntermediate}</option>
              <option value="advanced" className="bg-stone-900">{t.diffAdvanced}</option>
              <option value="expert" className="bg-stone-900">{t.diffExpert}</option>
              <option value="master" className="bg-stone-900">{t.diffMaster}</option>
            </select>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex items-center gap-2">
          {/* Coach Hint */}
          <button
            onClick={onRequestHint}
            disabled={isAIThinking || !!winner}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-stone-800 border border-stone-700 hover:border-emerald-500 hover:text-emerald-300 text-stone-300 text-xs font-semibold transition-colors disabled:opacity-50"
            title={t.requestHint}
          >
            <Lightbulb size={14} className="text-emerald-400" />
            <span className="hidden sm:inline">{t.requestHint}</span>
          </button>

          {/* Undo Move */}
          <button
            onClick={onUndo}
            disabled={!canUndo || isAIThinking || !!winner}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-stone-800 border border-stone-700 hover:border-amber-500 hover:text-amber-300 text-stone-300 text-xs font-semibold transition-colors disabled:opacity-40"
            title={t.undoMove}
          >
            <RotateCcw size={14} />
            <span className="hidden sm:inline">{t.undoMove}</span>
          </button>

          {/* Sowing Direction Toggle */}
          <button
            onClick={onToggleDirection}
            disabled={isAIThinking}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-stone-800 border border-stone-700 hover:border-amber-500 text-stone-300 text-xs font-semibold transition-colors"
            title={`${t.changeDirection}: ${direction}`}
          >
            <Compass size={14} className="text-amber-400" />
            <span className="hidden md:inline">{direction}</span>
          </button>

          {/* New Match */}
          <button
            onClick={onReset}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold transition-all shadow-md active:scale-95"
          >
            <RefreshCw size={14} />
            <span>{t.newMatch}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
