import { useState, useEffect, useRef, useCallback } from "react";
import { useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { Target, TargetType } from "@/components/Target";
import { HUD } from "@/components/HUD";
import { CyberButton } from "@/components/CyberButton";
import { useSubmitScore } from "@/hooks/use-scores";
import { useToast } from "@/hooks/use-toast";
import canvasConfetti from "canvas-confetti";
import { soundEffects } from "@/lib/soundEffects";

interface GameTarget {
  id: string;
  x: number;
  y: number;
  type: TargetType;
}

interface FloatingText {
  id: number;
  x: number;
  y: number;
  text: string;
  color: string;
}

export default function Game() {
  const [_, setLocation] = useLocation();
  const { toast } = useToast();
  const submitScore = useSubmitScore();

  // Game State
  const [isPlaying, setIsPlaying] = useState(false);
  const [isGameOver, setIsGameOver] = useState(false);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(60);
  const [ammo, setAmmo] = useState(6);
  const [targets, setTargets] = useState<GameTarget[]>([]);
  const [floatingTexts, setFloatingTexts] = useState<FloatingText[]>([]);
  const [combo, setCombo] = useState(0);
  const [hits, setHits] = useState(0);
  const [totalShots, setTotalShots] = useState(0);
  const [username, setUsername] = useState("");

  const gameAreaRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<number>(0);

  // Start Game Logic
  useEffect(() => {
    setIsPlaying(true);
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          endGame();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    const spawner = setInterval(spawnTarget, 800); // Spawn every 800ms

    return () => {
      clearInterval(timer);
      clearInterval(spawner);
    };
  }, []);

  // Keyboard Events (Reload)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === 'r') {
        reload();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const spawnTarget = () => {
    if (Math.random() > 0.7) return; // 30% chance to skip spawn for rhythm
    
    const id = Math.random().toString(36).substr(2, 9);
    const x = 10 + Math.random() * 80; // Keep within 10-90% width
    const y = 10 + Math.random() * 70; // Keep within 10-80% height (save room for HUD)
    
    // Probabilities: 60% Enemy, 30% Civilian, 10% Bonus
    let type: TargetType = "enemy";
    const rand = Math.random();
    if (rand > 0.9) type = "bonus";
    else if (rand > 0.6) type = "civilian";

    setTargets((prev) => [...prev, { id, x, y, type }]);
  };

  const handleShoot = (e: React.MouseEvent) => {
    // Only count as a "missed shot" if clicking empty space
    // Target clicks are handled by the Target component stopping propagation
    if (ammo > 0) {
      soundEffects.shoot();
      setAmmo((prev) => prev - 1);
      setTotalShots((prev) => prev + 1);
      setCombo(0); // Reset combo on miss
    } else {
      soundEffects.noAmmo();
    }
  };

  const handleTargetHit = (id: string, type: TargetType) => {
    if (ammo <= 0) return;

    setAmmo((prev) => prev - 1);
    setTotalShots((prev) => prev + 1);
    
    // Remove target immediately
    setTargets((prev) => prev.filter((t) => t.id !== id));

    let points = 0;
    let text = "";
    let color = "";

    if (type === "enemy") {
      soundEffects.hit();
      points = 100 + (combo * 10);
      setCombo((prev) => prev + 1);
      setHits((prev) => prev + 1);
      text = `+${points}`;
      color = "text-primary";
    } else if (type === "civilian") {
      soundEffects.civilian();
      points = -500;
      setCombo(0);
      text = "DON'T SHOOT! -500";
      color = "text-secondary";
      // Flash screen red
      document.body.style.backgroundColor = "rgba(255,0,0,0.2)";
      setTimeout(() => document.body.style.backgroundColor = "", 100);
    } else if (type === "bonus") {
      soundEffects.bonus();
      points = 500;
      setTimeLeft((prev) => Math.min(prev + 5, 60));
      text = "+500 TIME EXTEND";
      color = "text-accent";
    }

    setScore((prev) => Math.max(0, prev + points));
    
    // Add floating text
    const targetEl = targets.find(t => t.id === id);
    if (targetEl) {
      addFloatingText(targetEl.x, targetEl.y, text, color);
    }
  };

  const handleTargetExpire = (id: string) => {
    setTargets((prev) => prev.filter((t) => t.id !== id));
    // Optional: Combo breaker on missed opportunity?
    // setCombo(0); 
  };

  const addFloatingText = (x: number, y: number, text: string, color: string) => {
    const id = Date.now();
    setFloatingTexts((prev) => [...prev, { id, x, y, text, color }]);
    setTimeout(() => {
      setFloatingTexts((prev) => prev.filter((ft) => ft.id !== id));
    }, 1000);
  };

  const reload = () => {
    soundEffects.reload();
    setAmmo(6);
  };

  const endGame = () => {
    setIsPlaying(false);
    setIsGameOver(true);
    setTargets([]);
    soundEffects.gameOver();
    canvasConfetti({
      particleCount: 150,
      spread: 70,
      origin: { y: 0.6 },
      colors: ['#FF00FF', '#00FFFF', '#FFFF00']
    });
  };

  const handleSubmitScore = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim()) return;

    try {
      const accuracy = totalShots > 0 ? Math.round((hits / totalShots) * 100) : 0;
      await submitScore.mutateAsync({
        username,
        score,
        accuracy
      });
      toast({
        title: "SCORE UPLOADED",
        description: "Your combat data has been archived.",
        variant: "default",
        className: "bg-black border-primary text-primary"
      });
      setLocation("/leaderboard");
    } catch (err) {
      toast({
        title: "UPLOAD FAILED",
        description: "Connection error.",
        variant: "destructive"
      });
    }
  };

  const accuracy = totalShots > 0 ? Math.round((hits / totalShots) * 100) : 0;

  return (
    <div className="relative w-full h-screen bg-black overflow-hidden select-none cursor-crosshair-custom">
      
      {/* Dynamic Background Grid */}
      <div className="absolute inset-0 z-0 opacity-20 pointer-events-none" 
        style={{ 
          backgroundImage: 'linear-gradient(0deg, transparent 24%, rgba(0, 255, 255, .3) 25%, rgba(0, 255, 255, .3) 26%, transparent 27%, transparent 74%, rgba(0, 255, 255, .3) 75%, rgba(0, 255, 255, .3) 76%, transparent 77%, transparent), linear-gradient(90deg, transparent 24%, rgba(0, 255, 255, .3) 25%, rgba(0, 255, 255, .3) 26%, transparent 27%, transparent 74%, rgba(0, 255, 255, .3) 75%, rgba(0, 255, 255, .3) 76%, transparent 77%, transparent)',
          backgroundSize: '50px 50px',
          transform: 'perspective(500px) rotateX(60deg) translateY(-100px) translateZ(-200px)'
        }}
      />

      {isGameOver ? (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md">
          <div className="w-full max-w-md p-8 border-2 border-primary bg-black shadow-[0_0_50px_rgba(255,0,255,0.3)] text-center relative">
            <h2 className="text-4xl text-primary mb-2 text-shadow-glow">MISSION COMPLETE</h2>
            
            <div className="grid grid-cols-2 gap-4 my-8 text-left border-y border-white/10 py-6">
              <div className="text-muted-foreground uppercase">Final Score</div>
              <div className="text-right text-2xl text-white font-mono">{score}</div>
              
              <div className="text-muted-foreground uppercase">Accuracy</div>
              <div className="text-right text-2xl text-accent font-mono">{accuracy}%</div>
              
              <div className="text-muted-foreground uppercase">Rating</div>
              <div className="text-right text-2xl text-secondary font-display">
                {score > 5000 ? 'S-CLASS' : score > 2000 ? 'VETERAN' : 'ROOKIE'}
              </div>
            </div>

            <form onSubmit={handleSubmitScore} className="space-y-6">
              <div className="space-y-2">
                <label className="text-xs uppercase tracking-widest text-muted-foreground">Enter Agent Name</label>
                <input
                  autoFocus
                  type="text"
                  maxLength={10}
                  value={username}
                  onChange={(e) => setUsername(e.target.value.toUpperCase())}
                  className="w-full bg-black/50 border-2 border-muted focus:border-primary text-center text-2xl text-white p-3 outline-none font-mono uppercase tracking-widest transition-colors"
                  placeholder="AGENT_01"
                />
              </div>
              <div className="flex gap-4">
                <CyberButton type="button" variant="secondary" onClick={() => setLocation("/")} className="flex-1">
                  Menu
                </CyberButton>
                <CyberButton type="submit" disabled={!username || submitScore.isPending} className="flex-1">
                  {submitScore.isPending ? "UPLOADING..." : "SUBMIT"}
                </CyberButton>
              </div>
            </form>
          </div>
        </div>
      ) : (
        <>
          <HUD score={score} time={timeLeft} ammo={ammo} combo={combo} />
          
          {/* Game Click Layer */}
          <div 
            ref={gameAreaRef}
            className="absolute inset-0 z-10"
            onMouseDown={handleShoot}
          >
            {targets.map((target) => (
              <Target
                key={target.id}
                {...target}
                onHit={handleTargetHit}
                onExpire={handleTargetExpire}
              />
            ))}
          </div>

          {/* Floating Text Overlay */}
          <div className="absolute inset-0 pointer-events-none z-30">
            {floatingTexts.map((ft) => (
              <motion.div
                key={ft.id}
                initial={{ opacity: 1, y: 0, scale: 0.5 }}
                animate={{ opacity: 0, y: -50, scale: 1.5 }}
                className={`absolute font-black text-2xl tracking-tighter ${ft.color} text-shadow-glow`}
                style={{ left: `${ft.x}%`, top: `${ft.y}%` }}
              >
                {ft.text}
              </motion.div>
            ))}
          </div>

          {/* Reload Prompt */}
          {ammo === 0 && (
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none z-40">
              <div className="text-6xl font-black text-destructive animate-ping text-center">RELOAD!</div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
