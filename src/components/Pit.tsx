/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { BoardCoordinate } from '../types/game';

interface PitProps {
  coord: BoardCoordinate;
  seeds: number;
  isPlayable: boolean;
  isSelected?: boolean;
  isSowingTarget?: boolean;
  isCaptured?: boolean;
  isHinted?: boolean;
  disabled?: boolean;
  onSelect: (coord: BoardCoordinate) => void;
  label?: string;
  isInnerRow?: boolean;
}

export const Pit: React.FC<PitProps> = ({
  coord,
  seeds,
  isPlayable,
  isSelected = false,
  isSowingTarget = false,
  isCaptured = false,
  isHinted = false,
  disabled = false,
  onSelect,
  label,
  isInnerRow = false,
}) => {
  const handleClick = () => {
    if (isPlayable && !disabled) {
      onSelect(coord);
    }
  };

  // Render authentic styled seeds inside the pit
  const renderSeeds = () => {
    if (seeds === 0) return null;
    const maxVisualSeeds = Math.min(seeds, 10);
    const stones = [];

    // Pre-calculated organic scatter offsets
    const offsets = [
      { x: 0, y: 0 },
      { x: -7, y: -6 },
      { x: 8, y: -5 },
      { x: -6, y: 7 },
      { x: 7, y: 6 },
      { x: 0, y: -9 },
      { x: -9, y: 1 },
      { x: 9, y: 0 },
      { x: 0, y: 9 },
      { x: 4, y: -2 },
    ];

    for (let i = 0; i < maxVisualSeeds; i++) {
      const pos = offsets[i % offsets.length];
      stones.push(
        <div
          key={i}
          className="absolute w-3.5 h-3 rounded-full bg-gradient-to-br from-stone-300 via-stone-500 to-stone-800 shadow-md border border-stone-600/60 pointer-events-none transition-transform duration-150"
          style={{
            transform: `translate(${pos.x}px, ${pos.y}px) rotate(${i * 37}deg)`,
            filter: 'drop-shadow(0 1px 2px rgba(0,0,0,0.8))',
          }}
        />
      );
    }
    return stones;
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={disabled || !isPlayable}
      aria-label={`Pit row ${coord.row + 1} column ${coord.col + 1}, ${seeds} seeds`}
      className={`
        relative group flex items-center justify-center
        w-13 h-13 sm:w-16 sm:h-16 md:w-20 md:h-18 lg:w-22 lg:h-20
        rounded-2xl transition-all duration-200 select-none
        ${isCaptured ? 'wood-pit-capture scale-95 ring-2 ring-red-500' : ''}
        ${isSelected ? 'wood-pit-selected scale-105' : ''}
        ${isSowingTarget ? 'ring-2 ring-amber-400 scale-102 bg-amber-950/80' : ''}
        ${isHinted ? 'ring-2 ring-emerald-400 animate-pulse' : ''}
        ${
          isPlayable && !disabled
            ? 'wood-pit-playable cursor-pointer hover:scale-105 hover:brightness-110 active:scale-95'
            : 'wood-pit cursor-default opacity-90'
        }
      `}
    >
      {/* Frontline inner indicator notch */}
      {isInnerRow && (
        <div className="absolute top-1 w-1.5 h-1.5 rounded-full bg-amber-500/40 pointer-events-none" />
      )}

      {/* Stones inside pit */}
      <div className="relative w-8 h-8 flex items-center justify-center">
        {renderSeeds()}
      </div>

      {/* Numerical count badge */}
      <span
        className={`
          absolute bottom-1 right-1 px-1.5 py-0.5 rounded-md text-xs font-bold tabular-nums pointer-events-none shadow-sm
          ${
            seeds > 0
              ? 'bg-amber-950/90 text-amber-200 border border-amber-800/80'
              : 'text-stone-500 text-[10px]'
          }
          ${isPlayable ? 'text-amber-100 font-extrabold border-amber-500/60' : ''}
        `}
      >
        {seeds}
      </span>

      {/* Optional coordinate label for teaching */}
      {label && (
        <span className="absolute top-1 left-1.5 text-[9px] font-mono text-stone-500 opacity-60">
          {label}
        </span>
      )}
    </button>
  );
};
