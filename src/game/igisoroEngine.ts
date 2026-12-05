/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BoardCoordinate, BoardState, Direction, MoveResult, MoveStep, PlayerId } from '../types/game';

// 4 rows x 8 columns
export const ROWS = 4;
export const COLS = 8;
export const TOTAL_SEEDS = 64;

// Player 1 (North / Top): rows 0 and 1.
// Player 2 (South / Bottom): rows 2 and 3.

/**
 * Ordered 16-hole circuit for each player in Counter-Clockwise (CCW) direction.
 */
export const SOUTH_CIRCUIT_CCW: BoardCoordinate[] = [
  // Inner row (frontline): left to right (col 0 to 7)
  { row: 2, col: 0 },
  { row: 2, col: 1 },
  { row: 2, col: 2 },
  { row: 2, col: 3 },
  { row: 2, col: 4 },
  { row: 2, col: 5 },
  { row: 2, col: 6 },
  { row: 2, col: 7 },
  // Outer row: right to left (col 7 down to 0)
  { row: 3, col: 7 },
  { row: 3, col: 6 },
  { row: 3, col: 5 },
  { row: 3, col: 4 },
  { row: 3, col: 3 },
  { row: 3, col: 2 },
  { row: 3, col: 1 },
  { row: 3, col: 0 },
];

export const NORTH_CIRCUIT_CCW: BoardCoordinate[] = [
  // Inner row (frontline): right to left (col 7 down to 0)
  { row: 1, col: 7 },
  { row: 1, col: 6 },
  { row: 1, col: 5 },
  { row: 1, col: 4 },
  { row: 1, col: 3 },
  { row: 1, col: 2 },
  { row: 1, col: 1 },
  { row: 1, col: 0 },
  // Outer row: left to right (col 0 to 7)
  { row: 0, col: 0 },
  { row: 0, col: 1 },
  { row: 0, col: 2 },
  { row: 0, col: 3 },
  { row: 0, col: 4 },
  { row: 0, col: 5 },
  { row: 0, col: 6 },
  { row: 0, col: 7 },
];

/**
 * Returns initial board state for classic Kigali Igisoro:
 * 32 seeds per player, 4 seeds in each of the 8 frontline inner pits.
 */
export function getInitialBoard(variant: 'classic' | 'traditional' | 'fast' = 'classic'): BoardState {
  const board: BoardState = Array(4).fill(0).map(() => Array(8).fill(0));

  if (variant === 'classic') {
    // 4 seeds in each inner pit (Row 1 for North, Row 2 for South)
    for (let c = 0; c < 8; c++) {
      board[1][c] = 4;
      board[2][c] = 4;
    }
  } else if (variant === 'traditional') {
    // 4 seeds in pits 4..7 inner and outer
    for (let c = 4; c < 8; c++) {
      board[0][c] = 4;
      board[1][c] = 4;
      board[2][c] = 4;
      board[3][c] = 4;
    }
  } else if (variant === 'fast') {
    // 3 seeds in each inner pit for fast action
    for (let c = 0; c < 8; c++) {
      board[1][c] = 3;
      board[2][c] = 3;
    }
  }

  return board;
}

export function cloneBoard(board: BoardState): BoardState {
  return board.map(row => [...row]);
}

export function isPlayerPit(player: PlayerId, row: number): boolean {
  if (player === 1) return row === 0 || row === 1;
  return row === 2 || row === 3;
}

export function isInnerRow(player: PlayerId, row: number): boolean {
  if (player === 1) return row === 1;
  return row === 2;
}

export function getPlayerCircuit(player: PlayerId, direction: Direction = 'CCW'): BoardCoordinate[] {
  const base = player === 1 ? NORTH_CIRCUIT_CCW : SOUTH_CIRCUIT_CCW;
  if (direction === 'CCW') return base;
  return [base[0], ...base.slice(1).reverse()];
}

/**
 * Finds the index in the 16-pit circuit for a given coordinate.
 */
export function findPitIndex(circuit: BoardCoordinate[], row: number, col: number): number {
  return circuit.findIndex(p => p.row === row && p.col === col);
}

/**
 * Calculates total seeds for a player
 */
export function getPlayerSeedCount(board: BoardState, player: PlayerId): number {
  const rows = player === 1 ? [0, 1] : [2, 3];
  let sum = 0;
  for (const r of rows) {
    for (let c = 0; c < COLS; c++) {
      sum += board[r][c];
    }
  }
  return sum;
}

