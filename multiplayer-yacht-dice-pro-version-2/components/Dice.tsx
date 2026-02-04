
import React from 'react';

interface DiceProps {
  value: number;
  isKept: boolean;
  onToggleKeep: () => void;
  rolling: boolean;
  disabled: boolean;
}

const Dice: React.FC<DiceProps> = ({ value, isKept, onToggleKeep, rolling, disabled }) => {
  const renderDots = () => {
    if (value === 0) return null;
    
    const dotPositions: Record<number, number[]> = {
      1: [4],
      2: [0, 8],
      3: [0, 4, 8],
      4: [0, 2, 6, 8],
      5: [0, 2, 4, 6, 8],
      6: [0, 2, 3, 5, 6, 8]
    };

    return (
      <div className="grid grid-cols-3 grid-rows-3 gap-1 w-full h-full p-2">
        {[...Array(9)].map((_, i) => (
          <div key={i} className="flex items-center justify-center">
            {dotPositions[value].includes(i) && (
              <div className={`w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full ${isKept ? 'bg-white' : 'bg-slate-800'}`} />
            )}
          </div>
        ))}
      </div>
    );
  };

  return (
    <button
      onClick={onToggleKeep}
      disabled={disabled || value === 0}
      className={`
        relative w-12 h-12 sm:w-16 sm:h-16 rounded-xl sm:rounded-2xl shadow-md transition-all duration-200 transform
        ${rolling ? 'animate-spin scale-90 opacity-80' : 'hover:scale-105 active:scale-95'}
        ${isKept ? 'bg-indigo-600 border-indigo-700 ring-4 ring-indigo-100' : 'bg-white border-slate-200'}
        ${disabled && value !== 0 && !rolling ? 'opacity-80' : ''}
        border-2 flex items-center justify-center
      `}
    >
      <div className={`${rolling ? 'animate-pulse' : ''} w-full h-full`}>
        {renderDots()}
      </div>
      {isKept && (
        <span className="absolute -top-3 left-1/2 -translate-x-1/2 bg-indigo-600 text-white text-[9px] font-black px-2 py-0.5 rounded-full shadow-sm z-10 whitespace-nowrap">
          KEPT
        </span>
      )}
    </button>
  );
};

export default Dice;
