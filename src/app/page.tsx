'use client';
import React, { useState } from "react";
import dynamic from "next/dynamic";
import { HighScoreList } from "@/components/HighScoreList";
import { useCreateHighScore } from "@/hooks/use-high-scores";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Play, RotateCcw, Send } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useToast } from "@/hooks/use-toast";
import Image from "next/image";

const GameCanvas = dynamic(() => import("@/components/GameCanvas").then((mod) => mod.GameCanvas), {
	ssr: false,
});

type GameState = "menu" | "playing" | "gameover";

export default function Home() {
	const [gameState, setGameState] = useState<GameState>("menu");
	const [score, setScore] = useState(0);
	const [username, setUsername] = useState("");
	const { mutate: submitScore, isPending } = useCreateHighScore();
	const { toast } = useToast();

	const handleStartGame = () => {
		setScore(0);
		setGameState("playing");
	};

	const handleGameOver = (finalScore: number) => {
		setScore(finalScore);
		setGameState("gameover");
	};

	const handleSubmitScore = (e: React.FormEvent) => {
		e.preventDefault();
		if (!username.trim()) return;

		submitScore(
			{ username, score },
			{
				onSuccess: () => {
					toast({
						title: "Score Submitted!",
						description: "You've been added to the leaderboard.",
					});
					setGameState("menu");
					setUsername("");
				},
				onError: (err) => {
					toast({
						title: "Error",
						description: err.message,
						variant: "destructive",
					});
				},
			}
		);
	};

	return (
		<div className="min-h-screen w-full bg-background p-4 md:p-8 scanlines overflow-hidden">
			<div className="max-w-7xl mx-auto h-[calc(100vh-4rem)] grid grid-cols-1 lg:grid-cols-3 gap-6">

				{/* Main Game Area */}
				<div className="lg:col-span-2 relative h-full flex flex-col gap-4">

					{/* Header/HUD */}
					<header className="flex items-center justify-between">
						<div className="flex items-center gap-2">
							<Image src="/logo.png" alt="Logo" width={40} height={40} className="rounded-lg" />
							<h1 className="text-3xl font-display font-bold text-transparent bg-clip-text bg-gradient-to-r from-primary to-secondary filter drop-shadow-sm">
								PAREIDORIA RUN
							</h1>
						</div>

						{gameState !== "menu" && (
							<div className="bg-black/40 backdrop-blur-md px-6 py-2 rounded-full border border-primary/30 shadow-lg shadow-primary/10">
								<span className="text-muted-foreground font-display mr-2">SCORE:</span>
								<span className="text-3xl text-primary font-display">{score.toString().padStart(6, '0')}</span>
							</div>
						)}
					</header>

					{/* Game Container */}
					<div className="flex-1 relative z-0 min-h-[400px]">
						<GameCanvas
							isPlaying={gameState === "playing"}
							onGameOver={handleGameOver}
							onScoreUpdate={setScore}
						/>

						{/* Overlays */}
						<AnimatePresence>
							{gameState === "menu" && (
								<motion.div
									initial={{ opacity: 0, scale: 0.9 }}
									animate={{ opacity: 1, scale: 1 }}
									exit={{ opacity: 0, scale: 1.1 }}
									className="absolute inset-0 flex items-center justify-center z-10"
								>
									<div className="bg-black/60 backdrop-blur-xl p-8 rounded-3xl border border-white/10 shadow-2xl text-center max-w-md w-full mx-4">
										<h2 className="text-4xl font-display text-secondary mb-6 tracking-widest animate-pulse">READY?</h2>
										<p className="text-muted-foreground mb-8 text-lg">
											Jump over obstacles. Collect coins. survive.
										</p>
										<Button
											onClick={handleStartGame}
											className="w-full text-xl py-8 rounded-2xl bg-gradient-to-r from-primary to-purple-600 hover:from-primary/90 hover:to-purple-600/90 shadow-lg shadow-primary/25 border-t border-white/20 transition-all hover:-translate-y-1 hover:shadow-primary/40 group cursor-pointer"
										>
											<Play className="w-6 h-6 mr-3 fill-current group-hover:scale-110 transition-transform" />
											START GAME
										</Button>
									</div>
								</motion.div>
							)}

							{gameState === "gameover" && (
								<motion.div
									initial={{ opacity: 0, y: 20 }}
									animate={{ opacity: 1, y: 0 }}
									exit={{ opacity: 0, y: -20 }}
									className="absolute inset-0 flex items-center justify-center z-10"
								>
									<div className="bg-black/80 backdrop-blur-xl p-8 rounded-3xl border-2 border-destructive/50 shadow-2xl text-center max-w-md w-full mx-4 relative overflow-hidden">
										{/* Background shine effect */}
										<div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-destructive to-transparent opacity-50" />

										<h2 className="text-5xl font-display text-destructive mb-2 tracking-widest drop-shadow-[0_0_10px_rgba(255,0,0,0.5)]">GAME OVER</h2>

										<div className="my-8 py-4 bg-white/5 rounded-xl border border-white/10">
											<p className="text-muted-foreground font-display text-sm uppercase tracking-widest mb-1">Final Score</p>
											<p className="text-4xl font-display text-white">{score.toLocaleString()}</p>
										</div>

										<form onSubmit={handleSubmitScore} className="space-y-4 mb-6">
											<div className="space-y-2 text-left">
												<label className="text-xs font-semibold uppercase text-muted-foreground ml-1">Enter Name for Leaderboard</label>
												<div className="flex gap-2">
													<Input
														placeholder="PLAYER 1"
														value={username}
														onChange={(e) => setUsername(e.target.value)}
														maxLength={10}
														className="bg-black/50 border-white/20 text-center font-display text-lg tracking-widest uppercase focus:border-primary/50 focus:ring-primary/20"
														autoFocus
													/>
												</div>
											</div>
											<Button
												type="submit"
												disabled={isPending || !username}
												className="w-full bg-secondary hover:bg-secondary/80 text-secondary-foreground font-bold cursor-pointer"
											>
												{isPending ? "SAVING..." : (
													<>
														SUBMIT SCORE <Send className="w-4 h-4 ml-2" />
													</>
												)}
											</Button>
										</form>

										<div className="flex gap-4">
											<Button
												variant="outline"
												onClick={() => setGameState("menu")}
												className="flex-1 border-white/10 hover:bg-white/5 text-muted-foreground cursor-pointer"
											>
												MENU
											</Button>
											<Button
												onClick={handleStartGame}
												className="flex-1 bg-primary hover:bg-primary/90 text-white shadow-lg shadow-primary/20 cursor-pointer"
											>
												TRY AGAIN <RotateCcw className="w-4 h-4 ml-2" />
											</Button>
										</div>
									</div>
								</motion.div>
							)}
						</AnimatePresence>
					</div>

					{/* Instructions */}
					<div className="bg-card/30 backdrop-blur-sm rounded-2xl p-4 border border-white/5 flex justify-center gap-8 text-sm text-muted-foreground font-display tracking-widest">
						<span className="flex items-center gap-2"><span className="px-2 py-1 bg-white/10 rounded text-xs border border-white/10">SPACE</span> TO JUMP</span>
						<span className="flex items-center gap-2"><span className="px-2 py-1 bg-white/10 rounded text-xs border border-white/10">DOUBLE TAP</span> TO DOUBLE JUMP</span>
					</div>
				</div>

				{/* Sidebar / Leaderboard */}
				<div className="h-full hidden lg:block">
					<HighScoreList />
				</div>

				{/* Mobile Leaderboard (visible only on small screens) */}
				<div className="lg:hidden">
					<HighScoreList />
				</div>
			</div>
		</div>
	);
}