/**
 * Checks if a pit can initiate a legal move:
 * - Must belong to current player
 * - Must have at least 2 seeds
 */
export function isLegalMove(board: BoardState, player: PlayerId, row: number, col: number): boolean {
  if (!isPlayerPit(player, row)) return false;
  return board[row][col] >= 2;
}

/**
 * Returns all coordinates of pits from which the player can legally move.
 */
export function getLegalMoves(board: BoardState, player: PlayerId): BoardCoordinate[] {
  const moves: BoardCoordinate[] = [];
  const rows = player === 1 ? [0, 1] : [2, 3];
  for (const r of rows) {
    for (let c = 0; c < COLS; c++) {
      if (board[r][c] >= 2) {
        moves.push({ row: r, col: c });
      }
    }
  }
  return moves;
}

/**
 * Simulates executing a move with complete animation steps.
 * Handles continuous sowing (relay) and frontline captures (gusya).
 */
export function executeMove(
  board: BoardState,
  player: PlayerId,
  startRow: number,
  startCol: number,
  direction: Direction = 'CCW'
): MoveResult {
  if (!isLegalMove(board, player, startRow, startCol)) {
    return {
      valid: false,
      message: 'Invalid move: Pit must have at least 2 seeds and belong to active player.',
      steps: [],
      finalBoard: board,
      capturedTotal: 0,
      nextPlayer: player,
      winner: null,
    };
  }

  const currentBoard = cloneBoard(board);
  const circuit = getPlayerCircuit(player, direction);
  const steps: MoveStep[] = [];
  let capturedTotal = 0;

  let currentPitIndex = findPitIndex(circuit, startRow, startCol);
  if (currentPitIndex === -1) {
    return {
      valid: false,
      message: 'Pit not found in circuit.',
      steps: [],
      finalBoard: board,
      capturedTotal: 0,
      nextPlayer: player,
      winner: null,
    };
  }

  // Safety counter to prevent theoretical infinite loop
  let safetyLoop = 0;
  const MAX_STEPS = 250;

  // Initial pickup
  let seedsInHand = currentBoard[startRow][startCol];
  currentBoard[startRow][startCol] = 0;

  steps.push({
    type: 'pickup',
    coord: { row: startRow, col: startCol },
    seedsInHand,
    description: `Picked up ${seedsInHand} seeds from (${startRow}, ${startCol})`,
  });

  while (seedsInHand > 0 && safetyLoop < MAX_STEPS) {
    safetyLoop++;

    // Move to next pit in circuit
    currentPitIndex = (currentPitIndex + 1) % circuit.length;
    const currentCoord = circuit[currentPitIndex];

    // Drop 1 seed
    currentBoard[currentCoord.row][currentCoord.col] += 1;
    seedsInHand -= 1;

    steps.push({
      type: 'sow',
      coord: currentCoord,
      seedsInHand,
      description: `Dropped 1 seed into (${currentCoord.row}, ${currentCoord.col})`,
    });

    // If this was the last seed in hand, check for capture or relay!
    if (seedsInHand === 0) {
      const landedSeeds = currentBoard[currentCoord.row][currentCoord.col];

      // 1. Check for Capture (Gusya):
      // Must be on player's inner row, landed on an occupied hole (now >= 2),
      // and opponent directly opposite has seeds!
      const onInner = isInnerRow(player, currentCoord.row);
      const oppInnerRow = player === 2 ? 1 : 2;
      const oppOuterRow = player === 2 ? 0 : 3;
      const oppCol = currentCoord.col;

      const oppInnerSeeds = currentBoard[oppInnerRow][oppCol];
      const oppOuterSeeds = currentBoard[oppOuterRow][oppCol];

      if (onInner && landedSeeds >= 2 && oppInnerSeeds > 0) {
        // CAPTURE!
        const totalLoot = oppInnerSeeds + oppOuterSeeds;
        currentBoard[oppInnerRow][oppCol] = 0;
        currentBoard[oppOuterRow][oppCol] = 0;
        capturedTotal += totalLoot;

        const capturedPits: BoardCoordinate[] = [{ row: oppInnerRow, col: oppCol }];
        if (oppOuterSeeds > 0) {
          capturedPits.push({ row: oppOuterRow, col: oppCol });
        }

        steps.push({
          type: 'capture',
          coord: currentCoord,
          capturedSeeds: totalLoot,
          capturedCoords: capturedPits,
          seedsInHand: totalLoot,
          description: `GUSYA! Captured ${totalLoot} seeds from opponent frontline!`,
        });

        // Sow captured seeds immediately, starting into next pit
        seedsInHand = totalLoot;
        continue;
      }

      // 2. Relay Sowing (Kutambuka - no capture, but pit was occupied):
      if (landedSeeds >= 2) {
        seedsInHand = currentBoard[currentCoord.row][currentCoord.col];
        currentBoard[currentCoord.row][currentCoord.col] = 0;

        steps.push({
          type: 'pickup',
          coord: currentCoord,
          seedsInHand,
          description: `Relay (Kutambuka): Picked up ${seedsInHand} seeds to continue loop`,
        });
        continue;
      }

      // 3. Last seed fell into empty pit (now has 1 seed) and no capture -> turn ends!
      steps.push({
        type: 'lap_end',
        coord: currentCoord,
        description: `Turn ended on (${currentCoord.row}, ${currentCoord.col})`,
      });
      break;
    }
  }

  // Determine next player and victory
  const otherPlayer: PlayerId = player === 1 ? 2 : 1;
  const oppLegalMoves = getLegalMoves(currentBoard, otherPlayer);
  const oppTotalSeeds = getPlayerSeedCount(currentBoard, otherPlayer);

  let winner: PlayerId | null = null;
  if (oppLegalMoves.length === 0 || oppTotalSeeds === 0) {
    winner = player;
  }

  return {
    valid: true,
    steps,
    finalBoard: currentBoard,
    capturedTotal,
    nextPlayer: winner ? player : otherPlayer,
    winner,
  };
}

