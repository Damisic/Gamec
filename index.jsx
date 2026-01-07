import React, { useState, useEffect } from 'react';
import { Users, Trophy, Clock, Zap, Brain, ShieldCheck, Activity, AlertTriangle } from 'lucide-react';

export default function PerleWordChain() {
  const [gameState, setGameState] = useState('lobby');
  const [playerName, setPlayerName] = useState('');
  const [players, setPlayers] = useState([]);
  const [currentWord, setCurrentWord] = useState('');
  const [wordChain, setWordChain] = useState([]);
  const [inputWord, setInputWord] = useState('');
  const [timeLeft, setTimeLeft] = useState(20); // Faster pace for "Human Layer"
  const [currentPlayer, setCurrentPlayer] = useState(0);
  const [scores, setScores] = useState({});
  const [message, setMessage] = useState('');
  const [roundNumber, setRoundNumber] = useState(1);
  const [isHallucination, setIsHallucination] = useState(false);

  useEffect(() => {
    if (gameState === 'playing' && timeLeft > 0) {
      const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
      return () => clearTimeout(timer);
    } else if (gameState === 'playing' && timeLeft === 0) {
      skipTurn();
    }
  }, [timeLeft, gameState]);

  const joinGame = () => {
    if (playerName.trim() && players.length < 6) {
      const name = playerName.trim().toUpperCase();
      setPlayers([...players, name]);
      setScores({...scores, [name]: 0});
      setPlayerName('');
    }
  };

  const startGame = () => {
    if (players.length < 2) {
      setMessage('SYSTEM: Minimum 2 Human Validators Required.');
      return;
    }
    const startWords = ['PROTOCOL', 'WISDOM', 'SYNAPSE', 'SOLANA', 'VALIDATE', 'NUCLEUS'];
    const randomWord = startWords[Math.floor(Math.random() * startWords.length)];
    setCurrentWord(randomWord);
    setWordChain([randomWord]);
    setGameState('playing');
    setTimeLeft(20);
    setMessage('');
  };

  const submitWord = () => {
    const word = inputWord.toUpperCase().trim();
    if (!word) return;

    // Semantic Validation Logic
    const lastLetter = currentWord[currentWord.length - 1];
    
    if (word.length < 3) {
      setMessage('ERROR: Insufficient semantic depth (Min 3 letters)');
      return;
    }

    if (wordChain.includes(word)) {
      setMessage('ERROR: Data Redundancy Detected.');
      return;
    }

    if (word[0] !== lastLetter) {
      setMessage(`ERROR: Linkage mismatch. Must start with "${lastLetter}"`);
      return;
    }

    // Success
    const newChain = [...wordChain, word];
    setWordChain(newChain);
    setCurrentWord(word);
    
    const player = players[currentPlayer];
    const points = word.length * 10;
    setScores({...scores, [player]: (scores[player] || 0) + points});
    
    // Random AI Hallucination Event (15% chance)
    const hallucinationHit = Math.random() < 0.15;
    if (hallucinationHit) {
      setIsHallucination(true);
      setMessage("⚠️ AI HALLUCINATION DETECTED: Chain Corrupted!");
      // The next player has to "fix" the chain by using a specific letter
    } else {
      setIsHallucination(false);
      setMessage(`✓ Node Validated. +${points} Wisdom`);
    }

    setInputWord('');
    setCurrentPlayer((currentPlayer + 1) % players.length);
    setTimeLeft(20);

    if (newChain.length >= 15) endRound();
  };

  const skipTurn = () => {
    const player = players[currentPlayer];
    setScores({...scores, [player]: Math.max(0, (scores[player] || 0) - 50)});
    setMessage('SYSTEM: Turn Expired. Integrity Penalty applied.');
    setCurrentPlayer((currentPlayer + 1) % players.length);
    setTimeLeft(20);
    setInputWord('');
  };

  const endRound = () => setGameState('roundEnd');
  const nextRound = () => {
    setRoundNumber(roundNumber + 1);
    startGame();
  };
  const resetGame = () => {
    setGameState('lobby');
    setPlayers([]);
    setScores({});
    setWordChain([]);
    setRoundNumber(1);
    setMessage('');
  };

  const sortedPlayers = [...players].sort((a, b) => (scores[b] || 0) - (scores[a] || 0));

  return (
    <div className="min-h-screen bg-[#050507] text-slate-300 font-mono p-4">
      {/* Visual background elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-900/10 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-purple-900/10 rounded-full blur-[120px]" />
      </div>

      <div className="max-w-3xl mx-auto relative z-10">
        {/* Header */}
        <div className="text-center mb-10 border-b border-white/5 pb-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-[10px] tracking-[0.3em] text-blue-400 mb-4">
            <Activity className="w-3 h-3" /> HUMAN LAYER PROTOCOL
          </div>
          <h1 className="text-4xl font-black text-white tracking-tighter italic italic">
            PERLE <span className="text-blue-500 underline decoration-1 underline-offset-8">CHAIN</span>
          </h1>
        </div>

        {/* Lobby */}
        {gameState === 'lobby' && (
          <div className="bg-slate-900/20 backdrop-blur-xl border border-white/10 rounded-3xl p-8 shadow-2xl">
            <div className="flex items-center gap-4 mb-8">
              <div className="p-3 bg-blue-500/10 rounded-2xl">
                <Users className="text-blue-400" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-white">Validator Lobby</h2>
                <p className="text-xs text-slate-500 uppercase tracking-widest">Connect 2-6 Humans to begin</p>
              </div>
            </div>

            <div className="flex gap-2 mb-8">
              <input
                type="text"
                value={playerName}
                onChange={(e) => setPlayerName(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && joinGame()}
                placeholder="INPUT OPERATOR ID..."
                className="flex-1 bg-black/50 border border-slate-800 rounded-xl px-4 py-3 text-blue-400 placeholder-slate-700 focus:outline-none focus:border-blue-500/50 transition-all"
              />
              <button onClick={joinGame} className="px-6 py-3 bg-white text-black font-bold rounded-xl hover:bg-blue-400 transition-colors">
                JOIN
              </button>
            </div>

            {players.length > 0 && (
              <div className="grid grid-cols-2 gap-3 mb-8">
                {players.map((p, idx) => (
                  <div key={idx} className="bg-white/5 border border-white/5 px-4 py-3 rounded-xl flex items-center justify-between">
                    <span className="text-sm font-bold text-slate-300">{p}</span>
                    <ShieldCheck className="w-4 h-4 text-emerald-500" />
                  </div>
                ))}
              </div>
            )}

            <button
              onClick={startGame}
              disabled={players.length < 2}
              className="w-full py-4 bg-blue-600 hover:bg-blue-500 text-white rounded-2xl font-black text-lg tracking-widest transition-all disabled:opacity-20 disabled:grayscale"
            >
              INITIALIZE CHAIN
            </button>
          </div>
        )}

        {/* Playing */}
        {gameState === 'playing' && (
          <div className="space-y-6">
            {/* Stats Header */}
            <div className="grid grid-cols-3 gap-4">
              <div className="bg-white/5 border border-white/5 p-4 rounded-2xl text-center">
                <p className="text-[10px] text-slate-500 uppercase tracking-widest mb-1">Stability</p>
                <p className="text-xl font-bold text-white">Round {roundNumber}</p>
              </div>
              <div className={`bg-white/5 border border-white/5 p-4 rounded-2xl text-center ${timeLeft < 5 ? 'animate-pulse border-red-500/50' : ''}`}>
                <p className="text-[10px] text-slate-500 uppercase tracking-widest mb-1">Time Left</p>
                <p className={`text-xl font-bold ${timeLeft < 5 ? 'text-red-500' : 'text-blue-400'}`}>{timeLeft}s</p>
              </div>
              <div className="bg-white/5 border border-white/5 p-4 rounded-2xl text-center">
                <p className="text-[10px] text-slate-500 uppercase tracking-widest mb-1">Current Node</p>
                <p className="text-xl font-bold text-white truncate px-2">{players[currentPlayer]}</p>
              </div>
            </div>

            {/* Current Word Display */}
            <div className={`relative bg-slate-900/40 backdrop-blur-xl border p-12 rounded-[2rem] text-center transition-all ${isHallucination ? 'border-amber-500/50 shadow-[0_0_40px_rgba(245,158,11,0.1)]' : 'border-white/10'}`}>
              {isHallucination && (
                <div className="absolute top-4 left-1/2 -translate-x-1/2 flex items-center gap-2 text-amber-500 text-[10px] font-bold tracking-[0.2em]">
                  <AlertTriangle className="w-3 h-3" /> AI HALLUCINATION EVENT
                </div>
              )}
              <p className="text-xs text-slate-500 uppercase tracking-[0.4em] mb-4">Link From:</p>
              <h2 className="text-6xl font-black text-white tracking-tighter mb-4">{currentWord}</h2>
              <p className="text-blue-400 text-sm tracking-widest">
                REQUIREMENT: START WITH <span className="text-2xl font-black underline underline-offset-4 decoration-2">{currentWord[currentWord.length - 1]}</span>
              </p>
            </div>

            {/* Input */}
            <div className="flex gap-3">
              <input
                autoFocus
                type="text"
                value={inputWord}
                onChange={(e) => setInputWord(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && submitWord()}
                placeholder="TYPE SEMANTIC LINK..."
                className="flex-1 bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-xl font-bold text-white focus:outline-none focus:border-blue-500/50"
              />
              <button onClick={submitWord} className="px-8 bg-blue-600 rounded-2xl text-white">
                <Zap />
              </button>
            </div>

            {message && (
              <div className={`text-center py-2 text-xs font-bold tracking-widest ${message.includes('ERROR') ? 'text-red-400' : 'text-emerald-400'}`}>
                &gt; {message}
              </div>
            )}

            {/* Scores & Chain */}
            <div className="grid md:grid-cols-2 gap-6">
              <div className="bg-white/5 rounded-2xl p-6 border border-white/5">
                <h3 className="text-[10px] text-slate-500 uppercase tracking-widest mb-4">Wisdom Leaderboard</h3>
                <div className="space-y-3">
                  {sortedPlayers.map((p, i) => (
                    <div key={i} className="flex justify-between items-center">
                      <span className={`text-sm ${i === 0 ? 'text-white font-bold' : 'text-slate-400'}`}>{i+1}. {p}</span>
                      <span className="text-blue-400 font-mono">{scores[p] || 0} WP</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="bg-white/5 rounded-2xl p-6 border border-white/5 overflow-hidden">
                <h3 className="text-[10px] text-slate-500 uppercase tracking-widest mb-4">Chain Sequence</h3>
                <div className="flex flex-wrap gap-2 max-h-[100px] overflow-y-auto">
                  {wordChain.map((w, i) => (
                    <span key={i} className="text-[10px] px-2 py-1 bg-white/5 rounded-md text-slate-500 border border-white/5">
                      {w}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* End Game Screens (Summary) */}
        {(gameState === 'roundEnd' || gameState === 'gameEnd') && (
          <div className="bg-slate-900/40 backdrop-blur-2xl border border-white/10 rounded-[2.5rem] p-12 text-center shadow-3xl">
            <Trophy className="w-16 h-16 text-blue-400 mx-auto mb-6" />
            <h2 className="text-3xl font-black text-white mb-2 tracking-tighter uppercase italic">Session Terminated</h2>
            <p className="text-slate-500 text-xs tracking-widest mb-8">INTEGRITY REPORT COMPLETE</p>
            
            <div className="space-y-4 mb-10">
              {sortedPlayers.map((p, i) => (
                <div key={i} className={`flex items-center justify-between p-4 rounded-2xl ${i === 0 ? 'bg-blue-500/10 border border-blue-500/20' : 'bg-white/5'}`}>
                  <div className="flex items-center gap-4">
                    <span className="text-xl font-black text-slate-600">0{i+1}</span>
                    <span className="text-lg font-bold text-white">{p}</span>
                  </div>
                  <span className="text-xl font-black text-blue-400">{scores[p]} WP</span>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <button onClick={nextRound} className="py-4 bg-white text-black font-black rounded-2xl hover:bg-blue-400 transition-all uppercase tracking-widest text-sm">
                Next Session
              </button>
              <button onClick={resetGame} className="py-4 bg-white/5 text-white font-black rounded-2xl hover:bg-white/10 transition-all uppercase tracking-widest text-sm border border-white/10">
                Purge Data
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}