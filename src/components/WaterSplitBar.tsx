import React from 'react';
import { motion } from 'motion/react';
import type { WaterSplitLitres } from '../types/receipt';
import { formatLitres } from '../utils/waterCalc';

interface WaterSplitBarProps {
  split: WaterSplitLitres;
  compact?: boolean;
  reducedMotion?: boolean;
}

/**
 * Flat, unboxed 3-segment Green / Blue / Grey water breakdown bar.
 * Colors stay strictly within our kirana ink palette:
 * - Green (rainwater): --print (#1F5C46)
 * - Blue (irrigation/pump): --ink (#27348B)
 * - Grey (pollution dilution): --stamp (#B3263A) at balanced opacity
 */
export function WaterSplitBar({
  split,
  compact = false,
  reducedMotion = false,
}: WaterSplitBarProps) {
  const hasData = split.greenPct + split.bluePct + split.greyPct > 0;
  if (!hasData) return null;

  return (
    <div className={compact ? 'mt-3' : 'mt-2'} aria-label="Water type breakdown">
      <div className="h-2.5 w-full flex border border-[var(--print)]/45 overflow-hidden bg-[#FBF1EE]">
        <motion.div
          initial={reducedMotion ? false : { scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          style={{
            width: `${split.greenPct}%`,
            backgroundColor: '#1F5C46',
            transformOrigin: 'left center',
          }}
          title={`Rainwater (Green): ${split.greenPct}%`}
        />
        <motion.div
          initial={reducedMotion ? false : { scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ duration: 0.45, delay: reducedMotion ? 0 : 0.1, ease: [0.22, 1, 0.36, 1] }}
          style={{
            width: `${split.bluePct}%`,
            backgroundColor: '#27348B',
            transformOrigin: 'left center',
          }}
          title={`Irrigation / pump (Blue): ${split.bluePct}%`}
        />
        <motion.div
          initial={reducedMotion ? false : { scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ duration: 0.45, delay: reducedMotion ? 0 : 0.18, ease: [0.22, 1, 0.36, 1] }}
          style={{
            width: `${split.greyPct}%`,
            backgroundColor: '#B3263A',
            transformOrigin: 'left center',
          }}
          title={`Pollution dilution (Grey): ${split.greyPct}%`}
        />
      </div>

      <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-ui text-[var(--ink-muted)] tabular-nums">
        <span className="inline-flex items-center gap-1">
          <span className="w-2 h-2 inline-block shrink-0" style={{ backgroundColor: '#1F5C46' }} aria-hidden="true" />
          <strong className="text-[var(--print)]">Rain</strong> {split.greenPct}%
          {!compact && ` (${formatLitres(split.green)})`}
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="w-2 h-2 inline-block shrink-0" style={{ backgroundColor: '#27348B' }} aria-hidden="true" />
          <strong className="text-[var(--ink)]">Irrigation</strong> {split.bluePct}%
          {!compact && ` (${formatLitres(split.blue)})`}
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="w-2 h-2 inline-block shrink-0" style={{ backgroundColor: '#B3263A' }} aria-hidden="true" />
          <strong className="text-[var(--stamp)]">Dilution</strong> {split.greyPct}%
          {!compact && ` (${formatLitres(split.grey)})`}
        </span>
      </div>
    </div>
  );
}
