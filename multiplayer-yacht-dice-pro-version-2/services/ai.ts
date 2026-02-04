
import { ScoreCategory, PlayerScoreboard, CATEGORIES } from '../types';
import { evaluateHand } from './scoring';

export function getAIKeptDice(dice: number[], rollsLeft: number): boolean[] {
  if (rollsLeft === 0) return [true, true, true, true, true];
  
  // Basic strategy: Find the most frequent value and keep it
  const freq = new Array(7).fill(0);
  dice.forEach(d => freq[d]++);
  
  let bestVal = 0;
  let maxFreq = 0;
  for (let i = 1; i <= 6; i++) {
    if (freq[i] > maxFreq) {
      maxFreq = freq[i];
      bestVal = i;
    }
  }

  // If we have a pair or more, keep them. Otherwise, keep high values (4, 5, 6)
  return dice.map(d => d === bestVal || (maxFreq < 2 && d >= 4));
}

export function getAIBestCategory(dice: number[], scoreboard: PlayerScoreboard): ScoreCategory {
  const potentialScores = evaluateHand(dice);
  
  // Simple heuristic: choose the category that gives the most points among available ones
  // prioritizing "special" categories if points are high
  const availableCategories = CATEGORIES.filter(cat => scoreboard[cat] === null);
  
  let bestCat = availableCategories[0];
  let maxScore = -1;

  for (const cat of availableCategories) {
    let score = potentialScores[cat];
    
    // Weighting: Yacht is always priority if achieved
    if (cat === 'Yacht' && score === 50) return 'Yacht';
    if (cat === 'LargeStraight' && score === 30) return 'LargeStraight';
    
    // Penalize low scores in upper section to avoid wasting them
    // But if it's late game, we take what we can
    if (score > maxScore) {
      maxScore = score;
      bestCat = cat;
    }
  }

  return bestCat;
}
