import { motion, AnimatePresence } from "framer-motion";
import { Skull, User, Star } from "lucide-react";
import { useState, useEffect } from "react";

export type TargetType = "enemy" | "civilian" | "bonus";

interface TargetProps {
  id: string;
  x: number;
  y: number;
  type: TargetType;
  onHit: (id: string, type: TargetType) => void;
  onExpire: (id: string) => void;
}

export function Target({ id, x, y, type, onHit, onExpire }: TargetProps) {
  const [isHit, setIsHit] = useState(false);

  // Auto-expire logic
  useEffect(() => {
    const timer = setTimeout(() => {
      if (!isHit) onExpire(id);
    }, 2500); // Disappear after 2.5s
    return () => clearTimeout(timer);
  }, [id, isHit, onExpire]);

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent background clicks
    setIsHit(true);
    onHit(id, type);
  };

  const getIcon = () => {
    switch (type) {
      case "enemy": return <Skull className="w-12 h-12 text-destructive animate-pulse" />;
      case "civilian": return <User className="w-12 h-12 text-secondary" />;
      case "bonus": return <Star className="w-12 h-12 text-accent fill-accent animate-spin-slow" />;
    }
  };

  const getColor = () => {
    switch (type) {
      case "enemy": return "border-destructive shadow-[0_0_15px_red]";
      case "civilian": return "border-secondary shadow-[0_0_15px_cyan]";
      case "bonus": return "border-accent shadow-[0_0_15px_yellow]";
    }
  };

  return (
    <AnimatePresence>
      {!isHit && (
        <motion.div
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0, opacity: 0 }}
          className="absolute z-10 cursor-crosshair-custom"
          style={{ left: `${x}%`, top: `${y}%` }}
          onClick={handleClick}
        >
          <div className={`p-4 rounded-full border-2 bg-black/50 backdrop-blur-sm ${getColor()} transition-transform hover:scale-110 active:scale-95`}>
            {getIcon()}
          </div>
          
          {/* Target Reticle Effect */}
          <div className="absolute inset-0 -m-2 border border-dashed border-white/20 rounded-full animate-spin-slow pointer-events-none" />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
