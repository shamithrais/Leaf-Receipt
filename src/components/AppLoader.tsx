import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';

const LOGO_SRC = '/assets/aistudio/leaf-receipt-logo-transparent_d1bbe3fd.png';

interface AppLoaderProps {
  isReady: boolean;
  reducedMotion: boolean;
  onComplete: () => void;
}

/**
 * Minimalistic kirana-slip loader built directly from the user's transparent
 * Leaf Receipt PNG. Tracks actual startup milestones (logo decode, fonts,
 * and first rendered 3D WebGL frame) alongside a smooth ink progress line,
 * plays the layered receipt-to-sprout reveal, holds gently with a subtle
 * leaf breeze if the scene is still compiling, and lifts away along a
 * serrated pink tear edge.
 */
export function AppLoader({ isReady, reducedMotion, onComplete }: AppLoaderProps) {
  const [logoLoaded, setLogoLoaded] = useState(false);
  const [fontsLoaded, setFontsLoaded] = useState(false);
  const [minTimeDone, setMinTimeDone] = useState(false);
  const [timedOut, setTimedOut] = useState(false);
  const [exiting, setExiting] = useState(false);
  const [displayProgress, setDisplayProgress] = useState(0);

  // Track real logo image decode
  useEffect(() => {
    const img = new Image();
    img.src = LOGO_SRC;
    if (img.complete) {
      setLogoLoaded(true);
      return;
    }
    const done = () => setLogoLoaded(true);
    img.addEventListener('load', done);
    img.addEventListener('error', done);
    return () => {
      img.removeEventListener('load', done);
      img.removeEventListener('error', done);
    };
  }, []);

  // Track real webfont readiness (Rozha One / Kalam / Hind)
  useEffect(() => {
    if (typeof document === 'undefined' || !('fonts' in document)) {
      setFontsLoaded(true);
      return;
    }
    let cancelled = false;
    document.fonts.ready.then(() => {
      if (!cancelled) setFontsLoaded(true);
    });
    const fallback = window.setTimeout(() => {
      if (!cancelled) setFontsLoaded(true);
    }, 1200);
    return () => {
      cancelled = true;
      window.clearTimeout(fallback);
    };
  }, []);

  // Minimum time so the logo print + loading progress reads clearly even on cached reloads
  useEffect(() => {
    const minMs = reducedMotion ? 500 : 1850;
    const minTimer = window.setTimeout(() => setMinTimeDone(true), minMs);
    // Safety cap so the curtain can never hang on slow GPUs or offline tabs
    const safetyTimer = window.setTimeout(() => setTimedOut(true), reducedMotion ? 1800 : 5000);
    return () => {
      window.clearTimeout(minTimer);
      window.clearTimeout(safetyTimer);
    };
  }, [reducedMotion]);

  // Real milestone ceiling (0..100): stays below 100% until logo, fonts, and 3D hero are truly ready
  const realReady = (logoLoaded && fontsLoaded && isReady) || timedOut;
  const targetProgress = realReady
    ? minTimeDone || timedOut
      ? 100
      : 92
    : (logoLoaded ? 26 : 10) + (fontsLoaded ? 26 : 6) + (isReady ? 36 : 18);

  // Smooth, even progress climb that pauses cleanly at real milestones instead of jumping 0 -> 100
  useEffect(() => {
    if (reducedMotion) {
      setDisplayProgress(targetProgress);
      return;
    }
    const id = window.setInterval(() => {
      setDisplayProgress((prev) => {
        if (prev >= targetProgress) return prev;
        // Max ~2.8% per 32ms tick so cached reloads visibly load smoothly (~1.2s–1.8s)
        const step = Math.min(2.8, Math.max(0.8, (targetProgress - prev) * 0.14));
        return Math.min(targetProgress, prev + step);
      });
    }, 32);
    return () => window.clearInterval(id);
  }, [targetProgress, reducedMotion]);

  const barFull = displayProgress >= 99.5;
  const allReady = (realReady && minTimeDone && barFull) || (timedOut && barFull);

  // Hold one crisp beat at 100% ("Ready.") with a completely full bar before tearing away
  useEffect(() => {
    if (!allReady || exiting) return;
    const beat = window.setTimeout(() => setExiting(true), reducedMotion ? 120 : 280);
    return () => window.clearTimeout(beat);
  }, [allReady, exiting, reducedMotion]);

  useEffect(() => {
    if (!exiting) return;
    const exitMs = reducedMotion ? 320 : 760;
    const doneTimer = window.setTimeout(() => onComplete(), exitMs);
    return () => window.clearTimeout(doneTimer);
  }, [exiting, reducedMotion, onComplete]);

  const shownPercent = Math.round(displayProgress);
  const stageLabel = barFull && realReady
    ? 'Ready.'
    : !isReady && minTimeDone
      ? 'Setting the breakfast…'
      : shownPercent < 36
        ? 'Unrolling the leaf…'
        : 'Preparing your plate…';

  // Crisp repeating sawtooth edge matching the logo teeth (with 2px solid top band so zero seam shows)
  const sawtoothPath = 'M0,0 L36,0 L36,2 L18,18 L0,2 Z';

  return (
    <motion.div
      role="status"
      aria-live="polite"
      aria-label="Loading Leaf Receipt"
      initial={false}
      animate={
        exiting
          ? reducedMotion
            ? { opacity: 0 }
            : { y: '-108%' }
          : { opacity: 1, y: '0%' }
      }
      transition={
        reducedMotion
          ? { duration: 0.28, ease: 'easeOut' }
          : { duration: 0.72, ease: [0.65, 0, 0.22, 1] }
      }
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#F6DCD6] select-none ${
        exiting ? 'pointer-events-none' : 'pointer-events-auto'
      }`}
    >
      {/* Subtle full-width bill-pad edge rule near top */}
      {!reducedMotion && (
        <motion.div
          aria-hidden="true"
          initial={{ scaleX: 0, opacity: 0 }}
          animate={{ scaleX: 1, opacity: 0.16 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="absolute top-12 left-[8vw] right-[8vw] h-px bg-[#1F5C46] origin-center"
        />
      )}

      {/* Center lockup: layered real PNG choreography */}
      <div className="flex flex-col items-center -mt-4">
        <motion.div
          animate={
            !reducedMotion && minTimeDone && !allReady
              ? { rotate: [0, -1.6, 1.4, 0] }
              : { rotate: 0 }
          }
          transition={
            !reducedMotion && minTimeDone && !allReady
              ? { duration: 2.2, repeat: Infinity, ease: 'easeInOut' }
              : { duration: 0.3 }
          }
          style={{ transformOrigin: '50% 60%' }}
          className="relative w-[144px] h-[144px] sm:w-[172px] sm:h-[172px]"
        >
          {reducedMotion ? (
            <img
              src={LOGO_SRC}
              alt="Leaf Receipt"
              width={172}
              height={172}
              className="w-full h-full object-contain"
              draggable={false}
            />
          ) : (
            <>
              {/* Printer perforation hairline at exact top of receipt body (47.66%) */}
              <motion.div
                aria-hidden="true"
                initial={{ scaleX: 0, opacity: 0 }}
                animate={{
                  scaleX: [0, 1, 1],
                  opacity: [0, 0.45, 0],
                }}
                transition={{
                  duration: 0.92,
                  times: [0, 0.28, 1],
                  ease: [0.22, 1, 0.36, 1],
                }}
                style={{ top: '47.66%' }}
                className="absolute left-[22%] right-[22%] h-px border-t border-dashed border-[#1F5C46] origin-center pointer-events-none"
              />

              {/* Layer 1: Serrated receipt body prints downward from perforation */}
              <motion.div
                aria-hidden="true"
                initial={{ clipPath: 'inset(47.66% 0% 52.34% 0%)' }}
                animate={{ clipPath: 'inset(47.66% 0% 0% 0%)' }}
                transition={{
                  duration: 0.52,
                  delay: 0.1,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="absolute inset-0"
              >
                <img
                  src={LOGO_SRC}
                  alt=""
                  width={172}
                  height={172}
                  className="w-full h-full object-contain"
                  draggable={false}
                />

                {/* Exact green ink masks that retract left-to-right to cut out the 3 lines */}
                <motion.div
                  aria-hidden="true"
                  initial={{ scaleX: 1 }}
                  animate={{ scaleX: 0 }}
                  transition={{
                    duration: 0.28,
                    delay: 0.42,
                    ease: [0.32, 0, 0.18, 1],
                  }}
                  style={{
                    top: '55.9%',
                    height: '3.8%',
                    left: '36.3%',
                    width: '27.3%',
                    transformOrigin: 'right center',
                  }}
                  className="absolute bg-[#1F5C46] rounded-full pointer-events-none"
                />
                <motion.div
                  aria-hidden="true"
                  initial={{ scaleX: 1 }}
                  animate={{ scaleX: 0 }}
                  transition={{
                    duration: 0.28,
                    delay: 0.52,
                    ease: [0.32, 0, 0.18, 1],
                  }}
                  style={{
                    top: '64.9%',
                    height: '3.8%',
                    left: '36.3%',
                    width: '27.3%',
                    transformOrigin: 'right center',
                  }}
                  className="absolute bg-[#1F5C46] rounded-full pointer-events-none"
                />
                <motion.div
                  aria-hidden="true"
                  initial={{ scaleX: 1 }}
                  animate={{ scaleX: 0 }}
                  transition={{
                    duration: 0.24,
                    delay: 0.62,
                    ease: [0.32, 0, 0.18, 1],
                  }}
                  style={{
                    top: '73.9%',
                    height: '3.8%',
                    left: '48.0%',
                    width: '15.6%',
                    transformOrigin: 'right center',
                  }}
                  className="absolute bg-[#1F5C46] rounded-full pointer-events-none"
                />
              </motion.div>

              {/* Layer 2: Sprout stem grows straight upward from the top of the receipt */}
              <motion.img
                src={LOGO_SRC}
                alt=""
                width={172}
                height={172}
                draggable={false}
                initial={{ scaleY: 0, opacity: 0 }}
                animate={{ scaleY: 1, opacity: 1 }}
                transition={{
                  duration: 0.34,
                  delay: 0.58,
                  ease: [0.22, 1, 0.36, 1],
                }}
                style={{
                  clipPath: 'inset(37.5% 48.55% 52.1% 48.55%)',
                  transformOrigin: '50% 47.66%',
                }}
                className="absolute inset-0 w-full h-full object-contain pointer-events-none"
              />

              {/* Layer 3: Left leaf unfurls organically */}
              <motion.img
                src={LOGO_SRC}
                alt=""
                width={172}
                height={172}
                draggable={false}
                initial={{ rotate: 28, scale: 0.08, opacity: 0 }}
                animate={{ rotate: 0, scale: 1, opacity: 1 }}
                transition={{
                  duration: 0.46,
                  delay: 0.78,
                  ease: [0.16, 1, 0.3, 1],
                }}
                style={{
                  clipPath: 'inset(0% 51.2% 57% 0%)',
                  transformOrigin: '48.7% 40.3%',
                }}
                className="absolute inset-0 w-full h-full object-contain pointer-events-none"
              />

              {/* Layer 4: Right leaf unfurls slightly after left leaf */}
              <motion.img
                src={LOGO_SRC}
                alt="Leaf Receipt"
                width={172}
                height={172}
                draggable={false}
                initial={{ rotate: -26, scale: 0.08, opacity: 0 }}
                animate={{ rotate: 0, scale: 1, opacity: 1 }}
                transition={{
                  duration: 0.48,
                  delay: 0.88,
                  ease: [0.16, 1, 0.3, 1],
                }}
                style={{
                  clipPath: 'inset(0% 0% 61.4% 51.2%)',
                  transformOrigin: '51.4% 38.0%',
                }}
                className="absolute inset-0 w-full h-full object-contain pointer-events-none"
              />
            </>
          )}
        </motion.div>

        {/* Minimal wordmark lockup */}
        <motion.p
          initial={reducedMotion ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: 0.42,
            delay: reducedMotion ? 0 : 0.94,
            ease: [0.22, 1, 0.36, 1],
          }}
          className="font-display text-[32px] sm:text-[38px] leading-none text-[#1F5C46] tracking-normal mt-1"
        >
          Leaf Receipt
        </motion.p>

        {/* Real ruled-ink progress line (always matches exact displayed percentage) */}
        <motion.div
          aria-hidden="true"
          initial={reducedMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.3, delay: reducedMotion ? 0 : 0.25 }}
          className="relative w-36 sm:w-44 h-[2px] bg-[#27348B]/18 mt-4 overflow-hidden"
        >
          <div
            style={{
              width: `${Math.max(0, Math.min(100, displayProgress))}%`,
            }}
            className="h-full bg-[#1F5C46]"
          />
          {/* Subtle moving ink glint while still loading */}
          {!reducedMotion && !(barFull && realReady) && (
            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: '260%' }}
              transition={{ duration: 1.2, repeat: Infinity, ease: 'easeInOut' }}
              className="absolute top-0 bottom-0 w-1/3 bg-[#F6DCD6]/55 pointer-events-none"
            />
          )}
        </motion.div>

        {/* Quiet stage readout + percentage aligned like a kirana bill slip */}
        <motion.div
          initial={reducedMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.3, delay: reducedMotion ? 0 : 0.3 }}
          className="w-36 sm:w-44 mt-2 flex items-baseline justify-between gap-2 text-[#27348B]/75"
        >
          <span className="font-hand text-[14px] leading-none truncate">
            {stageLabel}
          </span>
          <span className="font-ui text-[11px] font-semibold tabular-nums shrink-0">
            {shownPercent}%
          </span>
        </motion.div>
      </div>

      {/* Serrated bottom bill-sheet edge hanging cleanly below the viewport sheet */}
      {!reducedMotion && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-0 right-0 h-[18px] overflow-hidden"
          style={{
            top: 'calc(100% - 2px)',
            backgroundImage: `url("data:image/svg+xml,${encodeURIComponent(
              `<svg xmlns='http://www.w3.org/2000/svg' width='36' height='18' viewBox='0 0 36 18'><path d='${sawtoothPath}' fill='#F6DCD6'/></svg>`,
            )}")`,
            backgroundRepeat: 'repeat-x',
            backgroundSize: '36px 18px',
            filter: 'drop-shadow(0 6px 10px rgba(46,32,18,0.22))',
          }}
        />
      )}
    </motion.div>
  );
}
