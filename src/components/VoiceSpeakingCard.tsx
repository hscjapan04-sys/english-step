import React, { useEffect, useState, useMemo } from 'react';
import {
  Volume2,
  ArrowRight,
  ArrowLeft,
  Mic,
  ListChecks,
  ChevronRight,
} from 'lucide-react';
import { SkillNode } from '../data/curriculum';
import {
  NATIVE_PROBLEM_UNITS,
  NativeProblemUnit,
  NativeSubQuestion,
  convertNativeUnitToSkillNode,
} from '../data/nativePronunciationCourses';
import { PronunciationScorer } from './PronunciationScorer';
import { speakEnglish, preloadEnglishAudio, soundFX } from '../utils/speech';

interface VoiceSpeakingCardProps {
  onEarnQuickXp: (amount: number) => void;
  onStartFullNativeSession: (node: SkillNode) => void;
  onSlideToNativePractice?: () => void;
}

export const VoiceSpeakingCard: React.FC<VoiceSpeakingCardProps> = ({
  onEarnQuickXp,
  onStartFullNativeSession,
  onSlideToNativePractice,
}) => {
  const [selectedUnitId, setSelectedUnitId] = useState<string>(
    NATIVE_PROBLEM_UNITS[0].id
  );
  const [subQuestionIdx, setSubQuestionIdx] = useState<number>(0);
  const [speakingClearedIds, setSpeakingClearedIds] = useState<string[]>([]);
  const [bestScores, setBestScores] = useState<Record<string, number>>({});
  const [showMeaningDetails, setShowMeaningDetails] = useState<boolean>(false);

  const currentUnit: NativeProblemUnit = useMemo(
    () =>
      NATIVE_PROBLEM_UNITS.find((u) => u.id === selectedUnitId) ||
      NATIVE_PROBLEM_UNITS[0],
    [selectedUnitId]
  );

  const unitQuestions = currentUnit.questions;
  const safeSubIdx =
    subQuestionIdx < unitQuestions.length ? subQuestionIdx : 0;
  const currentQ: NativeSubQuestion =
    unitQuestions[safeSubIdx] || unitQuestions[0];

  const totalQuestionsCount = useMemo(
    () => NATIVE_PROBLEM_UNITS.reduce((acc, u) => acc + u.questions.length, 0),
    []
  );

  useEffect(() => {
    preloadEnglishAudio(currentQ.correctNativeEn);
    setShowMeaningDetails(false);
  }, [currentQ]);

  const handleSelectUnit = (unitId: string) => {
    soundFX.playTileClick();
    setSelectedUnitId(unitId);
    setSubQuestionIdx(0);
  };

  const handleSelectSubQuestion = (idx: number) => {
    soundFX.playTileClick();
    setSubQuestionIdx(idx);
  };

  const handlePrevSubQuestion = () => {
    soundFX.playTileClick();
    setSubQuestionIdx(
      (prev) => (prev - 1 + unitQuestions.length) % unitQuestions.length
    );
  };

  const handleNextSubQuestion = () => {
    soundFX.playTileClick();
    setSubQuestionIdx((prev) => (prev + 1) % unitQuestions.length);
  };

  const isCurrentSpeakingCleared = speakingClearedIds.includes(currentQ.id);

  return (
    <div className="bg-white rounded-3xl border-2 border-[#0284C7]/40 p-5 sm:p-6 space-y-4 shadow-xs h-full flex flex-col justify-between">
      <div className="space-y-4">
        {/* Header */}
        <div className="flex items-start justify-between gap-2 border-b border-[#E6E1D6] pb-3.5">
          <div className="space-y-0.5 min-w-0">
            <div className="flex items-center gap-1.5 text-xs font-extrabold text-[#0284C7]">
              <Mic className="w-4 h-4 shrink-0" />
              <span className="truncate">
                音声発音・AI採点問題（全8パック・計{totalQuestionsCount}問）
              </span>
            </div>
            <h3 className="text-base sm:text-lg font-extrabold text-[#1E242B]">
              {currentUnit.shortLabel}：{currentUnit.title}
            </h3>
            <p className="text-xs text-[#5C6672]">{currentUnit.subtitle}</p>
          </div>

          <div className="flex flex-col items-end gap-1.5 shrink-0">
            <span className="text-xs font-mono font-bold text-[#0284C7] tabular-nums">
              採点クリア：{speakingClearedIds.length}/{totalQuestionsCount}問
            </span>
            {onSlideToNativePractice && (
              <button
                type="button"
                onClick={onSlideToNativePractice}
                className="px-2.5 py-1 rounded-xl bg-[#F0FDF4] border border-[#86EFAC] text-[11px] font-extrabold text-[#15803D] hover:bg-[#DCFCE7] flex items-center gap-0.5 cursor-pointer whitespace-nowrap"
              >
                <span>右へ：ネイティブ練習</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* 8 Problem Units Selector (問題 1 〜 問題 8) */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-[11px] font-bold text-[#5C6672]">
            <span>発音テーマ別パックを選択（各5問）</span>
            <span className="font-mono text-[#0284C7]">
              {currentUnit.shortLabel} を選択中
            </span>
          </div>
          <div className="grid grid-cols-4 gap-1.5">
            {NATIVE_PROBLEM_UNITS.map((unit) => {
              const isSelected = unit.id === currentUnit.id;
              const solvedInUnit = unit.questions.filter((q) =>
                speakingClearedIds.includes(q.id)
              ).length;
              const isAllUnitDone = solvedInUnit === unit.questions.length;

              return (
                <button
                  key={unit.id}
                  type="button"
                  onClick={() => handleSelectUnit(unit.id)}
                  className={`py-2 px-2 rounded-xl text-xs font-extrabold transition-all flex flex-col items-center gap-0.5 cursor-pointer ${
                    isSelected
                      ? 'bg-[#0284C7] text-white border-b-2 border-[#0369A1]'
                      : isAllUnitDone
                      ? 'bg-[#E0F2FE] text-[#0369A1] border border-[#7DD3FC]'
                      : 'btn-tactile-neutral'
                  }`}
                >
                  <span>{unit.shortLabel}</span>
                  <span className="text-[10px] font-mono opacity-80">
                    {solvedInUnit}/{unit.questions.length}問
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Internal 5 Sub-Questions Selector */}
        <div className="p-3 rounded-2xl bg-[#F0F9FF]/70 border border-[#BAE6FD] space-y-2">
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={handlePrevSubQuestion}
              className="px-2.5 py-1 rounded-lg bg-white border border-[#BAE6FD] hover:bg-[#E0F2FE] text-xs font-bold text-[#1E242B] flex items-center gap-1 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              前へ
            </button>
            <span className="text-xs font-extrabold text-[#1E242B]">
              {currentUnit.shortLabel}：第{safeSubIdx + 1}問 / 全{unitQuestions.length}問
            </span>
            <button
              type="button"
              onClick={handleNextSubQuestion}
              className="px-2.5 py-1 rounded-lg bg-white border border-[#BAE6FD] hover:bg-[#E0F2FE] text-xs font-bold text-[#1E242B] flex items-center gap-1 cursor-pointer"
            >
              次へ
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-5 gap-1.5">
            {unitQuestions.map((sq, idx) => {
              const isCurrent = idx === safeSubIdx;
              const isDone = speakingClearedIds.includes(sq.id);
              const best = bestScores[sq.id];
              return (
                <button
                  key={sq.id}
                  type="button"
                  onClick={() => handleSelectSubQuestion(idx)}
                  className={`py-1.5 rounded-lg text-xs font-mono font-extrabold transition-all cursor-pointer ${
                    isCurrent
                      ? 'bg-[#0284C7] text-white'
                      : isDone
                      ? 'bg-[#E0F2FE] text-[#0369A1] border border-[#7DD3FC]'
                      : 'bg-white text-[#5C6672] border border-[#E6E1D6] hover:text-[#1E242B]'
                  }`}
                >
                  {best !== undefined && !isCurrent
                    ? `${best}点`
                    : isDone && !isCurrent
                    ? `✓第${idx + 1}`
                    : `第${idx + 1}問`}
                </button>
              );
            })}
          </div>
        </div>

        {/* Context Prompt */}
        <div className="p-3.5 rounded-2xl bg-[#FBF9F5] border border-[#E6E1D6] space-y-1.5">
          <div className="flex items-center justify-between text-xs font-bold text-[#0284C7]">
            <span className="flex items-center gap-1">
              <Mic className="w-3.5 h-3.5" />
              {currentUnit.shortLabel}（Q{safeSubIdx + 1}）· {currentQ.categoryLabel}
            </span>
            <span className="text-[#5C6672]">+20 XP</span>
          </div>
          <div className="text-xs text-[#5C6672] leading-relaxed">
            <strong>場面：</strong>
            {currentQ.situationJa}
          </div>
          <div className="text-xs font-semibold text-[#1E242B] pt-0.5">
            会話例：{currentQ.questionPrompt.replace('( ___ )', currentQ.correctNativeEn)}
          </div>
        </div>

        {/* Interactive AI Speaking & Pronunciation Scorer */}
        <PronunciationScorer
          targetPhrase={currentQ.correctNativeEn}
          phoneticGuide={currentQ.phoneticLinking}
          katakanaRhythm={currentQ.katakanaRhythm}
          soundChangeRule={currentQ.soundChangeRule}
          phraseMeaningJa={currentQ.phraseMeaningJa}
          compact
          onScored={(res) => {
            setBestScores((prev) => ({
              ...prev,
              [currentQ.id]: Math.max(prev[currentQ.id] || 0, res.overallScore),
            }));
            if (res.overallScore >= 60) {
              if (!speakingClearedIds.includes(currentQ.id)) {
                setSpeakingClearedIds((prev) => [...prev, currentQ.id]);
                onEarnQuickXp(20);
              }
            }
          }}
        />

        {/* Sound Change & Meaning Explanation Box */}
        {(isCurrentSpeakingCleared || showMeaningDetails) ? (
          <div className="p-3.5 rounded-2xl bg-[#F0F9FF] border border-[#BAE6FD] space-y-2 text-xs">
            <div className="font-extrabold text-[#0369A1]">
              発音のコツ＆フレーズの意味：
            </div>
            <div className="text-[#1E242B] font-bold">
              “{currentQ.correctNativeEn}” ＝ {currentQ.phraseMeaningJa}
            </div>
            <div className="text-[#5C6672] leading-relaxed">
              <strong>音変化ルール：</strong>
              {currentQ.soundChangeRule}
            </div>
            <div className="text-[#5C6672] leading-relaxed">
              <strong>会話の日本語訳：</strong>
              {currentQ.dialogueTranslationJa}
            </div>
            <div className="pt-1 flex justify-end">
              <button
                type="button"
                onClick={handleNextSubQuestion}
                className="btn-tactile-sky px-4 py-2 rounded-xl text-xs font-extrabold flex items-center gap-1.5 cursor-pointer"
              >
                次の発音問題へ（第{((safeSubIdx + 1) % unitQuestions.length) + 1}問）
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ) : (
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => setShowMeaningDetails(true)}
              className="text-xs font-bold text-[#0284C7] hover:underline cursor-pointer"
            >
              音変化の解説と会話の日本語訳を見る
            </button>
          </div>
        )}

        {/* List of the 5 Phrases in this Unit */}
        <div className="pt-3 border-t border-[#E6E1D6] space-y-2">
          <div className="flex items-center justify-between">
            <div className="text-xs font-extrabold text-[#1E242B] flex items-center gap-1.5">
              <ListChecks className="w-4 h-4 text-[#0284C7]" />
              <span>
                {currentUnit.shortLabel} の発音リスト（全{unitQuestions.length}問）
              </span>
            </div>
            <span className="text-[11px] text-[#5C6672]">タップで切替</span>
          </div>

          <div className="space-y-1.5">
            {unitQuestions.map((item, idx) => {
              const isSelected = idx === safeSubIdx;
              const isDone = speakingClearedIds.includes(item.id);
              const best = bestScores[item.id];
              return (
                <div
                  key={item.id}
                  onClick={() => handleSelectSubQuestion(idx)}
                  className={`cursor-pointer rounded-xl border px-3 py-2 flex items-center justify-between gap-2 transition-all ${
                    isSelected
                      ? 'bg-[#F0F9FF] border-[#0284C7]'
                      : 'bg-[#FBF9F5] border-[#E6E1D6] hover:border-[#BAE6FD]'
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#0284C7]">
                      <span className="font-mono">
                        {isDone ? `✓ 第${idx + 1}問` : `第${idx + 1}問`}
                      </span>
                      {best !== undefined && (
                        <span className="font-mono text-[#16A34A]">
                          （最高 {best}点）
                        </span>
                      )}
                      <span aria-hidden="true">·</span>
                      <span className="truncate text-[#5C6672]">
                        {item.katakanaRhythm}
                      </span>
                    </div>
                    <div className="text-xs font-extrabold text-[#1E242B] truncate">
                      “{item.correctNativeEn}” — {item.phraseMeaningJa}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      speakEnglish(item.correctNativeEn, 1.0);
                    }}
                    title="お手本音声を聞く"
                    className="p-1.5 rounded-lg bg-white border border-[#E6E1D6] text-[#0284C7] hover:bg-[#E0F2FE] shrink-0 cursor-pointer"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Full-Screen AI Speaking Stage Launcher */}
      <div className="pt-3 border-t border-[#E6E1D6]">
        <button
          type="button"
          onClick={() =>
            onStartFullNativeSession(
              convertNativeUnitToSkillNode(currentUnit, undefined, true)
            )
          }
          className="btn-tactile-sky w-full py-3.5 px-4 rounded-2xl text-xs font-extrabold flex items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Mic className="w-4 h-4" />
          {currentUnit.shortLabel}（全{unitQuestions.length}問）を「音声発音AI採点ステージ」で解く (+{currentUnit.xpReward} XP)
        </button>
      </div>
    </div>
  );
};
