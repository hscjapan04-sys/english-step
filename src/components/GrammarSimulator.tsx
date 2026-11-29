import React, { useState } from 'react';
import { Volume2, Turtle, RotateCcw, Sparkles, Compass, Clock, MessageSquareHeart } from 'lucide-react';
import { speakEnglish, soundFX } from '../utils/speech';
import { ASSETS } from '../data/curriculum';

type SimMode = 'preposition' | 'tense' | 'politeness';

interface PrepositionSpot {
  id: 'at' | 'on' | 'in' | 'over' | 'to';
  prep: string;
  coreTitle: string;
  coreSubtitle: string;
  spatialX: number; // % in stage
  spatialY: number; // % in stage
  sentenceEn: string;
  sentenceJa: string;
  phonetic: string;
  katakana: string;
  timeExampleEn: string;
  timeExampleJa: string;
  explanation: string;
}

const PREPOSITION_SPOTS: PrepositionSpot[] = [
  {
    id: 'at',
    prep: 'at',
    coreTitle: '● 1点のターゲット (Point)',
    coreSubtitle: '地図上のピン・時計の針が指す1点',
    spatialX: 22,
    spatialY: 62,
    sentenceEn: 'Meet me at the cafe entrance.',
    sentenceJa: 'カフェの入口（という1点スポット）で待ち合わせよう。',
    phonetic: '/miːt miː æt ðə kæˈfeɪ ˈentrəns/',
    katakana: 'ミート ミー アット ザ カフェ エントランス',
    timeExampleEn: 'The train leaves at 9:15.',
    timeExampleJa: '電車は9時15分（という時計の1点）に出発します。',
    explanation: '建物の広さに関係なく、待ち合わせスポットや目標物として「点（●）」で捉えるときはすべて at を使います。',
  },
  {
    id: 'on',
    prep: 'on',
    coreTitle: '━ 表面にピタッと接触 (Surface)',
    coreSubtitle: '机の上・壁・床・大型の乗り物デッキ',
    spatialX: 50,
    spatialY: 26,
    sentenceEn: 'Your coffee is on the counter.',
    sentenceJa: 'あなたのコーヒーはカウンターの上（接触）にあります。',
    phonetic: '/jʊər ˈkɔːfi ɪz ɑːn ðə ˈkaʊntər/',
    katakana: 'ユア コーフィー イズ オン ザ カウンター',
    timeExampleEn: 'Let’s have lunch on Sunday.',
    timeExampleJa: '日曜日（カレンダーの1マス）にランチしよう。',
    explanation: '「上」だけでなく、壁のポスター (on the wall) や飛行機の機内 (on the plane) など「面に触れている」イメージが核です。',
  },
  {
    id: 'in',
    prep: 'in',
    coreTitle: '□ 包み込まれた空間 (Container)',
    coreSubtitle: '箱・部屋・街・季節や年の中',
    spatialX: 50,
    spatialY: 62,
    sentenceEn: 'The pastries are in the glass case.',
    sentenceJa: 'パンはガラスケースの中（囲まれた空間内）にあります。',
    phonetic: '/ðə ˈpeɪstriz ɑːr ɪn ðə ɡlæs keɪs/',
    katakana: 'ザ ペイストリーズ アー イン ザ グラス ケース',
    timeExampleEn: 'I visited London in October.',
    timeExampleJa: '10月（という長い期間の枠内）にロンドンを訪れました。',
    explanation: '3Dの箱や境界線の「内側にすっぽり入っている」感覚です。都市や国 (in Tokyo) も自分を包み込む空間なので in です。',
  },
  {
    id: 'over',
    prep: 'over',
    coreTitle: '⌒ 弧を描いて越える (Arc)',
    coreSubtitle: '障害物の上をアーチ状に飛び越える・覆う',
    spatialX: 50,
    spatialY: 10,
    sentenceEn: 'The dog jumped over the fence.',
    sentenceJa: '柴犬がフェンスの上を（弧を描いて）飛び越えた。',
    phonetic: '/ðə dɔːɡ dʒʌmpt ˈoʊvər ðə fens/',
    katakana: 'ザ ドッグ ジャンプト オーヴァー ザ フェンス',
    timeExampleEn: 'Let’s talk over a cup of coffee.',
    timeExampleJa: 'コーヒーを挟んで（覆うように楽しみながら）話そう。',
    explanation: 'ただ上にあるだけでなく、端から端へ「アーチを描いて越える」ダイナミックな動きが over の本質です（Get over it ＝ 困難を乗り越える）。',
  },
  {
    id: 'to',
    prep: 'to',
    coreTitle: '➔ 到達点への矢印 (Destination)',
    coreSubtitle: 'ゴールに向かって進み、ピタッと到着する',
    spatialX: 82,
    spatialY: 62,
    sentenceEn: 'Walk straight to the station.',
    sentenceJa: '駅（というゴール地点）までまっすぐ歩いてください。',
    phonetic: '/wɔːk streɪt tə ðə ˈsteɪʃən/',
    katakana: 'ウォーク ストレイト トゥ ザ ステイション',
    timeExampleEn: 'The shop is open from 9 to 5.',
    timeExampleJa: 'お店は9時から5時（の到達点）まで開いています。',
    explanation: '単なる方向（for）ではなく、「実際にその相手や場所に到達する（→●）」強い矢印が to のコアイメージです。',
  },
];

