export type BgThemeId =
  | 'white'
  | 'black'
  | 'turquoise'
  | 'gray'
  | 'orange'
  | 'blue'
  | 'red'
  | 'yellow'
  | 'green'
  | 'dark-turquoise'
  | 'dark-orange'
  | 'brown'
  | 'wine';

export interface BgThemeOption {
  id: BgThemeId;
  label: string;
  category: 'default' | 'chest';
  descriptionJa: string;
  pageBgClass: string;
  bodyHex: string;
  headerBgClass: string;
  navTextClass: string;
  navActiveClass: string;
  footerBgClass: string;
  swatchHex: string;
  swatchBorder: string;
  isDarkSwatch: boolean;
}

export const DEFAULT_BG_THEMES: BgThemeOption[] = [
  {
    id: 'white',
    label: '白',
    category: 'default',
    descriptionJa: 'すっきり明るい定番のホワイト背景',
    pageBgClass: 'bg-[#FFFFFF]',
    bodyHex: '#FFFFFF',
    headerBgClass: 'bg-white/95 border-[#E6E1D6]',
    navTextClass: 'text-[#5C6672]',
    navActiveClass: 'text-[#1E242B] border-[#16A34A]',
    footerBgClass: 'bg-white/80 border-[#E6E1D6] text-[#5C6672]',
    swatchHex: '#FFFFFF',
    swatchBorder: '#CBD5E1',
    isDarkSwatch: false,
  },
  {
    id: 'black',
    label: '黒',
    category: 'default',
    descriptionJa: '夜間でも目に優しいダークブラック背景',
    pageBgClass: 'bg-[#12161F]',
    bodyHex: '#12161F',
    headerBgClass: 'bg-[#181E29]/95 border-[#2D3748]',
    navTextClass: 'text-[#94A3B8]',
    navActiveClass: 'text-white border-[#22C55E]',
    footerBgClass: 'bg-[#181E29] border-[#2D3748] text-[#94A3B8]',
    swatchHex: '#12161F',
    swatchBorder: '#475569',
    isDarkSwatch: true,
  },
  {
    id: 'turquoise',
    label: 'ターコイズ',
    category: 'default',
    descriptionJa: '爽やかなミントターコイズ背景',
    pageBgClass: 'bg-[#99F6E4]',
    bodyHex: '#99F6E4',
    headerBgClass: 'bg-[#CCFBF1]/95 border-[#5EEAD4]',
    navTextClass: 'text-[#0F766E]',
    navActiveClass: 'text-[#134E4A] border-[#0D9488]',
    footerBgClass: 'bg-[#CCFBF1]/80 border-[#5EEAD4] text-[#0F766E]',
    swatchHex: '#14B8A6',
    swatchBorder: '#0D9488',
    isDarkSwatch: true,
  },
  {
    id: 'gray',
    label: 'グレー',
    category: 'default',
    descriptionJa: '落ち着いて学習できるクールグレー背景',
    pageBgClass: 'bg-[#CBD5E1]',
    bodyHex: '#CBD5E1',
    headerBgClass: 'bg-[#E2E8F0]/95 border-[#94A3B8]',
    navTextClass: 'text-[#475569]',
    navActiveClass: 'text-[#0F172A] border-[#16A34A]',
    footerBgClass: 'bg-[#E2E8F0]/80 border-[#94A3B8] text-[#475569]',
    swatchHex: '#94A3B8',
    swatchBorder: '#64748B',
    isDarkSwatch: false,
  },
  {
    id: 'orange',
    label: 'オレンジ',
    category: 'default',
    descriptionJa: '温かみのあるソフトオレンジ背景',
    pageBgClass: 'bg-[#FED7AA]',
    bodyHex: '#FED7AA',
    headerBgClass: 'bg-[#FFEDD5]/95 border-[#FDBA74]',
    navTextClass: 'text-[#9A3412]',
    navActiveClass: 'text-[#431407] border-[#EA580C]',
    footerBgClass: 'bg-[#FFEDD5]/80 border-[#FDBA74] text-[#9A3412]',
    swatchHex: '#FB923C',
    swatchBorder: '#EA580C',
    isDarkSwatch: true,
  },
];

