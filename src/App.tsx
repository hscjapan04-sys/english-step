import React, { useState, useMemo, useEffect } from 'react';
import {
  Play,
  Check,
  BookOpen,
  Volume2,
  Turtle,
  Bookmark,
  Flame,
  Trophy,
  Sparkles,
  Search,
  RotateCcw,
  ArrowRight,
  Compass,
  VolumeX,
  Award,
  Layers,
  Settings,
  X,
  Gift,
  Lock,
  MessageCircle,
} from 'lucide-react';
import {
  SKILL_NODES,
  PHRASEBOOK_ITEMS,
  ASSETS,
  SkillNode,
  LessonQuestion,
} from './data/curriculum';
import { EikenGradeCourse } from './data/eikenBasic';
import { EIKEN_GRADES, convertEikenGradeToSkillNode } from './data/eikenAdvanced';
import { SPECIAL_CHALLENGE_NODE } from './data/specialChallenge';
import { EikenHub } from './components/EikenHub';
import { NativeTrainingSlider } from './components/NativeTrainingSlider';
import { LessonStage } from './components/LessonStage';
import { GrammarSimulator } from './components/GrammarSimulator';
import { AIConversationSprint } from './components/AIConversationSprint';
import {
  TreasureChestModal,
  TreasureChestIcon,
  ChestRewardOutcome,
} from './components/TreasureChestModal';
import {
  BgThemeId,
  DEFAULT_BG_THEMES,
  CHEST_BG_THEMES,
  ALL_BG_THEMES,
  drawRandomChestTheme,
} from './data/bgThemes';
import { speakEnglish, soundFX, setAppAudioMuted } from './utils/speech';

type ActiveTab =
  | 'map'
  | 'conversation'
  | 'simulator'
  | 'review'
  | 'phrasebook';
type CurriculumTrack = 'eiken' | 'core';

interface SavedRewardProgress {
  totalXp: number;
  goalRoundNumber: number;
  goalRoundXp: number;
  chestOpenedInRound: boolean;
}

