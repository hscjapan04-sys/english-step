import React, { useState } from 'react';
import {
  Play,
  Check,
  Volume2,
  ChevronDown,
  ChevronUp,
  Layers,
  ListChecks,
  Sparkles,
  Award,
} from 'lucide-react';
import { EikenGradeCourse } from '../data/eikenBasic';
import { EIKEN_GRADES, convertEikenGradeToSkillNode } from '../data/eikenAdvanced';
import { SkillNode } from '../data/curriculum';
import { speakEnglish, soundFX } from '../utils/speech';

interface EikenHubProps {
  completedIds: string[];
  selectedGrade: EikenGradeCourse;
  onSelectGrade: (grade: EikenGradeCourse) => void;
  onStartSkillNode: (node: SkillNode) => void;
}

export const EikenHub: React.FC<EikenHubProps> = ({
  completedIds,
  selectedGrade,
  onSelectGrade,
  onStartSkillNode,
}) => {
  const [expandedGradeId, setExpandedGradeId] = useState<string>(selectedGrade.id);

  const totalEikenQuestions = EIKEN_GRADES.reduce(
    (sum, g) => sum + g.questions.length,
    0
  );

  const handleToggleGrade = (grade: EikenGradeCourse) => {
    soundFX.playTileClick();
    onSelectGrade(grade);
    setExpandedGradeId((prev) => (prev === grade.id ? '' : grade.id));
  };

  return (
    <div className="space-y-6">
      {/* Quick Grade Selector Bar (4級 / 3級 / 準2級 / 2級 / 準1級 / 1級) */}
      <div className="bg-white rounded-3xl border border-[#E6E1D6] p-5 space-y-3">
        <div className="flex items-center justify-between">
          <div className="text-xs font-bold text-[#5C6672]">
            挑戦したい英検の級を選択（全級に必須英単語4択を収録・計{totalEikenQuestions}問）
          </div>
          <span className="text-xs font-mono font-bold text-[#16A34A]">
            4級 〜 1級 フル対応
          </span>
        </div>

        <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5">
          {EIKEN_GRADES.map((g) => {
            const isActive = selectedGrade.id === g.id;
            const isCompleted = completedIds.includes(g.id);
            return (
              <button
                key={g.id}
                type="button"
                onClick={() => {
                  soundFX.playTileClick();
                  onSelectGrade(g);
                  setExpandedGradeId(g.id);
                }}
                className={`py-3 px-2 rounded-2xl font-extrabold text-sm transition-all flex flex-col items-center gap-0.5 cursor-pointer ${
                  isActive ? 'btn-tactile-selected' : 'btn-tactile-neutral'
                }`}
              >
                <span className="text-base">{g.shortBadge}</span>
                <span className="text-[11px] font-mono opacity-80">
                  {isCompleted ? '✓ 制覇' : `全${g.questions.length}問`}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Accordion Cards for All 6 Eiken Grades */}
      <div className="space-y-4">
        {EIKEN_GRADES.map((grade) => {
          const isExpanded = expandedGradeId === grade.id;
          const isSelected = selectedGrade.id === grade.id;
          const isAllDone = completedIds.includes(grade.id);

          const badgeClass =
            grade.accentColor === 'emerald'
              ? 'btn-tactile-emerald'
              : grade.accentColor === 'sky'
              ? 'btn-tactile-sky'
              : 'btn-tactile-amber';

          return (
            <div
              key={grade.id}
              className={`bg-white rounded-3xl border-2 transition-all overflow-hidden ${
                isSelected
                  ? 'border-[#16A34A] shadow-xs'
                  : 'border-[#E6E1D6] hover:border-[#D5CEBF]'
              }`}
            >
              {/* Grade Header Row */}
              <div
                onClick={() => handleToggleGrade(grade)}
                className="cursor-pointer p-5 md:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="flex items-start gap-4">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onStartSkillNode(convertEikenGradeToSkillNode(grade));
                    }}
                    className={`w-16 h-16 rounded-2xl flex flex-col items-center justify-center shrink-0 font-extrabold ${badgeClass}`}
                  >
                    {isAllDone ? (
                      <Check className="w-6 h-6 stroke-[3]" />
                    ) : (
                      <span className="text-base">{grade.shortBadge}</span>
                    )}
                    <span className="text-[10px] font-mono opacity-95 mt-0.5">
                      {grade.questions.length}問
                    </span>
                  </button>

                  <div className="space-y-1">
                    {/* Unboxed clean metadata with middle dots */}
                    <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[#5C6672]">
                      <span>{grade.cefrLevel}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">
                        全{grade.parts.length}パート（計{grade.questions.length}問・英単語4択つき）
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums text-[#16A34A]">
                        最大 +{grade.questions.length * grade.xpRewardPerQuestion} XP
                      </span>
                    </div>

                    <h3 className="text-xl font-extrabold text-[#1E242B] flex items-center gap-2">
                      {grade.gradeLabel} 特訓コース
                    </h3>
                    <p className="text-sm text-[#5C6672] leading-snug">
                      {grade.levelDescription}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between sm:justify-end gap-2 shrink-0">
                  {grade.parts[0] && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onStartSkillNode(
                          convertEikenGradeToSkillNode(grade, {
                            partId: grade.parts[0].id,
                          })
                        );
                      }}
                      className="btn-tactile-amber px-3.5 py-2.5 rounded-xl text-xs font-extrabold flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      単語問題だけ特訓
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onStartSkillNode(convertEikenGradeToSkillNode(grade));
                    }}
                    className="btn-tactile-emerald px-4 py-2.5 rounded-xl text-xs font-extrabold flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Play className="w-3.5 h-3.5 fill-current" />
                    全{grade.questions.length}問まとめて解く
                  </button>

                  <div
                    className="p-2 rounded-xl bg-[#F3EFE6] text-[#1E242B] hover:bg-[#E6E1D6] transition-colors"
                    aria-label={isExpanded ? '問題リストを閉じる' : '問題リストを開く'}
                  >
                    {isExpanded ? (
                      <ChevronUp className="w-5 h-5" />
                    ) : (
                      <ChevronDown className="w-5 h-5" />
                    )}
                  </div>
                </div>
              </div>

              {/* Expanded Drawer: 3 Parts + All 10 Questions List */}
              {isExpanded && (
                <div className="border-t border-[#E6E1D6] bg-[#FBF9F5] p-5 md:p-6 space-y-6">
                  {/* Section 1: 3 Thematic Parts */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs font-extrabold text-[#1E242B] flex items-center gap-1.5">
                        <Layers className="w-4 h-4 text-[#0284C7]" />
                        {grade.gradeLabel}・パート別演習（単語・熟語・文法・整序）
                      </h4>
                      <span className="text-xs text-[#5C6672]">
                        分野ごとに集中特訓できます
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {grade.parts.map((part) => {
                        const partDone = completedIds.includes(
                          `${grade.id}-${part.id}`
                        );
                        const isVocabPart = part.partNumber === 1;
                        return (
                          <div
                            key={part.id}
                            className={`bg-white rounded-2xl border p-4 flex flex-col justify-between gap-3 ${
                              isVocabPart
                                ? 'border-[#F59E0B] bg-[#FFFBEB]/45'
                                : 'border-[#E6E1D6]'
                            }`}
                          >
                            <div className="space-y-1">
                              <div className="flex items-center justify-between text-xs font-bold text-[#0284C7]">
                                <span className={isVocabPart ? 'text-[#D97706]' : ''}>
                                  PART 0{part.partNumber}
                                </span>
                                <span className="font-mono text-[#5C6672]">
                                  {part.questionIds.length}問
                                </span>
                              </div>
                              <div className="text-sm font-extrabold text-[#1E242B]">
                                {part.title.split('：')[1] || part.title}
                              </div>
                              <p className="text-xs text-[#5C6672]">
                                {part.subtitle}
                              </p>
                            </div>

                            <button
                              type="button"
                              onClick={() =>
                                onStartSkillNode(
                                  convertEikenGradeToSkillNode(grade, {
                                    partId: part.id,
                                  })
                                )
                              }
                              className={`w-full py-2.5 px-3 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer ${
                                partDone
                                  ? 'btn-tactile-neutral'
                                  : isVocabPart
                                  ? 'btn-tactile-amber'
                                  : 'btn-tactile-sky'
                              }`}
                            >
                              <Play className="w-3.5 h-3.5 fill-current" />
                              {partDone
                                ? 'クリア済み・再挑戦'
                                : isVocabPart
                                ? `Part 1 必須英単語を解く`
                                : `Part ${part.partNumber} を解く`}
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Section 2: Full List of All Questions Inside This Grade */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs font-extrabold text-[#1E242B] flex items-center gap-1.5">
                        <ListChecks className="w-4 h-4 text-[#16A34A]" />
                        {grade.gradeLabel}・収録問題一覧（全{grade.questions.length}問 · 好きな問題からスタート可能）
                      </h4>
                      <span className="text-xs text-[#5C6672]">
                        クリックした問題から順番に演習できます
                      </span>
                    </div>

                    <div className="grid grid-cols-1 gap-2.5">
                      {grade.questions.map((q, qIdx) => {
                        const typeLabel =
                          q.type === 'vocab-choice'
                            ? '必須英単語4択'
                            : q.type === 'core-image'
                            ? '熟語・文法選択'
                            : q.type === 'contextual-choice'
                            ? '会話・文脈応答'
                            : q.type === 'word-order'
                            ? '語順並べ替え'
                            : '音声リスニング';

                        return (
                          <div
                            key={q.id}
                            className="bg-white rounded-2xl border border-[#E6E1D6] px-4 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:border-[#D5CEBF] transition-colors"
                          >
                            <div className="flex items-start gap-3">
                              <span className="w-8 h-8 rounded-xl bg-[#F3EFE6] text-[#1E242B] font-mono text-xs font-extrabold flex items-center justify-center shrink-0 mt-0.5">
                                Q{qIdx + 1}
                              </span>
                              <div className="space-y-0.5">
                                <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold text-[#5C6672]">
                                  <span className="text-[#0284C7] font-bold">
                                    {typeLabel}
                                  </span>
                                  {q.subPrompt && (
                                    <>
                                      <span aria-hidden="true">·</span>
                                      <span>{q.subPrompt}</span>
                                    </>
                                  )}
                                </div>
                                <div className="text-sm font-bold text-[#1E242B]">
                                  {q.promptJa}
                                </div>
                              </div>
                            </div>

                            <div className="flex items-center justify-end gap-2 shrink-0">
                              <button
                                type="button"
                                onClick={() =>
                                  speakEnglish(q.englishAudioText, 1.0)
                                }
                                title="お手本音声を聞く"
                                className="p-2 rounded-xl bg-[#FBF9F5] border border-[#E6E1D6] text-[#16A34A] hover:bg-[#F3EFE6] transition-colors shrink-0 cursor-pointer"
                              >
                                <Volume2 className="w-4 h-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  onStartSkillNode(
                                    convertEikenGradeToSkillNode(grade, {
                                      singleQuestionId: q.id,
                                    })
                                  )
                                }
                                className="btn-tactile-neutral px-3.5 py-2 rounded-xl text-xs font-extrabold flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                              >
                                <Play className="w-3 h-3 fill-current text-[#16A34A]" />
                                Q{qIdx + 1}から挑戦
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
