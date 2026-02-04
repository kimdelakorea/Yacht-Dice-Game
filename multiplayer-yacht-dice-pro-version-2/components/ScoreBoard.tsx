
import React from 'react';
import { Player, PlayerScoreboard, CATEGORIES, ScoreCategory } from '../types';
import { evaluateHand, calculateSubtotal, calculateTotal } from '../services/scoring';

interface ScoreBoardProps {
  players: Player[];
  scoreboards: Record<string, PlayerScoreboard>;
  activePlayerIdx: number;
  currentDice: number[];
  onScoreSelect: (category: ScoreCategory) => void;
  canScore: boolean;
}

const ScoreBoard: React.FC<ScoreBoardProps> = ({ 
  players, 
  scoreboards, 
  activePlayerIdx, 
  currentDice, 
  onScoreSelect,
  canScore
}) => {
  const potentialScores = evaluateHand(currentDice);
  
  const getLabel = (cat: ScoreCategory) => {
    const labels: Record<ScoreCategory, string> = {
      Aces: '1s (Aces)', Deuces: '2s (Deuces)', Threes: '3s (Threes)',
      Fours: '4s (Fours)', Fives: '5s (Fives)', Sixes: '6s (Sixes)',
      Choice: 'Choice', FourOfAKind: '4 of a Kind', FullHouse: 'Full House',
      SmallStraight: 'S. Straight', LargeStraight: 'L. Straight', Yacht: 'Yacht'
    };
    return labels[cat];
  };

  return (
    <div className="overflow-hidden rounded-3xl bg-white border border-slate-200 shadow-xl">
      <table className="w-full text-sm text-left border-collapse">
        <thead>
          <tr className="bg-slate-50">
            <th className="p-4 font-bold text-slate-500 border-b border-slate-200">Category</th>
            {players.map((p, idx) => (
              <th 
                key={p.id} 
                className={`p-4 text-center border-b transition-all duration-300 ${
                  idx === activePlayerIdx 
                    ? 'border-indigo-600 bg-indigo-50/50' 
                    : 'border-slate-200'
                }`}
              >
                <div className="flex flex-col items-center">
                  <div className={`w-9 h-9 rounded-xl mb-1 flex items-center justify-center font-bold text-white shadow-sm ${p.color}`}>
                    {p.isAI ? '🤖' : p.name[p.name.length - 1]}
                  </div>
                  <span className={`text-[10px] font-bold uppercase tracking-tight ${idx === activePlayerIdx ? 'text-indigo-600' : 'text-slate-400'}`}>
                    {p.name}
                  </span>
                </div>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {/* Upper Section */}
          {CATEGORIES.slice(0, 6).map((cat) => (
            <tr key={cat} className="group hover:bg-slate-50 transition-colors">
              <td className="p-3 pl-4 font-semibold text-slate-600 border-b border-slate-100">{getLabel(cat)}</td>
              {players.map((p, idx) => {
                const score = scoreboards[p.id][cat];
                const isCurrent = idx === activePlayerIdx;
                const isScored = score !== null;
                return (
                  <td key={p.id} className={`p-3 text-center border-b border-slate-100 ${isCurrent ? 'bg-indigo-50/30' : ''}`}>
                    {isScored ? (
                      <span className="font-bold text-slate-900">{score}</span>
                    ) : (
                      isCurrent && canScore && !p.isAI ? (
                        <button onClick={() => onScoreSelect(cat)} className="w-full py-1 text-indigo-400 hover:text-indigo-600 hover:bg-indigo-100/50 rounded-lg font-bold transition-all border border-dashed border-indigo-200">
                          {potentialScores[cat]}
                        </button>
                      ) : <span className="text-slate-300">—</span>
                    )}
                  </td>
                );
              })}
            </tr>
          ))}

          {/* Subtotal & Bonus Row */}
          <tr className="bg-slate-100/50 text-[10px] font-black text-slate-500 uppercase tracking-widest">
            <td className="p-2 pl-4 border-y border-slate-200">Subtotal</td>
            {players.map((p) => {
              const sub = calculateSubtotal(scoreboards[p.id]);
              const bonus = sub >= 63;
              return (
                <td key={p.id} className="p-2 text-center border-y border-slate-200">
                  <div className="flex flex-col items-center">
                     <span className={bonus ? 'text-emerald-600' : 'text-slate-600'}>{sub}/63</span>
                  </div>
                </td>
              );
            })}
          </tr>
          <tr className="bg-white text-[10px] font-black">
            <td className="p-2 pl-4 border-b border-slate-100 text-slate-400 italic">Bonus (+35)</td>
            {players.map((p) => {
              const bonus = calculateSubtotal(scoreboards[p.id]) >= 63;
              return (
                <td key={p.id} className="p-2 text-center border-b border-slate-100">
                  <span className={bonus ? 'text-emerald-500 bg-emerald-50 px-2 py-0.5 rounded-full' : 'text-slate-300'}>
                    {bonus ? '+35' : '0'}
                  </span>
                </td>
              );
            })}
          </tr>

          {/* Lower Section */}
          {CATEGORIES.slice(6).map((cat) => (
            <tr key={cat} className="group hover:bg-slate-50 transition-colors">
              <td className="p-3 pl-4 font-semibold text-slate-600 border-b border-slate-100">{getLabel(cat)}</td>
              {players.map((p, idx) => {
                const score = scoreboards[p.id][cat];
                const isCurrent = idx === activePlayerIdx;
                const isScored = score !== null;
                return (
                  <td key={p.id} className={`p-3 text-center border-b border-slate-100 ${isCurrent ? 'bg-indigo-50/30' : ''}`}>
                    {isScored ? (
                      <span className="font-bold text-slate-900">{score}</span>
                    ) : (
                      isCurrent && canScore && !p.isAI ? (
                        <button onClick={() => onScoreSelect(cat)} className="w-full py-1 text-indigo-400 hover:text-indigo-600 hover:bg-indigo-100/50 rounded-lg font-bold transition-all border border-dashed border-indigo-200">
                          {potentialScores[cat]}
                        </button>
                      ) : <span className="text-slate-300">—</span>
                    )}
                  </td>
                );
              })}
            </tr>
          ))}

          {/* Total Score */}
          <tr className="bg-slate-900 text-base font-black text-white">
            <td className="p-5 pl-6 rounded-bl-3xl">TOTAL SCORE</td>
            {players.map((p) => (
              <td key={p.id} className="p-5 text-center font-mono">
                {calculateTotal(scoreboards[p.id])}
              </td>
            ))}
          </tr>
        </tbody>
      </table>
    </div>
  );
};

export default ScoreBoard;
