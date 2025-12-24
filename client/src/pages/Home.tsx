import { CyberButton } from "@/components/CyberButton";
import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { Crosshair, Play, List, Volume2 } from "lucide-react";

export default function Home() {
  const [_, setLocation] = useLocation();

  return (
    <div className="relative min-h-screen bg-background flex flex-col items-center justify-center overflow-hidden">
      
      {/* Cyberpunk Grid Floor */}
      <div className="absolute inset-0 z-0 pointer-events-none" 
        style={{ 
          background: 'linear-gradient(transparent 50%, rgba(3, 255, 255, 0.05) 50%), linear-gradient(90deg, rgba(255, 0, 0, 0.03), rgba(0, 255, 0, 0.01), rgba(0, 0, 255, 0.03))',
          backgroundSize: '100% 4px, 6px 100%'
        }}
      />
      
      {/* Animated Rings */}
      <div className="absolute inset-0 z-0 flex items-center justify-center opacity-20 pointer-events-none">
        <motion.div 
          animate={{ rotate: 360 }}
          transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
          className="w-[800px] h-[800px] border border-dashed border-primary rounded-full"
        />
        <motion.div 
          animate={{ rotate: -360 }}
          transition={{ duration: 30, repeat: Infinity, ease: "linear" }}
          className="absolute w-[600px] h-[600px] border border-dotted border-secondary rounded-full"
        />
      </div>

      <motion.div 
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.5 }}
        className="z-10 text-center space-y-12"
      >
        <div className="relative">
          <h1 className="text-8xl font-black italic tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-primary via-white to-secondary drop-shadow-[0_0_15px_rgba(255,255,255,0.5)]">
            VIRTUA<br/>CLICK
          </h1>
          <div className="absolute -top-6 -right-6">
            <Crosshair className="w-16 h-16 text-accent animate-spin-slow opacity-80" />
          </div>
          <p className="mt-4 text-secondary uppercase tracking-[0.5em] text-sm animate-pulse">
            Tactical Aiming Simulator v2.0
          </p>
        </div>

        <div className="flex flex-col gap-6 w-full max-w-xs mx-auto">
          <CyberButton 
            size="lg" 
            onClick={() => setLocation("/game")}
            className="group"
          >
            <Play className="w-5 h-5 mr-2 group-hover:fill-current" />
            START MISSION
          </CyberButton>

          <CyberButton 
            variant="secondary" 
            onClick={() => setLocation("/leaderboard")}
            className="group"
          >
            <List className="w-5 h-5 mr-2" />
            LEADERBOARD
          </CyberButton>
        </div>

        <div className="absolute bottom-8 left-0 right-0 text-center">
          <p className="text-muted-foreground text-xs uppercase tracking-widest">
            Press 'R' to Reload • Aim for the Head • Save Civilians
          </p>
        </div>
      </motion.div>

      {/* Vignette */}
      <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(circle_at_center,transparent_0%,rgba(0,0,0,0.8)_100%)]" />
    </div>
  );
}
