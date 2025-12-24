import { useScores } from "@/hooks/use-scores";
import { CyberButton } from "@/components/CyberButton";
import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { Trophy, Target, Crosshair } from "lucide-react";

export default function Leaderboard() {
  const [_, setLocation] = useLocation();
  const { data: scores, isLoading } = useScores();

  return (
    <div className="min-h-screen bg-background flex flex-col items-center p-8 relative overflow-hidden">
      {/* Background Grid */}
      <div className="absolute inset-0 opacity-10 pointer-events-none" 
        style={{ 
            backgroundImage: 'radial-gradient(circle at 50% 50%, #FF00FF 1px, transparent 1px)',
            backgroundSize: '30px 30px'
        }} 
      />

      <motion.div 
        initial={{ y: -50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="w-full max-w-4xl z-10"
      >
        <header className="flex justify-between items-center mb-12 border-b-2 border-primary/50 pb-6">
          <div>
            <h1 className="text-5xl text-white mb-2 text-shadow-glow">LEADERBOARD</h1>
            <p className="text-secondary tracking-widest uppercase">Top Ranking Agents</p>
          </div>
          <CyberButton onClick={() => setLocation("/")} variant="secondary">
            Back to Menu
          </CyberButton>
        </header>

        {isLoading ? (
          <div className="flex justify-center items-center h-64">
            <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin" />
          </div>
        ) : (
          <div className="bg-black/40 border border-white/10 backdrop-blur-sm p-1 rounded-sm">
            <div className="grid grid-cols-12 gap-4 p-4 border-b border-white/20 text-muted-foreground text-xs uppercase tracking-widest font-bold">
              <div className="col-span-1 text-center">Rank</div>
              <div className="col-span-5">Agent Name</div>
              <div className="col-span-3 text-right">Score</div>
              <div className="col-span-3 text-right">Accuracy</div>
            </div>

            <div className="space-y-1 mt-2 max-h-[60vh] overflow-y-auto pr-2">
              {scores?.map((score, index) => (
                <motion.div
                  key={score.id}
                  initial={{ x: -20, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  transition={{ delay: index * 0.05 }}
                  className={`
                    grid grid-cols-12 gap-4 p-4 items-center group transition-colors
                    ${index === 0 ? 'bg-primary/20 border border-primary text-white' : ''}
                    ${index === 1 ? 'bg-secondary/10 border border-secondary/50 text-white' : ''}
                    ${index === 2 ? 'bg-accent/10 border border-accent/50 text-white' : ''}
                    ${index > 2 ? 'hover:bg-white/5 border border-transparent hover:border-white/10 text-gray-300' : ''}
                  `}
                >
                  <div className="col-span-1 text-center font-bold font-display text-xl">
                    {index === 0 && <Trophy className="w-5 h-5 inline text-yellow-400 mr-1" />}
                    {index + 1}
                  </div>
                  <div className="col-span-5 font-mono text-lg tracking-wider">
                    {score.username}
                  </div>
                  <div className="col-span-3 text-right font-mono text-xl text-primary font-bold">
                    {score.score.toLocaleString()}
                  </div>
                  <div className="col-span-3 text-right font-mono flex items-center justify-end gap-2">
                    <span className={score.accuracy > 90 ? 'text-accent' : 'text-gray-500'}>
                      {score.accuracy}%
                    </span>
                    <Crosshair className="w-4 h-4 text-muted-foreground" />
                  </div>
                </motion.div>
              ))}

              {scores?.length === 0 && (
                <div className="text-center py-12 text-muted-foreground uppercase tracking-widest">
                  No records found. Be the first.
                </div>
              )}
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
}