const DUPLICATE_CHEST_BONUS_XP = 50;

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('map');
  const [curriculumTrack, setCurriculumTrack] = useState<CurriculumTrack>('eiken');
  const [activeLessonUnit, setActiveLessonUnit] = useState<SkillNode | null>(null);
  const [customReviewQuestions, setCustomReviewQuestions] = useState<LessonQuestion[] | undefined>(undefined);

  // Unlocked Treasure Chest Background Themes (persisted)
  const [unlockedChestThemeIds, setUnlockedChestThemeIds] = useState<BgThemeId[]>(() => {
    try {
      const raw = localStorage.getItem('englishstep_unlocked_chest_themes');
      if (raw) {
        const parsed = JSON.parse(raw) as BgThemeId[];
        if (Array.isArray(parsed)) {
          return parsed.filter((id) => CHEST_BG_THEMES.some((t) => t.id === id));
        }
      }
    } catch {
      // ignore storage errors
    }
    return [];
  });

  // Background color theme & settings modal state
  const [bgThemeId, setBgThemeId] = useState<BgThemeId>(() => {
    try {
      const saved = localStorage.getItem('englishstep_bg_theme') as BgThemeId | null;
      if (saved && ALL_BG_THEMES.some((o) => o.id === saved)) {
        return saved;
      }
    } catch {
      // ignore storage errors
    }
    return 'white';
  });
  const [isSettingsOpen, setIsSettingsOpen] = useState<boolean>(false);

  const currentBgTheme = useMemo(
    () => ALL_BG_THEMES.find((t) => t.id === bgThemeId) || DEFAULT_BG_THEMES[0],
    [bgThemeId]
  );

  useEffect(() => {
    document.body.style.backgroundColor = currentBgTheme.bodyHex;
    try {
      localStorage.setItem('englishstep_bg_theme', currentBgTheme.id);
    } catch {
      // ignore
    }
  }, [currentBgTheme]);

  useEffect(() => {
    try {
      localStorage.setItem(
        'englishstep_unlocked_chest_themes',
        JSON.stringify(unlockedChestThemeIds)
      );
    } catch {
      // ignore
    }
  }, [unlockedChestThemeIds]);

  // User learning & Daily Goal Treasure Chest round state (starts at 0 XP)
  const initialProgress = useMemo<SavedRewardProgress>(() => {
    try {
      localStorage.removeItem('englishstep_reward_progress');
      const raw = localStorage.getItem('englishstep_reward_progress_v2');
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<SavedRewardProgress>;
        if (
          typeof parsed.totalXp === 'number' &&
          typeof parsed.goalRoundNumber === 'number' &&
          typeof parsed.goalRoundXp === 'number' &&
          typeof parsed.chestOpenedInRound === 'boolean'
        ) {
          return {
            totalXp: Math.max(0, parsed.totalXp),
            goalRoundNumber: Math.max(1, parsed.goalRoundNumber),
            goalRoundXp: Math.max(0, parsed.goalRoundXp),
            chestOpenedInRound: parsed.chestOpenedInRound,
          };
        }
      }
    } catch {
      // ignore
    }
    return {
      totalXp: 0,
      goalRoundNumber: 1,
      goalRoundXp: 0,
      chestOpenedInRound: false,
    };
  }, []);

  const [completedUnitIds, setCompletedUnitIds] = useState<string[]>([]);
  const [xp, setXp] = useState<number>(initialProgress.totalXp);
  const [dailyGoalXp] = useState<number>(200);
  const [goalRoundNumber, setGoalRoundNumber] = useState<number>(
    initialProgress.goalRoundNumber
  );
  const [goalRoundXp, setGoalRoundXp] = useState<number>(
    initialProgress.goalRoundXp
  );
  const [chestOpenedInRound, setChestOpenedInRound] = useState<boolean>(
    initialProgress.chestOpenedInRound
  );
  const [isChestModalOpen, setIsChestModalOpen] = useState<boolean>(false);
  const [openedChestReward, setOpenedChestReward] =
    useState<ChestRewardOutcome | null>(null);

  const [streakDays] = useState<number>(7);
  const [selectedGuideUnit, setSelectedGuideUnit] = useState<SkillNode>(SKILL_NODES[0]);
  const [selectedEikenGrade, setSelectedEikenGrade] = useState<EikenGradeCourse>(
    EIKEN_GRADES[2] || EIKEN_GRADES[0]
  );
  const [soundMuted, setSoundMuted] = useState<boolean>(() => soundFX.muted);

  const totalEikenQuestions = useMemo(
    () => EIKEN_GRADES.reduce((sum, g) => sum + g.questions.length, 0),
    []
  );
  const totalCoreQuestions = useMemo(
    () => SKILL_NODES.reduce((sum, u) => sum + u.questions.length, 0),
    []
  );

  useEffect(() => {
    try {
      const toSave: SavedRewardProgress = {
        totalXp: xp,
        goalRoundNumber,
        goalRoundXp,
        chestOpenedInRound,
      };
      localStorage.setItem(
        'englishstep_reward_progress_v2',
        JSON.stringify(toSave)
      );
    } catch {
      // ignore
    }
  }, [xp, goalRoundNumber, goalRoundXp, chestOpenedInRound]);

  const earnLearningXp = (amount: number) => {
    if (amount <= 0) return;
    setXp((prev) => prev + amount);
    setGoalRoundXp((prev) => prev + amount);
  };

  const handleOpenTreasureChest = () => {
    if (chestOpenedInRound) return;
    soundFX.playFanfare();
    const drawnTheme = drawRandomChestTheme();
    const alreadyOwned = unlockedChestThemeIds.includes(drawnTheme.id);

    if (alreadyOwned) {
      setXp((prev) => prev + DUPLICATE_CHEST_BONUS_XP);
      setGoalRoundXp((prev) => prev + DUPLICATE_CHEST_BONUS_XP);
      setOpenedChestReward({
        theme: drawnTheme,
        isDuplicate: true,
        bonusXpEarned: DUPLICATE_CHEST_BONUS_XP,
      });
    } else {
      setUnlockedChestThemeIds((prev) =>
        prev.includes(drawnTheme.id) ? prev : [...prev, drawnTheme.id]
      );
      setOpenedChestReward({
        theme: drawnTheme,
        isDuplicate: false,
        bonusXpEarned: 0,
      });
    }
    setChestOpenedInRound(true);
  };

  const handleResetGoalForNextRound = () => {
    soundFX.playTileClick();
    setGoalRoundXp((prev) => Math.max(0, prev - dailyGoalXp));
    setChestOpenedInRound(false);
    setGoalRoundNumber((prev) => prev + 1);
    setOpenedChestReward(null);
    setIsChestModalOpen(false);
  };

  // Pre-seed tricky questions in weak-point review
  const [mistakeBank, setMistakeBank] = useState<LessonQuestion[]>([
    EIKEN_GRADES[1].questions[0], // 3級: look forward to seeing
    EIKEN_GRADES[2].questions[4], // 準2級: If I had more free time
    EIKEN_GRADES[3].questions[2], // 2級: prevent O from -ing
  ]);

  // Phrasebook state
  const [savedPhraseIds, setSavedPhraseIds] = useState<string[]>(['ph-1', 'ph-3']);
  const [phraseFilter, setPhraseFilter] = useState<string>('すべて');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const handleStartUnit = (unit: SkillNode) => {
    soundFX.playTileClick();
    setCustomReviewQuestions(undefined);
    setActiveLessonUnit(unit);
  };

  const handleStartWeakPointReview = () => {
    if (mistakeBank.length === 0) return;
    soundFX.playTileClick();
    setCustomReviewQuestions(mistakeBank);
    setActiveLessonUnit({
      ...SKILL_NODES[0],
      id: 'weak-point-review',
      title: '弱点克服パーソナル演習',
      xpReward: 40,
    });
  };

  const handleCompleteLesson = (xpEarned: number, newMistakes: LessonQuestion[]) => {
    earnLearningXp(xpEarned);
    if (activeLessonUnit && activeLessonUnit.id !== 'weak-point-review') {
      setCompletedUnitIds((prev) =>
        prev.includes(activeLessonUnit.id) ? prev : [...prev, activeLessonUnit.id]
      );
    }

    if (activeLessonUnit?.id === 'weak-point-review' && newMistakes.length === 0) {
      setMistakeBank([]);
    } else if (newMistakes.length > 0) {
      setMistakeBank((prev) => {
        const merged = [...prev];
        newMistakes.forEach((m) => {
          if (!merged.some((existing) => existing.id === m.id)) {
            merged.push(m);
          }
        });
        return merged;
      });
    }

    setActiveLessonUnit(null);
    setCustomReviewQuestions(undefined);
  };

  const togglePhraseBookmark = (id: string) => {
    soundFX.playTileClick();
    setSavedPhraseIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSetSoundMuted = (nextMuted: boolean) => {
    setAppAudioMuted(nextMuted);
    setSoundMuted(nextMuted);
  };

  const toggleMute = () => {
    handleSetSoundMuted(!soundMuted);
  };

  // Next recommended unit for primary CTA
  const nextRecommendedUnit = useMemo(() => {
    if (curriculumTrack === 'eiken') {
      return convertEikenGradeToSkillNode(selectedEikenGrade);
    }
    return (
      SKILL_NODES.find((u) => !completedUnitIds.includes(u.id)) || SKILL_NODES[0]
    );
  }, [curriculumTrack, selectedEikenGrade, completedUnitIds]);

  const filteredPhrases = useMemo(() => {
    return PHRASEBOOK_ITEMS.filter((item) => {
      const matchesCategory =
        phraseFilter === 'すべて'
          ? true
          : phraseFilter === '保存済み'
          ? savedPhraseIds.includes(item.id)
          : item.category === phraseFilter;
      const matchesQuery =
        !searchQuery.trim() ||
        item.english.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.japanese.includes(searchQuery) ||
        item.coreNuance.includes(searchQuery);
      return matchesCategory && matchesQuery;
    });
  }, [phraseFilter, searchQuery, savedPhraseIds]);

  const cappedRoundXp = Math.min(dailyGoalXp, goalRoundXp);
  const carryOverXp = Math.max(0, goalRoundXp - dailyGoalXp);
  const dailyProgressPct = Math.min(
    100,
    Math.round((goalRoundXp / dailyGoalXp) * 100)
  );
  const isDailyGoalComplete = goalRoundXp >= dailyGoalXp;

  // Right-rail guide content adapts to whether Eiken or Core track is active
  const activeGuideNode = useMemo(() => {
    if (curriculumTrack === 'eiken') {
      return convertEikenGradeToSkillNode(selectedEikenGrade);
    }
    return selectedGuideUnit;
  }, [curriculumTrack, selectedEikenGrade, selectedGuideUnit]);

  return (
    <div
      className={`min-h-screen flex flex-col text-[#1E242B] transition-colors duration-200 ${currentBgTheme.pageBgClass}`}
    >
      {/* Top Bar with Top-Right Settings Button */}
      <header
        className={`sticky top-0 z-30 backdrop-blur-xs border-b transition-colors duration-200 ${currentBgTheme.headerBgClass}`}
      >
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-6 px-6 py-4 relative">
          {/* Zone 1: Brand icon + wordmark */}
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              setActiveLessonUnit(null);
              setActiveTab('map');
            }}
            className="inline-flex items-center gap-2.5 text-xl font-extrabold tracking-tight text-[#16A34A] font-display whitespace-nowrap shrink-0"
          >
            <img
              src={ASSETS.appIcon}
              alt="EnglishStep アイコン"
              onError={(e) => {
                e.currentTarget.src = ASSETS.mascot;
              }}
              className="w-8 h-8 rounded-xl object-cover border border-[#16A34A]/35 shadow-2xs shrink-0"
            />
            <span>EnglishStep</span>
          </a>

          {/* Zone 2: Navigation links */}
          <nav
            className={`hidden md:flex items-center gap-5 lg:gap-6 text-sm font-bold ${currentBgTheme.navTextClass}`}
          >
            <a
              href="#map"
              onClick={(e) => {
                e.preventDefault();
                soundFX.playTileClick();
                setActiveLessonUnit(null);
                setActiveTab('map');
              }}
              className={`py-1 transition-colors whitespace-nowrap shrink-0 border-b-2 ${
                activeTab === 'map' && !activeLessonUnit
                  ? currentBgTheme.navActiveClass
                  : 'border-transparent hover:opacity-80'
              }`}
            >
              英検・学習マップ
            </a>
            <a
              href="#conversation"
              onClick={(e) => {
                e.preventDefault();
                soundFX.playTileClick();
                setActiveLessonUnit(null);
                setActiveTab('conversation');
              }}
              className={`py-1 transition-colors whitespace-nowrap shrink-0 border-b-2 flex items-center gap-1 ${
                activeTab === 'conversation' && !activeLessonUnit
                  ? currentBgTheme.navActiveClass
                  : 'border-transparent hover:opacity-80'
              }`}
            >
              <MessageCircle className="w-3.5 h-3.5 text-[#0284C7]" />
              <span>AIと60秒英会話</span>
            </a>
            <a
              href="#simulator"
              onClick={(e) => {
                e.preventDefault();
                soundFX.playTileClick();
                setActiveLessonUnit(null);
                setActiveTab('simulator');
              }}
              className={`py-1 transition-colors whitespace-nowrap shrink-0 border-b-2 ${
                activeTab === 'simulator' && !activeLessonUnit
                  ? currentBgTheme.navActiveClass
                  : 'border-transparent hover:opacity-80'
              }`}
            >
              文法シミュレーター
            </a>
            <a
              href="#review"
              onClick={(e) => {
                e.preventDefault();
                soundFX.playTileClick();
                setActiveLessonUnit(null);
                setActiveTab('review');
              }}
              className={`py-1 transition-colors whitespace-nowrap shrink-0 border-b-2 ${
                activeTab === 'review' && !activeLessonUnit
                  ? currentBgTheme.navActiveClass
                  : 'border-transparent hover:opacity-80'
              }`}
            >
              弱点復習 ({mistakeBank.length})
            </a>
            <a
              href="#phrasebook"
              onClick={(e) => {
                e.preventDefault();
                soundFX.playTileClick();
                setActiveLessonUnit(null);
                setActiveTab('phrasebook');
              }}
              className={`py-1 transition-colors whitespace-nowrap shrink-0 border-b-2 ${
                activeTab === 'phrasebook' && !activeLessonUnit
                  ? currentBgTheme.navActiveClass
                  : 'border-transparent hover:opacity-80'
              }`}
            >
              フレーズ帳
            </a>
          </nav>

          {/* Zone 3: Primary Lesson CTA + Top-Right Settings Button */}
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => handleStartUnit(nextRecommendedUnit)}
              className="btn-tactile-emerald px-4 py-2 rounded-xl text-xs font-extrabold whitespace-nowrap shrink-0 cursor-pointer"
            >
              レッスンを始める
            </button>

            <button
              type="button"
              onClick={() => {
                soundFX.playTileClick();
                setIsSettingsOpen((prev) => !prev);
              }}
              aria-label="設定を開く"
              className="btn-tactile-neutral px-3.5 py-2 rounded-xl text-xs font-extrabold flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Settings className="w-4 h-4 text-[#1E242B]" />
              <span>設定</span>
              {soundMuted && (
                <VolumeX
                  className="w-3.5 h-3.5 text-[#E11D48] shrink-0"
                  aria-label="消音中"
                />
              )}
              <span
                className="w-3 h-3 rounded-full border shrink-0"
                style={{
                  backgroundColor: currentBgTheme.swatchHex,
                  borderColor: currentBgTheme.swatchBorder,
                }}
              />
            </button>
          </div>

          {/* Top-Right Settings Popover Panel */}
          {isSettingsOpen && (
            <>
              <div
                className="fixed inset-0 z-40"
                onClick={() => setIsSettingsOpen(false)}
              />
              <div className="absolute right-6 top-full mt-2 z-50 w-88 sm:w-96 bg-white rounded-3xl border-2 border-[#E6E1D6] shadow-xl p-5 space-y-4 text-[#1E242B]">
                <div className="flex items-center justify-between border-b border-[#E6E1D6] pb-3">
                  <div className="flex items-center gap-2">
                    <Settings className="w-4 h-4 text-[#16A34A]" />
                    <h3 className="text-sm font-extrabold text-[#1E242B]">
                      音量・背景カラー設定
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsSettingsOpen(false)}
                    className="p-1 rounded-lg text-[#5C6672] hover:text-[#1E242B] hover:bg-[#F3EFE6] cursor-pointer"
                    aria-label="設定を閉じる"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {/* EnglishStep Global Volume ON / OFF Switch */}
                <div className="p-3.5 rounded-2xl bg-[#FBF9F5] border border-[#E6E1D6] space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-extrabold text-[#1E242B] flex items-center gap-1.5">
                      {soundMuted ? (
                        <VolumeX className="w-4 h-4 text-[#E11D48]" />
                      ) : (
                        <Volume2 className="w-4 h-4 text-[#16A34A]" />
                      )}
                      <span>EnglishStep 音量</span>
                    </span>
                    <span
                      className={`text-[11px] font-extrabold ${
                        soundMuted ? 'text-[#E11D48]' : 'text-[#16A34A]'
                      }`}
                    >
                      {soundMuted ? '現在：OFF（消音中）' : '現在：ON'}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => handleSetSoundMuted(false)}
                      className={`py-2.5 px-3 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 border-2 transition-all cursor-pointer ${
                        !soundMuted
                          ? 'bg-[#DCFCE7] border-[#16A34A] text-[#15803D] shadow-2xs'
                          : 'bg-white border-[#E6E1D6] text-[#5C6672] hover:border-[#CBD5E1]'
                      }`}
                    >
                      <Volume2 className="w-4 h-4 shrink-0" />
                      <span>音量 ON</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleSetSoundMuted(true)}
                      className={`py-2.5 px-3 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 border-2 transition-all cursor-pointer ${
                        soundMuted
                          ? 'bg-[#FFE4E6] border-[#E11D48] text-[#BE123C] shadow-2xs'
                          : 'bg-white border-[#E6E1D6] text-[#5C6672] hover:border-[#CBD5E1]'
                      }`}
                    >
                      <VolumeX className="w-4 h-4 shrink-0" />
                      <span>音量 OFF</span>
                    </button>
                  </div>

                  <p className="text-[11px] text-[#5C6672] leading-snug">
                    お手本英語の読み上げ音声と効果音をまとめてON・OFFできます。
                  </p>
                </div>

                {/* 5 Initial Default Background Colors */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs font-bold text-[#5C6672]">
                    <span>基本カラー（5色）</span>
                    <span className="text-[#16A34A] font-extrabold">
                      現在：{currentBgTheme.label}
                    </span>
                  </div>

                  <div className="grid grid-cols-5 gap-2">
                    {DEFAULT_BG_THEMES.map((theme) => {
                      const isSelected = theme.id === bgThemeId;
                      return (
                        <button
                          key={theme.id}
                          type="button"
                          onClick={() => {
                            soundFX.playTileClick();
                            setBgThemeId(theme.id);
                          }}
                          className={`p-2 rounded-2xl border-2 flex flex-col items-center gap-1.5 transition-all cursor-pointer ${
                            isSelected
                              ? 'border-[#16A34A] bg-[#F0FDF4]'
                              : 'border-[#E6E1D6] bg-[#FBF9F5] hover:border-[#CBD5E1]'
                          }`}
                        >
                          <span
                            className="w-8 h-8 rounded-xl border-2 flex items-center justify-center shadow-2xs"
                            style={{
                              backgroundColor: theme.swatchHex,
                              borderColor: theme.swatchBorder,
                            }}
                          >
                            {isSelected && (
                              <Check
                                className={`w-4 h-4 ${
                                  theme.isDarkSwatch
                                    ? 'text-white'
                                    : 'text-[#16A34A]'
                                }`}
                              />
                            )}
                          </span>
                          <span className="text-[11px] font-extrabold text-[#1E242B] whitespace-nowrap">
                            {theme.label}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* 8 Treasure Chest Reward Background Colors */}
                <div className="pt-3 border-t border-[#E6E1D6] space-y-2">
                  <div className="flex items-center justify-between text-xs font-bold text-[#5C6672]">
                    <span className="flex items-center gap-1.5">
                      <Gift className="w-3.5 h-3.5 text-[#D97706]" />
                      <span>宝箱限定カラー（全8色）</span>
                    </span>
                    <span className="font-mono tabular-nums text-[#D97706] font-extrabold">
                      解放：{unlockedChestThemeIds.length}/{CHEST_BG_THEMES.length}色
                    </span>
                  </div>

                  <div className="grid grid-cols-4 gap-2">
                    {CHEST_BG_THEMES.map((theme) => {
                      const isUnlocked = unlockedChestThemeIds.includes(theme.id);
                      const isSelected = theme.id === bgThemeId;

                      return (
                        <button
                          key={theme.id}
                          type="button"
                          disabled={!isUnlocked}
                          onClick={() => {
                            if (!isUnlocked) return;
                            soundFX.playTileClick();
                            setBgThemeId(theme.id);
                          }}
                          title={
                            isUnlocked
                              ? `${theme.label}に変更`
                              : 'デイリー目標100%の宝箱から均等確率で獲得できます'
                          }
                          className={`p-2 rounded-2xl border-2 flex flex-col items-center gap-1 transition-all ${
                            !isUnlocked
                              ? 'border-[#E6E1D6] bg-[#F3EFE6]/65 opacity-75 cursor-not-allowed'
                              : isSelected
                              ? 'border-[#16A34A] bg-[#F0FDF4] cursor-pointer'
                              : 'border-[#E6E1D6] bg-[#FBF9F5] hover:border-[#CBD5E1] cursor-pointer'
                          }`}
                        >
                          <span
                            className="w-8 h-8 rounded-xl border-2 flex items-center justify-center shadow-2xs"
                            style={
                              isUnlocked
                                ? {
                                    backgroundColor: theme.swatchHex,
                                    borderColor: theme.swatchBorder,
                                  }
                                : {
                                    backgroundColor: '#E2E8F0',
                                    borderColor: '#CBD5E1',
                                  }
                            }
                          >
                            {!isUnlocked ? (
                              <Lock className="w-3.5 h-3.5 text-[#64748B]" />
                            ) : isSelected ? (
                              <Check
                                className={`w-4 h-4 ${
                                  theme.isDarkSwatch
                                    ? 'text-white'
                                    : 'text-[#1E242B]'
                                }`}
                              />
                            ) : null}
                          </span>
                          <span className="text-[10px] font-extrabold text-[#1E242B] truncate max-w-full">
                            {theme.label}
                          </span>
                          {!isUnlocked && (
                            <span className="text-[9px] font-bold text-[#64748B] leading-none">
                              未獲得
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </>
          )}
        </div>

        {/* Mobile Tab Switcher (only shown on narrow screens) */}
        {!activeLessonUnit && (
          <div className="flex md:hidden items-center justify-around border-t border-[#E6E1D6] bg-white px-2 py-2 overflow-x-auto">
            {(
              [
                { id: 'map', label: '英検・マップ' },
                { id: 'conversation', label: 'AI英会話(60秒)' },
                { id: 'simulator', label: '文法ラボ' },
                { id: 'review', label: `弱点 (${mistakeBank.length})` },
                { id: 'phrasebook', label: 'フレーズ帳' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  soundFX.playTileClick();
                  setActiveTab(tab.id);
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap shrink-0 ${
                  activeTab === tab.id
                    ? 'bg-[#F3EFE6] text-[#16A34A]'
                    : 'text-[#5C6672]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        )}
      </header>

      {/* Main Content Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-6 py-8">
        {activeLessonUnit ? (
          <LessonStage
            unit={activeLessonUnit}
            customQuestions={customReviewQuestions}
            onCompleteLesson={handleCompleteLesson}
            onExit={() => setActiveLessonUnit(null)}
          />
        ) : activeTab === 'map' ? (
          /* Two-Column Balanced Desktop Layout for Learning Map + Contextual Tutor Rail */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left 7 Columns: Winding Interactive Skill Path & Eiken 4~1 Grade Hub */}
            <div className="lg:col-span-7 space-y-6">
              {/* Hero Welcome Banner */}
              <div className="bg-white rounded-3xl border border-[#E6E1D6] p-6 md:p-8 flex flex-col sm:flex-row items-center justify-between gap-6">
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#5C6672]">
                    <span>英検4級〜1級 完全対応（全{totalEikenQuestions}問）</span>
                    <span aria-hidden="true">·</span>
                    <span>全コースに必須英単語4択を収録</span>
                  </div>
                  <h1 className="text-2xl md:text-3xl font-extrabold text-[#1E242B] tracking-tight">
                    英検4級から1級まで「英単語＆なぜそうなるか」が直感でわかる
                  </h1>
                  <p className="text-sm text-[#5C6672] leading-relaxed">
                    4級・3級・準2級・2級・準1級・1級のすべてに「必須英単語4択パート」を収録！熟語・文法・会話・語順整序・リスニングまでパート別でもまとめてでも特訓できます。
                  </p>
                  <div className="pt-2 flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() => handleStartUnit(nextRecommendedUnit)}
                      className="btn-tactile-emerald px-5 py-3 rounded-2xl text-sm font-extrabold flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Play className="w-4 h-4 fill-current" />
                      {curriculumTrack === 'eiken'
                        ? `${selectedEikenGrade.gradeLabel}（全${selectedEikenGrade.questions.length}問）をスタート`
                        : `${nextRecommendedUnit.title} を始める`}
                    </button>
                    {curriculumTrack === 'eiken' && selectedEikenGrade.parts[0] && (
                      <button
                        type="button"
                        onClick={() =>
                          handleStartUnit(
                            convertEikenGradeToSkillNode(selectedEikenGrade, {
                              partId: selectedEikenGrade.parts[0].id,
                            })
                          )
                        }
                        className="btn-tactile-amber px-4 py-3 rounded-2xl text-xs font-extrabold flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <Sparkles className="w-4 h-4" />
                        {selectedEikenGrade.shortBadge}の単語問題だけ特訓
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        soundFX.playTileClick();
                        setActiveTab('conversation');
                      }}
                      className="btn-tactile-sky px-4 py-3 rounded-2xl text-xs font-extrabold flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <MessageCircle className="w-4 h-4" />
                      AIと60秒英会話
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        soundFX.playTileClick();
                        setActiveTab('simulator');
                      }}
                      className="btn-tactile-neutral px-4 py-3 rounded-2xl text-xs font-bold flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Compass className="w-4 h-4 text-[#0284C7]" />
                      文法シミュレーター
                    </button>
                  </div>
                </div>

                <img
                  src={ASSETS.mascot}
                  alt="Shiba learning mascot"
                  referrerPolicy="no-referrer"
                  className="w-28 h-28 md:w-32 md:h-32 rounded-3xl object-cover border-2 border-[#E6E1D6] shrink-0"
                />
              </div>

              {/* 60-Second AI Daily Conversation Sprint Card */}
              <div className="bg-[#F0F9FF] rounded-3xl border-2 border-[#0284C7] p-5 md:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
                <div className="flex items-start gap-4">
                  <div className="w-14 h-14 rounded-2xl bg-[#E0F2FE] border-2 border-[#0284C7] flex flex-col items-center justify-center shrink-0 text-[#0369A1] font-mono font-extrabold">
                    <MessageCircle className="w-5 h-5 text-[#0284C7]" />
                    <span className="text-[11px] leading-tight mt-0.5">60秒</span>
                  </div>
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-[#0369A1]">
                      <span>NEW · AIスピーキング実践</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">60秒日常英会話ラリー</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums text-[#16A34A] font-extrabold">
                        最大 +120 XP
                      </span>
                    </div>
                    <h2 className="text-lg md:text-xl font-extrabold text-[#1E242B]">
                      AIパートナー・Emmaと60秒でたくさん英語を話そう！
                    </h2>
                    <p className="text-xs md:text-sm text-[#5C6672] leading-relaxed">
                      あなたから「How are you?」と話しかけても、AIから質問してもらってもOK！自然な返答・日本語訳・より自然な表現アドバイスつきでテンポよく会話できます。
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    soundFX.playTileClick();
                    setActiveTab('conversation');
                  }}
                  className="btn-tactile-sky px-5 py-3.5 rounded-2xl text-sm font-extrabold flex items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>60秒英会話を始める</span>
                </button>
              </div>

              {/* Special 15-Question / +200 XP Grand Slam Challenge Card */}
              <div className="bg-[#FFFBEB] rounded-3xl border-2 border-[#F59E0B] p-5 md:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
                <div className="flex items-start gap-4">
                  <div className="w-14 h-14 rounded-2xl bg-[#FEF3C7] border-2 border-[#F59E0B] flex flex-col items-center justify-center shrink-0 text-[#B45309] font-mono font-extrabold">
                    <Sparkles className="w-5 h-5 text-[#D97706]" />
                    <span className="text-[11px] leading-tight mt-0.5">15問</span>
                  </div>
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-[#B45309]">
                      <span>特別問題チャレンジ</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">全15問（順番突破）</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums text-[#D97706] font-extrabold">
                        クリア報酬 +200 XP（宝箱1回分！）
                      </span>
                      {completedUnitIds.includes(SPECIAL_CHALLENGE_NODE.id) && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="text-[#15803D] font-extrabold">✓ 制覇済み（何度でも挑戦OK）</span>
                        </>
                      )}
                    </div>
                    <h2 className="text-lg md:text-xl font-extrabold text-[#1E242B]">
                      {SPECIAL_CHALLENGE_NODE.title}
                    </h2>
                    <p className="text-xs md:text-sm text-[#5C6672] leading-relaxed">
                      語順パズル・前置詞・カフェ＆空港会話・リスニング・熟語・仮定法まで全15問の総力戦！最後まで解き切ると一撃で 200 XP もらえます。
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleStartUnit(SPECIAL_CHALLENGE_NODE)}
                  className="btn-tactile-amber px-5 py-3.5 rounded-2xl text-sm font-extrabold flex items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Trophy className="w-4 h-4" />
                  <span>特別問題（全15問）に挑戦</span>
                </button>
              </div>

              {/* Course Track Switcher Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white rounded-3xl border border-[#E6E1D6] p-4">
                <div className="flex items-center gap-1.5 p-1.5 bg-[#F3EFE6] rounded-2xl border border-[#E6E1D6]">
                  <button
                    type="button"
                    onClick={() => {
                      soundFX.playTileClick();
                      setCurriculumTrack('eiken');
                    }}
                    className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-extrabold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                      curriculumTrack === 'eiken'
                        ? 'bg-white text-[#16A34A] shadow-xs border border-[#E6E1D6]'
                        : 'text-[#5C6672] hover:text-[#1E242B]'
                    }`}
                  >
                    <Award className="w-4 h-4 text-[#16A34A]" />
                    英検 級別コース（4級・3級・準2級・2級・準1級・1級）
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      soundFX.playTileClick();
                      setCurriculumTrack('core');
                    }}
                    className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-extrabold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                      curriculumTrack === 'core'
                        ? 'bg-white text-[#0284C7] shadow-xs border border-[#E6E1D6]'
                        : 'text-[#5C6672] hover:text-[#1E242B]'
                    }`}
                  >
                    <Layers className="w-4 h-4 text-[#0284C7]" />
                    基礎コアイメージ（4ユニット）
                  </button>
                </div>

                <button
                  type="button"
                  onClick={toggleMute}
                  className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold text-[#5C6672] hover:text-[#1E242B] hover:bg-[#F3EFE6] transition-colors whitespace-nowrap shrink-0 self-end sm:self-auto cursor-pointer"
                >
                  {soundMuted ? (
                    <>
                      <VolumeX className="w-4 h-4 text-[#E11D48]" />
                      音量 OFF
                    </>
                  ) : (
                    <>
                      <Volume2 className="w-4 h-4 text-[#16A34A]" />
                      音量 ON
                    </>
                  )}
                </button>
              </div>

              {/* Track Content: Eiken 6 Grades Hub vs Core Foundational Path */}
              {curriculumTrack === 'eiken' ? (
                <EikenHub
                  completedIds={completedUnitIds}
                  selectedGrade={selectedEikenGrade}
                  onSelectGrade={(grade) => setSelectedEikenGrade(grade)}
                  onStartSkillNode={handleStartUnit}
                />
              ) : (
                <div className="bg-white rounded-3xl border border-[#E6E1D6] p-6 md:p-8 space-y-6">
                  <div className="border-b border-[#E6E1D6] pb-4">
                    <h2 className="text-lg font-extrabold text-[#1E242B]">
                      基礎コアイメージ・ステップ一覧
                    </h2>
                    <p className="text-xs text-[#5C6672] mt-0.5">
                      語順・丁寧表現・前置詞・現在完了の核となるイメージを固めます
                    </p>
                  </div>

                  <div className="space-y-5 relative">
                    {SKILL_NODES.map((node) => {
                      const isCompleted = completedUnitIds.includes(node.id);
                      const isSelectedGuide = selectedGuideUnit.id === node.id;

                      const btnColorClass =
                        node.accentColor === 'emerald'
                          ? 'btn-tactile-emerald'
                          : node.accentColor === 'sky'
                          ? 'btn-tactile-sky'
                          : 'btn-tactile-amber';

                      return (
                        <div
                          key={node.id}
                          onClick={() => {
                            soundFX.playTileClick();
                            setSelectedGuideUnit(node);
                          }}
                          className={`cursor-pointer rounded-2xl border-2 p-5 transition-all ${
                            isSelectedGuide
                              ? 'bg-[#FBF9F5] border-[#16A34A]'
                              : 'bg-white border-[#E6E1D6] hover:border-[#D5CEBF]'
                          }`}
                        >
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                            <div className="flex items-start gap-4">
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleStartUnit(node);
                                }}
                                className={`w-16 h-16 rounded-2xl flex flex-col items-center justify-center shrink-0 font-mono font-extrabold ${btnColorClass}`}
                              >
                                {isCompleted ? (
                                  <Check className="w-6 h-6 stroke-[3]" />
                                ) : (
                                  <span className="text-lg">U{node.unitNumber}</span>
                                )}
                                <span className="text-[10px] opacity-90">
                                  {isCompleted ? '完了' : '開始'}
                                </span>
                              </button>

                              <div className="space-y-1">
                                <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[#5C6672]">
                                  <span>Unit 0{node.unitNumber}</span>
                                  <span aria-hidden="true">·</span>
                                  <span>{node.category}</span>
                                  <span aria-hidden="true">·</span>
                                  <span className="font-mono tabular-nums">
                                    約{node.estimatedMinutes}分
                                  </span>
                                  <span aria-hidden="true">·</span>
                                  <span className="font-mono tabular-nums text-[#16A34A]">
                                    +{node.xpReward} XP
                                  </span>
                                </div>

                                <h3 className="text-lg font-extrabold text-[#1E242B]">
                                  {node.title}
                                </h3>
                                <p className="text-sm text-[#5C6672]">
                                  {node.subtitle}
                                </p>
                              </div>
                            </div>

                            <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 shrink-0">
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleStartUnit(node);
                                }}
                                className="btn-tactile-emerald px-4 py-2.5 rounded-xl text-xs font-extrabold flex items-center gap-1.5 whitespace-nowrap shrink-0"
                              >
                                <Play className="w-3.5 h-3.5 fill-current" />
                                {isCompleted ? 'もう一度練習' : 'レッスン開始'}
                              </button>
                              <span className="text-[11px] font-semibold text-[#5C6672] font-mono tabular-nums">
                                全{node.questions.length}問
                              </span>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Right 5 Columns: Gamification Progress + Selected Grade/Unit Strategy Card */}
            <aside className="lg:col-span-5 space-y-6 lg:sticky lg:top-24">
              {/* Gamified Daily Goal & Treasure Chest Meter Card */}
              <div className="bg-white rounded-3xl border border-[#E6E1D6] p-6 space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-[#5C6672]">
                      <span>今日の学習ステータス</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums text-[#0284C7] font-bold">
                        周回 #{goalRoundNumber}
                      </span>
                    </div>
                    <h2 className="text-lg font-extrabold text-[#1E242B]">
                      毎日の積み重ねメーター
                    </h2>
                  </div>

                  <div className="flex items-center gap-4 text-sm font-extrabold font-mono tabular-nums">
                    <span className="flex items-center gap-1 text-[#D97706]">
                      <Flame className="w-4 h-4 fill-[#F59E0B] text-[#D97706]" />
                      {streakDays}日連続
                    </span>
                    <span className="flex items-center gap-1 text-[#16A34A]">
                      <Trophy className="w-4 h-4" />
                      累計 {xp} XP
                    </span>
                  </div>
                </div>

                {/* Daily XP Bar + Treasure Chest Mark on the Right */}
                <div className="flex items-center gap-3">
                  <div className="flex-1 space-y-2 min-w-0">
                    <div className="flex items-center justify-between gap-2 text-xs font-bold">
                      <span className="text-[#5C6672] truncate">
                        デイリー目標達成度
                      </span>
                      <span
                        className={`font-mono tabular-nums font-extrabold inline-flex items-center gap-1 shrink-0 ${
                          isDailyGoalComplete ? 'text-[#D97706]' : 'text-[#16A34A]'
                        }`}
                      >
                        <span>
                          {cappedRoundXp} / {dailyGoalXp} XP ({dailyProgressPct}%)
                          {carryOverXp > 0 ? ` · 次周 +${carryOverXp} XP` : ''}
                        </span>
                        <TreasureChestIcon
                          opened={chestOpenedInRound}
                          className="w-4 h-4 shrink-0"
                        />
                      </span>
                    </div>
                    <div className="h-3.5 bg-[#F3EFE6] rounded-full overflow-hidden">
                      <div
                        className={`h-full transition-all duration-300 rounded-full ${
                          isDailyGoalComplete ? 'bg-[#F59E0B]' : 'bg-[#16A34A]'
                        }`}
                        style={{ width: `${dailyProgressPct}%` }}
                      />
                    </div>
                  </div>

                  {/* Interactive Treasure Chest Mark at the 100% Right End of the Meter */}
                  <button
                    type="button"
                    onClick={() => {
                      soundFX.playTileClick();
                      setIsChestModalOpen(true);
                    }}
                    title={
                      chestOpenedInRound
                        ? '開封済みの宝箱を確認する'
                        : isDailyGoalComplete
                        ? '100%達成！クリックして宝箱を開ける'
                        : `あと ${dailyGoalXp - goalRoundXp} XP で宝箱が開けられます（タップで中身を確認）`
                    }
                    aria-label="ご褒美の宝箱"
                    className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 cursor-pointer transition-transform ${
                      isDailyGoalComplete && !chestOpenedInRound
                        ? 'btn-chest-glow'
                        : chestOpenedInRound
                        ? 'bg-[#DCFCE7] border-2 border-[#16A34A]'
                        : 'bg-[#FFFBEB] border-2 border-[#FCD34D] hover:bg-[#FEF3C7]'
                    }`}
                  >
                    <TreasureChestIcon
                      opened={chestOpenedInRound}
                      className="w-8 h-8"
                    />
                  </button>
                </div>

                {/* Treasure Chest Action Area: Progress Hint -> Glowing Chest Button -> Next Round Reset */}
                {!isDailyGoalComplete ? (
                  <div className="p-3 rounded-2xl bg-[#FBF9F5] border border-[#E6E1D6] space-y-2 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <span className="flex items-center gap-1.5 font-bold text-[#5C6672]">
                        <Gift className="w-4 h-4 text-[#D97706] shrink-0" />
                        <span>
                          あと{' '}
                          <strong className="font-mono tabular-nums text-[#1E242B]">
                            {dailyGoalXp - goalRoundXp} XP
                          </strong>{' '}
                          でご褒美の背景カラー宝箱が出現！
                        </span>
                      </span>
                      <span className="font-mono tabular-nums text-[11px] font-extrabold text-[#D97706] shrink-0">
                        解放 {unlockedChestThemeIds.length}/8色
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleStartUnit(SPECIAL_CHALLENGE_NODE)}
                      className="w-full py-2 px-3 rounded-xl bg-[#FFFBEB] hover:bg-[#FEF3C7] border border-[#FCD34D] text-[#B45309] font-extrabold flex items-center justify-between gap-2 transition-colors cursor-pointer"
                    >
                      <span className="flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5 text-[#D97706] shrink-0" />
                        <span>特別問題（全15問）なら一発で +200 XP！</span>
                      </span>
                      <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                    </button>
                  </div>
                ) : !chestOpenedInRound ? (
                  <button
                    type="button"
                    onClick={() => {
                      soundFX.playTileClick();
                      setIsChestModalOpen(true);
                    }}
                    className="btn-chest-glow w-full py-3.5 px-4 rounded-2xl text-sm font-extrabold flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
                  >
                    <Gift className="w-5 h-5 shrink-0" />
                    <span>目標100%達成！光る宝箱を開ける（限定背景色）</span>
                  </button>
                ) : (
                  <div className="p-3.5 rounded-2xl bg-[#F0FDF4] border border-[#BBF7D0] space-y-2.5">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-extrabold text-[#15803D]">
                        ✓ 周回 #{goalRoundNumber} の宝箱を開封しました！
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          soundFX.playTileClick();
                          setIsChestModalOpen(true);
                        }}
                        className="text-[11px] font-bold text-[#0284C7] hover:underline cursor-pointer shrink-0"
                      >
                        結果を見る
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={handleResetGoalForNextRound}
                      className="btn-tactile-emerald w-full py-2.5 px-4 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
                    >
                      <RotateCcw className="w-4 h-4 shrink-0" />
                      <span className="truncate">
                        {carryOverXp > 0
                          ? `次の周回（#${goalRoundNumber + 1}）へ進む（+${carryOverXp} XP 繰越）`
                          : `目標をリセットして次の周回（#${goalRoundNumber + 1}）へ進む`}
                      </span>
                    </button>
                  </div>
                )}

                <div className="pt-1 flex items-center justify-between text-xs text-[#5C6672] border-t border-[#E6E1D6]">
                  <span>
                    収録：特別15問・英検{totalEikenQuestions}問・ネイティブ8単元・基礎{totalCoreQuestions}問
                  </span>
                  <span>宝箱カラー：{unlockedChestThemeIds.length}/8色</span>
                </div>
              </div>

              {/* Horizontally Slidable Deck: Left = Voice Pronunciation AI Scoring, Right = Native Vocabulary & Expression Practice */}
              <NativeTrainingSlider
                onEarnQuickXp={(amount) => earnLearningXp(amount)}
                onStartFullNativeSession={(node) => handleStartUnit(node)}
              />
            </aside>
          </div>
        ) : activeTab === 'conversation' ? (
          <AIConversationSprint
            onEarnXp={(amount) => earnLearningXp(amount)}
            soundMuted={soundMuted}
            onUnmuteAudio={() => handleSetSoundMuted(false)}
          />
        ) : activeTab === 'simulator' ? (
          <GrammarSimulator />
        ) : activeTab === 'review' ? (
          /* Weak-Point Review View */
          <section className="max-w-4xl mx-auto space-y-6">
            <div className="bg-white rounded-3xl border border-[#E6E1D6] p-6 md:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
              <div className="space-y-2">
                <div className="text-xs font-semibold text-[#5C6672]">
                  パーソナル復習デッキ · WEAK-POINT REVIEW
                </div>
                <h1 className="text-2xl md:text-3xl font-extrabold text-[#1E242B]">
                  つまずきやすい英検・語順ポイントを集中攻略
                </h1>
                <p className="text-sm text-[#5C6672]">
                  演習中に間違えた問題や、英検で特にひっかかりやすい頻出問題がここにストックされます。
                </p>
              </div>

              <button
                type="button"
                disabled={mistakeBank.length === 0}
                onClick={handleStartWeakPointReview}
                className={`px-6 py-3.5 rounded-2xl text-sm font-extrabold flex items-center gap-2 whitespace-nowrap shrink-0 ${
                  mistakeBank.length > 0
                    ? 'btn-tactile-emerald cursor-pointer'
                    : 'bg-[#E6E1D6] text-[#5C6672] cursor-not-allowed'
                }`}
              >
                <RotateCcw className="w-4 h-4" />
                弱点克服レッスンを開始 ({mistakeBank.length}問)
              </button>
            </div>

            {mistakeBank.length === 0 ? (
              <div className="bg-white rounded-3xl border border-[#E6E1D6] p-10 text-center space-y-4">
                <div className="w-16 h-16 rounded-2xl bg-[#DCFCE7] text-[#16A34A] mx-auto flex items-center justify-center">
                  <Check className="w-8 h-8 stroke-[3]" />
                </div>
                <h2 className="text-xl font-extrabold text-[#1E242B]">
                  弱点ストックはすべてクリア済みです！
                </h2>
                <p className="text-sm text-[#5C6672]">
                  すべての復習問題をマスターしました。新しい級に挑戦するか、英検重要問題を再セットして復習できます。
                </p>
                <button
                  type="button"
                  onClick={() => {
                    soundFX.playTileClick();
                    setMistakeBank([
                      EIKEN_GRADES[1].questions[0],
                      EIKEN_GRADES[3].questions[2],
                      EIKEN_GRADES[4].questions[7],
                    ]);
                  }}
                  className="btn-tactile-neutral px-5 py-2.5 rounded-xl text-xs font-bold inline-flex items-center gap-1.5"
                >
                  英検頻出3問を再セットする
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {mistakeBank.map((q, i) => (
                  <div
                    key={q.id}
                    className="bg-white rounded-2xl border border-[#E6E1D6] p-6 space-y-4"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="space-y-1">
                        <div className="text-xs font-semibold text-[#5C6672]">
                          重点復習 #{i + 1} · 語順直訳：{q.explanation.literalOrder}
                        </div>
                        <h3 className="text-lg font-extrabold text-[#1E242B]">
                          {q.englishAudioText}
                        </h3>
                        <p className="text-sm text-[#5C6672]">{q.promptJa}</p>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => speakEnglish(q.englishAudioText, 1.0)}
                          className="btn-tactile-neutral px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 whitespace-nowrap shrink-0"
                        >
                          <Volume2 className="w-4 h-4 text-[#16A34A]" />
                          通常 (1.0x)
                        </button>
                        <button
                          type="button"
                          onClick={() => speakEnglish(q.englishAudioText, 0.68)}
                          className="btn-tactile-neutral px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 whitespace-nowrap shrink-0"
                        >
                          <Turtle className="w-4 h-4 text-[#0284C7]" />
                          ゆっくり (0.7x)
                        </button>
                      </div>
                    </div>

                    <div className="p-4 rounded-xl bg-[#FBF9F5] border border-[#E6E1D6] text-xs text-[#1E242B] space-y-1">
                      <div className="font-bold text-[#0284C7]">
                        コアイメージ解説：{q.explanation.headline}
                      </div>
                      <p className="text-[#5C6672] leading-relaxed">
                        {q.explanation.coreRule}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        ) : (
          /* Phrasebook & Pronunciation Guide View */
          <section className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#E6E1D6] pb-5">
              <div>
                <div className="text-xs font-semibold text-[#5C6672]">
                  音声付き実用フレーズ帳 · PHRASEBOOK
                </div>
                <h1 className="text-2xl md:text-3xl font-extrabold text-[#1E242B] mt-1">
                  そのまま使える！場面別・黄金フレーズ集
                </h1>
              </div>

              {/* Search Input */}
              <div className="relative w-full md:w-72">
                <Search className="w-4 h-4 text-[#5C6672] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="英語・日本語でフレーズ検索..."
                  className="w-full pl-9 pr-4 py-2.5 bg-white rounded-xl border border-[#E6E1D6] text-xs font-medium text-[#1E242B] focus:outline-hidden focus:border-[#0284C7]"
                />
              </div>
            </div>

            {/* Interactive Category Filter Bar */}
            <div className="flex flex-wrap items-center gap-1.5 p-1.5 bg-[#F3EFE6] rounded-xl border border-[#E6E1D6] w-fit">
              {(
                [
                  'すべて',
                  '保存済み',
                  'カフェ・食事',
                  '空港・移動',
                  '気持ち・雑談',
                  'ビジネス・丁寧',
                ] as const
              ).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    soundFX.playTileClick();
                    setPhraseFilter(cat);
                  }}
                  className={`px-3.5 py-2 rounded-lg text-xs font-bold transition-all whitespace-nowrap shrink-0 ${
                    phraseFilter === cat
                      ? 'bg-white text-[#1E242B] shadow-xs border border-[#E6E1D6]'
                      : 'text-[#5C6672] hover:text-[#1E242B]'
                  }`}
                >
                  {cat}
                  {cat === '保存済み' && ` (${savedPhraseIds.length})`}
                </button>
              ))}
            </div>

            {/* Phrase Cards Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {filteredPhrases.map((item) => {
                const isSaved = savedPhraseIds.includes(item.id);
                return (
                  <div
                    key={item.id}
                    className="bg-white rounded-3xl border border-[#E6E1D6] p-6 flex flex-col justify-between space-y-4"
                  >
                    <div className="space-y-2">
                      {/* Unboxed Metadata with middle dots */}
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 text-xs font-semibold text-[#5C6672]">
                          <span>{item.category}</span>
                          <span aria-hidden="true">·</span>
                          <span>{item.politeness}</span>
                        </div>

                        <button
                          type="button"
                          onClick={() => togglePhraseBookmark(item.id)}
                          aria-label="フレーズを保存"
                          className={`p-2 rounded-xl border transition-colors ${
                            isSaved
                              ? 'bg-[#FEF3C7] border-[#F59E0B] text-[#D97706]'
                              : 'bg-[#FBF9F5] border-[#E6E1D6] text-[#5C6672] hover:text-[#1E242B]'
                          }`}
                        >
                          <Bookmark
                            className={`w-4 h-4 ${isSaved ? 'fill-[#F59E0B]' : ''}`}
                          />
                        </button>
                      </div>

                      <h2 className="text-xl font-extrabold text-[#1E242B]">
                        {item.english}
                      </h2>
                      <p className="text-sm font-bold text-[#16A34A]">
                        {item.japanese}
                      </p>
                      <div className="text-xs font-mono text-[#0284C7]">
                        {item.phonetic} · {item.katakanaRhythm}
                      </div>
                    </div>

                    <div className="p-3.5 rounded-2xl bg-[#FBF9F5] border border-[#E6E1D6] space-y-1 text-xs">
                      <div className="font-bold text-[#1E242B]">
                        英語の語順：{item.literalOrder}
                      </div>
                      <p className="text-[#5C6672] leading-relaxed">
                        {item.coreNuance}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => speakEnglish(item.english, 1.0)}
                        className="btn-tactile-emerald px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 whitespace-nowrap shrink-0"
                      >
                        <Volume2 className="w-4 h-4" />
                        通常スピード (1.0x)
                      </button>
                      <button
                        type="button"
                        onClick={() => speakEnglish(item.english, 0.68)}
                        className="btn-tactile-neutral px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 whitespace-nowrap shrink-0"
                      >
                        <Turtle className="w-4 h-4 text-[#0284C7]" />
                        ゆっくり確認 (0.7x)
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}
      </main>

      {/* Clean Quiet Footer */}
      <footer
        className={`border-t py-5 px-6 mt-12 transition-colors duration-200 ${currentBgTheme.footerBgClass}`}
      >
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
          <div className="flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-[#16A34A]" />
            <span className="font-bold">EnglishStep</span>
            <span aria-hidden="true">·</span>
            <span>語順とコアイメージで身につく実用英語・英検4級〜1級対策</span>
          </div>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => {
                setActiveLessonUnit(null);
                setActiveTab('map');
              }}
              className="hover:text-[#1E242B] transition-colors"
            >
              英検・学習マップ
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveLessonUnit(null);
                setActiveTab('conversation');
              }}
              className="hover:text-[#1E242B] transition-colors"
            >
              AIと60秒英会話
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveLessonUnit(null);
                setActiveTab('simulator');
              }}
              className="hover:text-[#1E242B] transition-colors"
            >
              文法シミュレーター
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveLessonUnit(null);
                setActiveTab('phrasebook');
              }}
              className="hover:text-[#1E242B] transition-colors"
            >
              フレーズ帳
            </button>
          </div>
        </div>
      </footer>

      {/* Daily Goal 100% Treasure Chest Opening Modal */}
      <TreasureChestModal
        isOpen={isChestModalOpen}
        canOpenChest={isDailyGoalComplete && !chestOpenedInRound}
        remainingXp={Math.max(0, dailyGoalXp - goalRoundXp)}
        carryOverXp={carryOverXp}
        roundNumber={goalRoundNumber}
        unlockedChestIds={unlockedChestThemeIds}
        currentBgThemeId={bgThemeId}
        openedReward={openedChestReward}
        onOpenChest={handleOpenTreasureChest}
        onApplyTheme={(nextThemeId) => {
          soundFX.playTileClick();
          setBgThemeId(nextThemeId);
        }}
        onResetForNextRound={handleResetGoalForNextRound}
        onClose={() => setIsChestModalOpen(false)}
      />
    </div>
  );
}
