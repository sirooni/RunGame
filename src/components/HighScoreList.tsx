'use client';
import { useHighScores } from "@/hooks/use-high-scores";
import { Trophy, Medal } from "lucide-react";
import { motion } from "framer-motion";

export function HighScoreList() {
  const { data: scores, isLoading } = useHighScores();

  return (
    <div className="bg-card/50 backdrop-blur-md rounded-3xl border border-white/10 p-6 h-full flex flex-col shadow-xl">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-3 bg-accent rounded-xl shadow-lg shadow-accent/20">
          <Trophy className="w-6 h-6 text-accent-foreground" />
        </div>
        <h2 className="text-2xl font-bold font-display text-accent tracking-wider">LEADERBOARD</h2>
      </div>

      <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar space-y-3">
        {isLoading ? (
          [...Array(5)].map((_, i) => (
            <div key={i} className="h-12 bg-white/5 rounded-xl animate-pulse" />
          ))
        ) : scores && scores.length > 0 ? (
          [...scores]
            .sort((a: { score: number }, b: { score: number }) => b.score - a.score)
            .slice(0, 10)
            .map((score: { id: number, username: string, score: number }, idx: number) => (
              <motion.div
                key={score.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.1 }}
                className={`flex items-center justify-between p-3 rounded-xl border ${idx === 0
                  ? "bg-gradient-to-r from-yellow-500/20 to-transparent border-yellow-500/50"
                  : "bg-white/5 border-white/5 hover:bg-white/10"
                  } transition-colors`}
              >
                <div className="flex items-center gap-4">
                  <span className={`font-display text-xl w-6 ${idx === 0 ? "text-yellow-400" :
                    idx === 1 ? "text-gray-300" :
                      idx === 2 ? "text-orange-400" : "text-muted-foreground"
                    }`}>
                    #{idx + 1}
                  </span>
                  <span className="font-bold text-foreground">{score.username}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-display text-xl text-primary">{score.score.toLocaleString()}</span>
                  {idx < 3 && <Medal className="w-4 h-4 text-accent/50" />}
                </div>
              </motion.div>
            ))
        ) : (
          <div className="text-center py-10 text-muted-foreground">
            No scores yet. Be the first!
          </div>
        )}
      </div>
    </div>
  );
}
