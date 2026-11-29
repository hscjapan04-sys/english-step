import React from 'react';
import {
  Gift,
  Check,
  Lock,
  RotateCcw,
  Trophy,
  X,
  Palette,
} from 'lucide-react';
import {
  BgThemeId,
  BgThemeOption,
  CHEST_BG_THEMES,
} from '../data/bgThemes';

export interface ChestRewardOutcome {
  theme: BgThemeOption;
  isDuplicate: boolean;
  bonusXpEarned: number;
}

export const TreasureChestIcon: React.FC<{
  opened?: boolean;
  className?: string;
}> = ({ opened = false, className = 'w-6 h-6' }) => (
  <svg viewBox="0 0 96 96" className={className} aria-hidden="true">
    {opened ? (
      <>
        {/* Opened Lid Tilted Up + Sparkle Glow */}
        <circle cx="48" cy="36" r="22" fill="#FDE047" opacity="0.45" />
        <path
          d="M14 34 C14 14, 82 14, 82 34 Z"
          fill="#F59E0B"
          stroke="#78350F"
          strokeWidth="4"
        />
        <rect
          x="14"
          y="46"
          width="68"
          height="36"
          rx="8"
          fill="#B45309"
          stroke="#78350F"
          strokeWidth="4"
        />
        <rect x="26" y="46" width="8" height="36" fill="#FBBF24" />
        <rect x="62" y="46" width="8" height="36" fill="#FBBF24" />
        <rect
          x="12"
          y="43"
          width="72"
          height="7"
          rx="2"
          fill="#FDE047"
          stroke="#78350F"
          strokeWidth="3"
        />
      </>
    ) : (
      <>
        {/* Closed Golden Treasure Chest */}
        <rect
          x="14"
          y="44"
          width="68"
          height="36"
          rx="8"
          fill="#B45309"
          stroke="#78350F"
          strokeWidth="4"
        />
        <path
          d="M12 44 C12 24, 84 24, 84 44 Z"
          fill="#D97706"
          stroke="#78350F"
          strokeWidth="4"
        />
        <rect x="26" y="29" width="8" height="51" fill="#FBBF24" />
        <rect x="62" y="29" width="8" height="51" fill="#FBBF24" />
        <rect
          x="12"
          y="41"
          width="72"
          height="7"
          rx="2"
          fill="#F59E0B"
          stroke="#78350F"
          strokeWidth="3"
        />
        <rect
          x="41"
          y="38"
          width="14"
          height="18"
          rx="4"
          fill="#FDE047"
          stroke="#78350F"
          strokeWidth="3"
        />
        <circle cx="48" cy="46" r="2.5" fill="#78350F" />
      </>
    )}
  </svg>
);

interface TreasureChestModalProps {
  isOpen: boolean;
  canOpenChest: boolean;
  remainingXp: number;
  carryOverXp?: number;
  roundNumber: number;
  unlockedChestIds: BgThemeId[];
  currentBgThemeId: BgThemeId;
  openedReward: ChestRewardOutcome | null;
  onOpenChest: () => void;
  onApplyTheme: (themeId: BgThemeId) => void;
  onResetForNextRound: () => void;
  onClose: () => void;
}