// 8 Treasure Chest Reward Colors (1/8 = 12.5% equal probability each)
export const CHEST_BG_THEMES: BgThemeOption[] = [
  {
    id: 'blue',
    label: '青',
    category: 'chest',
    descriptionJa: '澄み切った空のように集中力が高まるクリアブルー',
    pageBgClass: 'bg-[#BFDBFE]',
    bodyHex: '#BFDBFE',
    headerBgClass: 'bg-[#DBEAFE]/95 border-[#93C5FD]',
    navTextClass: 'text-[#1E40AF]',
    navActiveClass: 'text-[#1E3A8A] border-[#2563EB]',
    footerBgClass: 'bg-[#DBEAFE]/85 border-[#93C5FD] text-[#1E40AF]',
    swatchHex: '#3B82F6',
    swatchBorder: '#1D4ED8',
    isDarkSwatch: true,
  },
  {
    id: 'red',
    label: '赤',
    category: 'chest',
    descriptionJa: 'やる気に火がつく華やかなフレッシュレッド',
    pageBgClass: 'bg-[#FECACA]',
    bodyHex: '#FECACA',
    headerBgClass: 'bg-[#FEE2E2]/95 border-[#FCA5A5]',
    navTextClass: 'text-[#991B1B]',
    navActiveClass: 'text-[#7F1D1D] border-[#DC2626]',
    footerBgClass: 'bg-[#FEE2E2]/85 border-[#FCA5A5] text-[#991B1B]',
    swatchHex: '#EF4444',
    swatchBorder: '#B91C1C',
    isDarkSwatch: true,
  },
  {
    id: 'yellow',
    label: '黄色',
    category: 'chest',
    descriptionJa: '気分がパッと明るくなるサンシャインイエロー',
    pageBgClass: 'bg-[#FEF08A]',
    bodyHex: '#FEF08A',
    headerBgClass: 'bg-[#FEF9C3]/95 border-[#FDE047]',
    navTextClass: 'text-[#854D0E]',
    navActiveClass: 'text-[#713F12] border-[#CA8A04]',
    footerBgClass: 'bg-[#FEF9C3]/85 border-[#FDE047] text-[#854D0E]',
    swatchHex: '#FACC15',
    swatchBorder: '#CA8A04',
    isDarkSwatch: false,
  },
  {
    id: 'green',
    label: '緑',
    category: 'chest',
    descriptionJa: '森林のようにリラックスできるリーフグリーン',
    pageBgClass: 'bg-[#BBF7D0]',
    bodyHex: '#BBF7D0',
    headerBgClass: 'bg-[#DCFCE7]/95 border-[#86EFAC]',
    navTextClass: 'text-[#166534]',
    navActiveClass: 'text-[#14532D] border-[#16A34A]',
    footerBgClass: 'bg-[#DCFCE7]/85 border-[#86EFAC] text-[#166534]',
    swatchHex: '#22C55E',
    swatchBorder: '#15803D',
    isDarkSwatch: true,
  },
  {
    id: 'dark-turquoise',
    label: '濃いターコイズ',
    category: 'chest',
    descriptionJa: '深海のように知的で落ち着いたディープターコイズ',
    pageBgClass: 'bg-[#115E59]',
    bodyHex: '#115E59',
    headerBgClass: 'bg-[#134E4A]/95 border-[#0F766E]',
    navTextClass: 'text-[#CCFBF1]',
    navActiveClass: 'text-white border-[#2DD4BF]',
    footerBgClass: 'bg-[#134E4A] border-[#0F766E] text-[#99F6E4]',
    swatchHex: '#0F766E',
    swatchBorder: '#134E4A',
    isDarkSwatch: true,
  },
  {
    id: 'dark-orange',
    label: '濃いオレンジ',
    category: 'chest',
    descriptionJa: '夕焼けのように情熱的で重厚なディープオレンジ',
    pageBgClass: 'bg-[#C2410C]',
    bodyHex: '#C2410C',
    headerBgClass: 'bg-[#9A3412]/95 border-[#EA580C]',
    navTextClass: 'text-[#FFEDD5]',
    navActiveClass: 'text-white border-[#FDBA74]',
    footerBgClass: 'bg-[#9A3412] border-[#EA580C] text-[#FED7AA]',
    swatchHex: '#C2410C',
    swatchBorder: '#7C2D12',
    isDarkSwatch: true,
  },
  {
    id: 'brown',
    label: '茶色',
    category: 'chest',
    descriptionJa: 'カフェや書斎のように落ち着くエスプレッソブラウン',
    pageBgClass: 'bg-[#4E342E]',
    bodyHex: '#4E342E',
    headerBgClass: 'bg-[#3E2723]/95 border-[#6D4C41]',
    navTextClass: 'text-[#EFEBE9]',
    navActiveClass: 'text-white border-[#F59E0B]',
    footerBgClass: 'bg-[#3E2723] border-[#6D4C41] text-[#D7CCC8]',
    swatchHex: '#5D4037',
    swatchBorder: '#3E2723',
    isDarkSwatch: true,
  },
  {
    id: 'wine',
    label: 'ワイン色',
    category: 'chest',
    descriptionJa: '気品と高級感あふれるボルドーワインカラー',
    pageBgClass: 'bg-[#6B1D2F]',
    bodyHex: '#6B1D2F',
    headerBgClass: 'bg-[#4C0519]/95 border-[#881337]',
    navTextClass: 'text-[#FFE4E6]',
    navActiveClass: 'text-white border-[#FDA4AF]',
    footerBgClass: 'bg-[#4C0519] border-[#881337] text-[#FECDD3]',
    swatchHex: '#881337',
    swatchBorder: '#4C0519',
    isDarkSwatch: true,
  },
];

export const ALL_BG_THEMES: BgThemeOption[] = [
  ...DEFAULT_BG_THEMES,
  ...CHEST_BG_THEMES,
];

// Strictly uniform 1/8 (12.5%) random selection across all 8 chest colors
export function drawRandomChestTheme(): BgThemeOption {
  if (typeof window !== 'undefined' && window.crypto?.getRandomValues) {
    const arr = new Uint32Array(1);
    window.crypto.getRandomValues(arr);
    // 2^32 is an exact multiple of 8, guaranteeing 0% modulo bias
    return CHEST_BG_THEMES[arr[0] % CHEST_BG_THEMES.length];
  }
  return CHEST_BG_THEMES[Math.floor(Math.random() * CHEST_BG_THEMES.length)];
}
