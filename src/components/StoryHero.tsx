import React, { useEffect, useRef } from 'react';
import type { IngredientItem } from '../types/receipt';
import {
  HERO_MEAL_ITEMS,
  HERO_PRESET_MEAL,
  HERO_STORY_DATA,
} from '../utils/heroStoryData';
import {
  type LeafReceiptSceneController,
  mountLeafReceiptScene,
} from '../utils/leafReceiptScene';

interface StoryHeroProps {
  onSkipToMyMeal: () => void;
  onOpenStoryMeal: (title: string, items: IngredientItem[]) => void;
  onStartManual: () => void;
  onSceneReady?: () => void;
  reducedMotion: boolean;
}

const { rows, totalLitres, isPartial, uncountedNames, captions } = HERO_STORY_DATA;

export function StoryHero({
  onSkipToMyMeal,
  onOpenStoryMeal,
  onStartManual,
  onSceneReady,
  reducedMotion,
}: StoryHeroProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const captionRefs = useRef<Array<HTMLDivElement | null>>([]);
  const billRef = useRef<HTMLDivElement>(null);
  const rowRefs = useRef<Array<HTMLDivElement | null>>([]);
  const totalRef = useRef<HTMLDivElement>(null);
  const stampRef = useRef<HTMLSpanElement>(null);
  const actionsRef = useRef<HTMLDivElement>(null);
  const playBtnRef = useRef<HTMLButtonElement>(null);
  const skipBtnRef = useRef<HTMLButtonElement>(null);
  const skipMealBtnRef = useRef<HTMLSpanElement>(null);
  const controllerRef = useRef<LeafReceiptSceneController | null>(null);
  const onSceneReadyRef = useRef(onSceneReady);
  onSceneReadyRef.current = onSceneReady;

  useEffect(() => {
    if (
      !canvasRef.current ||
      !trackRef.current ||
      !stageRef.current
    ) {
      return;
    }

    const controller = mountLeafReceiptScene(
      {
        canvas: canvasRef.current,
        track: trackRef.current,
        stage: stageRef.current,
        captions: captionRefs.current,
        bill: billRef.current,
        rows: rowRefs.current,
        total: totalRef.current,
        stamp: stampRef.current,
        actions: actionsRef.current,
        playBtn: playBtnRef.current,
        skipBtn: skipBtnRef.current,
        skipMealBtn: skipMealBtnRef.current,
      },
      reducedMotion,
      () => onSceneReadyRef.current?.(),
    );
    controllerRef.current = controller;

    return () => {
      controller.dispose();
      controllerRef.current = null;
    };
  }, [reducedMotion]);

  const uncountedLabel =
    uncountedNames.length > 0
      ? `${uncountedNames.join(', ')} not counted, so this is partial.`
      : 'Calculated directly from your app database.';

  return (
    <section
      aria-label="Leaf Receipt: from plate to field to bill"
      className="w-full relative bg-[#b8946a]"
    >
      <div ref={trackRef} className="relative w-full h-[1200vh]">
        <div
          ref={stageRef}
          data-progress="0.000"
          className="sticky top-0 w-full h-[100svh] overflow-hidden"
        >
          <canvas
            ref={canvasRef}
            role="img"
            aria-label="A breakfast on a banana leaf turns into crop fields and then a bill"
            className="absolute inset-0 w-full h-full block"
          />

          {/* Scene captions */}
          <div
            ref={(el) => {
              captionRefs.current[0] = el;
            }}
            style={{ opacity: 0, textShadow: '0 2px 12px rgba(0,0,0,0.65)' }}
            className="absolute left-[6vw] right-[6vw] top-[10%] sm:top-[11%] text-center pointer-events-none z-10 text-[#fff8e6]"
          >
            <h1 className="font-display font-normal text-[clamp(34px,6vw,76px)] leading-[1.08] m-0">
              Your breakfast was once alive.
            </h1>
            <p className="font-hand font-bold text-[clamp(19px,2.4vw,28px)] mt-1.5 mb-0">
              Scroll, and follow it home.
            </p>
          </div>

          <div
            ref={(el) => {
              captionRefs.current[1] = el;
            }}
            style={{ opacity: 0, textShadow: '0 2px 12px rgba(0,0,0,0.65)' }}
            className="absolute left-[6vw] right-[6vw] top-[6%] text-center pointer-events-none z-10 text-[#fff8e6]"
          >
            <h2 className="font-display font-normal text-[clamp(34px,6vw,76px)] leading-[1.08] m-0">
              One grain. One seed.
            </h2>
            <p className="font-hand font-bold text-[clamp(19px,2.4vw,28px)] mt-1.5 mb-0">
              Wrapped in gold, it could have grown a whole new plant.
            </p>
          </div>

          <div
            ref={(el) => {
              captionRefs.current[2] = el;
            }}
            style={{ opacity: 0, textShadow: '0 2px 12px rgba(0,0,0,0.65)' }}
            className="absolute left-[6vw] right-[6vw] top-[6%] text-center pointer-events-none z-10 text-[#fff8e6]"
          >
            <h2 className="font-display font-normal text-[clamp(34px,6vw,76px)] leading-[1.08] m-0">
              Rice, the wader
            </h2>
            <p className="font-hand font-bold text-[clamp(19px,2.4vw,28px)] mt-1.5 mb-0">
              <i>Oryza sativa</i>, a grass that happily stands with wet feet.
            </p>
            <p className="font-hand font-bold text-[clamp(19px,2.4vw,28px)] mt-1 mb-0 tabular-nums">
              {captions.rice.grams} g in your dosa · {captions.rice.litres} L
            </p>
          </div>

          <div
            ref={(el) => {
              captionRefs.current[3] = el;
            }}
            style={{ opacity: 0, textShadow: '0 2px 12px rgba(0,0,0,0.65)' }}
            className="absolute left-[6vw] right-[6vw] top-[6%] text-center pointer-events-none z-10 text-[#fff8e6]"
          >
            <h2 className="font-display font-normal text-[clamp(34px,6vw,76px)] leading-[1.08] m-0">
              Black gram, the soil’s friend
            </h2>
            <p className="font-hand font-bold text-[clamp(19px,2.4vw,28px)] mt-1.5 mb-0">
              <i>Vigna mungo</i>. Bacteria in its roots put nitrogen back in the ground.
            </p>
            <p className="font-hand font-bold text-[clamp(19px,2.4vw,28px)] mt-1 mb-0 tabular-nums">
              {captions.blackGram.grams} g of urad dal · {captions.blackGram.litres} L
            </p>
          </div>

          <div
            ref={(el) => {
              captionRefs.current[4] = el;
            }}
            style={{ opacity: 0, textShadow: '0 2px 12px rgba(0,0,0,0.65)' }}
            className="absolute left-[6vw] right-[6vw] top-[6%] text-center pointer-events-none z-10 text-[#fff8e6]"
          >
            <h2 className="font-display font-normal text-[clamp(34px,6vw,76px)] leading-[1.08] m-0">
              Onion, the hoarder
            </h2>
            <p className="font-hand font-bold text-[clamp(19px,2.4vw,28px)] mt-1.5 mb-0">
              <i>Allium cepa</i>. Every layer is a leaf base, packed with saved food.
            </p>
            <p className="font-hand font-bold text-[clamp(19px,2.4vw,28px)] mt-1 mb-0 tabular-nums">
              {captions.onion.grams} g in the masala · {captions.onion.litres} L
            </p>
          </div>

          <div
            ref={(el) => {
              captionRefs.current[5] = el;
            }}
            style={{ opacity: 0, textShadow: '0 2px 12px rgba(0,0,0,0.65)' }}
            className="absolute left-[6vw] right-[6vw] top-[6%] text-center pointer-events-none z-10 text-[#fff8e6]"
          >
            <h2 className="font-display font-normal text-[clamp(34px,6vw,76px)] leading-[1.08] m-0">
              Coconut, the sailor
            </h2>
            <p className="font-hand font-bold text-[clamp(19px,2.4vw,28px)] mt-1.5 mb-0">
              <i>Cocos nucifera</i>. Its fruit can float across the sea and still sprout.
            </p>
            <p className="font-hand font-bold text-[clamp(19px,2.4vw,28px)] mt-1 mb-0 tabular-nums">
              {captions.coconut.grams} g in the chutney · {captions.coconut.litres} L
            </p>
          </div>

          {/* Real Leaf Receipt handwritten bill revealed by the 14,000-particle swarm */}
          <div
            ref={billRef}
            style={{ opacity: 0, pointerEvents: 'none' }}
            className="absolute inset-0 flex flex-col justify-center w-[min(560px,88vw)] mx-auto z-10 text-[#27348b]"
          >
            <div className="inline-flex items-center justify-center gap-2 mx-auto">
              <img
                src="/assets/aistudio/leaf-receipt-logo-transparent_d1bbe3fd.png"
                alt=""
                width={38}
                height={38}
                className="w-8 h-8 sm:w-10 sm:h-10 object-contain shrink-0"
              />
              <h2 className="font-display font-normal text-[clamp(30px,5vh,46px)] text-[#1f5c46] m-0 text-center">
                Leaf Receipt
              </h2>
            </div>

            <div className="mt-1">
              {rows.map((row, idx) => (
                <div
                  key={row.key}
                  ref={(el) => {
                    rowRefs.current[idx] = el;
                  }}
                  style={{ borderBottom: '1px solid rgba(31,92,70,0.4)' }}
                  className="flex justify-between items-baseline font-hand text-[clamp(15px,2.7vh,22px)] leading-[1.9] h-[4.6vh] min-h-[30px] tabular-nums"
                >
                  <span>
                    {row.name}, {row.grams} g
                  </span>
                  <b>{row.formattedLitres} L</b>
                </div>
              ))}
            </div>

            <div
              ref={totalRef}
              style={{ opacity: 0 }}
              className="flex justify-between items-center font-hand font-bold text-[clamp(24px,4.5vh,40px)] mt-[1.5vh] tabular-nums"
            >
              <span>Total about {totalLitres.toLocaleString('en-US')} L</span>
              <span
                ref={stampRef}
                className="font-ui font-semibold text-[15px] text-[#b3263a] border-[3px] border-dashed border-[#b3263a] px-2.5 py-1 tracking-wide"
              >
                BREAKFAST
              </span>
            </div>

            <small className="text-[13px] text-center mt-2 text-[#27348b]/90 font-ui">
              {isPartial ? uncountedLabel : 'Calculated from Water Footprint Network data.'}
            </small>

            {/* Seamless actions linking straight into the full interactive Leaf Receipt app */}
            <div
              ref={actionsRef}
              style={{ opacity: 0, pointerEvents: 'none' }}
              className="mt-4 flex flex-wrap items-center justify-center gap-x-6 gap-y-2"
            >
              <button
                type="button"
                onClick={() => onOpenStoryMeal(HERO_PRESET_MEAL.dishTitle, HERO_MEAL_ITEMS)}
                className="font-ui text-sm sm:text-[15px] font-semibold text-[#1f5c46] border-b-2 border-[#1f5c46] pb-0.5 hover:opacity-75 transition-opacity cursor-pointer"
              >
                Open full bill &amp; edit
              </button>
              <button
                type="button"
                onClick={onSkipToMyMeal}
                className="font-ui text-sm sm:text-[15px] font-semibold text-[#27348b] border-b-2 border-[#27348b] pb-0.5 hover:opacity-75 transition-opacity cursor-pointer"
              >
                Enter my own meal
              </button>
              <button
                type="button"
                onClick={onStartManual}
                className="font-ui text-sm sm:text-[15px] font-semibold text-[#2e2012] border-b-2 border-[#2e2012]/60 pb-0.5 hover:opacity-75 transition-opacity cursor-pointer"
              >
                Pick manually
              </button>
            </div>
          </div>

          {/* Quiet top-right escape kept invisible because top nav Bill pad covers it cleanly */}
          <span ref={skipMealBtnRef} className="hidden" aria-hidden="true" />

          {/* User's exact bottom controls */}
          <button
            ref={playBtnRef}
            type="button"
            onClick={() => controllerRef.current?.togglePlay()}
            style={{ color: '#fff8e6' }}
            className="absolute bottom-[14px] left-[20px] z-20 bg-transparent border-0 border-b-2 border-current font-ui font-semibold text-[16px] py-2 px-0.5 cursor-pointer hover:opacity-80 transition-opacity"
          >
            Play the story
          </button>

          <button
            ref={skipBtnRef}
            type="button"
            onClick={() => controllerRef.current?.skipToBill()}
            style={{ color: '#fff8e6' }}
            className="absolute bottom-[14px] right-[20px] z-20 bg-transparent border-0 border-b-2 border-current font-ui font-semibold text-[16px] py-2 px-0.5 cursor-pointer hover:opacity-80 transition-opacity"
          >
            Skip to the bill
          </button>
        </div>
      </div>
    </section>
  );
}
