import React, { useState, useMemo, useEffect } from 'react';
import {
  X,
  Heart,
  Volume2,
  Turtle,
  CheckCircle2,
  AlertCircle,
  Lightbulb,
  ArrowRight,
  Trophy,
  RotateCcw,
} from 'lucide-react';
import { LessonQuestion, SkillNode, ASSETS, GrammarRole } from '../data/curriculum';
import { PronunciationScorer } from './PronunciationScorer';
import { speakEnglish, preloadEnglishAudio, soundFX } from '../utils/speech';

interface LessonStageProps {
  unit: SkillNode;
  customQuestions?: LessonQuestion[];
  onCompleteLesson: (xpEarned: number, mistakes: LessonQuestion[]) => void;
  onExit: () => void;
}

const ROLE_COLORS: Record<GrammarRole, string> = {
  S: 'bg-[#E0F2FE] text-[#0369A1] border-[#BAE6FD]',
  V: 'bg-[#DCFCE7] text-[#15803D] border-[#BBF7D0]',
  O: 'bg-[#FEF3C7] text-[#B45309] border-[#FDE68A]',
  C: 'bg-[#F3E8FF] text-[#6D28D9] border-[#E9D5FF]',
  M: 'bg-[#F3EFE6] text-[#5C6672] border-[#E6E1D6]',
};

