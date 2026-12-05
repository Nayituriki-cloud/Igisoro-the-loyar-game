/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type PlayerId = 1 | 2; // 1 = North (Top / Opponent), 2 = South (Bottom / User)

export type Direction = 'CCW' | 'CW'; // Counter-Clockwise (standard) or Clockwise

export interface BoardCoordinate {
  row: number; // 0 to 3
  col: number; // 0 to 7
}

export type BoardState = number[][]; // 4 rows x 8 columns

export interface MoveStep {
  type: 'sow' | 'pickup' | 'capture' | 'lap_end';
  coord: BoardCoordinate;
  seedsInHand?: number;
  capturedSeeds?: number;
  capturedCoords?: BoardCoordinate[];
  description?: string;
}

export interface MoveResult {
  valid: boolean;
  message?: string;
  steps: MoveStep[];
  finalBoard: BoardState;
  capturedTotal: number;
  nextPlayer: PlayerId;
  winner: PlayerId | null;
}

export type AIDifficulty = 'beginner' | 'intermediate' | 'advanced' | 'expert' | 'master';

export type GameMode = 
  | 'ai' 
  | 'local2p' 
  | 'multiplayer' 
  | 'tournament' 
  | 'tutorial' 
  | 'challenges' 
  | 'history'
  | 'leaderboard'
  | 'profile'
  | 'heritage'
  | 'admin';

export interface Challenge {
  id: string;
  titleKey: string;
  difficulty: 'easy' | 'medium' | 'hard' | 'expert';
  objectiveKey: string;
  targetCaptures?: number;
  turnLimit?: number;
  initialBoard: BoardState;
  activePlayer: PlayerId;
}

export interface PlayerProfile {
  name: string;
  country: string;
  countryCode: string;
  avatarId: string;
  rating: number;
  wins: number;
  losses: number;
  gamesPlayed: number;
  achievements: string[];
}

export interface TournamentMatch {
  id: string;
  round: 'quarters' | 'semis' | 'final';
  player1: { name: string; country: string; rating: number; isHuman?: boolean };
  player2: { name: string; country: string; rating: number; isHuman?: boolean };
  winner?: string;
  score?: string;
}
