import React, { useState, useEffect } from 'react';
import Tetris from './components/Tetris';
import Settings from './components/Settings';
import Leaderboard from './components/Leaderboard';
import { Controls, ScoreEntry } from './types';
import { Gamepad2, Trophy, Settings as SettingsIcon } from 'lucide-react';

export default function App() {
  const [view, setView] = useState<'menu' | 'game' | 'settings' | 'leaderboard'>('menu');
  const [darkMode, setDarkMode] = useState(() => {
    const saved = localStorage.getItem('tetris_theme');
    return saved ? saved === 'dark' : true;
  });
  const [newScore, setNewScore] = useState<{score: number, level: number} | null>(null);
  
  const [controls, setControls] = useState<Controls>(() => {
    const saved = localStorage.getItem('tetris_controls');
    return saved ? JSON.parse(saved) : {
      left: 'ArrowLeft',
      right: 'ArrowRight',
      down: 'ArrowDown',
      rotate: 'ArrowUp',
      hardDrop: ' ',
      pause: 'Escape'
    };
  });

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('tetris_theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('tetris_theme', 'light');
    }
  }, [darkMode]);

  const saveControls = (newControls: Controls) => {
    setControls(newControls);
    localStorage.setItem('tetris_controls', JSON.stringify(newControls));
    setView('menu');
  };

  const handleGameOver = (score: number, level: number) => {
    setNewScore({ score, level });
  };

  const saveScore = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!newScore) return;
    
    const formData = new FormData(e.currentTarget);
    const name = formData.get('playerName') as string;
    
    if (name.trim()) {
      const saved = localStorage.getItem('tetris_leaderboard');
      const leaderboard: ScoreEntry[] = saved ? JSON.parse(saved) : [];
      
      leaderboard.push({
        id: crypto.randomUUID(),
        name: name.trim().substring(0, 15),
        score: newScore.score,
        level: newScore.level,
        date: new Date().toISOString()
      });
      
      localStorage.setItem('tetris_leaderboard', JSON.stringify(leaderboard));
      setNewScore(null);
      setView('leaderboard');
    }
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 transition-colors duration-200 p-4 sm:p-8 flex items-center justify-center font-sans">
      
      {/* Game Over Score Submit Modal */}
      {newScore && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="bg-zinc-900 p-8 rounded-2xl shadow-2xl shadow-indigo-900/20 w-full max-w-md border border-zinc-800 transform transition-all">
            <h3 className="text-2xl font-bold mb-2 text-center text-zinc-100">New High Score!</h3>
            <p className="text-center text-zinc-400 mb-6 font-mono">Score: <span className="text-indigo-400">{newScore.score.toLocaleString()}</span></p>
            <form onSubmit={saveScore} className="flex flex-col gap-4">
              <input 
                type="text" 
                name="playerName" 
                required 
                maxLength={15}
                placeholder="Enter your name" 
                className="w-full p-4 rounded-xl border border-zinc-800 bg-zinc-950 focus:ring-2 focus:ring-indigo-500 outline-none transition-all text-lg text-zinc-100"
                autoFocus
              />
              <div className="flex gap-3 mt-2">
                <button 
                  type="button" 
                  onClick={() => setNewScore(null)}
                  className="flex-1 px-8 py-3 rounded-lg border border-zinc-700 bg-zinc-800 hover:bg-zinc-700 text-zinc-100 font-bold transition-colors"
                >
                  Skip
                </button>
                <button 
                  type="submit"
                  className="flex-1 px-8 py-3 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-bold transition-colors shadow-lg shadow-indigo-600/20"
                >
                  Save Score
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {view === 'menu' && (
        <div className="flex flex-col items-center justify-center gap-10 w-full max-w-md animate-in fade-in zoom-in duration-300">
          <div className="flex flex-col items-center gap-4">
            <div className="w-16 h-16 bg-indigo-600 rounded-xl flex items-center justify-center shadow-[0_0_30px_rgba(79,70,229,0.5)] rotate-3">
              <Gamepad2 size={36} className="text-white" />
            </div>
            <h1 className="text-5xl font-black tracking-tight text-white drop-shadow-sm mt-4">
              NEON <span className="text-indigo-500">TETRIS</span>
            </h1>
            <p className="text-zinc-500 text-center text-sm font-bold uppercase tracking-widest">
              The classic block puzzle game
            </p>
          </div>

          <div className="flex flex-col w-full gap-4 mt-4">
            <button 
              onClick={() => setView('game')}
              className="flex items-center justify-center gap-3 w-full px-8 py-4 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg font-bold text-lg shadow-lg shadow-indigo-600/20 transition-all active:scale-[0.98]"
            >
              <Gamepad2 size={24} />
              Play Now
            </button>
            <button 
              onClick={() => setView('leaderboard')}
              className="flex items-center justify-center gap-3 w-full px-8 py-4 bg-zinc-800 hover:bg-zinc-700 text-zinc-100 rounded-lg font-bold text-lg transition-all active:scale-[0.98]"
            >
              <Trophy size={24} className="text-indigo-400" />
              Leaderboard
            </button>
            <button 
              onClick={() => setView('settings')}
              className="flex items-center justify-center gap-3 w-full px-8 py-4 bg-zinc-800 hover:bg-zinc-700 text-zinc-100 rounded-lg font-bold text-lg transition-all active:scale-[0.98]"
            >
              <SettingsIcon size={24} className="text-zinc-400" />
              Settings
            </button>
          </div>
        </div>
      )}

      {view === 'game' && (
        <div className="w-full animate-in fade-in duration-300">
          <Tetris 
            controls={controls} 
            onGameOver={handleGameOver}
            onExit={() => setView('menu')}
          />
        </div>
      )}

      {view === 'settings' && (
        <div className="w-full animate-in fade-in slide-in-from-bottom-4 duration-300">
          <Settings 
            controls={controls} 
            onSave={saveControls} 
            onBack={() => setView('menu')}
            darkMode={darkMode}
            toggleDarkMode={() => setDarkMode(!darkMode)}
          />
        </div>
      )}

      {view === 'leaderboard' && (
        <div className="w-full animate-in fade-in slide-in-from-bottom-4 duration-300">
          <Leaderboard onBack={() => setView('menu')} />
        </div>
      )}
    </div>
  );
}
