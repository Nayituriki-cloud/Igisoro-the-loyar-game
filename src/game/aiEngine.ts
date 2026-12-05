/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { AIDifficulty, BoardCoordinate, BoardState, PlayerId } from '../types/game';
import { getLegalMoves, getPlayerSeedCount, quickExecuteMove } from './igisoroEngine';

interface EvaluatedMove {
  coord: BoardCoordinate;
  score: number;
  captures: number;
  reason?: string;
}

/**
 * Heuristic evaluation function for a given board state from the perspective of active player.
 */
function evaluateBoard(board: BoardState, player: PlayerId): number {
  const opp: PlayerId = player === 1 ? 2 : 1;
  const mySeeds = getPlayerSeedCount(board, player);
  const oppSeeds = getPlayerSeedCount(board, opp);
  const myLegalMoves = getLegalMoves(board, player);
  const oppLegalMoves = getLegalMoves(board, opp);

  // Win / Loss terminal states
  if (oppLegalMoves.length === 0 || oppSeeds === 0) return 10000;
  if (myLegalMoves.length === 0 || mySeeds === 0) return -10000;

  // Inner row dominance (having seeds in inner row allows captures)
  const myInnerRow = player === 1 ? 1 : 2;
  const oppInnerRow = player === 1 ? 2 : 1;

  let myInnerSeeds = 0;
  let oppInnerSeeds = 0;
  for (let c = 0; c < 8; c++) {
    myInnerSeeds += board[myInnerRow][c];
    oppInnerSeeds += board[oppInnerRow][c];
  }

  // Weightings:
  // Material difference (5x)
  // Inner row seeds (2x)
  // Mobility difference (3x)
  const materialDiff = (mySeeds - oppSeeds) * 5;
  const innerDiff = (myInnerSeeds - oppInnerSeeds) * 2;
  const mobilityDiff = (myLegalMoves.length - oppLegalMoves.length) * 3;

  return materialDiff + innerDiff + mobilityDiff;
}

/**
 * Minimax with Alpha-Beta pruning for expert and master AI.
 */
function minimax(
  board: BoardState,
  depth: number,
  alpha: number,
  beta: number,
  maximizingPlayer: boolean,
  aiPlayer: PlayerId
): number {
  const oppPlayer: PlayerId = aiPlayer === 1 ? 2 : 1;
  const currentPlayer = maximizingPlayer ? aiPlayer : oppPlayer;
  const legalMoves = getLegalMoves(board, currentPlayer);

  if (depth === 0 || legalMoves.length === 0) {
    return evaluateBoard(board, aiPlayer);
  }

  if (maximizingPlayer) {
    let maxEval = -Infinity;
    for (const move of legalMoves) {
      const outcome = quickExecuteMove(board, aiPlayer, move.row, move.col);
      if (outcome.winner === aiPlayer) return 10000 + depth; // Prefer quicker wins

      const evaluation = minimax(outcome.board, depth - 1, alpha, beta, false, aiPlayer);
      maxEval = Math.max(maxEval, evaluation);
      alpha = Math.max(alpha, evaluation);
      if (beta <= alpha) break; // Beta cutoff
    }
    return maxEval;
  } else {
    let minEval = Infinity;
    for (const move of legalMoves) {
      const outcome = quickExecuteMove(board, oppPlayer, move.row, move.col);
      if (outcome.winner === oppPlayer) return -10000 - depth;

      const evaluation = minimax(outcome.board, depth - 1, alpha, beta, true, aiPlayer);
      minEval = Math.min(minEval, evaluation);
      beta = Math.min(beta, evaluation);
      if (beta <= alpha) break; // Alpha cutoff
    }
    return minEval;
  }
}

/**
 * Decides the AI's move according to the chosen difficulty level.
 */
