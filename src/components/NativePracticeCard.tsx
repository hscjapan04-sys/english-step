import React, { useEffect, useState, useMemo } from 'react';
import {
  Volume2,
  Turtle,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  ArrowLeft,
  RotateCcw,
  Play,
  BookOpen,
  MessageCircle,
  Puzzle,
  ListChecks,
  ChevronLeft,
} from 'lucide-react';
import { SkillNode } from '../data/curriculum';
import {
  NATIVE_PROBLEM_UNITS,
  NativeProblemUnit,
  NativeSubQuestion,
  convertNativeUnitToSkillNode,
} from '../data/nativePronunciationCourses';
import { speakEnglish, preloadEnglishAudio, soundFX } from '../utils/speech';

interface NativePracticeCardProps {
  onEarnQuickXp: (amount: number) => void;
  onStartFullNativeSession: (node: SkillNode) => void;
  onSlideToVoice?: () => void;
}

type NativeQuizStyle = 'word-order' | 'choice';

interface WordTile {
  id: string;
  word: string;
}

export const NativePracticeCard: React.FC<NativePracticeCardProps> = ({
  onEarnQuickXp,
  onStartFullNativeSession,
  onSlideToVoice,
}) => {
  // Dedicated to Native Vocabulary & Expression Practice (Word-Order Tile Practice + 3-Choice Quiz)
  const [quizStyle, setQuizStyle] = useState<NativeQuizStyle>('word-order');
  const [selectedUnitId, setSelectedUnitId] = useState<string>(
    NATIVE_PROBLEM_UNITS[0].id
  );
  const [subQuestionIdx, setSubQuestionIdx] = useState<number>(0);

  // 3-Choice state
  const [selectedOptId, setSelectedOptId] = useState<string | null>(null);

  // Word-Order (ネイティブ単語練習) state
  const [pickedTileIds, setPickedTileIds] = useState<string[]>([]);
  const [wordOrderSubmitted, setWordOrderSubmitted] = useState<boolean>(false);
  const [wordOrderCorrect, setWordOrderCorrect] = useState<boolean>(false);

  const [practicedIds, setPracticedIds] = useState<string[]>([]);
  const [shuffleSeed, setShuffleSeed] = useState<number>(0);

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
  const selectedOpt = currentQ.options.find((o) => o.id === selectedOptId);

  const totalQuestionsCount = useMemo(
    () => NATIVE_PROBLEM_UNITS.reduce((acc, u) => acc + u.questions.length, 0),
    []
  );

  // Shuffled 3-choice options (correct answer in random position)
  const shuffledOptions = useMemo(() => {
    const copy = [...currentQ.options];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }, [currentQ, shuffleSeed]);

  // Shuffled word bank tiles (correctTokens + distractorTokens) for ネイティブ単語練習
  const wordBankTiles: WordTile[] = useMemo(() => {
    const allWords = [
      ...currentQ.correctTokens,
      ...currentQ.distractorTokens,
    ].map((word, idx) => ({
      id: `${currentQ.id}-tile-${idx}-${word}`,
      word,
    }));
    for (let i = allWords.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [allWords[i], allWords[j]] = [allWords[j], allWords[i]];
    }
    return allWords;
  }, [currentQ, shuffleSeed]);

  useEffect(() => {
    preloadEnglishAudio(currentQ.correctNativeEn);
  }, [currentQ]);

  const resetCurrentAttempt = () => {
    setSelectedOptId(null);
    setPickedTileIds([]);
    setWordOrderSubmitted(false);
    setWordOrderCorrect(false);
    setShuffleSeed((s) => s + 1);
  };

  const handleSelectUnit = (unitId: string) => {
    soundFX.playTileClick();
    setSelectedUnitId(unitId);
    setSubQuestionIdx(0);
    resetCurrentAttempt();
  };

  const handleSelectSubQuestion = (idx: number) => {
    soundFX.playTileClick();
    setSubQuestionIdx(idx);
    resetCurrentAttempt();
  };

  const handlePrevSubQuestion = () => {
    soundFX.playTileClick();
    resetCurrentAttempt();
    setSubQuestionIdx(
      (prev) => (prev - 1 + unitQuestions.length) % unitQuestions.length
    );
  };

  const handleNextSubQuestion = () => {
    soundFX.playTileClick();
    resetCurrentAttempt();
    setSubQuestionIdx((prev) => (prev + 1) % unitQuestions.length);
  };

  const handleChooseOption = (optId: string) => {
    if (selectedOptId !== null) return;
    const target = currentQ.options.find((o) => o.id === optId);
    setSelectedOptId(optId);
    if (target?.isCorrect) {
      soundFX.playCorrect();
      speakEnglish(currentQ.correctNativeEn, 1.0);
      setPracticedIds((prev) =>
        prev.includes(currentQ.id) ? prev : [...prev, currentQ.id]
      );
      onEarnQuickXp(15);
    } else {
      soundFX.playIncorrect();
    }
  };

  const handleToggleWordTile = (tileId: string) => {
    if (wordOrderSubmitted) return;
    soundFX.playTileClick();
    setPickedTileIds((prev) =>
      prev.includes(tileId)
        ? prev.filter((id) => id !== tileId)
        : [...prev, tileId]
    );
  };

  const handleCheckWordOrder = () => {
    if (pickedTileIds.length === 0 || wordOrderSubmitted) return;
    const pickedWords = pickedTileIds
      .map((id) => wordBankTiles.find((t) => t.id === id)?.word || '')
      .filter(Boolean);
    const isExactMatch =
      pickedWords.join(' ').trim().toLowerCase() ===
      currentQ.correctTokens.join(' ').trim().toLowerCase();

    setWordOrderSubmitted(true);
    setWordOrderCorrect(isExactMatch);

    if (isExactMatch) {
      soundFX.playCorrect();
      speakEnglish(currentQ.correctNativeEn, 1.0);
      setPracticedIds((prev) =>
        prev.includes(currentQ.id) ? prev : [...prev, currentQ.id]
      );
      onEarnQuickXp(20);
    } else {
      soundFX.playIncorrect();
    }
  };

  const showExplanation =
    (quizStyle === 'choice' && selectedOpt !== undefined) ||
    (quizStyle === 'word-order' && wordOrderSubmitted);

  const isAttemptCorrect =
    quizStyle === 'choice' ? Boolean(selectedOpt?.isCorrect) : wordOrderCorrect;

  const correctOptionFeedback =
    currentQ.options.find((o) => o.isCorrect)?.feedback || '';

  return (
    <div className="bg-white rounded-3xl border-2 border-[#16A34A]/40 p-5 sm:p-6 space-y-4 shadow-xs h-full flex flex-col justify-between">
      <div className="space-y-4">
        {/* Header */}
        <div className="flex items-start justify-between gap-2 border-b border-[#E6E1D6] pb-3.5">
          <div className="space-y-0.5 min-w-0">
            <div className="flex items-center gap-1.5 text-xs font-extrabold text-[#16A34A]">
              <BookOpen className="w-4 h-4 shrink-0" />
              <span className="truncate">
                ネイティブ単語・表現練習（全8パック・計{totalQuestionsCount}問）
              </span>
            </div>
            <h3 className="text-base sm:text-lg font-extrabold text-[#1E242B]">
              {currentUnit.shortLabel}：{currentUnit.title}
            </h3>
            <p className="text-xs text-[#5C6672]">{currentUnit.subtitle}</p>
          </div>

          <div className="flex flex-col items-end gap-1.5 shrink-0">
            <span className="text-xs font-mono font-bold text-[#16A34A] tabular-nums">
              制覇：{practicedIds.length}/{totalQuestionsCount}問
            </span>
            {onSlideToVoice && (
              <button
                type="button"
                onClick={onSlideToVoice}
                className="px-2.5 py-1 rounded-xl bg-[#F0F9FF] border border-[#7DD3FC] text-[11px] font-extrabold text-[#0369A1] hover:bg-[#E0F2FE] flex items-center gap-0.5 cursor-pointer whitespace-nowrap"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                <span>左へ：音声発音</span>
              </button>
            )}
          </div>
        </div>

        {/* Sub-style Switcher: Word-Order Vocabulary Practice vs 3-Choice Expression Quiz */}
        <div className="grid grid-cols-2 gap-2 p-1.5 rounded-2xl bg-[#F3EFE6] border border-[#E6E1D6]">
          <button
            type="button"
            onClick={() => {
              soundFX.playTileClick();
              setQuizStyle('word-order');
            }}
            className={`py-2 px-3 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
              quizStyle === 'word-order'
                ? 'bg-[#16A34A] text-white shadow-xs'
                : 'text-[#5C6672] hover:text-[#1E242B]'
            }`}
          >
            <Puzzle className="w-4 h-4" />
            <span>ネイティブ単語並び替え</span>
          </button>
          <button
            type="button"
            onClick={() => {
              soundFX.playTileClick();
              setQuizStyle('choice');
            }}
            className={`py-2 px-3 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
              quizStyle === 'choice'
                ? 'bg-[#16A34A] text-white shadow-xs'
                : 'text-[#5C6672] hover:text-[#1E242B]'
            }`}
          >
            <MessageCircle className="w-4 h-4" />
            <span>ネイティブ表現3択</span>
          </button>
        </div>

        {/* 8 Distinct Problem Units Selector (問題 1 〜 問題 8) */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-[11px] font-bold text-[#5C6672]">
            <span>テーマ別・問題パックを選択（各5問）</span>
            <span className="font-mono text-[#16A34A]">
              {currentUnit.shortLabel} を選択中
            </span>
          </div>
          <div className="grid grid-cols-4 gap-1.5">
            {NATIVE_PROBLEM_UNITS.map((unit) => {
              const isSelected = unit.id === currentUnit.id;
              const solvedInUnit = unit.questions.filter((q) =>
                practicedIds.includes(q.id)
              ).length;
              const isAllUnitDone = solvedInUnit === unit.questions.length;

              return (
                <button
                  key={unit.id}
                  type="button"
                  onClick={() => handleSelectUnit(unit.id)}
                  className={`py-2 px-2 rounded-xl text-xs font-extrabold transition-all flex flex-col items-center gap-0.5 cursor-pointer ${
                    isSelected
                      ? 'btn-tactile-selected'
                      : isAllUnitDone
                      ? 'bg-[#DCFCE7] text-[#15803D] border border-[#BBF7D0]'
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
        <div className="p-3 rounded-2xl bg-[#F3EFE6]/70 border border-[#E6E1D6] space-y-2">
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={handlePrevSubQuestion}
              className="px-2.5 py-1 rounded-lg bg-white border border-[#E6E1D6] hover:bg-[#FBF9F5] text-xs font-bold text-[#1E242B] flex items-center gap-1 cursor-pointer"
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
              className="px-2.5 py-1 rounded-lg bg-white border border-[#E6E1D6] hover:bg-[#FBF9F5] text-xs font-bold text-[#1E242B] flex items-center gap-1 cursor-pointer"
            >
              次へ
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-5 gap-1.5">
            {unitQuestions.map((sq, idx) => {
              const isCurrent = idx === safeSubIdx;
              const isDone = practicedIds.includes(sq.id);
              return (
                <button
                  key={sq.id}
                  type="button"
                  onClick={() => handleSelectSubQuestion(idx)}
                  className={`py-1.5 rounded-lg text-xs font-mono font-extrabold transition-all cursor-pointer ${
                    isCurrent
                      ? 'bg-[#16A34A] text-white'
                      : isDone
                      ? 'bg-[#DCFCE7] text-[#15803D] border border-[#BBF7D0]'
                      : 'bg-white text-[#5C6672] border border-[#E6E1D6] hover:text-[#1E242B]'
                  }`}
                >
                  {isDone && !isCurrent ? `✓第${idx + 1}` : `第${idx + 1}問`}
                </button>
              );
            })}
          </div>
        </div>

        {/* Active English Question Box */}
        <div className="p-4 rounded-2xl bg-[#FBF9F5] border border-[#E6E1D6] space-y-2">
          <div className="flex items-center justify-between text-xs font-bold text-[#16A34A]">
            <span className="flex items-center gap-1">
              {quizStyle === 'word-order' ? (
                <Puzzle className="w-3.5 h-3.5" />
              ) : (
                <MessageCircle className="w-3.5 h-3.5" />
              )}
              {currentUnit.shortLabel}（Q{safeSubIdx + 1}）· {currentQ.categoryLabel}
            </span>
            <span className="text-[#5C6672]">
              {quizStyle === 'word-order' ? '+20 XP' : '+15 XP'}
            </span>
          </div>

          <div className="text-sm font-extrabold text-[#1E242B]">
            Q{safeSubIdx + 1}. {currentQ.questionPrompt}
          </div>

          <div className="pt-1 flex flex-col gap-1 border-t border-[#E6E1D6] text-xs">
            <div>
              <span className="text-[#5C6672] font-semibold">
                Textbook English:
              </span>{' '}
              <span className="font-mono font-bold text-[#1E242B]">
                “{currentQ.stiffTextbookEn}”
              </span>
            </div>
            {quizStyle === 'word-order' && (
              <div className="text-[11px] text-[#5C6672]">
                表したい意味：{currentQ.phraseMeaningJa}
              </div>
            )}
          </div>
        </div>

        {/* ================================================================== */}
        {/* STYLE 1: Native Word-Order Tile Assembly (ネイティブ単語練習)       */}
        {/* ================================================================== */}
        {quizStyle === 'word-order' ? (
          <div className="space-y-3">
            {/* Selected Answer Tray */}
            <div className="min-h-14 p-3 rounded-2xl bg-[#FBF9F5] border-2 border-dashed border-[#CBD5E1] flex flex-wrap items-center gap-2">
              {pickedTileIds.length === 0 ? (
                <span className="text-xs font-semibold text-[#94A3B8]">
                  下の英単語をタップして、( ___ ) に入るネイティブ表現を組み立てましょう
                </span>
              ) : (
                pickedTileIds.map((tileId) => {
                  const tile = wordBankTiles.find((t) => t.id === tileId);
                  if (!tile) return null;
                  return (
                    <button
                      key={tile.id}
                      type="button"
                      disabled={wordOrderSubmitted}
                      onClick={() => handleToggleWordTile(tile.id)}
                      className="px-3 py-1.5 rounded-xl bg-[#DCFCE7] border-2 border-[#16A34A] text-sm font-extrabold text-[#15803D] cursor-pointer"
                    >
                      {tile.word}
                    </button>
                  );
                })
              )}
            </div>

            {/* Shuffled Word Bank */}
            <div className="flex flex-wrap gap-2">
              {wordBankTiles.map((tile) => {
                const isUsed = pickedTileIds.includes(tile.id);
                return (
                  <button
                    key={tile.id}
                    type="button"
                    disabled={isUsed || wordOrderSubmitted}
                    onClick={() => handleToggleWordTile(tile.id)}
                    className={`px-3.5 py-2 rounded-xl text-sm font-extrabold transition-all ${
                      isUsed
                        ? 'bg-[#F3EFE6] text-transparent border border-[#E6E1D6] cursor-default select-none'
                        : 'btn-tactile-neutral cursor-pointer'
                    }`}
                  >
                    {tile.word}
                  </button>
                );
              })}
            </div>

            {/* Check / Clear Buttons */}
            {!wordOrderSubmitted && (
              <div className="flex items-center justify-between gap-2 pt-1">
                <button
                  type="button"
                  disabled={pickedTileIds.length === 0}
                  onClick={() => {
                    soundFX.playTileClick();
                    setPickedTileIds([]);
                  }}
                  className="px-3 py-2 rounded-xl text-xs font-bold text-[#5C6672] hover:text-[#1E242B] disabled:opacity-40 cursor-pointer"
                >
                  リセット
                </button>
                <button
                  type="button"
                  disabled={pickedTileIds.length === 0}
                  onClick={handleCheckWordOrder}
                  className="btn-tactile-emerald px-5 py-2.5 rounded-xl text-xs font-extrabold cursor-pointer disabled:opacity-50"
                >
                  単語の並び順を判定する
                </button>
              </div>
            )}
          </div>
        ) : (
          /* ================================================================== */
          /* STYLE 2: 3-Choice Native Expression Quiz (ネイティブ表現3択)        */
          /* ================================================================== */
          <div className="space-y-2">
            {shuffledOptions.map((opt) => {
              const isChosen = selectedOptId === opt.id;
              const showResult = selectedOptId !== null;

              let btnStyle = 'btn-tactile-neutral';
              if (showResult) {
                if (opt.isCorrect) {
                  btnStyle =
                    'bg-[#DCFCE7] border-2 border-[#16A34A] text-[#15803D]';
                } else if (isChosen && !opt.isCorrect) {
                  btnStyle =
                    'bg-[#FFE4E6] border-2 border-[#E11D48] text-[#BE123C]';
                }
              }

              return (
                <button
                  key={opt.id}
                  type="button"
                  disabled={showResult}
                  onClick={() => handleChooseOption(opt.id)}
                  className={`w-full text-left p-3.5 rounded-2xl transition-all flex items-center justify-between gap-3 cursor-pointer ${btnStyle}`}
                >
                  <div className="text-sm font-extrabold">{opt.textEn}</div>
                  {showResult && opt.isCorrect && (
                    <CheckCircle2 className="w-5 h-5 text-[#16A34A] shrink-0" />
                  )}
                  {showResult && isChosen && !opt.isCorrect && (
                    <AlertCircle className="w-5 h-5 text-[#E11D48] shrink-0" />
                  )}
                </button>
              );
            })}
          </div>
        )}

        {/* Instant Answer Explanation + Japanese Meaning + Natural Voice */}
        {showExplanation && (
          <div
            className={`p-4 rounded-2xl border space-y-3 ${
              isAttemptCorrect
                ? 'bg-[#F0FDF4] border-[#BBF7D0]'
                : 'bg-[#FFF1F2] border-[#FECDD3]'
            }`}
          >
            <div className="flex items-start justify-between gap-2">
              <div className="text-xs font-bold leading-relaxed text-[#1E242B]">
                {quizStyle === 'choice' && selectedOpt
                  ? selectedOpt.feedback
                  : isAttemptCorrect
                  ? `大正解！“${currentQ.correctNativeEn}” — ${correctOptionFeedback}`
                  : `正解の語順は “${currentQ.correctNativeEn}” です！ ${correctOptionFeedback}`}
              </div>
            </div>

            {/* Natural Voice Playback Buttons */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => speakEnglish(currentQ.correctNativeEn, 1.0)}
                className="px-3 py-1.5 rounded-xl bg-white border border-[#E6E1D6] text-xs font-extrabold text-[#16A34A] hover:bg-[#F3EFE6] flex items-center gap-1.5 cursor-pointer"
              >
                <Volume2 className="w-3.5 h-3.5" />
                通常スピード (1.0x)
              </button>
              <button
                type="button"
                onClick={() => speakEnglish(currentQ.correctNativeEn, 0.68)}
                className="px-3 py-1.5 rounded-xl bg-white border border-[#E6E1D6] text-xs font-extrabold text-[#0284C7] hover:bg-[#F3EFE6] flex items-center gap-1.5 cursor-pointer"
              >
                <Turtle className="w-3.5 h-3.5" />
                ゆっくり聞く (0.7x)
              </button>
            </div>

            {/* Phrase Meaning & Full Dialogue Japanese Translation Box */}
            <div className="p-3.5 rounded-xl bg-white border border-[#E6E1D6] space-y-2.5">
              <div className="text-xs font-extrabold text-[#16A34A]">
                単語・フレーズと会話の意味（日本語訳）：
              </div>

              <div className="p-2.5 rounded-lg bg-[#FBF9F5] border border-[#E6E1D6] space-y-1">
                <div className="text-xs font-extrabold text-[#1E242B]">
                  “{currentQ.correctNativeEn}” ＝ {currentQ.phraseMeaningJa}
                </div>
                <div className="text-xs font-mono text-[#0284C7]">
                  リズム：{currentQ.katakanaRhythm}（{currentQ.phoneticLinking}）
                </div>
                <div className="text-xs text-[#5C6672] leading-relaxed">
                  <strong>会話の日本語訳：</strong>
                  {currentQ.dialogueTranslationJa}
                </div>
                <div className="text-[11px] text-[#5C6672]">
                  <strong>使う場面：</strong>
                  {currentQ.situationJa}
                </div>
              </div>

              {/* Meaning of Each Choice */}
              <div className="space-y-1 pt-0.5">
                <div className="text-[11px] font-bold text-[#5C6672]">
                  関連表現・選択肢の意味：
                </div>
                {currentQ.options.map((o) => (
                  <div
                    key={o.id}
                    className={`text-xs px-2.5 py-1.5 rounded-lg border flex flex-col gap-0.5 ${
                      o.isCorrect
                        ? 'bg-[#F0FDF4] border-[#BBF7D0] text-[#15803D]'
                        : 'bg-[#FBF9F5] border-[#E6E1D6] text-[#5C6672]'
                    }`}
                  >
                    <span className="font-extrabold">
                      {o.isCorrect ? '✓ 正解表現：' : '・'}
                      {o.textEn}
                    </span>
                    <span className="text-[11px]">{o.meaningJa}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between pt-1">
              <button
                type="button"
                onClick={() => {
                  soundFX.playTileClick();
                  resetCurrentAttempt();
                }}
                className="text-xs font-bold text-[#5C6672] hover:text-[#1E242B] flex items-center gap-1 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                もう一度解く
              </button>

              <button
                type="button"
                onClick={handleNextSubQuestion}
                className="btn-tactile-emerald px-4 py-2 rounded-xl text-xs font-extrabold flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
              >
                {currentUnit.shortLabel} の第
                {((safeSubIdx + 1) % unitQuestions.length) + 1}問へ
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}

        {/* List of the 5 Unique Questions Inside the Selected Problem Unit */}
        <div className="pt-3 border-t border-[#E6E1D6] space-y-2">
          <div className="flex items-center justify-between">
            <div className="text-xs font-extrabold text-[#1E242B] flex items-center gap-1.5">
              <ListChecks className="w-4 h-4 text-[#16A34A]" />
              <span>
                {currentUnit.shortLabel} の問題リスト（全{unitQuestions.length}問）
              </span>
            </div>
            <span className="text-[11px] text-[#5C6672]">タップで問題切替</span>
          </div>

          <div className="space-y-1.5">
            {unitQuestions.map((item, idx) => {
              const isSelected = idx === safeSubIdx;
              const isDone = practicedIds.includes(item.id);
              return (
                <div
                  key={item.id}
                  onClick={() => handleSelectSubQuestion(idx)}
                  className={`cursor-pointer rounded-xl border px-3 py-2 flex items-center justify-between gap-2 transition-all ${
                    isSelected
                      ? 'bg-[#F0FDF4] border-[#16A34A]'
                      : 'bg-[#FBF9F5] border-[#E6E1D6] hover:border-[#D5CEBF]'
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#16A34A]">
                      <span className="font-mono">
                        {isDone ? `✓ 第${idx + 1}問` : `第${idx + 1}問`}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="truncate text-[#5C6672]">
                        {item.categoryLabel}
                      </span>
                    </div>
                    <div className="text-xs font-extrabold text-[#1E242B] truncate">
                      {item.questionPrompt}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      speakEnglish(item.correctNativeEn, 1.0);
                    }}
                    title="お手本音声を聞く"
                    className="p-1.5 rounded-lg bg-white border border-[#E6E1D6] text-[#16A34A] hover:bg-[#F3EFE6] shrink-0 cursor-pointer"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Full-Screen Stage Launcher for Native Vocabulary & Expression Practice */}
      <div className="pt-3 border-t border-[#E6E1D6]">
        <button
          type="button"
          onClick={() =>
            onStartFullNativeSession(
              convertNativeUnitToSkillNode(currentUnit, undefined, false)
            )
          }
          className="btn-tactile-emerald w-full py-3.5 px-4 rounded-2xl text-xs font-extrabold flex items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Play className="w-4 h-4 fill-current" />
          {currentUnit.shortLabel}（全{unitQuestions.length}問）を「ネイティブ単語・表現ステージ」で解く (+{currentUnit.xpReward} XP)
        </button>
      </div>
    </div>
  );
};