interface PolitenessStep {
  level: number;
  label: string;
  distanceMeters: number;
  english: string;
  japanese: string;
  grammarMechanism: string;
  phonetic: string;
  katakana: string;
  sceneHint: string;
}

const POLITENESS_STEPS: PolitenessStep[] = [
  {
    level: 1,
    label: 'Lv.1 家族・親友（距離 0m）',
    distanceMeters: 10,
    english: 'Open the window.',
    japanese: '窓を開けて。',
    grammarMechanism: '動詞の原形から始まるストレートな文。親しい間柄以外では命令に聞こえます。',
    phonetic: '/ˈoʊpən ðə ˈwɪndoʊ/',
    katakana: 'オープン ザ ウィンドウ',
    sceneHint: '家族やルームメイトとの気兼ねない会話',
  },
  {
    level: 2,
    label: 'Lv.2 同僚・友だち（距離 25m）',
    distanceMeters: 30,
    english: 'Can you open the window?',
    japanese: '窓を開けてくれる？',
    grammarMechanism: 'Can you ~?（〜できる？）と質問の形にすることで、相手の都合を尋ねるフレンドリーな依頼になります。',
    phonetic: '/kæn ju ˈoʊpən ðə ˈwɪndoʊ/',
    katakana: 'キャニュー オープン ザ ウィンドウ',
    sceneHint: '職場の同僚や友人との日常会話',
  },
  {
    level: 3,
    label: 'Lv.3 初対面・お店（距離 60m）',
    distanceMeters: 60,
    english: 'Could you open the window, please?',
    japanese: 'すみませんが、窓を開けていただけますか？',
    grammarMechanism: 'Can を過去形 Could に変えることで「今の現実から一歩引く＝心のクッション」が生まれ、誰に対しても失礼のない丁寧表現になります。',
    phonetic: '/kʊd ju ˈoʊpən ðə ˈwɪndoʊ pliːz/',
    katakana: 'クッジュー オープン ザ ウィンドウ プリーズ',
    sceneHint: 'ホテル・カフェ・初対面の相手への安心フレーズ',
  },
  {
    level: 4,
    label: 'Lv.4 取引先・目上（距離 85m）',
    distanceMeters: 85,
    english: 'Would you mind opening the window?',
    japanese: 'もし差し支えなければ、窓を開けていただいてもよろしいでしょうか？',
    grammarMechanism: 'mind（気にする・嫌がる）を過去形 Would と組み合わせ、「〜するとお気に障りますか？」と相手への配慮を最大化する表現です。',
    phonetic: '/wʊd ju maɪnd ˈoʊpənɪŋ ðə ˈwɪndoʊ/',
    katakana: 'ウッジュー マインド オープニング ザ ウィンドウ',
    sceneHint: '新幹線や飛行機の隣席・ビジネス会議',
  },
  {
    level: 5,
    label: 'Lv.5 最上級の依頼（距離 100m）',
    distanceMeters: 100,
    english: 'I was wondering if you could open the window.',
    japanese: '恐れ入りますが、窓を開けていただくことは可能かな…と思っておりました。',
    grammarMechanism: '過去進行形 (was wondering) ＋ 過去形 (could) の「ダブル過去形」で、押しつけ感をゼロにした英語最高峰の丁寧表現です。',
    phonetic: '/aɪ wʌz ˈwʌndərɪŋ ɪf ju kʊd ˈoʊpən ðə ˈwɪndoʊ/',
    katakana: 'アイ ワズ ワンダリング イフ ユー クッド オープン ザ ウィンドウ',
    sceneHint: '重要なクライアントや少し頼みづらいお願いをするとき',
  },
];