/**
 * Quickly executes a move without generating detailed step traces (for fast AI lookahead).
 */
export function quickExecuteMove(
  board: BoardState,
  player: PlayerId,
  startRow: number,
  startCol: number,
  direction: Direction = 'CCW'
): { board: BoardState; captures: number; nextPlayer: PlayerId; winner: PlayerId | null } {
  const currentBoard = cloneBoard(board);
  const circuit = getPlayerCircuit(player, direction);
  let capturedTotal = 0;

  let currentPitIndex = findPitIndex(circuit, startRow, startCol);
  if (currentPitIndex === -1 || currentBoard[startRow][startCol] < 2) {
    return { board, captures: 0, nextPlayer: player, winner: null };
  }

  let safetyLoop = 0;
  const MAX_STEPS = 200;
  let seedsInHand = currentBoard[startRow][startCol];
  currentBoard[startRow][startCol] = 0;

  while (seedsInHand > 0 && safetyLoop < MAX_STEPS) {
    safetyLoop++;
    currentPitIndex = (currentPitIndex + 1) % circuit.length;
    const currentCoord = circuit[currentPitIndex];

    currentBoard[currentCoord.row][currentCoord.col] += 1;
    seedsInHand -= 1;

    if (seedsInHand === 0) {
      const landedSeeds = currentBoard[currentCoord.row][currentCoord.col];
      const onInner = isInnerRow(player, currentCoord.row);
      const oppInnerRow = player === 2 ? 1 : 2;
      const oppOuterRow = player === 2 ? 0 : 3;
      const oppCol = currentCoord.col;

      const oppInnerSeeds = currentBoard[oppInnerRow][oppCol];
      const oppOuterSeeds = currentBoard[oppOuterRow][oppCol];

      if (onInner && landedSeeds >= 2 && oppInnerSeeds > 0) {
        const totalLoot = oppInnerSeeds + oppOuterSeeds;
        currentBoard[oppInnerRow][oppCol] = 0;
        currentBoard[oppOuterRow][oppCol] = 0;
        capturedTotal += totalLoot;
        seedsInHand = totalLoot;
        continue;
      }

      if (landedSeeds >= 2) {
        seedsInHand = currentBoard[currentCoord.row][currentCoord.col];
        currentBoard[currentCoord.row][currentCoord.col] = 0;
        continue;
      }

      break;
    }
  }

  const otherPlayer: PlayerId = player === 1 ? 2 : 1;
  const oppLegal = getLegalMoves(currentBoard, otherPlayer);
  let winner: PlayerId | null = null;
  if (oppLegal.length === 0 || getPlayerSeedCount(currentBoard, otherPlayer) === 0) {
    winner = player;
  }

  return {
    board: currentBoard,
    captures: capturedTotal,
    nextPlayer: winner ? player : otherPlayer,
    winner,
  };
}
