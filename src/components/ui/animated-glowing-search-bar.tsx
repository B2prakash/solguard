'use client';
import { cn } from '@/lib/utils';
import { Search, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import React, { useState, useRef } from 'react';

interface AnimatedGlowingSearchBarProps {
  value: string;
  onChange: (value: string) => void;
  onSearch: () => void;
  placeholder?: string;
  className?: string;
  isLoading?: boolean;
}

export function AnimatedGlowingSearchBar({
  value,
  onChange,
  onSearch,
  placeholder = 'Paste Solana token or wallet address...',
  className,
  isLoading = false,
}: AnimatedGlowingSearchBarProps) {
  const [focused, setFocused] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && value.trim()) onSearch();
    if (e.key === 'Escape') {
      onChange('');
      inputRef.current?.blur();
    }
  };

  const handleClear = () => {
    onChange('');
    inputRef.current?.focus();
  };

  return (
    <div className={cn('relative w-full', className)}>
      {/* Outer animated glow ring */}
      <motion.div
        className="absolute -inset-[2px] rounded-2xl pointer-events-none"
        animate={{
          opacity: focused ? 1 : 0.4,
        }}
        transition={{ duration: 0.3 }}
        style={{
          background: focused
            ? 'linear-gradient(135deg, rgba(239,68,68,0.6) 0%, rgba(239,68,68,0.1) 50%, rgba(239,68,68,0.4) 100%)'
            : 'linear-gradient(135deg, rgba(239,68,68,0.2) 0%, transparent 50%, rgba(239,68,68,0.15) 100%)',
          borderRadius: '1rem',
          filter: focused ? 'blur(1px)' : 'blur(0px)',
        }}
      />

      {/* Spread glow */}
      <motion.div
        className="absolute inset-0 rounded-2xl pointer-events-none"
        animate={{
          boxShadow: focused
            ? '0 0 30px 6px rgba(239,68,68,0.25), 0 0 80px 16px rgba(239,68,68,0.08)'
            : '0 0 10px 2px rgba(239,68,68,0.08)',
        }}
        transition={{ duration: 0.4, ease: 'easeOut' }}
      />

      {/* Main input container */}
      <div
        className={cn(
          'relative flex items-center gap-3 rounded-2xl px-4 py-1 transition-colors duration-300',
          'border',
          focused
            ? 'bg-[#0E1420] border-[#EF4444]/40'
            : 'bg-[#0E1420] border-white/8'
        )}
        style={{ borderColor: focused ? 'rgba(239,68,68,0.4)' : 'rgba(255,255,255,0.08)' }}
      >
        {/* Search icon with pulse */}
        <motion.div
          animate={{
            color: focused ? '#EF4444' : 'rgba(240,237,232,0.3)',
            scale: focused ? 1.1 : 1,
          }}
          transition={{ duration: 0.2 }}
          className="shrink-0"
        >
          <Search size={20} />
        </motion.div>

        {/* Input */}
        <input
          ref={inputRef}
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={handleKeyDown}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          placeholder={placeholder}
          className="flex-1 bg-transparent py-4 text-[#F0EDE8] placeholder-white/25 outline-none text-sm font-['DM_Sans'] min-w-0"
          spellCheck={false}
          autoComplete="off"
          autoCorrect="off"
        />

        {/* Clear button */}
        <AnimatePresence>
          {value && !isLoading && (
            <motion.button
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              transition={{ duration: 0.15 }}
              onClick={handleClear}
              className="shrink-0 text-white/30 hover:text-white/60 transition-colors p-1 rounded"
              type="button"
            >
              <X size={16} />
            </motion.button>
          )}
        </AnimatePresence>

        {/* Analyze button */}
        <motion.button
          onClick={onSearch}
          disabled={!value.trim() || isLoading}
          whileHover={{ scale: value.trim() ? 1.03 : 1 }}
          whileTap={{ scale: value.trim() ? 0.97 : 1 }}
          className={cn(
            'shrink-0 flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold font-["DM_Sans"] transition-all duration-200',
            value.trim() && !isLoading
              ? 'bg-[#EF4444] text-white cursor-pointer'
              : 'bg-white/5 text-white/30 cursor-not-allowed'
          )}
          style={{
            boxShadow:
              value.trim() && !isLoading
                ? '0 0 20px rgba(239,68,68,0.4), 0 0 40px rgba(239,68,68,0.1)'
                : 'none',
          }}
          type="button"
        >
          {isLoading ? (
            <motion.span
              animate={{ rotate: 360 }}
              transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
              className="inline-block w-4 h-4 border-2 border-white/30 border-t-white rounded-full"
            />
          ) : (
            'Analyze'
          )}
        </motion.button>
      </div>

      {/* Bottom accent line */}
      <motion.div
        className="absolute bottom-0 left-1/2 -translate-x-1/2 h-[1px] rounded-full"
        animate={{
          width: focused ? '80%' : '0%',
          opacity: focused ? 1 : 0,
        }}
        transition={{ duration: 0.4, ease: 'easeOut' }}
        style={{
          background: 'linear-gradient(90deg, transparent, #EF4444, transparent)',
        }}
      />
    </div>
  );
}
