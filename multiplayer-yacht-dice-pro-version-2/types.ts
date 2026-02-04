
export type ScoreCategory =
  | 'Aces' | 'Deuces' | 'Threes' | 'Fours' | 'Fives' | 'Sixes'
  | 'Choice' | 'FourOfAKind' | 'FullHouse' | 'SmallStraight' | 'LargeStraight' | 'Yacht';

export interface PlayerScoreboard {
  [key: string]: number | null;
}

export interface Player {
  id: string;
  name: string;
  color: string;
  isAI: boolean;
}

export interface ScoreEntry {
  id: string;
  date: string;
  players: { name: string; total: number }[];
}

export enum GameState {
  LOBBY = 'LOBBY',
  PLAYING = 'PLAYING',
  FINISHED = 'FINISHED'
}

export interface YachtGameSession {
  roomId: string;
  players: Player[];
  currentPlayerIdx: number;
  turnCount: number;
  rollsLeft: number;
  currentDice: number[];
  keptDice: boolean[];
  scoreboards: Record<string, PlayerScoreboard>;
  gameState: GameState;
}

export const CATEGORIES: ScoreCategory[] = [
  'Aces', 'Deuces', 'Threes', 'Fours', 'Fives', 'Sixes',
  'Choice', 'FourOfAKind', 'FullHouse', 'SmallStraight', 'LargeStraight', 'Yacht'
];
