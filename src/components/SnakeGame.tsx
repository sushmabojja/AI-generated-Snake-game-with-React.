import React, { useEffect, useRef, useState, useCallback } from 'react';

const GRID_SIZE = 20;
const CANVAS_SIZE = 400;
const TILE_SIZE = CANVAS_SIZE / GRID_SIZE;

type Point = { x: number; y: number };
type Particle = { x: number; y: number; vx: number; vy: number; life: number; maxLife: number; color: string };

const INITIAL_SNAKE = [
  { x: 10, y: 10 },
  { x: 10, y: 11 },
  { x: 10, y: 12 },
];
const INITIAL_DIRECTION = { x: 0, y: -1 };
const INITIAL_SPEED = 120;

export function SnakeGame() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const requestRef = useRef<number>();
  
  const [uiScore, setUiScore] = useState(0);
  const [uiHighScore, setUiHighScore] = useState(0);
  const [uiGameOver, setUiGameOver] = useState(false);
  const [uiPaused, setUiPaused] = useState(false);
  const [uiStarted, setUiStarted] = useState(false);

  const state = useRef({
    snake: [...INITIAL_SNAKE],
    dir: { ...INITIAL_DIRECTION },
    nextDir: { ...INITIAL_DIRECTION },
    food: { x: 5, y: 5 },
    score: 0,
    gameOver: false,
    paused: false,
    started: false,
    lastMove: 0,
    speed: INITIAL_SPEED,
    particles: [] as Particle[],
    shake: 0,
    glitchFrames: 0
  });

  const generateFood = (snake: Point[]) => {
    let newFood: Point;
    while (true) {
      newFood = {
        x: Math.floor(Math.random() * GRID_SIZE),
        y: Math.floor(Math.random() * GRID_SIZE),
      };
      // eslint-disable-next-line no-loop-func
      if (!snake.some(s => s.x === newFood.x && s.y === newFood.y)) {
        break;
      }
    }
    return newFood;
  };

  const syncUI = useCallback(() => {
    setUiScore(state.current.score);
    setUiGameOver(state.current.gameOver);
    setUiPaused(state.current.paused);
    setUiStarted(state.current.started);
  }, []);

  const resetGame = () => {
    state.current = {
      snake: [...INITIAL_SNAKE],
      dir: { ...INITIAL_DIRECTION },
      nextDir: { ...INITIAL_DIRECTION },
      food: generateFood(INITIAL_SNAKE),
      score: 0,
      gameOver: false,
      paused: false,
      started: true,
      lastMove: performance.now(),
      speed: INITIAL_SPEED,
      particles: [],
      shake: 10,
      glitchFrames: 5
    };
    syncUI();
  };

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'w', 'a', 's', 'd', ' '].includes(e.key)) {
      e.preventDefault();
    }

    if (e.key === ' ') {
      if (!state.current.started || state.current.gameOver) {
        resetGame();
      } else {
        state.current.paused = !state.current.paused;
        state.current.glitchFrames = 3;
        syncUI();
      }
      return;
    }

    if (!state.current.started || state.current.paused || state.current.gameOver) return;

    const { x, y } = state.current.dir;
    switch (e.key) {
      case 'ArrowUp':
      case 'w':
      case 'W':
        if (y !== 1) state.current.nextDir = { x: 0, y: -1 };
        break;
      case 'ArrowDown':
      case 's':
      case 'S':
        if (y !== -1) state.current.nextDir = { x: 0, y: 1 };
        break;
      case 'ArrowLeft':
      case 'a':
      case 'A':
        if (x !== 1) state.current.nextDir = { x: -1, y: 0 };
        break;
      case 'ArrowRight':
      case 'd':
      case 'D':
        if (x !== -1) state.current.nextDir = { x: 1, y: 0 };
        break;
    }
  }, [syncUI]);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    state.current.food = generateFood(state.current.snake);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  const update = (time: number) => {
    const s = state.current;
    
    // Update particles
    s.particles.forEach(p => {
      p.x += p.vx;
      p.y += p.vy;
      p.life -= 1;
    });
    s.particles = s.particles.filter(p => p.life > 0);

    if (s.glitchFrames > 0) s.glitchFrames--;

    if (s.paused || !s.started || s.gameOver) return;

    if (time - s.lastMove > s.speed) {
      s.lastMove = time;
      s.dir = s.nextDir;

      const head = s.snake[0];
      const newHead = { x: head.x + s.dir.x, y: head.y + s.dir.y };

      // Wall collision
      if (newHead.x < 0 || newHead.x >= GRID_SIZE || newHead.y < 0 || newHead.y >= GRID_SIZE) {
        s.gameOver = true;
        s.shake = 30;
        s.glitchFrames = 10;
        setUiHighScore(prev => Math.max(prev, s.score));
        syncUI();
        return;
      }

      // Self collision
      if (s.snake.some(seg => seg.x === newHead.x && seg.y === newHead.y)) {
        s.gameOver = true;
        s.shake = 30;
        s.glitchFrames = 10;
        setUiHighScore(prev => Math.max(prev, s.score));
        syncUI();
        return;
      }

      s.snake.unshift(newHead);

      // Food collision
      if (newHead.x === s.food.x && newHead.y === s.food.y) {
        s.score += 10;
        s.speed = Math.max(40, s.speed - 2);
        s.shake = 15;
        s.glitchFrames = 2;
        
        // Spawn particles
        for(let i=0; i<20; i++) {
          s.particles.push({
            x: s.food.x + 0.5,
            y: s.food.y + 0.5,
            vx: (Math.random() - 0.5) * 0.8,
            vy: (Math.random() - 0.5) * 0.8,
            life: 20 + Math.random() * 20,
            maxLife: 40,
            color: Math.random() > 0.5 ? '#FF00FF' : '#00FFFF'
          });
        }

        s.food = generateFood(s.snake);
        syncUI();
      } else {
        s.snake.pop();
      }
    }
  };

  const draw = (ctx: CanvasRenderingContext2D) => {
    const s = state.current;
    
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);

    ctx.save();
    
    // Screen shake
    if (s.shake > 0.5) {
      const dx = (Math.random() - 0.5) * s.shake;
      const dy = (Math.random() - 0.5) * s.shake;
      ctx.translate(dx, dy);
      s.shake *= 0.85;
    } else {
      s.shake = 0;
    }

    // Glitch effect
    if (s.glitchFrames > 0 && Math.random() > 0.5) {
      ctx.translate((Math.random() - 0.5) * 10, 0);
      ctx.fillStyle = Math.random() > 0.5 ? 'rgba(0, 255, 255, 0.2)' : 'rgba(255, 0, 255, 0.2)';
      ctx.fillRect(0, Math.random() * CANVAS_SIZE, CANVAS_SIZE, Math.random() * 50);
    }

    // Draw Grid
    ctx.strokeStyle = 'rgba(0, 255, 255, 0.1)';
    ctx.lineWidth = 1;
    for(let i=0; i<=GRID_SIZE; i++) {
      ctx.beginPath(); ctx.moveTo(i*TILE_SIZE, 0); ctx.lineTo(i*TILE_SIZE, CANVAS_SIZE); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, i*TILE_SIZE); ctx.lineTo(CANVAS_SIZE, i*TILE_SIZE); ctx.stroke();
    }

    // Draw Particles
    s.particles.forEach(p => {
      ctx.fillStyle = p.color;
      ctx.globalAlpha = p.life / p.maxLife;
      ctx.fillRect(p.x * TILE_SIZE, p.y * TILE_SIZE, TILE_SIZE/2, TILE_SIZE/2);
    });
    ctx.globalAlpha = 1.0;

    // Draw Food
    ctx.fillStyle = '#FF00FF';
    ctx.shadowColor = '#FF00FF';
    ctx.shadowBlur = 15;
    ctx.fillRect(s.food.x * TILE_SIZE + 2, s.food.y * TILE_SIZE + 2, TILE_SIZE - 4, TILE_SIZE - 4);
    ctx.shadowBlur = 0;

    // Draw Snake
    s.snake.forEach((seg, i) => {
      ctx.fillStyle = i === 0 ? '#FFFFFF' : '#00FFFF';
      ctx.shadowColor = '#00FFFF';
      ctx.shadowBlur = i === 0 ? 20 : 5;
      ctx.fillRect(seg.x * TILE_SIZE + 1, seg.y * TILE_SIZE + 1, TILE_SIZE - 2, TILE_SIZE - 2);
    });
    ctx.shadowBlur = 0;

    ctx.restore();
  };

  const gameLoop = useCallback((time: number) => {
    update(time);
    if (canvasRef.current) {
      const ctx = canvasRef.current.getContext('2d');
      if (ctx) draw(ctx);
    }
    requestRef.current = requestAnimationFrame(gameLoop);
  }, []);

  useEffect(() => {
    requestRef.current = requestAnimationFrame(gameLoop);
    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, [gameLoop]);

  return (
    <div className="flex flex-col items-center w-full max-w-md relative">
      {/* Score Header */}
      <div className="w-full flex justify-between items-center mb-4 px-4 py-2 bg-black border-2 border-cyan-500 relative">
        <div className="absolute top-0 left-0 bg-cyan-500 text-black px-2 py-0.5 text-xs font-bold">
          DATA_STREAM
        </div>
        <div className="flex flex-col mt-4">
          <span className="text-fuchsia-500 text-sm font-bold uppercase tracking-wider">SCORE</span>
          <span className="text-3xl font-display text-cyan-400">{uiScore}</span>
        </div>
        <div className="flex flex-col items-end mt-4">
          <span className="text-fuchsia-500 text-sm font-bold uppercase tracking-wider">MAX_VAL</span>
          <span className="text-2xl font-display text-cyan-400">{uiHighScore}</span>
        </div>
      </div>

      {/* Game Board */}
      <div className="relative w-full aspect-square bg-black border-4 border-fuchsia-500 overflow-hidden">
        <canvas
          ref={canvasRef}
          width={CANVAS_SIZE}
          height={CANVAS_SIZE}
          className="w-full h-full object-contain"
          style={{ imageRendering: 'pixelated' }}
        />

        {/* Overlays */}
        {!uiStarted && !uiGameOver && (
          <div className="absolute inset-0 bg-black/80 flex flex-col items-center justify-center z-20">
            <button
              onClick={resetGame}
              className="px-6 py-3 border-4 border-cyan-500 text-cyan-500 font-display text-sm uppercase hover:bg-cyan-500 hover:text-black transition-colors glitch"
              data-text="INIT_SEQUENCE"
            >
              INIT_SEQUENCE
            </button>
          </div>
        )}

        {uiPaused && uiStarted && !uiGameOver && (
          <div className="absolute inset-0 bg-black/80 flex flex-col items-center justify-center z-20">
            <div className="text-fuchsia-500 font-display text-2xl uppercase glitch" data-text="EXEC_HALTED">
              EXEC_HALTED
            </div>
            <p className="text-cyan-400 mt-4 font-mono text-xl animate-pulse">AWAITING_INPUT...</p>
          </div>
        )}

        {uiGameOver && (
          <div className="absolute inset-0 bg-black/90 flex flex-col items-center justify-center z-20 border-4 border-red-600">
            <h2 className="text-red-500 font-display text-3xl uppercase glitch mb-4" data-text="FATAL_ERR">
              FATAL_ERR
            </h2>
            <p className="text-cyan-400 font-mono text-2xl mb-8">FINAL_OUT: {uiScore}</p>
            <button
              onClick={resetGame}
              className="px-6 py-3 border-4 border-fuchsia-500 text-fuchsia-500 font-display text-sm uppercase hover:bg-fuchsia-500 hover:text-black transition-colors"
            >
              REBOOT_SYS
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