export const TreasureChestModal: React.FC<TreasureChestModalProps> = ({
  isOpen,
  canOpenChest,
  remainingXp,
  carryOverXp = 0,
  roundNumber,
  unlockedChestIds,
  currentBgThemeId,
  openedReward,
  onOpenChest,
  onApplyTheme,
  onResetForNextRound,
  onClose,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-xs">
      <div className="relative w-full max-w-lg bg-white rounded-3xl border-2 border-[#E6E1D6] shadow-2xl p-6 md:p-7 space-y-5 text-[#1E242B] max-h-[92vh] overflow-y-auto">
        {/* Top Modal Header */}
        <div className="flex items-start justify-between gap-4 border-b border-[#E6E1D6] pb-4">
          <div className="space-y-0.5">
            <div className="flex items-center gap-2 text-xs font-bold text-[#D97706]">
              <span>デイリー目標 100% 達成報酬</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">周回 #{roundNumber}</span>
            </div>
            <h2 className="text-xl md:text-2xl font-extrabold text-[#1E242B]">
              {openedReward
                ? openedReward.isDuplicate
                  ? `『${openedReward.theme.label}』が出ました！`
                  : `新背景『${openedReward.theme.label}』をゲット！`
                : canOpenChest
                ? 'ご褒美の宝箱が届きました！'
                : 'デイリー目標 100% のご褒美宝箱'}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="モーダルを閉じる"
            className="p-2 rounded-xl text-[#5C6672] hover:text-[#1E242B] hover:bg-[#F3EFE6] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* ================================================================ */}
        {/* STATE 1: Chest Ready to Open (or Preview Before 100%)            */}
        {/* ================================================================ */}
        {!openedReward ? (
          <div className="space-y-5">
            <div className="rounded-3xl bg-[#FFFBEB] border-2 border-[#FCD34D] p-6 text-center space-y-4">
              <div className="w-28 h-28 mx-auto rounded-3xl bg-[#FEF3C7] border-2 border-[#F59E0B] flex items-center justify-center shadow-sm">
                <TreasureChestIcon className="w-20 h-20" />
              </div>

              <div className="space-y-1.5">
                <p className="text-base font-extrabold text-[#92400E]">
                  全8色の限定背景カラーから均等（各12.5%）で1色が当たります！
                </p>
                <p className="text-xs text-[#B45309] leading-relaxed">
                  すでに持っている色が当たった場合は、重複ボーナスとして{' '}
                  <strong className="font-mono">+50 XP</strong> を獲得できます。
                </p>
              </div>

              {canOpenChest ? (
                <button
                  type="button"
                  onClick={onOpenChest}
                  className="btn-tactile-amber w-full py-4 px-6 rounded-2xl text-base font-extrabold flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
                >
                  <Gift className="w-5 h-5" />
                  <span>宝箱を開ける！</span>
                </button>
              ) : (
                <div className="w-full py-3.5 px-5 rounded-2xl bg-white border border-[#FCD34D] text-xs font-extrabold text-[#92400E]">
                  あと <span className="font-mono text-sm text-[#D97706]">{remainingXp} XP</span> 貯めて100%を達成するとこの宝箱を開けられます！
                </div>
              )}
            </div>
          </div>
        ) : (
          /* ================================================================ */
          /* STATE 2: Opened Chest Result (New Unlock OR Duplicate Bonus XP)  */
          /* ================================================================ */
          <div className="space-y-5">
            <div className="rounded-3xl bg-[#FBF9F5] border-2 border-[#E6E1D6] p-6 space-y-4">
              <div className="flex flex-col sm:flex-row items-center gap-5">
                {/* Large Reward Color Swatch */}
                <div
                  className="w-24 h-24 rounded-3xl border-4 flex items-center justify-center shrink-0 shadow-md"
                  style={{
                    backgroundColor: openedReward.theme.bodyHex,
                    borderColor: openedReward.theme.swatchBorder,
                  }}
                >
                  <Palette
                    className={`w-10 h-10 ${
                      openedReward.theme.isDarkSwatch &&
                      openedReward.theme.id !== 'blue' &&
                      openedReward.theme.id !== 'red' &&
                      openedReward.theme.id !== 'green'
                        ? 'text-white'
                        : 'text-[#1E242B]'
                    }`}
                  />
                </div>

                <div className="space-y-1.5 text-center sm:text-left flex-1">
                  <div className="text-xs font-extrabold text-[#16A34A]">
                    {openedReward.isDuplicate
                      ? '獲得済みカラー · 重複ボーナス獲得！'
                      : 'NEW カラー解放！右上の「設定」にも追加されました'}
                  </div>
                  <div className="text-2xl font-extrabold text-[#1E242B]">
                    背景色：{openedReward.theme.label}
                  </div>
                  <p className="text-xs text-[#5C6672] leading-relaxed">
                    {openedReward.theme.descriptionJa}
                  </p>

                  {openedReward.isDuplicate && (
                    <div className="pt-1 inline-flex items-center gap-1.5 text-sm font-extrabold text-[#D97706] font-mono tabular-nums">
                      <Trophy className="w-4 h-4" />
                      <span>ボーナス +{openedReward.bonusXpEarned} XP を獲得しました！</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Instant Apply Background Button */}
              <div className="pt-2 border-t border-[#E6E1D6]">
                {currentBgThemeId === openedReward.theme.id ? (
                  <div className="w-full py-3 px-4 rounded-2xl bg-[#DCFCE7] border border-[#86EFAC] text-[#15803D] text-xs font-extrabold flex items-center justify-center gap-1.5">
                    <Check className="w-4 h-4 stroke-[3]" />
                    <span>現在『{openedReward.theme.label}』の背景を適用中です！</span>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => onApplyTheme(openedReward.theme.id)}
                    className="btn-tactile-sky w-full py-3 px-4 rounded-2xl text-xs font-extrabold flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
                  >
                    <Palette className="w-4 h-4" />
                    <span>今すぐ背景を『{openedReward.theme.label}』に着せ替える</span>
                  </button>
                )}
              </div>
            </div>

            {/* Reset Goal to Advance to Next Round */}
            <div className="space-y-2.5">
              <button
                type="button"
                onClick={onResetForNextRound}
                className="btn-tactile-emerald w-full py-3.5 px-5 rounded-2xl text-sm font-extrabold flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
              >
                <RotateCcw className="w-4 h-4 shrink-0" />
                <span className="truncate">
                  {carryOverXp > 0
                    ? `200 XPを使って次の周回（#${roundNumber + 1}）へ進む（+${carryOverXp} XP 追加）`
                    : `目標をリセットして次の周回（#${roundNumber + 1}）へ進む`}
                </span>
              </button>
              <p className="text-[11px] text-center text-[#5C6672]">
                {carryOverXp > 0
                  ? `※200 XPを今回の宝箱に使用し、残りの +${carryOverXp} XP が次の周回（#${roundNumber + 1}）に追加されます`
                  : '※累計XPや解放済みカラーはそのまま保持され、デイリー目標メーターが 0 / 200 XP から再スタートします'}
              </p>
            </div>
          </div>
        )}

        {/* 8 Chest Colors Collection Status */}
        <div className="pt-4 border-t border-[#E6E1D6] space-y-2.5">
          <div className="flex items-center justify-between text-xs font-bold text-[#5C6672]">
            <span>宝箱限定カラー・コレクション（各12.5%均等）</span>
            <span className="font-mono tabular-nums text-[#16A34A] font-extrabold">
              解放済み：{unlockedChestIds.length} / {CHEST_BG_THEMES.length}色
            </span>
          </div>

          <div className="grid grid-cols-4 gap-2">
            {CHEST_BG_THEMES.map((theme) => {
              const isUnlocked = unlockedChestIds.includes(theme.id);
              const isActive = currentBgThemeId === theme.id;

              return (
                <button
                  key={theme.id}
                  type="button"
                  disabled={!isUnlocked}
                  onClick={() => {
                    if (isUnlocked) onApplyTheme(theme.id);
                  }}
                  className={`p-2 rounded-2xl border flex flex-col items-center gap-1 transition-all ${
                    isUnlocked
                      ? isActive
                        ? 'border-2 border-[#16A34A] bg-[#F0FDF4] cursor-pointer'
                        : 'border-[#E6E1D6] bg-[#FBF9F5] hover:border-[#CBD5E1] cursor-pointer'
                      : 'border-[#E6E1D6] bg-[#F3EFE6]/60 opacity-75 cursor-not-allowed'
                  }`}
                >
                  <span
                    className="w-7 h-7 rounded-xl border-2 flex items-center justify-center"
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
                    ) : isActive ? (
                      <Check
                        className={`w-3.5 h-3.5 ${
                          theme.isDarkSwatch ? 'text-white' : 'text-[#1E242B]'
                        }`}
                      />
                    ) : null}
                  </span>
                  <span className="text-[11px] font-extrabold text-[#1E242B] truncate max-w-full">
                    {theme.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
