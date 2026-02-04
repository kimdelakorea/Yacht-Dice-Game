
import React, { useState, useCallback, useEffect, useRef } from 'react';
import { Player, GameState, YachtGameSession, PlayerScoreboard, ScoreCategory, ScoreEntry } from './types';
import Dice from './components/Dice';
import ScoreBoard from './components/ScoreBoard';
import InstructionsModal from './components/InstructionsModal';
import HistoryModal from './components/HistoryModal';
import VictoryPopup from './components/VictoryPopup';
import { evaluateHand, calculateTotal } from './services/scoring';
import { getAIKeptDice, getAIBestCategory } from './services/ai';

const COLORS = [
  'bg-rose-500',
  'bg-emerald-500',
  'bg-amber-500',
  'bg-indigo-500',
];

const createEmptyScoreboard = (): PlayerScoreboard => ({
  Aces: null, Deuces: null, Threes: null, Fours: null, Fives: null, Sixes: null,
  Choice: null, FourOfAKind: null, FullHouse: null, SmallStraight: null, LargeStraight: null, Yacht: null
});

const App: React.FC = () => {
  // UI Control States
  const [numPlayers, setNumPlayers] = useState(2);
  const [playerConfig, setPlayerConfig] = useState<Record<number, boolean>>({
    0: false, 1: true, 2: true, 3: true,
  });
  const [showHowTo, setShowHowTo] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [history, setHistory] = useState<ScoreEntry[]>([]);
  const [showVictoryPopup, setShowVictoryPopup] = useState(false);

  // Session State
  const [session, setSession] = useState<YachtGameSession>({
    roomId: 'yacht-pro-room',
    players: [],
    currentPlayerIdx: 0,
    turnCount: 1,
    rollsLeft: 3,
    currentDice: [0, 0, 0, 0, 0],
    keptDice: [false, false, false, false, false],
    scoreboards: {},
    gameState: GameState.LOBBY,
  });

  const [isRolling, setIsRolling] = useState(false);
  const [visualDice, setVisualDice] = useState<number[]>([0, 0, 0, 0, 0]);
  const rollingIntervalRef = useRef<number | null>(null);

  // CRITICAL: Use a ref to track keptDice to avoid stale closures in animations and AI timeouts
  const keptDiceRef = useRef<boolean[]>([false, false, false, false, false]);
  useEffect(() => {
    keptDiceRef.current = session.keptDice;
  }, [session.keptDice]);

  // Load History on Mount
  useEffect(() => {
    const saved = localStorage.getItem('yacht_history');
    if (saved) {
      try {
        setHistory(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to parse history", e);
      }
    }
  }, []);

  const saveToHistory = useCallback((finalSession: YachtGameSession) => {
    const newEntry: ScoreEntry = {
      id: Date.now().toString(),
      date: new Date().toLocaleString(),
      players: finalSession.players.map(p => ({
        name: p.name,
        total: calculateTotal(finalSession.scoreboards[p.id])
      }))
    };
    const updated = [...history, newEntry];
    setHistory(updated);
    localStorage.setItem('yacht_history', JSON.stringify(updated));
  }, [history]);

  const clearHistory = () => {
    setHistory([]);
    localStorage.removeItem('yacht_history');
  };

  const startGame = () => {
    const players: Player[] = [];
    const scoreboards: Record<string, PlayerScoreboard> = {};

    for (let i = 0; i < numPlayers; i++) {
      const id = `p${i + 1}`;
      players.push({
        id,
        name: `Player ${i + 1}`,
        color: COLORS[i % COLORS.length],
        isAI: playerConfig[i] || false
      });
      scoreboards[id] = createEmptyScoreboard();
    }

    setSession({
      roomId: `room-${Math.floor(Math.random() * 1000)}`,
      players,
      currentPlayerIdx: 0,
      turnCount: 1,
      rollsLeft: 3,
      currentDice: [0, 0, 0, 0, 0],
      keptDice: [false, false, false, false, false],
      scoreboards,
      gameState: GameState.PLAYING,
    });
    setVisualDice([0, 0, 0, 0, 0]);
  };

  const rollDice = useCallback(() => {
    // Note: We check state inside the functional update or via refs to ensure we have latest data
    setIsRolling(true);

    // Start Visual Animation using Ref to check kept status
    rollingIntervalRef.current = window.setInterval(() => {
      setVisualDice(prev => prev.map((d, i) =>
        keptDiceRef.current[i] && d !== 0 ? d : Math.floor(Math.random() * 6) + 1
      ));
    }, 80);

    setTimeout(() => {
      if (rollingIntervalRef.current) clearInterval(rollingIntervalRef.current);

      setSession(prev => {
        if (prev.rollsLeft <= 0) return prev;

        const nextDice = prev.currentDice.map((d, i) =>
          prev.keptDice[i] ? d : Math.floor(Math.random() * 6) + 1
        );
        setVisualDice(nextDice);
        return { ...prev, currentDice: nextDice, rollsLeft: prev.rollsLeft - 1 };
      });
      setIsRolling(false);
    }, 1000);
  }, []);

  const toggleKeep = (index: number) => {
    if (session.currentDice[index] === 0 || isRolling) return;
    const activePlayer = session.players[session.currentPlayerIdx];
    if (activePlayer.isAI) return;

    setSession(prev => {
      const nextKept = [...prev.keptDice];
      nextKept[index] = !nextKept[index];
      return { ...prev, keptDice: nextKept };
    });
  };

  const recordScore = (category: ScoreCategory) => {
    const activePlayerId = session.players[session.currentPlayerIdx].id;
    if (session.scoreboards[activePlayerId][category] !== null) return;

    const potentialScores = evaluateHand(session.currentDice);
    const scoreValue = potentialScores[category];

    setSession(prev => {
      const nextScoreboards = { ...prev.scoreboards };
      nextScoreboards[activePlayerId] = {
        ...nextScoreboards[activePlayerId],
        [category]: scoreValue
      };

      const nextPlayerIdx = (prev.currentPlayerIdx + 1) % prev.players.length;
      let nextTurnCount = prev.turnCount;
      if (nextPlayerIdx === 0) nextTurnCount++;

      const isGameOver = nextTurnCount > 12;

      const updatedSession = {
        ...prev,
        currentPlayerIdx: nextPlayerIdx,
        turnCount: nextTurnCount,
        rollsLeft: 3,
        currentDice: [0, 0, 0, 0, 0],
        keptDice: [false, false, false, false, false],
        scoreboards: nextScoreboards,
        gameState: isGameOver ? GameState.FINISHED : GameState.PLAYING
      };

      if (isGameOver) {
        saveToHistory(updatedSession);
        // 게임 종료 시 승리 팝업 표시
        setTimeout(() => setShowVictoryPopup(true), 300);
      }

      return updatedSession;
    });
    setVisualDice([0, 0, 0, 0, 0]);
  };

  // AI Logic Loop
  useEffect(() => {
    if (session.gameState !== GameState.PLAYING || isRolling) return;

    const activePlayer = session.players[session.currentPlayerIdx];
    if (!activePlayer?.isAI) return;

    const timer = setTimeout(() => {
      if (session.rollsLeft > 0) {
        if (session.rollsLeft === 3) {
          rollDice();
        } else {
          const aiKept = getAIKeptDice(session.currentDice, session.rollsLeft);
          setSession(prev => ({ ...prev, keptDice: aiKept }));
          // Ensure we wait for the state update to be processed before rolling
          setTimeout(rollDice, 100);
        }
      } else {
        const bestCat = getAIBestCategory(session.currentDice, session.scoreboards[activePlayer.id]);
        recordScore(bestCat);
      }
    }, 1200);

    return () => clearTimeout(timer);
  }, [session.gameState, session.currentPlayerIdx, session.rollsLeft, isRolling, session.currentDice, rollDice]);

  const resetGame = () => {
    setSession(prev => ({ ...prev, gameState: GameState.LOBBY }));
  };

  const activePlayer = session.players[session.currentPlayerIdx];

  if (session.gameState === GameState.LOBBY) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-100 p-6">
        <div className="max-w-xl w-full bg-white rounded-[2.5rem] p-10 border border-slate-200 shadow-2xl text-center">
          <div className="flex justify-center gap-4 mb-8">
            <button onClick={() => setShowHowTo(true)} className="p-3 bg-slate-50 text-slate-500 rounded-2xl hover:bg-slate-100 transition-colors border border-slate-200 shadow-sm" title="How to play">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </button>
            <button onClick={() => setShowHistory(true)} className="p-3 bg-slate-50 text-slate-500 rounded-2xl hover:bg-slate-100 transition-colors border border-slate-200 shadow-sm" title="History">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </button>
          </div>

          <div className="mb-6 inline-flex p-5 rounded-3xl bg-indigo-50 text-indigo-600 ring-8 ring-indigo-50/50">
            <svg xmlns="http://www.w3.org/2000/svg" className="w-14 h-14" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
            </svg>
          </div>
          <h1 className="text-5xl font-black mb-3 tracking-tighter text-slate-900">Yacht Dice <span className="text-indigo-600">Pro</span></h1>
          <p className="text-slate-400 font-medium mb-10">Premium Multiplayer Dice Strategy</p>

          <div className="grid grid-cols-1 gap-6 mb-10 text-left">
            <section>
              <label className="text-xs font-black text-slate-400 uppercase tracking-widest mb-3 block">Match Settings</label>
              <div className="flex gap-2">
                {[2, 3, 4].map(num => (
                  <button
                    key={num}
                    onClick={() => setNumPlayers(num)}
                    className={`flex-1 py-3 rounded-2xl font-bold transition-all border-2 ${numPlayers === num ? 'bg-indigo-600 border-indigo-600 text-white shadow-lg' : 'bg-white border-slate-100 text-slate-400 hover:border-indigo-200'}`}
                  >
                    {num} P
                  </button>
                ))}
              </div>
            </section>

            <section>
              <label className="text-xs font-black text-slate-400 uppercase tracking-widest mb-3 block">Player Roles</label>
              <div className="space-y-2">
                {[...Array(numPlayers)].map((_, i) => (
                  <div key={i} className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100 transition-all hover:bg-white hover:border-indigo-100 hover:shadow-sm">
                    <div className="flex items-center">
                      <div className={`w-4 h-4 rounded-lg mr-4 ${COLORS[i]}`} />
                      <span className="font-bold text-slate-700">Player {i + 1}</span>
                    </div>
                    <div className="flex bg-white rounded-xl p-1 border border-slate-200 shadow-inner">
                      <button
                        onClick={() => setPlayerConfig(prev => ({ ...prev, [i]: false }))}
                        className={`px-3 py-1.5 rounded-lg text-[10px] font-black tracking-widest uppercase transition-all ${!playerConfig[i] ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-400'}`}
                      >
                        Human
                      </button>
                      <button
                        onClick={() => setPlayerConfig(prev => ({ ...prev, [i]: true }))}
                        className={`px-3 py-1.5 rounded-lg text-[10px] font-black tracking-widest uppercase transition-all ${playerConfig[i] ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-400'}`}
                      >
                        AI
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>

          <button
            onClick={startGame}
            className="w-full py-5 bg-indigo-600 hover:bg-indigo-700 text-white font-black text-xl rounded-[2rem] transition-all shadow-xl shadow-indigo-200 active:scale-[0.98]"
          >
            START MATCH
          </button>
        </div>

        <InstructionsModal isOpen={showHowTo} onClose={() => setShowHowTo(false)} />
        <HistoryModal isOpen={showHistory} onClose={() => setShowHistory(false)} history={history} onClear={clearHistory} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-8">
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 md:gap-10">

        <div className="lg:col-span-5 space-y-8">
          <div className="bg-white rounded-[3rem] p-6 sm:p-8 border border-slate-200 shadow-2xl relative overflow-hidden">
            <div className="flex justify-between items-start mb-10">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-[10px] font-black text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-full uppercase tracking-widest border border-indigo-100">
                    Turn {session.turnCount} of 12
                  </span>
                  {activePlayer.isAI && (
                    <span className="text-[10px] font-black text-amber-600 bg-amber-50 px-2 py-0.5 rounded-full uppercase tracking-widest border border-amber-100 flex items-center gap-1">
                      <span className="w-1 h-1 bg-amber-500 rounded-full animate-ping" />
                      AI Thinking
                    </span>
                  )}
                </div>
                <div className="flex items-center">
                  <div className={`w-10 h-10 rounded-2xl mr-3 flex items-center justify-center font-bold text-white shadow-lg ${activePlayer.color}`}>
                    {activePlayer.isAI ? '🤖' : activePlayer.name[activePlayer.name.length - 1]}
                  </div>
                  <div>
                    <h2 className="text-2xl font-black text-slate-900 tracking-tight leading-none">{activePlayer.name}</h2>
                    <p className="text-[10px] text-slate-400 font-black uppercase mt-1 tracking-widest">Active Turn</p>
                  </div>
                </div>
              </div>
              <div className="text-right">
                <div className="flex gap-1.5">
                  {[1, 2, 3].map(i => (
                    <div key={i} className={`w-6 h-1 rounded-full transition-all duration-500 ${i <= session.rollsLeft ? 'bg-indigo-600' : 'bg-slate-100'}`} />
                  ))}
                </div>
                <span className="text-[10px] font-black text-slate-300 uppercase tracking-widest mt-2 block">Rolls</span>
              </div>
            </div>

            <div className="grid grid-cols-5 gap-2 sm:gap-3 mb-10 p-5 sm:p-6 bg-slate-50 rounded-[2.5rem] border border-slate-100 shadow-inner">
              {visualDice.map((d, i) => (
                <Dice
                  key={i}
                  value={d}
                  isKept={session.keptDice[i]}
                  onToggleKeep={() => toggleKeep(i)}
                  rolling={isRolling && !session.keptDice[i]}
                  disabled={session.rollsLeft === 3 || session.gameState === GameState.FINISHED || activePlayer.isAI}
                />
              ))}
            </div>

            <button
              onClick={rollDice}
              disabled={session.rollsLeft === 0 || isRolling || session.gameState === GameState.FINISHED || activePlayer.isAI}
              className={`
                w-full py-6 rounded-[2rem] font-black text-2xl tracking-tighter transition-all shadow-xl
                ${session.rollsLeft === 0 || isRolling || activePlayer.isAI
                  ? 'bg-slate-100 text-slate-400 border border-slate-200 shadow-none scale-[0.99]'
                  : 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-indigo-200 active:scale-95'}
              `}
            >
              {activePlayer.isAI ? 'AI IS ROLLING...' : isRolling ? 'ROLLING...' : session.rollsLeft === 3 ? 'FIRST ROLL' : 'ROLL DICE'}
            </button>

            {session.gameState === GameState.FINISHED && (
              <div className="absolute inset-0 bg-white/95 backdrop-blur-md flex flex-col items-center justify-center p-8 text-center animate-in fade-in duration-500 z-40">
                <div className="w-20 h-20 bg-emerald-500 rounded-3xl flex items-center justify-center text-white mb-6 shadow-2xl shadow-emerald-200 rotate-3">
                  <svg xmlns="http://www.w3.org/2000/svg" className="w-10 h-10" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <h2 className="text-5xl font-black text-slate-900 mb-2 tracking-tighter">Match Saved!</h2>
                <p className="text-slate-400 font-bold mb-8 italic">Match records updated in history.</p>
                <div className="flex gap-4 w-full">
                  <button
                    onClick={resetGame}
                    className="flex-1 py-4 bg-indigo-600 text-white font-black rounded-2xl shadow-xl shadow-indigo-100 hover:scale-105 transition-all active:scale-95"
                  >
                    RESTART
                  </button>
                  <button
                    onClick={() => { resetGame(); setShowHistory(true); }}
                    className="flex-1 py-4 bg-slate-900 text-white font-black rounded-2xl shadow-xl shadow-slate-200 hover:scale-105 transition-all active:scale-95"
                  >
                    HISTORY
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="bg-white rounded-[2rem] p-6 border border-slate-200 shadow-xl flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button onClick={() => setShowHowTo(true)} className="p-3 bg-indigo-50 text-indigo-600 rounded-xl hover:bg-indigo-100 transition-colors">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-8-3a1 1 0 00-.867.5 1 1 0 11-1.731-1A3 3 0 0113 8c0 1.307-.874 2.106-1.659 2.753l-.151.123c-.341.277-.59.544-.739.792A1 1 0 0013 11.23c.313-.393.636-.659.866-.847l.152-.123C14.883 9.531 16 8.441 16 7a3 3 0 00-3-3zM9 15a1 1 0 112 0 1 1 0 01-2 0z" clipRule="evenodd" />
                </svg>
              </button>
              <button onClick={() => setShowHistory(true)} className="p-3 bg-slate-50 text-slate-500 rounded-xl hover:bg-slate-100 transition-colors">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                  <path d="M9 2a1 1 0 000 2h2a1 1 0 100-2H9z" />
                  <path fillRule="evenodd" d="M4 5a2 2 0 012-2 3 3 0 003 3h2a3 3 0 003-3 2 2 0 012 2v11a2 2 0 01-2 2H6a2 2 0 01-2-2V5zm3 4a1 1 0 000 2h.01a1 1 0 100-2H7zm3 0a1 1 0 000 2h3a1 1 0 100-2h-3zm-3 4a1 1 0 100 2h.01a1 1 0 100-2H7zm3 0a1 1 0 100 2h3a1 1 0 100-2h-3z" clipRule="evenodd" />
                </svg>
              </button>
            </div>
            <button onClick={resetGame} className="text-[10px] font-black uppercase text-rose-500 tracking-widest hover:underline">
              Quit Match
            </button>
          </div>
        </div>

        <div className="lg:col-span-7">
          <ScoreBoard
            players={session.players}
            scoreboards={session.scoreboards}
            activePlayerIdx={session.currentPlayerIdx}
            currentDice={session.currentDice}
            onScoreSelect={recordScore}
            canScore={session.rollsLeft < 3 && !isRolling}
          />
        </div>
      </div>

      <InstructionsModal isOpen={showHowTo} onClose={() => setShowHowTo(false)} />
      <HistoryModal isOpen={showHistory} onClose={() => setShowHistory(false)} history={history} onClear={clearHistory} />

      {/* DiceBear 승리 보상 팝업 */}
      {session.gameState === GameState.FINISHED && (() => {
        const playerScores = session.players.map(p => ({
          name: p.name,
          score: calculateTotal(session.scoreboards[p.id]),
          color: p.color
        }));
        const winner = playerScores.reduce((max, p) => p.score > max.score ? p : max);
        return (
          <VictoryPopup
            winner={winner}
            allPlayers={playerScores}
            isOpen={showVictoryPopup}
            onClose={() => setShowVictoryPopup(false)}
          />
        );
      })()}
    </div>
  );
};

export default App;
