import { Crosshair, ShieldAlert, Zap } from "lucide-react";
import { motion } from "framer-motion";

interface HUDProps {
  score: number;
  time: number;
  ammo: number;
  combo: number;
}

export function HUD({ score, time, ammo, combo }: HUDProps) {
  return (
    <div className="absolute inset-0 pointer-events-none flex flex-col justify-between p-6 z-20">
      {/* Top Bar */}
      <div className="flex justify-between items-start">
        {/* Score Panel */}
        <div className="bg-black/40 border border-primary p-4 backdrop-blur-md skew-x-[-10deg]">
          <div className="text-xs text-primary font-bold uppercase tracking-widest skew-x-[10deg]">Score</div>
          <div className="text-4xl font-display text-white skew-x-[10deg] text-shadow-glow">
            {score.toString().padStart(6, '0')}
          </div>
        </div>

        {/* Timer Panel */}
        <div className={`bg-black/40 border p-4 backdrop-blur-md skew-x-[10deg] ${time <= 10 ? 'border-destructive animate-pulse' : 'border-secondary'}`}>
          <div className="text-xs text-center font-bold uppercase tracking-widest -skew-x-[10deg] text-white/70">Time Limit</div>
          <div className={`text-5xl font-display text-center -skew-x-[10deg] ${time <= 10 ? 'text-destructive' : 'text-secondary'}`}>
            {time}
          </div>
        </div>
      </div>

      {/* Combo Indicator */}
      {combo > 1 && (
        <motion.div 
          initial={{ scale: 0, y: 20 }}
          animate={{ scale: 1, y: 0 }}
          className="self-center text-center"
        >
          <div className="text-6xl font-display italic font-black text-accent drop-shadow-[0_0_10px_rgba(255,255,0,0.8)]">
            {combo}x
          </div>
          <div className="text-sm uppercase tracking-[0.5em] text-white font-bold">Combo</div>
        </motion.div>
      )}

      {/* Bottom Bar */}
      <div className="flex justify-between items-end">
        {/* Health / Status (Mock) */}
        <div className="flex gap-2">
          <ShieldAlert className="w-8 h-8 text-secondary" />
          <div className="h-2 w-32 bg-secondary/20 mt-3 border border-secondary/50">
            <div className="h-full bg-secondary w-full animate-pulse shadow-[0_0_10px_cyan]" />
          </div>
        </div>

        {/* Ammo Counter */}
        <div className="bg-black/40 border-t-2 border-l-2 border-accent p-6 rounded-tl-3xl backdrop-blur-sm">
          <div className="flex gap-2 mb-2 justify-end">
            {Array.from({ length: 6 }).map((_, i) => (
              <motion.div
                key={i}
                initial={false}
                animate={{ 
                  opacity: i < ammo ? 1 : 0.2,
                  scale: i < ammo ? 1 : 0.8,
                  color: i < ammo ? '#FFFF00' : '#333'
                }}
              >
                <Zap 
                  className={`w-6 h-6 rotate-12 ${i < ammo ? 'fill-accent text-accent drop-shadow-[0_0_5px_yellow]' : 'text-muted-foreground'}`} 
                />
              </motion.div>
            ))}
          </div>
          <div className="text-right text-xs uppercase tracking-widest text-accent font-bold">
            {ammo === 0 ? <span className="text-destructive animate-pulse">RELOAD (R)</span> : "Mag-Num .45"}
          </div>
        </div>
      </div>

      {/* CRT Scanline Overlay */}
      <div className="fixed inset-0 crt-overlay pointer-events-none z-50 opacity-30" />
    </div>
  );
}
