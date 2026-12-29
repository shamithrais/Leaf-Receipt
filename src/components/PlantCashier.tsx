import React from 'react';
import { motion } from 'motion/react';
import { X } from 'lucide-react';
import { TalkingLeafCharacter } from './HandIcons';

interface PlantCashierProps {
  comment: string;
  onDismiss: () => void;
  reducedMotion: boolean;
}

export function PlantCashier({ comment, onDismiss, reducedMotion }: PlantCashierProps) {
  return (
    <motion.aside
      aria-label="Cashier note"
      initial={reducedMotion ? false : { opacity: 0, x: 24 }}
      animate={{ opacity: 1, x: 0 }}
      exit={reducedMotion ? { opacity: 0 } : { opacity: 0, x: 24 }}
      transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
      className="fixed bottom-4 right-4 z-30 max-w-[300px] hidden lg:flex items-end gap-2"
    >
      <div className="bill-paper border-2 border-[var(--print)] px-3.5 py-2.5 pr-8 relative">
        <p className="font-ui text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--print)]">
          Leaf cashier
        </p>
        <p className="font-hand text-[16px] leading-snug text-[var(--ink)] mt-0.5">
          {comment}
        </p>
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss leaf cashier note"
          className="absolute top-1.5 right-1.5 w-6 h-6 flex items-center justify-center text-[var(--ink-muted)] hover:text-[var(--stamp)] cursor-pointer"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
      <TalkingLeafCharacter className="w-12 h-12 shrink-0" />
    </motion.aside>
  );
}
