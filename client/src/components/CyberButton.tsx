import { ButtonHTMLAttributes, forwardRef } from "react";
import { cn } from "@/lib/utils";

interface CyberButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "danger";
  size?: "sm" | "md" | "lg";
}

export const CyberButton = forwardRef<HTMLButtonElement, CyberButtonProps>(
  ({ className, variant = "primary", size = "md", children, ...props }, ref) => {
    const baseStyles = "relative font-bold uppercase tracking-widest transition-all duration-200 border-2 clip-path-polygon focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed";
    
    const variants = {
      primary: "border-primary text-primary hover:bg-primary/20 hover:shadow-[0_0_20px_theme('colors.primary.DEFAULT')] active:scale-95",
      secondary: "border-secondary text-secondary hover:bg-secondary/20 hover:shadow-[0_0_20px_theme('colors.secondary.DEFAULT')] active:scale-95",
      danger: "border-destructive text-destructive hover:bg-destructive/20 hover:shadow-[0_0_20px_theme('colors.destructive.DEFAULT')] active:scale-95",
    };

    const sizes = {
      sm: "px-4 py-2 text-xs",
      md: "px-8 py-3 text-sm",
      lg: "px-12 py-4 text-lg",
    };

    return (
      <button
        ref={ref}
        className={cn(baseStyles, variants[variant], sizes[size], className)}
        {...props}
      >
        <span className="relative z-10 flex items-center justify-center gap-2">
          {children}
        </span>
        {/* Corner Accents */}
        <div className="absolute top-0 left-0 w-2 h-2 bg-current" />
        <div className="absolute bottom-0 right-0 w-2 h-2 bg-current" />
      </button>
    );
  }
);
CyberButton.displayName = "CyberButton";