export const LessonStage: React.FC<LessonStageProps> = ({
  unit,
  customQuestions,
  onCompleteLesson,
  onExit,
}) => {
  const questions = customQuestions && customQuestions.length > 0 ? customQuestions : unit.questions;

  const isSpecialChallenge = unit.id === 'special-challenge-15';

  const [currentIdx, setCurrentIdx] = useState(0);
  const [maxUnlockedIdx, setMaxUnlockedIdx] = useState(0);
  const [clearedIndices, setClearedIndices] = useState<number[]>([]);
  const [hearts, setHearts] = useState(5);
  const [combo, setCombo] = useState(0);
  const [selectedTileIndices, setSelectedTileIndices] = useState<number[]>([]);
  const [selectedOptionId, setSelectedOptionId] = useState<string | null>(null);
  const [showSvoHint, setShowSvoHint] = useState<boolean>(false);
  const [status, setStatus] = useState<'idle' | 'correct' | 'incorrect'>('idle');
  const [mistakes, setMistakes] = useState<LessonQuestion[]>([]);
  const [isFinished, setIsFinished] = useState(false);
  const [shuffleSeed, setShuffleSeed] = useState(0);

  const currentQ = questions[currentIdx] || questions[0];

  useEffect(() => {
    setCurrentIdx(0);
    setMaxUnlockedIdx(0);
    setClearedIndices([]);
    setSelectedTileIndices([]);
    setSelectedOptionId(null);
    setShowSvoHint(false);
    setStatus('idle');
    setMistakes([]);
    setIsFinished(false);
    setShuffleSeed((s) => s + 1);
  }, [unit.id, customQuestions]);

  // Randomly shuffle word tiles for word-order / listening-tiles using Fisher-Yates
  const shuffledBank = useMemo(() => {
    if (!currentQ?.correctTokens) return [];
    const all = [
      ...currentQ.correctTokens,
      ...(currentQ.distractorTokens || []),
    ].map((word, index) => ({
      word,
      originalIndex: index,
    }));
    for (let i = all.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [all[i], all[j]] = [all[j], all[i]];
    }
    return all;
  }, [currentQ, shuffleSeed]);

  // Randomly shuffle multiple-choice options using Fisher-Yates so the correct answer is in a random position
  const shuffledOptions = useMemo(() => {
    if (!currentQ?.options) return [];
    const copy = [...currentQ.options];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }, [currentQ, shuffleSeed]);

  useEffect(() => {
    if (!currentQ) return;
    // Preload Natural TTS for the current question immediately
    preloadEnglishAudio(currentQ.englishAudioText);
    if (currentQ.speakerLineEn) {
      preloadEnglishAudio(currentQ.speakerLineEn);
    }
    // Auto-speak on listening questions
    if (currentQ.type === 'listening-tiles') {
      const timer = setTimeout(() => {
        speakEnglish(currentQ.englishAudioText, 1.0);
      }, 250);
      return () => clearTimeout(timer);
    }
  }, [currentQ]);

  const handleSelectBankTile = (bankIdx: number) => {
    if (status !== 'idle') return;
    soundFX.playTileClick();
    if (selectedTileIndices.includes(bankIdx)) {
      setSelectedTileIndices((prev) => prev.filter((i) => i !== bankIdx));
    } else {
      const tokenText = shuffledBank[bankIdx].word;
      speakEnglish(tokenText.replace(/[.?]/g, ''), 1.05);
      setSelectedTileIndices((prev) => [...prev, bankIdx]);
    }
  };

  const handleRemoveAnswerTile = (bankIdx: number) => {
    if (status !== 'idle') return;
    soundFX.playTileClick();
    setSelectedTileIndices((prev) => prev.filter((i) => i !== bankIdx));
  };

  const canSubmit =
    currentQ.type === 'word-order' || currentQ.type === 'listening-tiles'
      ? selectedTileIndices.length > 0
      : selectedOptionId !== null;

  const handleCheckAnswer = () => {
    if (!canSubmit || status !== 'idle') return;

    let isCorrect = false;
    if (currentQ.type === 'word-order' || currentQ.type === 'listening-tiles') {
      const userSentence = selectedTileIndices
        .map((i) => shuffledBank[i].word)
        .join(' ')
        .trim();
      const targetSentence = (currentQ.correctTokens || []).join(' ').trim();
      isCorrect = userSentence === targetSentence;
    } else {
      isCorrect = selectedOptionId === currentQ.correctOptionId;
    }

    if (isCorrect) {
      soundFX.playCorrect();
      speakEnglish(currentQ.englishAudioText, 1.0);
      setStatus('correct');
      setCombo((c) => c + 1);
      setClearedIndices((prev) =>
        prev.includes(currentIdx) ? prev : [...prev, currentIdx]
      );
      setMaxUnlockedIdx((prev) => Math.max(prev, currentIdx + 1));
    } else {
      soundFX.playIncorrect();
      setStatus('incorrect');
      setCombo(0);
      setHearts((h) => Math.max(1, h - 1));
      setMistakes((prev) =>
        prev.some((m) => m.id === currentQ.id) ? prev : [...prev, currentQ]
      );
    }
  };

  const handleNext = () => {
    soundFX.playTileClick();
    if (currentIdx + 1 < questions.length) {
      setCurrentIdx((idx) => idx + 1);
      setSelectedTileIndices([]);
      setSelectedOptionId(null);
      setShowSvoHint(false);
      setStatus('idle');
      setShuffleSeed((s) => s + 1);
    } else {
      soundFX.playFanfare();
      setIsFinished(true);
    }
  };

  const handleRetryCurrent = () => {
    soundFX.playTileClick();
    setSelectedTileIndices([]);
    setSelectedOptionId(null);
    setStatus('idle');
    setShuffleSeed((s) => s + 1);
  };

  if (isFinished) {
    const accuracy = Math.round(
      ((questions.length - mistakes.length) / questions.length) * 100
    );
    return (
      <div className="max-w-2xl mx-auto bg-white rounded-3xl border border-[#E6E1D6] p-8 md:p-10 text-center space-y-8 my-6">
        <div className="w-24 h-24 mx-auto rounded-3xl bg-[#DCFCE7] border-2 border-[#16A34A] flex items-center justify-center">
          <Trophy className="w-12 h-12 text-[#16A34A]" />
        </div>

        <div className="space-y-2">
          <p className="text-xs font-bold text-[#16A34A]">
            {isSpecialChallenge
              ? '特別チャレンジ全15問制覇 · GRAND SLAM CLEAR!'
              : 'レッスン完了 · STEP CLEAR'}
          </p>
          <h1 className="text-3xl font-extrabold text-[#1E242B]">
            「{unit.title}」をマスターしました！
          </h1>
          <p className="text-sm text-[#5C6672] max-w-md mx-auto">
            {isSpecialChallenge
              ? '全15問の完走おめでとうございます！一撃 +200 XP を獲得し、デイリー目標100%の宝箱が開けられます！'
              : '英語の語順とコアイメージを意識して組み立てられました。声に出して復習するとさらに定着します。'}
          </p>
        </div>

        {/* Summary Metrics */}
        <div className="grid grid-cols-3 gap-4 max-w-lg mx-auto">
          <div className="p-4 rounded-2xl bg-[#FBF9F5] border border-[#E6E1D6]">
            <div className="text-xs font-semibold text-[#5C6672]">獲得XP</div>
            <div className="text-2xl font-extrabold font-mono tabular-nums text-[#16A34A] mt-1">
              +{unit.xpReward} XP
            </div>
          </div>
          <div className="p-4 rounded-2xl bg-[#FBF9F5] border border-[#E6E1D6]">
            <div className="text-xs font-semibold text-[#5C6672]">正答率</div>
            <div className="text-2xl font-extrabold font-mono tabular-nums text-[#0284C7] mt-1">
              {accuracy}%
            </div>
          </div>
          <div className="p-4 rounded-2xl bg-[#FBF9F5] border border-[#E6E1D6]">
            <div className="text-xs font-semibold text-[#5C6672]">残りハート</div>
            <div className="text-2xl font-extrabold font-mono tabular-nums text-[#E11D48] mt-1">
              ♥ {hearts}
            </div>
          </div>
        </div>

        <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => onCompleteLesson(unit.xpReward, mistakes)}
            className="btn-tactile-emerald w-full sm:w-auto px-8 py-3.5 rounded-2xl text-base font-extrabold flex items-center justify-center gap-2 whitespace-nowrap shrink-0"
          >
            学習マップへ戻る
            <ArrowRight className="w-5 h-5" />
          </button>
        </div>
      </div>
    );
  }

  const progressPercent = Math.round(((currentIdx + (status !== 'idle' ? 1 : 0)) / questions.length) * 100);

  return (
    <div className="max-w-3xl mx-auto space-y-6 pb-8">
      {/* Top Lesson Progress Header */}
      <div className="bg-white rounded-2xl border border-[#E6E1D6] px-5 py-4 space-y-3">
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={onExit}
            aria-label="レッスンを終了して戻る"
            className="p-2 rounded-xl text-[#5C6672] hover:text-[#1E242B] hover:bg-[#F3EFE6] transition-colors shrink-0 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>

          {/* Progress Bar */}
          <div className="flex-1 h-3.5 bg-[#F3EFE6] rounded-full overflow-hidden">
            <div
              className="h-full bg-[#16A34A] transition-all duration-300 rounded-full"
              style={{ width: `${Math.max(10, progressPercent)}%` }}
            />
          </div>

          {/* Question Step Counter & Hearts */}
          <div className="flex items-center gap-4 text-xs font-bold shrink-0">
            <span className="font-mono tabular-nums text-[#5C6672]">
              Q{currentIdx + 1} / {questions.length}
            </span>
            {combo >= 2 && (
              <span className="text-[#D97706] font-mono tabular-nums">
                {combo}連続正解
              </span>
            )}
            <span className="flex items-center gap-1 text-[#E11D48] font-mono tabular-nums">
              <Heart className="w-4 h-4 fill-[#E11D48]" />
              {hearts}
            </span>
          </div>
        </div>

        {/* Question Jump / Progress Selector */}
        <div className="flex flex-wrap items-center gap-1.5 pt-1 border-t border-[#E6E1D6]">
          <span className="text-[11px] font-bold text-[#5C6672] mr-1">
            {isSpecialChallenge
              ? `特別15問（＋${unit.xpReward}XP・順番に突破）：`
              : '問題切替：'}
          </span>
          {questions.map((q, qIndex) => {
            const isActive = qIndex === currentIdx;
            const isCleared = clearedIndices.includes(qIndex);
            const isLocked = isSpecialChallenge && qIndex > maxUnlockedIdx;
            return (
              <button
                key={q.id}
                type="button"
                disabled={isLocked}
                onClick={() => {
                  if (isLocked) return;
                  soundFX.playTileClick();
                  setCurrentIdx(qIndex);
                  setSelectedTileIndices([]);
                  setSelectedOptionId(null);
                  setShowSvoHint(false);
                  setStatus('idle');
                  setShuffleSeed((s) => s + 1);
                }}
                title={
                  isLocked
                    ? '前の問題を正解すると解放されます'
                    : `第${qIndex + 1}問`
                }
                className={`px-2.5 py-1 rounded-lg text-xs font-mono font-extrabold transition-all ${
                  isActive
                    ? isSpecialChallenge
                      ? 'bg-[#D97706] text-white cursor-pointer'
                      : 'bg-[#16A34A] text-white cursor-pointer'
                    : isCleared
                    ? 'bg-[#DCFCE7] text-[#15803D] border border-[#BBF7D0] cursor-pointer'
                    : isLocked
                    ? 'bg-[#F3EFE6]/60 text-[#94A3B8] cursor-not-allowed'
                    : 'bg-[#F3EFE6] text-[#5C6672] hover:text-[#1E242B] cursor-pointer'
                }`}
              >
                {isCleared ? `✓${qIndex + 1}` : `Q${qIndex + 1}`}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Exercise Card */}
      <div className="bg-white rounded-3xl border border-[#E6E1D6] p-6 md:p-8 space-y-6">
        {/* Exercise Type & Hint Toggle Row */}
        <div className="flex items-center justify-between gap-4">
          <div className="text-xs font-bold text-[#0284C7]">
            {currentQ.type === 'word-order' && '語順ブロック組み立て · WORD ORDER'}
            {currentQ.type === 'listening-tiles' && 'リスニング＆音つながり · LISTENING'}
            {currentQ.type === 'contextual-choice' && 'シーン別ニュアンス選択 · DIALOGUE'}
            {currentQ.type === 'core-image' && 'コアイメージ選択 · CORE CONCEPT'}
            {currentQ.type === 'vocab-choice' && '英検必須単語・語彙4択 · VOCABULARY'}
            {currentQ.type === 'speaking-eval' && 'AI音声発音採点 · SPEAKING EVALUATION'}
          </div>
          <button
            type="button"
            onClick={() => {
              soundFX.playTileClick();
              setShowSvoHint((v) => !v);
            }}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-[#F3EFE6] text-[#1E242B] hover:bg-[#E6E1D6] transition-colors whitespace-nowrap shrink-0"
          >
            <Lightbulb className="w-3.5 h-3.5 text-[#F59E0B]" />
            {showSvoHint ? '語順ガイドを隠す' : '語順の型（SVO）を見る'}
          </button>
        </div>

        {/* Question Prompt */}
        <div className="space-y-1.5">
          <h2 className="text-xl md:text-2xl font-extrabold text-[#1E242B] leading-snug">
            {currentQ.promptJa}
          </h2>
          {currentQ.subPrompt && (
            <p className="text-sm text-[#5C6672]">{currentQ.subPrompt}</p>
          )}
        </div>

        {/* Optional Visual Scene Banner (Cafe / Airport) or Mascot Prompt */}
        {currentQ.sceneImage ? (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center bg-[#FBF9F5] rounded-2xl border border-[#E6E1D6] p-4">
            <div className="md:col-span-5 h-36 rounded-xl overflow-hidden border border-[#E6E1D6] bg-[#F3EFE6]">
              <img
                src={currentQ.sceneImage}
                alt="Dialogue scenario"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="md:col-span-7 space-y-2">
              {currentQ.speakerLineEn ? (
                <>
                  <div className="text-xs font-bold text-[#5C6672]">
                    相手のセリフ
                  </div>
                  <p className="text-base font-extrabold text-[#1E242B]">
                    “{currentQ.speakerLineEn}”
                  </p>
                  <p className="text-xs text-[#5C6672]">
                    {currentQ.speakerLineJa}
                  </p>
                </>
              ) : (
                <>
                  <div className="text-xs font-bold text-[#5C6672]">
                    発音＆リズムガイド
                  </div>
                  <p className="text-xs font-mono text-[#0284C7]">
                    {currentQ.phoneticGuide}
                  </p>
                  <p className="text-xs font-semibold text-[#5C6672]">
                    カタカナリズム目安：{currentQ.katakanaRhythm}
                  </p>
                </>
              )}
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => speakEnglish(currentQ.englishAudioText, 1.0)}
                  className="btn-tactile-emerald px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Volume2 className="w-4 h-4" />
                  お手本音声 (1.0x)
                </button>
                <button
                  type="button"
                  onClick={() => speakEnglish(currentQ.englishAudioText, 0.68)}
                  className="btn-tactile-neutral px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Turtle className="w-4 h-4 text-[#0284C7]" />
                  ゆっくり聞く (0.7x)
                </button>
                {currentQ.speakerLineEn && (
                  <button
                    type="button"
                    onClick={() => speakEnglish(currentQ.speakerLineEn!, 1.0)}
                    className="btn-tactile-neutral px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Volume2 className="w-3.5 h-3.5 text-[#16A34A]" />
                    相手のセリフ
                  </button>
                )}
              </div>
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-4 bg-[#FBF9F5] rounded-2xl border border-[#E6E1D6] p-4">
            <img
              src={ASSETS.mascot}
              alt="Shiba tutor"
              referrerPolicy="no-referrer"
              className="w-16 h-16 rounded-2xl object-cover border border-[#E6E1D6] shrink-0"
            />
            <div className="flex-1 space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => speakEnglish(currentQ.englishAudioText, 1.0)}
                  className="btn-tactile-emerald px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Volume2 className="w-4 h-4" />
                  お手本音声 (1.0x)
                </button>
                <button
                  type="button"
                  onClick={() => speakEnglish(currentQ.englishAudioText, 0.68)}
                  className="btn-tactile-neutral px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Turtle className="w-4 h-4 text-[#0284C7]" />
                  ゆっくり聞く (0.7x)
                </button>
              </div>
              <p className="text-xs text-[#5C6672]">
                {currentQ.type === 'speaking-eval'
                  ? 'お手本音声を聞いてから、下の「発音スタート」ボタンを押して発音しましょう！'
                  : currentQ.type === 'vocab-choice' && status === 'idle'
                  ? 'お手本音声や各英単語選択肢の発音を手がかりに、空欄（ ___ ）に入る英単語を選びましょう！'
                  : status !== 'idle'
                  ? `発音リズム：${currentQ.katakanaRhythm}`
                  : '音声や文脈を手がかりに、最も自然な英語表現を選びましょう'}
              </p>
            </div>
          </div>
        )}

        {/* Optional SVO Visual Slot Guide when toggled */}
        {showSvoHint && (
          <div className="p-4 rounded-2xl bg-[#F3EFE6]/75 border border-[#E6E1D6] space-y-2">
            <div className="text-xs font-bold text-[#1E242B]">
              英語の語順設計図（この順番でブロックを並べます）：
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {currentQ.explanation.grammarBlocks.map((b, i) => (
                <React.Fragment key={i}>
                  <div
                    className={`px-3 py-1.5 rounded-xl border text-xs font-bold ${
                      ROLE_COLORS[b.role]
                    }`}
                  >
                    {b.label}：{b.japanese}
                  </div>
                  {i < currentQ.explanation.grammarBlocks.length - 1 && (
                    <span className="text-xs font-bold text-[#5C6672]">➔</span>
                  )}
                </React.Fragment>
              ))}
            </div>
          </div>
        )}

        {/* Exercise Body: Word-Order / Listening Tiles */}
        {(currentQ.type === 'word-order' ||
          currentQ.type === 'listening-tiles') && (
          <div className="space-y-6">
            {/* Answer Tray */}
            <div className="min-h-24 p-4 rounded-2xl bg-[#FBF9F5] border-2 border-dashed border-[#D5CEBF] flex flex-wrap items-center gap-2.5">
              {selectedTileIndices.length === 0 ? (
                <span className="text-sm text-[#5C6672] select-none">
                  下の単語タイルをクリックして、英語の語順に並べましょう…
                </span>
              ) : (
                selectedTileIndices.map((bankIdx) => {
                  const item = shuffledBank[bankIdx];
                  return (
                    <button
                      key={bankIdx}
                      type="button"
                      onClick={() => handleRemoveAnswerTile(bankIdx)}
                      className="btn-tactile-selected px-4 py-2.5 rounded-xl text-base font-bold whitespace-nowrap shrink-0"
                    >
                      {item.word}
                    </button>
                  );
                })
              )}
            </div>

            {/* Word Tile Bank */}
            <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
              {shuffledBank.map((item, idx) => {
                const isUsed = selectedTileIndices.includes(idx);
                return (
                  <button
                    key={idx}
                    type="button"
                    disabled={isUsed || status !== 'idle'}
                    onClick={() => handleSelectBankTile(idx)}
                    className={`px-4 py-2.5 rounded-xl text-base font-bold transition-all whitespace-nowrap shrink-0 ${
                      isUsed
                        ? 'bg-[#E6E1D6]/50 text-transparent border-2 border-[#E6E1D6] cursor-default select-none'
                        : 'btn-tactile-neutral'
                    }`}
                  >
                    {item.word}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Exercise Body: Contextual Choice / Core Image / Vocab Choice */}
        {(currentQ.type === 'contextual-choice' ||
          currentQ.type === 'core-image' ||
          currentQ.type === 'vocab-choice') &&
          shuffledOptions.length > 0 && (
            <div
              className={
                currentQ.type === 'vocab-choice'
                  ? 'grid grid-cols-1 sm:grid-cols-2 gap-3'
                  : 'space-y-3'
              }
            >
              {shuffledOptions.map((opt) => {
                const isSelected = selectedOptionId === opt.id;
                const cleanOptionText = opt.textEn
                  .replace(/\s*\([^)]*\)/g, '')
                  .trim();
                return (
                  <button
                    key={opt.id}
                    type="button"
                    disabled={status !== 'idle'}
                    onClick={() => {
                      soundFX.playTileClick();
                      setSelectedOptionId(opt.id);
                      speakEnglish(cleanOptionText, 1.0);
                    }}
                    className={`w-full text-left p-4 rounded-2xl transition-all flex items-center justify-between gap-4 cursor-pointer ${
                      isSelected ? 'btn-tactile-selected' : 'btn-tactile-neutral'
                    }`}
                  >
                    <div className="text-base md:text-lg font-extrabold">
                      {cleanOptionText}
                    </div>
                    <div
                      className={`w-6 h-6 rounded-full border-2 flex items-center justify-center shrink-0 text-xs font-bold ${
                        isSelected
                          ? 'border-[#0284C7] bg-[#0284C7] text-white'
                          : 'border-[#CBD5E1]'
                      }`}
                    >
                      {isSelected ? '✓' : ''}
                    </div>
                  </button>
                );
              })}
            </div>
          )}

        {/* Exercise Body: AI Speaking & Pronunciation Scoring (発音スタート) */}
        {currentQ.type === 'speaking-eval' && (
          <div className="space-y-4">
            <PronunciationScorer
              targetPhrase={currentQ.englishAudioText}
              phoneticGuide={currentQ.phoneticGuide}
              katakanaRhythm={currentQ.katakanaRhythm}
              soundChangeRule={currentQ.explanation.coreRule}
              phraseMeaningJa={
                currentQ.explanation.grammarBlocks[0]?.japanese || ''
              }
              onScored={(res) => {
                if (res.overallScore >= 60) {
                  setStatus('correct');
                  setCombo((c) => c + 1);
                } else {
                  setStatus('incorrect');
                  setCombo(0);
                }
              }}
            />

            {status === 'idle' && (
              <div className="pt-2 flex items-center justify-end">
                <button
                  type="button"
                  onClick={() => setStatus('correct')}
                  className="text-xs font-bold text-[#5C6672] hover:text-[#1E242B] underline cursor-pointer"
                >
                  声が出せない環境のため解説を見て次へ進む
                </button>
              </div>
            )}
          </div>
        )}

        {/* Action / Check Answer Footer Bar (for Tile & Choice Questions) */}
        {status === 'idle' && currentQ.type !== 'speaking-eval' && (
          <div className="pt-4 border-t border-[#E6E1D6] flex items-center justify-between">
            <button
              type="button"
              onClick={() => {
                soundFX.playTileClick();
                setSelectedTileIndices([]);
                setSelectedOptionId(null);
              }}
              className="px-4 py-2.5 rounded-xl text-xs font-bold text-[#5C6672] hover:text-[#1E242B] hover:bg-[#F3EFE6] transition-colors whitespace-nowrap shrink-0"
            >
              選択をクリア
            </button>

            <button
              type="button"
              disabled={!canSubmit}
              onClick={handleCheckAnswer}
              className={`px-8 py-3.5 rounded-2xl text-base font-extrabold transition-all whitespace-nowrap shrink-0 ${
                canSubmit
                  ? 'btn-tactile-emerald cursor-pointer'
                  : 'bg-[#E6E1D6] text-[#5C6672] cursor-not-allowed'
              }`}
            >
              回答をチェックする
            </button>
          </div>
        )}
      </div>

      {/* Bottom Slide-Up Feedback & "Why It Works" Explanation Drawer */}
      {status !== 'idle' && (
        <div
          className={`rounded-3xl border-2 p-6 md:p-8 space-y-5 transition-all ${
            status === 'correct'
              ? 'bg-[#F0FDF4] border-[#16A34A]'
              : 'bg-[#FFF1F2] border-[#E11D48]'
          }`}
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              {status === 'correct' ? (
                <CheckCircle2 className="w-7 h-7 text-[#16A34A] shrink-0 mt-0.5" />
              ) : (
                <AlertCircle className="w-7 h-7 text-[#E11D48] shrink-0 mt-0.5" />
              )}
              <div>
                <div
                  className={`text-xs font-extrabold ${
                    status === 'correct' ? 'text-[#15803D]' : 'text-[#BE123C]'
                  }`}
                >
                  {status === 'correct'
                    ? '✓ 正解！バッチリです'
                    : '✕ おしい！語順とコアイメージを確認しましょう'}
                </div>
                <h3 className="text-lg md:text-xl font-extrabold text-[#1E242B] mt-0.5">
                  {currentQ.explanation.headline}
                </h3>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {status === 'incorrect' && (
                <button
                  type="button"
                  onClick={handleRetryCurrent}
                  className={`${
                    isSpecialChallenge
                      ? 'btn-tactile-amber px-5 py-3 text-sm font-extrabold'
                      : 'btn-tactile-neutral px-4 py-3 text-xs font-bold'
                  } rounded-xl flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer`}
                >
                  <RotateCcw className="w-4 h-4" />
                  {isSpecialChallenge
                    ? 'もう一度解いて突破する'
                    : 'もう一度解く'}
                </button>
              )}
              {(!isSpecialChallenge || status === 'correct') && (
                <button
                  type="button"
                  onClick={handleNext}
                  className="btn-tactile-emerald px-6 py-3 rounded-xl text-sm font-extrabold flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {currentIdx + 1 < questions.length ? '次の問題へ' : '結果を見る（XP獲得）'}
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          {/* Correct Sentence + Audio Strip */}
          <div className="p-4 rounded-2xl bg-white border border-[#E6E1D6] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-1">
              <div className="text-xs font-semibold text-[#5C6672]">
                お手本フレーズ · 英語の語順直訳：{currentQ.explanation.literalOrder}
              </div>
              <div className="text-lg font-extrabold text-[#1E242B]">
                {currentQ.englishAudioText}
              </div>
              <div className="text-xs font-mono text-[#0284C7]">
                {currentQ.phoneticGuide} · {currentQ.katakanaRhythm}
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => speakEnglish(currentQ.englishAudioText, 1.0)}
                className="btn-tactile-neutral px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 whitespace-nowrap shrink-0"
              >
                <Volume2 className="w-4 h-4 text-[#16A34A]" />
                1.0x
              </button>
              <button
                type="button"
                onClick={() => speakEnglish(currentQ.englishAudioText, 0.68)}
                className="btn-tactile-neutral px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 whitespace-nowrap shrink-0"
              >
                <Turtle className="w-4 h-4 text-[#0284C7]" />
                0.7x
              </button>
            </div>
          </div>

          {/* Visual SVO Block Breakdown */}
          <div className="space-y-2">
            <div className="text-xs font-bold text-[#1E242B]">
              ブロック別・語順の構造分解：
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {currentQ.explanation.grammarBlocks.map((block, idx) => (
                <div
                  key={idx}
                  className={`p-3 rounded-xl border ${ROLE_COLORS[block.role]}`}
                >
                  <div className="text-[11px] font-bold opacity-85">
                    {block.label}
                  </div>
                  <div className="text-base font-extrabold mt-0.5">
                    {block.english}
                  </div>
                  <div className="text-xs font-medium mt-0.5">
                    {block.japanese}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Core Rule, Meaning & Nuance Note */}
          <div className="text-sm text-[#1E242B] leading-relaxed space-y-2.5 bg-white/80 p-4 rounded-2xl border border-[#E6E1D6]">
            <p className="whitespace-pre-line">
              <strong>意味・解説：</strong>
              {currentQ.explanation.coreRule}
            </p>
            <p className="text-xs text-[#5C6672]">
              <strong>ワンポイント：</strong>
              {currentQ.explanation.nuanceNote}
            </p>

            {/* Meaning of Each Option (shown only after answering) */}
            {currentQ.options && currentQ.options.length > 0 && (
              <div className="pt-2 border-t border-[#E6E1D6] space-y-1.5">
                <div className="text-xs font-bold text-[#1E242B]">
                  各選択肢の意味：
                </div>
                <div className="grid grid-cols-1 gap-1.5">
                  {currentQ.options.map((opt) => {
                    const isCorrectOpt = opt.id === currentQ.correctOptionId;
                    const cleanOptText = opt.textEn
                      .replace(/\s*\([^)]*\)/g, '')
                      .trim();
                    return (
                      <div
                        key={opt.id}
                        className={`text-xs px-3 py-2 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-1 ${
                          isCorrectOpt
                            ? 'bg-[#F0FDF4] border-[#BBF7D0] text-[#15803D]'
                            : 'bg-[#FBF9F5] border-[#E6E1D6] text-[#5C6672]'
                        }`}
                      >
                        <span className="font-extrabold">
                          {isCorrectOpt ? '✓ 正解：' : '・'}
                          {cleanOptText}
                        </span>
                        <span className="text-[11px]">{opt.labelJa}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