interface TenseStage {
  step: number;
  name: string;
  tag: string;
  english: string;
  japanese: string;
  coreVisual: string;
  nuance: string;
  phonetic: string;
  katakana: string;
}

const TENSE_STAGES: TenseStage[] = [
  {
    step: 0,
    name: '過去形 (Past Simple)',
    tag: '過去の一点（今とは切り離された記憶）',
    english: 'I studied English yesterday.',
    japanese: '昨日、英語を勉強しました。（今はしていないかも）',
    coreVisual: '過去の1コマだけを切り取ったスナップ写真。今現在どうなっているかは一切含みません。',
    nuance: 'yesterday や 3 years ago など「過去の特定時点」と一緒に使います。',
    phonetic: '/aɪ ˈstʌdid ˈɪŋɡlɪʃ ˈjestərdeɪ/',
    katakana: 'アイ スタディード イングリッシュ イエスタデイ',
  },
  {
    step: 1,
    name: '現在完了形 (Present Perfect)',
    tag: '過去 ━━▶ 今へのつながり (have + 過去分詞)',
    english: 'I have studied English for two years.',
    japanese: '2年間ずっと英語を勉強してきて、今も続けています！',
    coreVisual: '過去から伸びてきた矢印が「今この瞬間の自分」にピタッとつながっているイメージ。',
    nuance: 'have（今手元に持っている）＋ 過去分詞（積み重ねた状態）だから、今の自分の経験や継続を表せます。',
    phonetic: '/aɪ hæv ˈstʌdid ˈɪŋɡlɪʃ fɔːr tuː jɪrz/',
    katakana: 'アイ ハヴ スタディード イングリッシュ フォー トゥー イヤーズ',
  },
  {
    step: 2,
    name: '現在形 (Present Simple)',
    tag: '過去・現在・未来を貫く「普段の習慣」',
    english: 'I study English every morning.',
    japanese: '私は（普段の習慣として）毎朝英語を勉強します。',
    coreVisual: '今この瞬間だけでなく、昨日も今日も明日も変わらない「日常のルール・体質」を表します。',
    nuance: '「今まさに机に向かっている最中」ではなく、「毎朝やることにしている」という習慣です。',
    phonetic: '/aɪ ˈstʌdi ˈɪŋɡlɪʃ ˈevri ˈmɔːrnɪŋ/',
    katakana: 'アイ スタディ イングリッシュ エヴリ モーニング',
  },
  {
    step: 3,
    name: '現在進行形 (Present Progressive)',
    tag: '今この瞬間のライブ映像 (be + -ing)',
    english: 'I am studying English right now.',
    japanese: '私は今まさに英語を勉強している最中です！',
    coreVisual: 'カメラで「今この瞬間の動き」をライブ中継している躍動感のある映像です。',
    nuance: 'be動詞（＝）＋ -ing（躍動している状態）で、一時的なライブの動作を切り取ります。',
    phonetic: '/aɪ æm ˈstʌdiɪŋ ˈɪŋɡlɪʃ raɪt naʊ/',
    katakana: 'アイ アム スタディイング イングリッシュ ライト ナウ',
  },
];

