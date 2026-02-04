
import React from 'react';

interface InstructionsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const InstructionsModal: React.FC<InstructionsModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
      <div className="bg-white rounded-[2rem] w-full max-w-2xl max-h-[80vh] overflow-y-auto shadow-2xl border border-slate-200">
        <div className="p-8">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-3xl font-black text-slate-900 tracking-tight">How to Play Yacht</h2>
            <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-full transition-colors">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <div className="space-y-6 text-slate-600 leading-relaxed">
            <section>
              <h3 className="text-lg font-bold text-slate-900 mb-2">Basic Rules</h3>
              <p>Yacht is a dice game played with 5 dice. On each turn, you can roll the dice up to 3 times to achieve the best possible score in one of 12 categories. After 12 turns, the player with the highest total score wins.</p>
            </section>

            <section>
              <h3 className="text-lg font-bold text-slate-900 mb-2">Upper Section (Aces - Sixes)</h3>
              <p>Score the sum of dice with the same number. If your total in these 6 categories reaches 63 or more, you get a <strong>Bonus of 35 points!</strong></p>
            </section>

            <section>
              <h3 className="text-lg font-bold text-slate-900 mb-2">Lower Section (Special Combinations)</h3>
              <ul className="list-disc pl-5 space-y-1">
                <li><strong>Choice:</strong> Sum of all dice (no requirements).</li>
                <li><strong>4 of a Kind:</strong> At least 4 dice showing the same face. (Sum of all dice)</li>
                <li><strong>Full House:</strong> 3 dice of one face and 2 of another. (Sum of all dice)</li>
                <li><strong>Small Straight:</strong> 4 consecutive faces (1-2-3-4, 2-3-4-5, 3-4-5-6). (15 pts)</li>
                <li><strong>Large Straight:</strong> 5 consecutive faces (1-2-3-4-5, 2-3-4-5-6). (30 pts)</li>
                <li><strong>Yacht:</strong> All 5 dice showing the same face. (50 pts)</li>
              </ul>
            </section>

            <section className="bg-indigo-50 p-4 rounded-xl border border-indigo-100">
              <h3 className="text-sm font-black text-indigo-600 uppercase tracking-widest mb-1">Pro Tip</h3>
              <p className="text-sm">Click dice to "Keep" them between rolls. Strategize to hit that 63-point bonus early!</p>
            </section>
          </div>

          <button 
            onClick={onClose}
            className="w-full mt-8 py-4 bg-slate-900 text-white font-bold rounded-2xl hover:bg-slate-800 transition-colors"
          >
            Got it, Let's Roll!
          </button>
        </div>
      </div>
    </div>
  );
};

export default InstructionsModal;
