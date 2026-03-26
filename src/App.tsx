import React from 'react';
import { SnakeGame } from './components/SnakeGame';
import { MusicPlayer } from './components/MusicPlayer';

export default function App() {
  return (
    <div className="min-h-screen bg-black text-cyan-400 flex flex-col items-center justify-center p-4 font-mono selection:bg-fuchsia-500/50 relative overflow-hidden">
      <div className="bg-static" />
      <div className="scanlines" />
      <div className="scanline-bar" />
      
      <header className="mb-8 text-center z-10 w-full max-w-5xl border-b-4 border-fuchsia-500 pb-4">
        <h1 className="text-2xl md:text-4xl font-display tracking-tighter text-cyan-400 uppercase glitch" data-text="SYS.INIT // NEON_SNAKE">
          SYS.INIT // NEON_SNAKE
        </h1>
        <p className="text-fuchsia-500 mt-4 text-2xl tracking-widest uppercase animate-pulse">
          [ STATUS: ONLINE ]
        </p>
      </header>

      <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-3 gap-8 z-10">
        <div className="lg:col-span-2 flex justify-center border-2 border-cyan-500 p-2 bg-black/80 relative">
          <div className="absolute top-0 left-0 w-4 h-4 border-t-4 border-l-4 border-fuchsia-500" />
          <div className="absolute bottom-0 right-0 w-4 h-4 border-b-4 border-r-4 border-fuchsia-500" />
          <SnakeGame />
        </div>
        <div className="flex flex-col gap-6">
          <MusicPlayer />
          
          <div className="bg-black border-2 border-fuchsia-500 p-6 relative">
             <div className="absolute top-0 right-0 bg-fuchsia-500 text-black px-2 py-1 text-sm font-bold">
               CTRL_PANEL
             </div>
             <h3 className="text-cyan-400 text-2xl uppercase tracking-wider mb-4 flex items-center gap-2">
                &gt; INPUT_REQ
             </h3>
             <ul className="space-y-3 text-xl text-fuchsia-400">
               <li className="flex justify-between border-b border-cyan-500/30 pb-1"><span>DIR_VEC:</span> <span className="text-cyan-400">WASD/ARROWS</span></li>
               <li className="flex justify-between border-b border-cyan-500/30 pb-1"><span>HALT_EXEC:</span> <span className="text-cyan-400">SPACE</span></li>
             </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