export function getAIMove(
  board: BoardState,
  player: PlayerId = 1,
  difficulty: AIDifficulty = 'intermediate'
): { coord: BoardCoordinate; reason: string } | null {
  const legalMoves = getLegalMoves(board, player);
  if (legalMoves.length === 0) return null;

  // 1. Beginner: Simple move, small bias towards capturing
  if (difficulty === 'beginner') {
    const evaluated: EvaluatedMove[] = legalMoves.map(move => {
      const outcome = quickExecuteMove(board, player, move.row, move.col);
      return {
        coord: move,
        score: outcome.captures * 10 + Math.random() * 5,
        captures: outcome.captures,
      };
    });
    // 60% chance to pick best, 40% chance to pick random
    if (Math.random() < 0.6) {
      evaluated.sort((a, b) => b.score - a.score);
      return { coord: evaluated[0].coord, reason: 'Basic tactical instinct' };
    }
    const randomPick = legalMoves[Math.floor(Math.random() * legalMoves.length)];
    return { coord: randomPick, reason: 'Casual experimental move' };
  }

  // 2. Intermediate: Evaluates immediate 1-ply outcome
  if (difficulty === 'intermediate') {
    const evaluated: EvaluatedMove[] = legalMoves.map(move => {
      const outcome = quickExecuteMove(board, player, move.row, move.col);
      const evalScore = evaluateBoard(outcome.board, player) + (Math.random() * 2 - 1);
      return {
        coord: move,
        score: evalScore,
        captures: outcome.captures,
      };
    });
    evaluated.sort((a, b) => b.score - a.score);
    const chosen = evaluated[0];
    return {
      coord: chosen.coord,
      reason: chosen.captures > 0 ? `Frontline Gusya capturing ${chosen.captures} seeds` : 'Solid positional distribution',
    };
  }

  // 3. Advanced: 2-ply Minimax
  if (difficulty === 'advanced') {
    let bestScore = -Infinity;
    let bestMove = legalMoves[0];
    let capturesCount = 0;

    for (const move of legalMoves) {
      const outcome = quickExecuteMove(board, player, move.row, move.col);
      const score = minimax(outcome.board, 2, -Infinity, Infinity, false, player);
      if (score > bestScore) {
        bestScore = score;
        bestMove = move;
        capturesCount = outcome.captures;
      }
    }

    return {
      coord: bestMove,
      reason: capturesCount > 0 ? `Deep frontline strike (${capturesCount} seeds)` : 'Strategic positional alignment',
    };
  }

  // 4. Expert: 3-ply Minimax with Alpha-Beta
  if (difficulty === 'expert') {
    let bestScore = -Infinity;
    let bestMove = legalMoves[0];
    let capturesCount = 0;

    for (const move of legalMoves) {
      const outcome = quickExecuteMove(board, player, move.row, move.col);
      const score = minimax(outcome.board, 3, -Infinity, Infinity, false, player);
      if (score > bestScore) {
        bestScore = score;
        bestMove = move;
        capturesCount = outcome.captures;
      }
    }

    return {
      coord: bestMove,
      reason: capturesCount > 0 ? `Masterful cascade sweep (${capturesCount} seeds)` : 'Board suppression & zone control',
    };
  }

  // 5. Master (Umwami): 4-ply Minimax with deep lookahead
  let bestScore = -Infinity;
  let bestMove = legalMoves[0];
  let capturesCount = 0;

  for (const move of legalMoves) {
    const outcome = quickExecuteMove(board, player, move.row, move.col);
    if (outcome.winner === player) {
      return { coord: move, reason: 'Decisive checkmate move! Victory sealed.' };
    }
    const score = minimax(outcome.board, 4, -Infinity, Infinity, false, player);
    if (score > bestScore) {
      bestScore = score;
      bestMove = move;
      capturesCount = outcome.captures;
    }
  }

  return {
    coord: bestMove,
    reason: capturesCount > 0 
      ? `Umwami Royal Combination: ${capturesCount} seeds harvested` 
      : 'Comprehensive Rwandan grandmaster tempo strategy',
  };
}

/**
 * Generates strategic coaching hints for the human player.
 */
export function getCoachHint(
  board: BoardState,
  player: PlayerId = 2
): { coord: BoardCoordinate; title: string; advice: string } | null {
  const legalMoves = getLegalMoves(board, player);
  if (legalMoves.length === 0) return null;

  const evaluated: EvaluatedMove[] = legalMoves.map(move => {
    const outcome = quickExecuteMove(board, player, move.row, move.col);
    return {
      coord: move,
      score: outcome.captures * 20 + evaluateBoard(outcome.board, player),
      captures: outcome.captures,
    };
  });

  evaluated.sort((a, b) => b.score - a.score);
  const best = evaluated[0];

  if (best.captures > 0) {
    return {
      coord: best.coord,
      title: 'Gusya Opportunity!',
      advice: `Moving pit (${best.coord.row + 1}, ${best.coord.col + 1}) will trigger an inner-row frontline capture yielding ${best.captures} opponent seeds!`,
    };
  }

  return {
    coord: best.coord,
    title: 'Positional Build-up',
    advice: `Sowing from pit (${best.coord.row + 1}, ${best.coord.col + 1}) creates a powerful multi-pit relay (Kutambuka) and reinforces your frontline defense.`,
  };
}
