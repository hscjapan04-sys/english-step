import React, { useRef, useState } from 'react';
import { Mic, BookOpen, ChevronLeft, ChevronRight, MoveHorizontal } from 'lucide-react';
import { SkillNode } from '../data/curriculum';
import { VoiceSpeakingCard } from './VoiceSpeakingCard';
import { NativePracticeCard } from './NativePracticeCard';
import { soundFX } from '../utils/speech';

interface NativeTrainingSliderProps {
  onEarnQuickXp: (amount: number) => void;
  onStartFullNativeSession: (node: SkillNode) => void;
}

export const NativeTrainingSlider: React.FC<NativeTrainingSliderProps> = ({
  onEarnQuickXp,
  onStartFullNativeSession,
}) => {
  const sliderRef = useRef<HTMLDivElement | null>(null);
  const [activeSlide, setActiveSlide] = useState<0 | 1>(0);

  // Mouse drag-to-slide state for desktop mouse users
  const dragStartXRef = useRef<number | null>(null);
  const dragStartScrollRef = useRef<number>(0);

  const slideToIndex = (index: 0 | 1) => {
    soundFX.playTileClick();
    setActiveSlide(index);
    const el = sliderRef.current;
    if (!el) return;
    const maxScroll = el.scrollWidth - el.clientWidth;
    el.scrollTo({
      left: index === 0 ? 0 : maxScroll,
      behavior: 'smooth',
    });
  };

  const handleScroll = () => {
    const el = sliderRef.current;
    if (!el) return;
    const maxScroll = el.scrollWidth - el.clientWidth;
    if (maxScroll <= 0) return;
    const ratio = el.scrollLeft / maxScroll;
    const nextSlide: 0 | 1 = ratio >= 0.45 ? 1 : 0;
    if (nextSlide !== activeSlide) {
      setActiveSlide(nextSlide);
    }
  };

  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement;
    if (target.closest('button, a, input, textarea, [role="button"]')) {
      return;
    }
    const el = sliderRef.current;
    if (!el) return;
    dragStartXRef.current = e.clientX;
    dragStartScrollRef.current = el.scrollLeft;
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (dragStartXRef.current === null || !sliderRef.current) return;
    const deltaX = dragStartXRef.current - e.clientX;
    sliderRef.current.scrollLeft = dragStartScrollRef.current + deltaX;
  };

  const handleMouseUpOrLeave = (e: React.MouseEvent<HTMLDivElement>) => {
    if (dragStartXRef.current === null) return;
    const deltaX = dragStartXRef.current - e.clientX;
    dragStartXRef.current = null;

    if (deltaX > 45) {
      slideToIndex(1);
    } else if (deltaX < -45) {
      slideToIndex(0);
    }
  };

  return (
    <div className="space-y-3">
      {/* Top Horizontal Slide Bar & Indicator */}
      <div className="bg-white rounded-2xl border border-[#E6E1D6] p-2.5 space-y-2 shadow-2xs">
        <div className="flex items-center justify-between px-1 text-[11px] font-bold text-[#5C6672]">
          <span className="flex items-center gap-1.5">
            <MoveHorizontal className="w-3.5 h-3.5 text-[#16A34A]" />
            <span>左右にスライドして切替（左：音声発音 ／ 右：ネイティブ練習）</span>
          </span>
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => slideToIndex(0)}
              disabled={activeSlide === 0}
              aria-label="左の音声発音へスライド"
              className="p-1 rounded-lg border border-[#E6E1D6] bg-[#FBF9F5] text-[#1E242B] hover:bg-[#F3EFE6] disabled:opacity-35 cursor-pointer"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
            <span className="font-mono text-[11px] font-extrabold px-1 text-[#1E242B]">
              {activeSlide + 1}/2
            </span>
            <button
              type="button"
              onClick={() => slideToIndex(1)}
              disabled={activeSlide === 1}
              aria-label="右のネイティブ練習へスライド"
              className="p-1 rounded-lg border border-[#E6E1D6] bg-[#FBF9F5] text-[#1E242B] hover:bg-[#F3EFE6] disabled:opacity-35 cursor-pointer"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-[#F3EFE6] border border-[#E6E1D6]">
          <button
            type="button"
            onClick={() => slideToIndex(0)}
            className={`py-2 px-2.5 rounded-lg text-xs font-extrabold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
              activeSlide === 0
                ? 'bg-[#0284C7] text-white shadow-xs'
                : 'text-[#5C6672] hover:text-[#1E242B]'
            }`}
          >
            <Mic className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">音声発音（AI採点）</span>
          </button>

          <button
            type="button"
            onClick={() => slideToIndex(1)}
            className={`py-2 px-2.5 rounded-lg text-xs font-extrabold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
              activeSlide === 1
                ? 'bg-[#16A34A] text-white shadow-xs'
                : 'text-[#5C6672] hover:text-[#1E242B]'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">ネイティブ単語・表現練習</span>
          </button>
        </div>
      </div>

      {/* Horizontal Scroll-Snap Slider: Left = Voice Pronunciation, Right = Native Vocabulary & Expression Practice */}
      <div
        ref={sliderRef}
        onScroll={handleScroll}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUpOrLeave}
        onMouseLeave={handleMouseUpOrLeave}
        className="flex items-stretch gap-3.5 overflow-x-auto snap-x snap-mandatory scroll-smooth pb-2 select-none"
      >
        {/* Slide 1 (Left): Voice Pronunciation AI Scoring Card */}
        <div
          onClick={() => {
            if (activeSlide !== 0) slideToIndex(0);
          }}
          className={`w-[90%] shrink-0 snap-start transition-opacity duration-200 ${
            activeSlide === 0 ? 'opacity-100' : 'opacity-80 cursor-pointer'
          }`}
        >
          <VoiceSpeakingCard
            onEarnQuickXp={onEarnQuickXp}
            onStartFullNativeSession={onStartFullNativeSession}
            onSlideToNativePractice={() => slideToIndex(1)}
          />
        </div>

        {/* Slide 2 (Right of Voice Pronunciation): Native Vocabulary & Expression Practice Card */}
        <div
          onClick={() => {
            if (activeSlide !== 1) slideToIndex(1);
          }}
          className={`w-[90%] shrink-0 snap-end transition-opacity duration-200 ${
            activeSlide === 1 ? 'opacity-100' : 'opacity-80 cursor-pointer'
          }`}
        >
          <NativePracticeCard
            onEarnQuickXp={onEarnQuickXp}
            onStartFullNativeSession={onStartFullNativeSession}
            onSlideToVoice={() => slideToIndex(0)}
          />
        </div>
      </div>
    </div>
  );
};
