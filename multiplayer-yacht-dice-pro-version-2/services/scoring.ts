
import { ScoreCategory, PlayerScoreboard } from '../types';

/**
 * Calculates frequency array of dice values (1-6)
 */
export function getFrequencies(dice: number[]): number[] {
  const freq = new Array(7).fill(0);
  dice.forEach(d => {
    if (d > 0) freq[d]++;
  });
  return freq;
}

/**
 * Evaluates all potential scores for a given hand of dice.
 * Implements Bitmasking for Straight detection as per Page 6 of research.
 */
export function evaluateHand(dice: number[]): Record<ScoreCategory, number> {
  const freq = getFrequencies(dice);
  const sum = dice.reduce((a, b) => a + b, 0);
  
  // Bitmask for straights
  let mask = 0;
  dice.forEach(d => {
    if (d > 0) mask |= (1 << (d - 1));
  });

  const scores: Record<ScoreCategory, number> = {
    Aces: freq[1] * 1,
    Deuces: freq[2] * 2,
    Threes: freq[3] * 3,
    Fours: freq[4] * 4,
    Fives: freq[5] * 5,
    Sixes: freq[6] * 6,
    Choice: sum,
    FourOfAKind: freq.some(f => f >= 4) ? sum : 0,
    FullHouse: (freq.includes(3) && freq.includes(2)) ? sum : 0,
    SmallStraight: [0x0F, 0x1E, 0x3C].some(p => (mask & p) === p) ? 15 : 0,
    LargeStraight: (mask === 0x1F || mask === 0x3E) ? 30 : 0,
    Yacht: freq.includes(5) ? 50 : 0
  };

  return scores;
}

export function calculateSubtotal(scoreboard: PlayerScoreboard): number {
  const upperKeys: ScoreCategory[] = ['Aces', 'Deuces', 'Threes', 'Fours', 'Fives', 'Sixes'];
  return upperKeys.reduce((acc, key) => acc + (scoreboard[key] || 0), 0);
}

export function calculateTotal(scoreboard: PlayerScoreboard): number {
  const subtotal = calculateSubtotal(scoreboard);
  const bonus = subtotal >= 63 ? 35 : 0;
  const lowerKeys: ScoreCategory[] = ['Choice', 'FourOfAKind', 'FullHouse', 'SmallStraight', 'LargeStraight', 'Yacht'];
  const lowerTotal = lowerKeys.reduce((acc, key) => acc + (scoreboard[key] || 0), 0);
  return subtotal + bonus + lowerTotal;
}