export const GrammarSimulator: React.FC = () => {
  const [mode, setMode] = useState<SimMode>('preposition');
  const [selectedPrep, setSelectedPrep] = useState<PrepositionSpot>(PREPOSITION_SPOTS[0]);
  const [politenessLevel, setPolitenessLevel] = useState<number>(3);
  const [tenseStep, setTenseStep] = useState<number>(1);

  const currentPolite = POLITENESS_STEPS.find((p) => p.level === politenessLevel) || POLITENESS_STEPS[2];
  const currentTense = TENSE_STAGES[tenseStep] || TENSE_STAGES[1];

  const handleReset = () => {
    soundFX.playTileClick();
    if (mode === 'preposition') setSelectedPrep(PREPOSITION_SPOTS[0]);
    if (mode === 'politeness') setPolitenessLevel(3);
    if (mode === 'tense') setTenseStep(1);
  };

  return (
    <section className="space-y-6">
      {/* Header & Mode Switcher */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#E6E1D6] pb-5">
        <div>
          <p className="text-xs font-semibold text-[#5C6672] tracking-wide">
            インタラクティブ文法ラボ · コアイメージ体験
          </p>
          <h1 className="text-2xl md:text-3xl font-extrabold text-[#1E242B] mt-1 tracking-tight">
            丸暗記ゼロ！動かしてわかる英語のコアイメージ
          </h1>
        </div>

        {/* Interactive Mode Segmented Controls */}
        <div className="flex items-center gap-1.5 p-1.5 bg-[#F3EFE6] rounded-xl border border-[#E6E1D6]">
          <button
            type="button"
            onClick={() => {
              soundFX.playTileClick();
              setMode('preposition');
            }}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-bold transition-all whitespace-nowrap shrink-0 ${
              mode === 'preposition'
                ? 'bg-white text-[#1E242B] shadow-xs border border-[#E6E1D6]'
                : 'text-[#5C6672] hover:text-[#1E242B]'
            }`}
          >
            <Compass className="w-4 h-4 text-[#0284C7]" />
            前置詞の空間マップ
          </button>
          <button
            type="button"
            onClick={() => {
              soundFX.playTileClick();
              setMode('politeness');
            }}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-bold transition-all whitespace-nowrap shrink-0 ${
              mode === 'politeness'
                ? 'bg-white text-[#1E242B] shadow-xs border border-[#E6E1D6]'
                : 'text-[#5C6672] hover:text-[#1E242B]'
            }`}
          >
            <MessageSquareHeart className="w-4 h-4 text-[#16A34A]" />
            過去形＝丁寧さスライダー
          </button>
          <button
            type="button"
            onClick={() => {
              soundFX.playTileClick();
              setMode('tense');
            }}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-bold transition-all whitespace-nowrap shrink-0 ${
              mode === 'tense'
                ? 'bg-white text-[#1E242B] shadow-xs border border-[#E6E1D6]'
                : 'text-[#5C6672] hover:text-[#1E242B]'
            }`}
          >
            <Clock className="w-4 h-4 text-[#F59E0B]" />
            時制のタイムライン
          </button>
        </div>
      </div>

      {/* Two-Zone Sandbox Layout (60% Interactive Stage / 40% Control & Concept Deck) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left Zone: Interactive Visual Stage (7 cols ~ 60%) */}
        <div className="lg:col-span-7 bg-white rounded-3xl border border-[#E6E1D6] p-6 md:p-8 flex flex-col justify-between">
          {mode === 'preposition' && (
            <div className="space-y-6 flex-1 flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-xs font-semibold text-[#5C6672]">
                    空間シミュレーション · 前置詞をクリックして柴犬ガイドを動かそう
                  </span>
                  <h2 className="text-xl font-bold text-[#1E242B] mt-0.5">
                    前置詞「{selectedPrep.prep}」＝ {selectedPrep.coreTitle}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={handleReset}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-[#5C6672] hover:text-[#1E242B] hover:bg-[#F3EFE6] transition-colors whitespace-nowrap shrink-0"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  リセット
                </button>
              </div>

              {/* Interactive Spatial Canvas */}
              <div className="relative h-72 bg-[#FBF9F5] rounded-2xl border border-[#E6E1D6] overflow-hidden flex items-center justify-center p-4">
                {/* Coordinate grid lines */}
                <div
                  className="absolute inset-0 opacity-35 pointer-events-none"
                  style={{
                    backgroundImage:
                      'radial-gradient(#CBD5E1 1px, transparent 1px)',
                    backgroundSize: '20px 20px',
                  }}
                />

                {/* Over arc path SVG */}
                <svg
                  className="absolute inset-0 w-full h-full pointer-events-none"
                  viewBox="0 0 400 240"
                >
                  {/* Arc for 'over' */}
                  <path
                    d="M 90 150 Q 200 15 310 150"
                    fill="none"
                    stroke={selectedPrep.id === 'over' ? '#0284C7' : '#CBD5E1'}
                    strokeWidth={selectedPrep.id === 'over' ? '3.5' : '2'}
                    strokeDasharray="6 6"
                  />
                  {/* Arrow for 'to' */}
                  <line
                    x1="255"
                    y1="150"
                    x2="318"
                    y2="150"
                    stroke={selectedPrep.id === 'to' ? '#16A34A' : '#CBD5E1'}
                    strokeWidth={selectedPrep.id === 'to' ? '3.5' : '2'}
                  />
                  <polygon
                    points="324,150 314,144 314,156"
                    fill={selectedPrep.id === 'to' ? '#16A34A' : '#CBD5E1'}
                  />
                </svg>

                {/* Central Reference Box (The Cafe / Glass Box) */}
                <div
                  className={`relative w-44 h-32 rounded-2xl border-2 transition-all flex flex-col items-center justify-center ${
                    selectedPrep.id === 'in'
                      ? 'border-[#0284C7] bg-[#E0F2FE]/60'
                      : selectedPrep.id === 'on'
                      ? 'border-[#16A34A] bg-[#DCFCE7]/40'
                      : 'border-[#CBD5E1] bg-white/80'
                  }`}
                >
                  {/* Top surface bar for 'on' */}
                  <div
                    className={`absolute -top-1.5 left-2 right-2 h-2.5 rounded-full transition-colors ${
                      selectedPrep.id === 'on' ? 'bg-[#16A34A]' : 'bg-[#E6E1D6]'
                    }`}
                  />
                  <span className="text-xs font-bold text-[#5C6672] select-none">
                    空間・箱 (in) / 表面 (on)
                  </span>
                </div>

                {/* Left Pin Target for 'at' */}
                <div
                  onClick={() => {
                    soundFX.playTileClick();
                    setSelectedPrep(PREPOSITION_SPOTS[0]);
                  }}
                  className={`cursor-pointer absolute left-[18%] top-[58%] -translate-x-1/2 -translate-y-1/2 flex flex-col items-center transition-transform hover:scale-105`}
                >
                  <div
                    className={`w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-bold ${
                      selectedPrep.id === 'at'
                        ? 'bg-[#0284C7] text-white ring-4 ring-[#0284C7]/25'
                        : 'bg-[#E6E1D6] text-[#1E242B]'
                    }`}
                  >
                    ●
                  </div>
                  <span className="text-[11px] font-bold text-[#1E242B] mt-1">
                    地点 (at)
                  </span>
                </div>

                {/* Right Destination Target for 'to' */}
                <div
                  onClick={() => {
                    soundFX.playTileClick();
                    setSelectedPrep(PREPOSITION_SPOTS[4]);
                  }}
                  className={`cursor-pointer absolute left-[83%] top-[58%] -translate-x-1/2 -translate-y-1/2 flex flex-col items-center transition-transform hover:scale-105`}
                >
                  <div
                    className={`w-7 h-7 rounded-xl flex items-center justify-center text-xs font-bold ${
                      selectedPrep.id === 'to'
                        ? 'bg-[#16A34A] text-white ring-4 ring-[#16A34A]/25'
                        : 'bg-[#E6E1D6] text-[#1E242B]'
                    }`}
                  >
                    駅
                  </div>
                  <span className="text-[11px] font-bold text-[#1E242B] mt-1">
                    到達点 (to)
                  </span>
                </div>

                {/* Animated Mascot Token */}
                <div
                  className="Include transition-all duration-300 ease-out absolute z-10 flex flex-col items-center pointer-events-none"
                  style={{
                    left: `${selectedPrep.spatialX}%`,
                    top: `${selectedPrep.spatialY}%`,
                    transform: 'translate(-50%, -50%)',
                  }}
                >
                  <div className="w-14 h-14 rounded-2xl bg-white border-2 border-[#16A34A] shadow-md overflow-hidden flex items-center justify-center">
                    <img
                      src={ASSETS.mascot}
                      alt="Shiba tutor mascot"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <span className="mt-1 px-2 py-0.5 rounded bg-[#1E242B] text-white text-xs font-mono font-bold">
                    {selectedPrep.prep}
                  </span>
                </div>
              </div>

              {/* Interactive Preposition Selector Buttons */}
              <div className="grid grid-cols-5 gap-2.5">
                {PREPOSITION_SPOTS.map((spot) => {
                  const active = selectedPrep.id === spot.id;
                  return (
                    <button
                      key={spot.id}
                      type="button"
                      onClick={() => {
                        soundFX.playTileClick();
                        setSelectedPrep(spot);
                        speakEnglish(spot.sentenceEn, 1.0);
                      }}
                      className={`py-3 px-3 rounded-xl font-bold text-sm transition-all flex flex-col items-center gap-0.5 ${
                        active ? 'btn-tactile-selected' : 'btn-tactile-neutral'
                      }`}
                    >
                      <span className="font-mono text-base">{spot.prep}</span>
                      <span className="text-[11px] font-medium opacity-85 truncate max-w-full">
                        {spot.coreTitle.split(' ')[1]}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {mode === 'politeness' && (
            <div className="space-y-6 flex-1 flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-xs font-semibold text-[#5C6672]">
                    丁寧さと心理的距離のシミュレーション
                  </span>
                  <h2 className="text-xl font-bold text-[#1E242B] mt-0.5">
                    {currentPolite.label}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={handleReset}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-[#5C6672] hover:text-[#1E242B] hover:bg-[#F3EFE6] transition-colors whitespace-nowrap shrink-0"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  標準に戻す
                </button>
              </div>

              {/* Visual Psychological Distance Stage */}
              <div className="bg-[#FBF9F5] rounded-2xl border border-[#E6E1D6] p-6 space-y-6">
                <div className="flex items-center justify-between text-xs font-bold text-[#5C6672]">
                  <span>あなた (Speaker)</span>
                  <span className="font-mono tabular-nums text-[#0284C7]">
                    心のクッション距離: {currentPolite.distanceMeters}%
                  </span>
                  <span>相手 (Listener)</span>
                </div>

                <div className="relative h-24 bg-white rounded-xl border border-[#E6E1D6] px-6 flex items-center justify-between">
                  <div className="flex items-center gap-3 z-10">
                    <img
                      src={ASSETS.mascot}
                      alt="Shiba mascot"
                      referrerPolicy="no-referrer"
                      className="w-12 h-12 rounded-xl object-cover border border-[#E6E1D6]"
                    />
                    <div className="text-xs font-bold text-[#1E242B]">発信側</div>
                  </div>

                  {/* Dynamic Distance Bar */}
                  <div className="flex-1 mx-6 h-3 bg-[#F3EFE6] rounded-full overflow-hidden relative">
                    <div
                      className="h-full bg-[#16A34A] transition-all duration-300 rounded-full"
                      style={{ width: `${currentPolite.distanceMeters}%` }}
                    />
                  </div>

                  <div className="flex items-center gap-2 z-10">
                    <div className="px-3 py-2 rounded-xl bg-[#F3EFE6] text-xs font-bold text-[#1E242B]">
                      {currentPolite.sceneHint}
                    </div>
                  </div>
                </div>

                {/* Labeled Slider Control (Mandatory per 6_education_simulations.md) */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs font-bold">
                    <label htmlFor="politeness-slider" className="text-[#1E242B]">
                      丁寧さレベル調整スライダー (Politeness Level: Lv.{politenessLevel} / 5)
                    </label>
                    <span className="font-mono tabular-nums text-[#16A34A]">
                      Lv.{politenessLevel} ({currentPolite.distanceMeters}% 配慮)
                    </span>
                  </div>
                  <input
                    id="politeness-slider"
                    type="range"
                    min={1}
                    max={5}
                    step={1}
                    value={politenessLevel}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      soundFX.playTileClick();
                      setPolitenessLevel(val);
                      const found = POLITENESS_STEPS.find((p) => p.level === val);
                      if (found) speakEnglish(found.english, 1.0);
                    }}
                    className="w-full accent-[#16A34A] cursor-pointer h-2.5 bg-[#E6E1D6] rounded-lg"
                  />
                  <div className="flex justify-between text-[11px] font-semibold text-[#5C6672] pt-1">
                    <span>Lv.1 命令文</span>
                    <span>Lv.2 Can you</span>
                    <span>Lv.3 Could you</span>
                    <span>Lv.4 Would you mind</span>
                    <span>Lv.5 I was wondering</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {mode === 'tense' && (
            <div className="space-y-6 flex-1 flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-xs font-semibold text-[#5C6672]">
                    時間軸と「今へのつながり」ビジュアライザー
                  </span>
                  <h2 className="text-xl font-bold text-[#1E242B] mt-0.5">
                    {currentTense.name}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={handleReset}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-[#5C6672] hover:text-[#1E242B] hover:bg-[#F3EFE6] transition-colors whitespace-nowrap shrink-0"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  現在完了に戻す
                </button>
              </div>

              {/* Interactive Timeline Diagram */}
              <div className="bg-[#FBF9F5] rounded-2xl border border-[#E6E1D6] p-6 space-y-6">
                <div className="relative h-32 bg-white rounded-xl border border-[#E6E1D6] px-8 flex items-center">
                  {/* Horizontal time axis */}
                  <div className="w-full h-1 bg-[#E6E1D6] relative flex items-center justify-between">
                    {/* Past node */}
                    <div className="flex flex-col items-center -mt-1">
                      <div
                        className={`w-5 h-5 rounded-full border-2 ${
                          tenseStep === 0 || tenseStep === 1
                            ? 'bg-[#0284C7] border-white ring-4 ring-[#0284C7]/25'
                            : 'bg-[#CBD5E1] border-white'
                        }`}
                      />
                      <span className="text-xs font-bold text-[#1E242B] mt-2">
                        過去 (Past)
                      </span>
                    </div>

                    {/* Bridge for Present Perfect (step 1) or Habit (step 2) */}
                    {tenseStep === 1 && (
                      <div className="absolute left-[8%] right-[48%] h-3 bg-[#16A34A]/85 rounded-full flex items-center justify-center text-[10px] font-bold text-white">
                        ずっと継続して今に直結 ━━▶
                      </div>
                    )}
                    {tenseStep === 2 && (
                      <div className="absolute left-[10%] right-[10%] h-2.5 bg-[#F59E0B]/70 rounded-full flex items-center justify-center text-[10px] font-bold text-[#1E242B]">
                        昨日も・今日も・明日も反復する習慣
                      </div>
                    )}

                    {/* Present node */}
                    <div className="flex flex-col items-center -mt-1 z-10">
                      <div
                        className={`w-6 h-6 rounded-full border-2 ${
                          tenseStep >= 1
                            ? 'bg-[#16A34A] border-white ring-4 ring-[#16A34A]/30'
                            : 'bg-[#CBD5E1] border-white'
                        }`}
                      />
                      <span className="text-xs font-bold text-[#16A34A] mt-2">
                        今 (Now)
                      </span>
                    </div>

                    {/* Future node */}
                    <div className="flex flex-col items-center -mt-1">
                      <div className="w-5 h-5 rounded-full bg-[#E6E1D6] border-2 border-white" />
                      <span className="text-xs font-bold text-[#5C6672] mt-2">
                        未来 (Future)
                      </span>
                    </div>
                  </div>
                </div>

                {/* Tense Selector Buttons */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {TENSE_STAGES.map((st) => {
                    const active = tenseStep === st.step;
                    return (
                      <button
                        key={st.step}
                        type="button"
                        onClick={() => {
                          soundFX.playTileClick();
                          setTenseStep(st.step);
                          speakEnglish(st.english, 1.0);
                        }}
                        className={`p-3 rounded-xl text-left transition-all ${
                          active ? 'btn-tactile-selected' : 'btn-tactile-neutral'
                        }`}
                      >
                        <div className="text-xs font-extrabold">
                          {st.name.split(' ')[0]}
                        </div>
                        <div className="text-[11px] opacity-80 mt-0.5 truncate">
                          {st.name.split('(')[1]?.replace(')', '')}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right Zone: Real-Time Concept Deck & Audio Pronunciation (5 cols ~ 40%) */}
        <div className="lg:col-span-5 bg-white rounded-3xl border border-[#E6E1D6] p-6 md:p-8 flex flex-col justify-between space-y-6">
          {mode === 'preposition' && (
            <>
              <div className="space-y-4">
                <div className="text-xs font-semibold text-[#0284C7]">
                  選択中のコアイメージ解説 · {selectedPrep.coreSubtitle}
                </div>
                <div className="p-4 rounded-2xl bg-[#FBF9F5] border border-[#E6E1D6] space-y-2">
                  <div className="text-lg font-extrabold text-[#1E242B]">
                    {selectedPrep.sentenceEn}
                  </div>
                  <div className="text-xs font-mono text-[#0284C7]">
                    {selectedPrep.phonetic} · {selectedPrep.katakana}
                  </div>
                  <div className="text-sm font-medium text-[#5C6672] pt-1">
                    {selectedPrep.sentenceJa}
                  </div>
                  <div className="flex items-center gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => speakEnglish(selectedPrep.sentenceEn, 1.0)}
                      className="btn-tactile-emerald px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 whitespace-nowrap shrink-0"
                    >
                      <Volume2 className="w-4 h-4" />
                      通常再生 (1.0x)
                    </button>
                    <button
                      type="button"
                      onClick={() => speakEnglish(selectedPrep.sentenceEn, 0.68)}
                      className="btn-tactile-neutral px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 whitespace-nowrap shrink-0"
                    >
                      <Turtle className="w-4 h-4 text-[#0284C7]" />
                      ゆっくり (0.7x)
                    </button>
                  </div>
                </div>

                <div className="space-y-2">
                  <h3 className="text-sm font-bold text-[#1E242B] flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-[#F59E0B]" />
                    なぜこの前置詞を使うの？
                  </h3>
                  <p className="text-sm text-[#5C6672] leading-relaxed">
                    {selectedPrep.explanation}
                  </p>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-[#F3EFE6]/70 border border-[#E6E1D6] space-y-1.5">
                <div className="text-xs font-bold text-[#1E242B]">
                  時間表現への応用（空間と同じルール！）
                </div>
                <div className="text-sm font-bold text-[#0284C7]">
                  {selectedPrep.timeExampleEn}
                </div>
                <div className="text-xs text-[#5C6672]">
                  {selectedPrep.timeExampleJa}
                </div>
              </div>
            </>
          )}

          {mode === 'politeness' && (
            <>
              <div className="space-y-4">
                <div className="text-xs font-semibold text-[#16A34A]">
                  リアルタイム変換フレーズ · 丁寧度 Lv.{currentPolite.level}
                </div>
                <div className="p-4 rounded-2xl bg-[#FBF9F5] border border-[#E6E1D6] space-y-2">
                  <div className="text-lg font-extrabold text-[#1E242B]">
                    {currentPolite.english}
                  </div>
                  <div className="text-xs font-mono text-[#0284C7]">
                    {currentPolite.phonetic} · {currentPolite.katakana}
                  </div>
                  <div className="text-sm font-medium text-[#5C6672] pt-1">
                    {currentPolite.japanese}
                  </div>
                  <div className="flex items-center gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => speakEnglish(currentPolite.english, 1.0)}
                      className="btn-tactile-emerald px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 whitespace-nowrap shrink-0"
                    >
                      <Volume2 className="w-4 h-4" />
                      お手本を聞く (1.0x)
                    </button>
                    <button
                      type="button"
                      onClick={() => speakEnglish(currentPolite.english, 0.68)}
                      className="btn-tactile-neutral px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 whitespace-nowrap shrink-0"
                    >
                      <Turtle className="w-4 h-4 text-[#0284C7]" />
                      ゆっくり (0.7x)
                    </button>
                  </div>
                </div>

                <div className="space-y-2">
                  <h3 className="text-sm font-bold text-[#1E242B] flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-[#F59E0B]" />
                    文法のからくり解説
                  </h3>
                  <p className="text-sm text-[#5C6672] leading-relaxed">
                    {currentPolite.grammarMechanism}
                  </p>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-[#F3EFE6]/70 border border-[#E6E1D6] text-xs text-[#5C6672] leading-relaxed">
                <strong className="text-[#1E242B] block mb-1">
                  覚えておきたい黄金ルール：
                </strong>
                英語には日本語のような複雑な敬語動詞はありません。代わりに「現在形 → 過去形 (Could / Would)」にして距離を置くだけで、どんな場面でも上品な英語になります。
              </div>
            </>
          )}

          {mode === 'tense' && (
            <>
              <div className="space-y-4">
                <div className="text-xs font-semibold text-[#F59E0B]">
                  {currentTense.tag}
                </div>
                <div className="p-4 rounded-2xl bg-[#FBF9F5] border border-[#E6E1D6] space-y-2">
                  <div className="text-lg font-extrabold text-[#1E242B]">
                    {currentTense.english}
                  </div>
                  <div className="text-xs font-mono text-[#0284C7]">
                    {currentTense.phonetic} · {currentTense.katakana}
                  </div>
                  <div className="text-sm font-medium text-[#5C6672] pt-1">
                    {currentTense.japanese}
                  </div>
                  <div className="flex items-center gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => speakEnglish(currentTense.english, 1.0)}
                      className="btn-tactile-emerald px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 whitespace-nowrap shrink-0"
                    >
                      <Volume2 className="w-4 h-4" />
                      通常再生 (1.0x)
                    </button>
                    <button
                      type="button"
                      onClick={() => speakEnglish(currentTense.english, 0.68)}
                      className="btn-tactile-neutral px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 whitespace-nowrap shrink-0"
                    >
                      <Turtle className="w-4 h-4 text-[#0284C7]" />
                      ゆっくり (0.7x)
                    </button>
                  </div>
                </div>

                <div className="space-y-2">
                  <h3 className="text-sm font-bold text-[#1E242B] flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-[#F59E0B]" />
                    ネイティブの脳内イメージ
                  </h3>
                  <p className="text-sm text-[#5C6672] leading-relaxed">
                    {currentTense.coreVisual}
                  </p>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-[#F3EFE6]/70 border border-[#E6E1D6] text-xs text-[#5C6672] leading-relaxed">
                <strong className="text-[#1E242B] block mb-1">
                  使い分けのコツ：
                </strong>
                {currentTense.nuance}
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  );
};
