/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { BoardCoordinate, BoardState, Direction, PlayerId } from '../types/game';
import { isInnerRow, isLegalMove, isPlayerPit } from '../game/igisoroEngine';
import { Pit } from './Pit';

interface BoardProps {
  board: BoardState;
  activePlayer: PlayerId;
  selectedPit: BoardCoordinate | null;
  sowingCoord: BoardCoordinate | null;
  capturedCoords: BoardCoordinate[];
  hintCoord: BoardCoordinate | null;
  isAnimating: boolean;
  flipped?: boolean;
  direction?: Direction;
  onPitSelect: (coord: BoardCoordinate) => void;
  player1Name?: string;
  player2Name?: string;
  player1Seeds: number;
  player2Seeds: number;
}

export const Board: React.FC<BoardProps> = ({
  board,
  activePlayer,
  selectedPit,
  sowingCoord,
  capturedCoords,
  hintCoord,
  isAnimating,
  flipped = false,
  direction = 'CCW',
  onPitSelect,
  player1Name = 'Player 1 (North)',
  player2Name = 'Player 2 (South)',
  player1Seeds,
  player2Seeds,
}) => {
  // Row order depends on flipped setting (for local 2P face-to-face mode)
  const rowIndices = flipped ? [3, 2, 1, 0] : [0, 1, 2, 3];

  return (
    <div className="relative w-full max-w-5xl mx-auto flex flex-col items-center select-none">
      {/* North Player Bar */}
      <div className="w-full flex items-center justify-between px-4 py-2 mb-2 bg-stone-900/70 border border-stone-800 rounded-xl">
        <div className="flex items-center gap-3">
          <div
            className={`w-3 h-3 rounded-full ${
              activePlayer === 1 ? 'bg-amber-400 ring-2 ring-amber-400/50 animate-pulse' : 'bg-stone-600'
            }`}
          />
          <span className="font-semibold text-stone-200 text-sm sm:text-base">
            {player1Name}
          </span>
          {activePlayer === 1 && (
            <span className="text-xs px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 font-medium border border-amber-500/30">
              Active Turn
            </span>
          )}
        </div>
        <div className="flex items-center gap-4 text-xs sm:text-sm">
          <span className="text-stone-400">Total Seeds:</span>
          <span className="font-bold text-amber-300 text-base sm:text-lg tabular-nums">
            {player1Seeds}
          </span>
        </div>
      </div>

      {/* Main Handcrafted Wooden Board Container */}
      <div className="relative w-full wood-board-grain p-3 sm:p-5 md:p-6 rounded-3xl border-4 border-amber-950/80 shadow-2xl">
        {/* Carved Imigongo decorative corner reliefs */}
        <div className="absolute top-2 left-3 text-[10px] tracking-widest text-amber-700/60 font-serif uppercase hidden sm:block">
          ◆◇◆ IGISORO ◆◇◆
        </div>
        <div className="absolute top-2 right-3 text-[10px] tracking-widest text-amber-700/60 font-serif uppercase hidden sm:block">
          FERWAS · RWANDA
        </div>

        {/* Board Surface Grid: 4 Rows of 8 Pits */}
        <div className="flex flex-col gap-2.5 sm:gap-3.5 md:gap-4 my-2">
          {rowIndices.map((r) => {
            const isRowInner = r === 1 || r === 2;
            const playerForRow: PlayerId = r <= 1 ? 1 : 2;
            const isFrontlineDivider = r === 1; // Divider between North and South frontline!

            return (
              <React.Fragment key={r}>
                <div className="relative flex items-center justify-between gap-1.5 sm:gap-2.5 md:gap-3">
                  {/* Left row indicator */}
                  <div className="hidden lg:flex flex-col items-center justify-center w-8 text-[11px] font-mono text-stone-500">
                    <span className="text-amber-500/70 font-semibold">{r <= 1 ? 'N' : 'S'}</span>
                    <span className="text-[9px]">{isRowInner ? 'IN' : 'OUT'}</span>
                  </div>

                  {/* 8 Pits in this row */}
                  <div className="flex-1 grid grid-cols-8 gap-1 sm:gap-2 md:gap-3 justify-items-center">
                    {board[r].map((seeds, c) => {
                      const isPlayable =
                        !isAnimating &&
                        playerForRow === activePlayer &&
                        isLegalMove(board, activePlayer, r, c);

                      const isSelected = selectedPit?.row === r && selectedPit?.col === c;
                      const isSowingTarget = sowingCoord?.row === r && sowingCoord?.col === c;
                      const isCaptured = capturedCoords.some((cp) => cp.row === r && cp.col === c);
                      const isHinted = hintCoord?.row === r && hintCoord?.col === c;

                      return (
                        <Pit
                          key={`${r}-${c}`}
                          coord={{ row: r, col: c }}
                          seeds={seeds}
                          isPlayable={isPlayable}
                          isSelected={isSelected}
                          isSowingTarget={isSowingTarget}
                          isCaptured={isCaptured}
                          isHinted={isHinted}
                          disabled={isAnimating}
                          onSelect={onPitSelect}
                          isInnerRow={isRowInner}
                        />
                      );
                    })}
                  </div>

                  {/* Right row indicator */}
                  <div className="hidden lg:flex flex-col items-center justify-center w-8 text-[11px] font-mono text-stone-500">
                    <span className="text-amber-500/70 font-semibold">{r <= 1 ? 'N' : 'S'}</span>
                    <span className="text-[9px]">{isRowInner ? 'IN' : 'OUT'}</span>
                  </div>
                </div>

                {/* Frontline Center Carver Canal (Traditional Divider) */}
                {isFrontlineDivider && (
                  <div className="relative my-1 sm:my-2 flex items-center justify-center">
                    <div className="w-full h-1 bg-gradient-to-r from-transparent via-amber-900/60 to-transparent border-t border-amber-950" />
                    <div className="absolute px-3 py-0.5 rounded-full bg-stone-900/90 border border-amber-800/50 text-[10px] text-amber-400 font-serif tracking-wider uppercase">
                      Frontline (Gusya Zone)
                    </div>
                  </div>
                )}
              </React.Fragment>
            );
          })}
        </div>

        {/* Bottom board footer indicator */}
        <div className="mt-2 pt-2 border-t border-amber-950/60 flex items-center justify-between text-[11px] text-amber-700/80 font-mono px-2">
          <span>Track: {direction === 'CCW' ? 'Counter-Clockwise (Standard)' : 'Clockwise'}</span>
          <span>4 Rows · 32 Holes · 64 Amasoro Seeds</span>
        </div>
      </div>

      {/* South Player Bar */}
      <div className="w-full flex items-center justify-between px-4 py-2 mt-2 bg-stone-900/70 border border-stone-800 rounded-xl">
        <div className="flex items-center gap-3">
          <div
            className={`w-3 h-3 rounded-full ${
              activePlayer === 2 ? 'bg-amber-400 ring-2 ring-amber-400/50 animate-pulse' : 'bg-stone-600'
            }`}
          />
          <span className="font-semibold text-stone-200 text-sm sm:text-base">
            {player2Name}
          </span>
          {activePlayer === 2 && (
            <span className="text-xs px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 font-medium border border-amber-500/30">
              Active Turn
            </span>
          )}
        </div>
        <div className="flex items-center gap-4 text-xs sm:text-sm">
          <span className="text-stone-400">Total Seeds:</span>
          <span className="font-bold text-amber-300 text-base sm:text-lg tabular-nums">
            {player2Seeds}
          </span>
        </div>
      </div>
    </div>
  );
};
