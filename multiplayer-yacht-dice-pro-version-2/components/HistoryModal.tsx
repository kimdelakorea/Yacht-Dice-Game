
import React from 'react';
import { ScoreEntry } from '../types';

interface HistoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  history: ScoreEntry[];
  onClear: () => void;
}

const HistoryModal: React.FC<HistoryModalProps> = ({ isOpen, onClose, history, onClear }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
      <div className="bg-white rounded-[2rem] w-full max-w-xl max-h-[80vh] overflow-hidden shadow-2xl border border-slate-200 flex flex-col">
        <div className="p-8 pb-4">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-3xl font-black text-slate-900 tracking-tight">Match Records</h2>
            <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-full transition-colors">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-8 pb-8">
          {history.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-slate-400 font-medium italic">No matches recorded yet...</p>
            </div>
          ) : (
            <div className="space-y-4">
              {history.slice().reverse().map((entry) => (
                <div key={entry.id} className="p-5 bg-slate-50 rounded-2xl border border-slate-100">
                  <div className="flex justify-between items-center mb-3">
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{entry.date}</span>
                    <span className="text-xs font-bold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-md">Yacht Match</span>
                  </div>
                  <div className="space-y-2">
                    {entry.players.sort((a,b) => b.total - a.total).map((p, idx) => (
                      <div key={idx} className="flex justify-between items-center">
                        <span className={`font-bold ${idx === 0 ? 'text-slate-900' : 'text-slate-600'}`}>
                          {idx === 0 && '👑 '} {p.name}
                        </span>
                        <span className="font-mono font-black text-slate-900">{p.total}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="p-6 bg-slate-50 border-t border-slate-100 flex gap-3">
          <button 
            onClick={onClear}
            className="flex-1 py-3 bg-white text-rose-500 border border-rose-100 font-bold rounded-xl hover:bg-rose-50 transition-colors"
          >
            Clear Records
          </button>
          <button 
            onClick={onClose}
            className="flex-1 py-3 bg-slate-900 text-white font-bold rounded-xl hover:bg-slate-800 transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default HistoryModal;
