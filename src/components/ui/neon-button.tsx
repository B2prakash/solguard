'use client';
import { cn } from '@/lib/utils';
import { cva, type VariantProps } from 'class-variance-authority';
import { motion } from 'motion/react';
import React from 'react';

const neonButtonVariants = cva(
  "relative inline-flex items-center justify-center gap-2 rounded-xl font-semibold font-['DM_Sans'] transition-all duration-200 cursor-pointer select-none outline-none focus-visible:ring-2 focus-visible:ring-[#EF4444]/50",
  {
    variants: {
      variant: {
        solid:
          'bg-[#EF4444] text-white hover:bg-red-500 active:bg-red-600',
        ghost:
          'bg-transparent text-[#EF4444] border border-[#EF4444]/40 hover:border-[#EF4444] hover:bg-[#EF4444]/5 active:bg-[#EF4444]/10',
        subtle:
          'bg-[#EF4444]/10 text-[#EF4444] hover:bg-[#EF4444]/20 active:bg-[#EF4444]/30',
      },
      size: {
        sm: 'px-4 py-2 text-xs',
        md: 'px-6 py-3 text-sm',
        lg: 'px-8 py-4 text-base',
      },
    },
    defaultVariants: {
      variant: 'solid',
      size: 'md',
    },
  }
);

interface NeonButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof neonButtonVariants> {
  children: React.ReactNode;
  glowIntensity?: 'low' | 'medium' | 'high';
}

function getGlowStyle(
  variant: 'solid' | 'ghost' | 'subtle' | null | undefined,
  intensity: 'low' | 'medium' | 'high'
) {
  if (variant === 'ghost' || variant === 'subtle') return {};
  const intensityMap = {
    low: '0 0 12px rgba(239,68,68,0.25)',
    medium: '0 0 20px rgba(239,68,68,0.4), 0 0 40px rgba(239,68,68,0.1)',
    high: '0 0 25px rgba(239,68,68,0.5), 0 0 60px rgba(239,68,68,0.2), 0 0 100px rgba(239,68,68,0.05)',
  };
  return { boxShadow: intensityMap[intensity] };
}

export function NeonButton({
  className,
  variant,
  size,
  children,
  glowIntensity = 'medium',
  disabled,
  ...props
}: NeonButtonProps) {
  return (
    <motion.button
      whileHover={!disabled ? { scale: 1.02 } : {}}
      whileTap={!disabled ? { scale: 0.97 } : {}}
      disabled={disabled}
      className={cn(
        neonButtonVariants({ variant, size }),
        disabled && 'opacity-40 cursor-not-allowed pointer-events-none',
        className
      )}
      style={!disabled ? getGlowStyle(variant, glowIntensity) : {}}
      {...(props as React.ComponentProps<typeof motion.button>)}
    >
      {children}
    </motion.button>
  );
}
