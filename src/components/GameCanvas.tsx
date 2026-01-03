'use client';
import React, { useEffect, useRef } from "react";


interface GameCanvasProps {
  onGameOver: (score: number) => void;
  onScoreUpdate: (score: number) => void;
  isPlaying: boolean;
}

export function GameCanvas({ onGameOver, onScoreUpdate, isPlaying }: GameCanvasProps) {
  const gameRef = useRef<Phaser.Game | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  // Keep track of parameters to avoid re-initializing on callback changes
  const callbacksRef = useRef({ onGameOver, onScoreUpdate });

  useEffect(() => {
    callbacksRef.current = { onGameOver, onScoreUpdate };
  }, [onGameOver, onScoreUpdate]);

  useEffect(() => {
    // Dynamic import for Phaser to avoid SSR issues
    let game: Phaser.Game | null = null;

    const initGame = async () => {
      if (typeof window === 'undefined') return;
      const PhaserModule = await import('phaser');
      const Phaser = PhaserModule.default;
      const { MainScene } = await import('@/game/MainScene');

      if (isPlaying && !gameRef.current && containerRef.current) {
        const config: Phaser.Types.Core.GameConfig = {
          type: Phaser.CANVAS,
          parent: containerRef.current,
          width: 800,
          height: 600,
          backgroundColor: "#2d004d",
          physics: {
            default: 'arcade',
            arcade: {
              gravity: { x: 0, y: 0 },
              debug: false
            }
          },
          dom: {
            createContainer: true
          },
          scene: [MainScene],
          scale: {
            mode: Phaser.Scale.FIT,
            autoCenter: Phaser.Scale.CENTER_BOTH
          }
        };

        game = new Phaser.Game(config);
        gameRef.current = game;

        game.events.once('ready', () => {
          if (gameRef.current) {
            const scene = gameRef.current.scene.getScene('MainScene');
            if (scene instanceof MainScene) {
              scene.scene.start('MainScene', {
                onGameOver: (score: number) => callbacksRef.current.onGameOver(score),
                onScoreUpdate: (score: number) => callbacksRef.current.onScoreUpdate(score)
              });
            }
          }
        });
      }
    };

    initGame();

    return () => {
      if (gameRef.current) {
        gameRef.current.destroy(true);
        gameRef.current = null;
      }
    };
    // ONLY re-run when isPlaying changes.
  }, [isPlaying]);

  return (
    <div
      ref={containerRef}
      className="w-full aspect-[4/3] max-h-[70vh] rounded-3xl overflow-hidden shadow-2xl border-4 border-primary/20 relative mx-auto bg-black"
    >
      {!isPlaying && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/80 z-10 backdrop-blur-sm">
          <p className="text-primary font-display text-2xl animate-pulse">Waiting for player...</p>
        </div>
      )}
    </div>
  );
}
