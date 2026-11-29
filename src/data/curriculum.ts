import mascotShibaImg from '../assets/images/mascot_shiba_tutor_1794126516624.jpg';
import sceneBakeryImg from '../assets/images/scene_bakery_bistro_1794126518308.jpg';
import sceneStationImg from '../assets/images/scene_station_check_in_1794126518033.jpg';

export const ASSETS = {
  mascot: mascotShibaImg,
  cafe: sceneBakeryImg,
  airport: sceneStationImg,
  appIcon: '/icon-192.png',
};

export type GrammarRole = 'S' | 'V' | 'O' | 'C' | 'M';

export interface GrammarBlock {
  role: GrammarRole;
  label: string;
  english: string;
  japanese: string;
}

export type ExerciseType =
  | 'word-order'
  | 'contextual-choice'
  | 'listening-tiles'
  | 'core-image'
  | 'vocab-choice'
  | 'speaking-eval';

export interface LessonQuestion {
  id: string;
  unitId: string;
  type: ExerciseType;
  promptJa: string;
  subPrompt?: string;
  sceneImage?: string;
  speakerLineEn?: string;
  speakerLineJa?: string;
  englishAudioText: string;
  phoneticGuide: string;
  katakanaRhythm: string;
  // For word-order and listening-tiles
  correctTokens?: string[];
  distractorTokens?: string[];
  // For contextual-choice and core-image
  options?: {
    id: string;
    textEn: string;
    labelJa: string;
    politenessLevel?: string;
    whyWrongOrRight: string;
  }[];
  correctOptionId?: string;
  // Deep intuitive explanation shown in slide-up drawer
  explanation: {
    headline: string;
    coreRule: string;
    literalOrder: string;
    nuanceNote: string;
    grammarBlocks: GrammarBlock[];
  };
}

export interface SkillNode {
  id: string;
  unitNumber: number;
  title: string;
  subtitle: string;
  category: string;
  estimatedMinutes: number;
  xpReward: number;
  accentColor: 'emerald' | 'sky' | 'amber';
  offsetX: number; // -1 left, 0 center, 1 right for winding path
  coreConceptSummary: {
    keyTakeaway: string;
    jpVsEnComparison: string;
    visualFormula: string;
    commonMistake: string;
    naturalFix: string;
  };
  questions: LessonQuestion[];
}

export interface PhraseItem {
  id: string;
  category: 'カフェ・食事' | '空港・移動' | '気持ち・雑談' | 'ビジネス・丁寧';
  english: string;
  japanese: string;
  literalOrder: string;
  phonetic: string;
  katakanaRhythm: string;
  coreNuance: string;
  politeness: 'カジュアル' | '標準・自然' | '丁寧・フォーマル';
}

export const SKILL_NODES: SkillNode[] = [
  {
    id: 'unit-1',
    unitNumber: 1,
    title: '英語の語順エンジン',
    subtitle: '「誰が・どうする」を最初に置く結論ファーストの法則',
    category: '語順の基本 · SVO構造',
    estimatedMinutes: 3,
    xpReward: 30,
    accentColor: 'emerald',
    offsetX: 0,
    coreConceptSummary: {
      keyTakeaway: '日本語は「最後まで聞かないと結論がわからない」言語ですが、英語は「誰が＋どうする」を真っ先に言い切ります。',
      jpVsEnComparison: '日本語：私は 毎朝 カフェで コーヒーを 飲みます。\n英語：私は → 飲みます → コーヒーを → カフェで → 毎朝。',
      visualFormula: '[誰が S] + [どうする V] + [何を O] + [場所・時間 M]',
      commonMistake: 'I every morning coffee drink.',
      naturalFix: 'I drink coffee every morning.',
    },
    questions: [
      {
        id: 'u1-q1',
        unitId: 'unit-1',
        type: 'word-order',
        promptJa: '「私は毎朝コーヒーを飲みます」を英語の語順で並べよう',
        subPrompt: 'ヒント：まず「誰が (I)」「どうする (drink)」から始めます',
        englishAudioText: 'I drink coffee every morning.',
        phoneticGuide: '/aɪ drɪŋk ˈkɔːfi ˈevri ˈmɔːrnɪŋ/',
        katakanaRhythm: 'アイ ドリンク コーフィー エヴリ モーニング',
        correctTokens: ['I', 'drink', 'coffee', 'every', 'morning.'],
        distractorTokens: ['at', 'drank'],
        explanation: {
          headline: '「誰が・どうする」が最優先！時間は一番うしろ',
          coreRule: '英語は主語(I)のすぐ隣に動詞(drink)を接着剤でくっつけます。「毎朝」などの時間情報は文の最後に添えるのが鉄則です。',
          literalOrder: '私は (I) → 飲みます (drink) → コーヒーを (coffee) → 毎朝 (every morning)',
          nuanceNote: '現在形 drink は「今この瞬間」ではなく「普段の習慣（いつも飲む）」を表します。',
          grammarBlocks: [
            { role: 'S', label: '誰が (主語)', english: 'I', japanese: '私は' },
            { role: 'V', label: 'どうする (動詞)', english: 'drink', japanese: '飲みます' },
            { role: 'O', label: '何を (目的語)', english: 'coffee', japanese: 'コーヒーを' },
            { role: 'M', label: 'いつ (修飾語)', english: 'every morning.', japanese: '毎朝' },
          ],
        },
      },
      {
        id: 'u1-q2',
        unitId: 'unit-1',
        type: 'word-order',
        promptJa: '「彼女は駅で友だちに会いました」を組み立てよう',
        subPrompt: '場所（駅で）よりも「誰に会ったか」が先に来ます',
        englishAudioText: 'She met her friend at the station.',
        phoneticGuide: '/ʃiː met hɜːr frend æt ðə ˈsteɪʃən/',
        katakanaRhythm: 'シー メット ハー フレンド アッザ ステイション',
        correctTokens: ['She', 'met', 'her friend', 'at the station.'],
        distractorTokens: ['meets', 'to'],
        explanation: {
          headline: 'メインの出来事（誰に会った）の後に場所を置く',
          coreRule: '日本語では「駅で」が先に来ますが、英語では「彼女は＋会った＋友だちに」という骨格を完成させてから、最後に場所 (at the station) を足します。',
          literalOrder: '彼女は (She) → 会った (met) → 友だちに (her friend) → 駅で (at the station)',
          nuanceNote: 'at は地図上の「1点のポイント（駅という地点）」を指差すイメージの前置詞です。',
          grammarBlocks: [
            { role: 'S', label: '誰が (主語)', english: 'She', japanese: '彼女は' },
            { role: 'V', label: 'どうした (動詞)', english: 'met', japanese: '会いました' },
            { role: 'O', label: '誰に (目的語)', english: 'her friend', japanese: '友だちに' },
            { role: 'M', label: 'どこで (場所)', english: 'at the station.', japanese: '駅で' },
          ],
        },
      },
      {
        id: 'u1-q3',
        unitId: 'unit-1',
        type: 'listening-tiles',
        promptJa: '音声を聞いて、聞こえた通りの語順に並べよう',
        subPrompt: '「遅いスピード (0.7x)」ボタンで音のつながりを確認できます',
        englishAudioText: 'We need a table for two.',
        phoneticGuide: '/wiː niːd ə ˈteɪbəl fɔːr tuː/',
        katakanaRhythm: 'ウィ ニーダ テイブル フォー トゥー',
        correctTokens: ['We', 'need', 'a table', 'for two.'],
        distractorTokens: ['two', 'tables', 'are'],
        explanation: {
          headline: 'need + a がつながって「ニーダ」に聞こえる！',
          coreRule: '子音で終わる単語 (need) の後ろに母音 (a) が来ると、音が連結（リンキング）して「ニーダ (need a)」と1語のように発音されます。',
          literalOrder: '私たちは (We) → 必要です (need) → テーブルが (a table) → 2人用の (for two)',
          nuanceNote: 'レストランに入った瞬間、「2名です」と伝える最も自然でスマートな定番表現です。',
          grammarBlocks: [
            { role: 'S', label: '誰が (主語)', english: 'We', japanese: '私たちは' },
            { role: 'V', label: 'どうする (動詞)', english: 'need', japanese: '必要としています' },
            { role: 'O', label: '何を (目的語)', english: 'a table', japanese: '1つのテーブルを' },
            { role: 'M', label: 'どんな (説明)', english: 'for two.', japanese: '2人向けの' },
          ],
        },
      },
      {
        id: 'u1-q4',
        unitId: 'unit-1',
        type: 'core-image',
        promptJa: '「その映画はとても面白かった！」を自然に表現するとどれ？',
        subPrompt: '「映画 ＝ 面白かった」とイコールで結ぶ動詞を選びましょう',
        englishAudioText: 'The movie was really exciting.',
        phoneticGuide: '/ðə ˈmuːvi wʌz ˈrɪəli ɪkˈsaɪtɪŋ/',
        katakanaRhythm: 'ザ ムーヴィー ワズ リアリー イクサイティング',
        options: [
          {
            id: 'opt-a',
            textEn: 'The movie was really exciting.',
            labelJa: '映画 ＝ ワクワクさせる状態だった（正解・自然）',
            politenessLevel: '標準・自然',
            whyWrongOrRight: 'be動詞 (was) は「主語 ＝ 状態」をつなぐイコール記号の働きをします。映画自体が人をワクワクさせるので exciting を使います。',
          },
          {
            id: 'opt-b',
            textEn: 'The movie was really excited.',
            labelJa: '映画自身が興奮していた（不自然）',
            politenessLevel: '要注意',
            whyWrongOrRight: 'excited は「（人が）興奮させられた」という受け身の感情なので、人間が主語のとき (I was excited) に使います。',
          },
          {
            id: 'opt-c',
            textEn: 'The movie really exciting.',
            labelJa: '動詞（イコール）が抜けている',
            politenessLevel: '文法エラー',
            whyWrongOrRight: '英語の文には必ず動詞（動き、またはイコールを表す be動詞）が1つ必要です。',
          },
        ],
        correctOptionId: 'opt-a',
        explanation: {
          headline: 'be動詞 (am / is / are / was) の正体は「＝（イコール）」',
          coreRule: '日本語の「映画は面白かった」には動詞がないように見えますが、英語では「The movie（映画） ＝（was） exciting（面白い状態）」と be動詞で結びます。',
          literalOrder: 'その映画は (The movie) → ＝でした (was) → 本当にワクワクさせる (really exciting)',
          nuanceNote: '「モノが主語なら -ing (exciting / interesting)」「人が主語なら -ed (excited / interested)」と覚えると一生迷いません！',
          grammarBlocks: [
            { role: 'S', label: '何が (主語)', english: 'The movie', japanese: 'その映画は' },
            { role: 'V', label: '＝ (be動詞)', english: 'was', japanese: '〜でした' },
            { role: 'C', label: 'どんな状態 (補語)', english: 'really exciting.', japanese: '本当に面白い状態' },
          ],
        },
      },
      {
        id: 'u1-q5',
        unitId: 'unit-1',
        type: 'vocab-choice',
        promptJa: '【基礎・単語】Please check my ( ___ ) for next week before setting the meeting.',
        subPrompt: '「来週の予定（スケジュール）」を表す英単語を選ぼう',
        englishAudioText: 'Please check my schedule for next week before setting the meeting.',
        phoneticGuide: '/pliːz tʃek maɪ ˈskedʒuːl fɔːr nekst wiːk/',
        katakanaRhythm: 'プリーズ チェック マイ スケジュール フォー ネクスト ウィーク',
        options: [
          {
            id: 'u1-v-a',
            textEn: 'schedule',
            labelJa: '予定・スケジュール（正解）',
            whyWrongOrRight: 'schedule は「予定表・スケジュール」。発音は「スケジュール（/ˈskedʒuːl/）」です。',
          },
          {
            id: 'u1-v-b',
            textEn: 'station',
            labelJa: '駅・放送局',
            whyWrongOrRight: '場所を表す名詞なので文脈に合いません。',
          },
          {
            id: 'u1-v-c',
            textEn: 'season',
            labelJa: '季節・シーズン',
            whyWrongOrRight: '春夏秋冬などの季節を表します。',
          },
          {
            id: 'u1-v-d',
            textEn: 'subject',
            labelJa: '教科・話題',
            whyWrongOrRight: '学校の科目やテーマを表します。',
          },
        ],
        correctOptionId: 'u1-v-a',
        explanation: {
          headline: '日常・英検ともに超必須の名詞「schedule（予定）」！',
          coreRule: 'check my schedule（予定を確認する）は日常会話でも英検でもそのまま出る鉄板コンビです。',
          literalOrder: '確認してください (Please check) → 私の予定を (my schedule) → 来週向けの (for next week)',
          nuanceNote: '「予定が空いている」は My schedule is open. や I am free. と言います。',
          grammarBlocks: [
            { role: 'V', label: '依頼＋動詞', english: 'Please check', japanese: '確認してください' },
            { role: 'O', label: '何を (単語)', english: 'my schedule', japanese: '私の予定を' },
            { role: 'M', label: 'いつの', english: 'for next week', japanese: '来週の' },
          ],
        },
      },
    ],
  },
  {
    id: 'unit-2',
    unitNumber: 2,
    title: 'カフェでの丁寧な注文',
    subtitle: '過去形（Could / Would）が「丁寧さ」を生むヒミツ',
    category: '実践会話 · 丁寧表現',
    estimatedMinutes: 4,
    xpReward: 40,
    accentColor: 'sky',
    offsetX: -1,
    coreConceptSummary: {
      keyTakeaway: '英語では「過去形＝時間的な距離＝相手との心理的な一歩引いた距離（丁寧さ）」になります。',
      jpVsEnComparison: '× Give me coffee.（命令形でキツい響き）\n◎ Could I get an iced latte?（控えめで爽やかな頼み方）',
      visualFormula: 'Could I get [欲しいもの], please? / I would like [欲しいもの].',
      commonMistake: 'I want hot coffee.',
      naturalFix: 'Could I have a hot coffee, please?',
    },
    questions: [
      {
        id: 'u2-q1',
        unitId: 'unit-2',
        type: 'contextual-choice',
        promptJa: 'カフェのレジで「アイスラテを1ついただけますか？」と爽やかに注文するなら？',
        subPrompt: 'バリスタが笑顔になる自然な距離感のフレーズを選ぼう',
        sceneImage: ASSETS.cafe,
        speakerLineEn: 'Hi there! What can I get started for you today?',
        speakerLineJa: 'いらっしゃいませ！本日は何をご用意しましょうか？',
        englishAudioText: 'Could I get an iced latte, please?',
        phoneticGuide: '/kʊd aɪ ɡet ən aɪst ˈlɑːteɪ pliːz/',
        katakanaRhythm: 'クッダイ ゲッタン アイスト ラテ プリーズ',
        options: [
          {
            id: 'opt-1',
            textEn: 'Could I get an iced latte, please?',
            labelJa: '丁寧で一番自然なカフェ注文フレーズ',
            politenessLevel: '◎ 自然・丁寧',
            whyWrongOrRight: 'Can を過去形 Could にすることで「もしよろしければ〜いただけますか？」という控えめで心地よい響きになります。',
          },
          {
            id: 'opt-2',
            textEn: 'Give me an iced latte.',
            labelJa: '「アイスラテをよこせ」に近く聞こえる',
            politenessLevel: '△ 命令調でキツい',
            whyWrongOrRight: '動詞の原形から始まると命令文になるため、店員さんに対して高圧的に響いてしまいます。',
          },
          {
            id: 'opt-3',
            textEn: 'I must drink an iced latte.',
            labelJa: '「飲まなければならない」という義務になる',
            politenessLevel: '× 意味が不自然',
            whyWrongOrRight: 'must は強い義務やルールを表すため、注文には使いません。',
          },
        ],
        correctOptionId: 'opt-1',
        explanation: {
          headline: '過去形 Could は「心のクッション」！',
          coreRule: '英語の過去形は「昔のこと」だけでなく、「今の現実から一歩引き下がる（＝遠慮・丁寧）」というコアイメージを持っています。',
          literalOrder: '〜できますか？ (Could I) → 手に入れる (get) → アイスラテを (an iced latte) → どうぞ (please)',
          nuanceNote: 'get の代わりに have を使って "Could I have...?" と言っても全く同じように自然です。',
          grammarBlocks: [
            { role: 'V', label: '丁寧な許可', english: 'Could I get', japanese: 'いただけますか' },
            { role: 'O', label: '何を (注文品)', english: 'an iced latte,', japanese: 'アイスラテを1つ' },
            { role: 'M', label: '添え言葉', english: 'please?', japanese: 'お願いします' },
          ],
        },
      },
      {
        id: 'u2-q2',
        unitId: 'unit-2',
        type: 'word-order',
        promptJa: '「ホットのカフェラテを持ち帰りでお願いします」を並べよう',
        subPrompt: 'want の大人版「I’d like (I would like)」を使います',
        sceneImage: ASSETS.cafe,
        englishAudioText: "I'd like a hot latte to go.",
        phoneticGuide: '/aɪd laɪk ə hɑːt ˈlɑːteɪ tə ɡoʊ/',
        katakanaRhythm: 'アイド ライカ ホット ラテ トゥ ゴー',
        correctTokens: ["I'd like", 'a hot latte', 'to go.'],
        distractorTokens: ['for', 'going', 'wants'],
        explanation: {
          headline: '「持ち帰りで」は英語でシンプルに "to go"！',
          coreRule: '和製英語の「テイクアウト (take out)」よりも、北米などのカフェでは "to go"（外へ行くための）が圧倒的に使われます。店内飲食なら "for here" です。',
          literalOrder: '私は〜したいです (I’d like) → ホットラテを (a hot latte) → 持ち帰りで (to go)',
          nuanceNote: "I'd like は I would like の短縮形。I want よりも落ち着いた大人の響きになります。",
          grammarBlocks: [
            { role: 'S', label: '誰が＋希望', english: "I'd like", japanese: '私は〜をいただきたいです' },
            { role: 'O', label: '何を (目的語)', english: 'a hot latte', japanese: 'ホットラテを' },
            { role: 'M', label: 'どのように', english: 'to go.', japanese: '持ち帰り用で' },
          ],
        },
      },
      {
        id: 'u2-q3',
        unitId: 'unit-2',
        type: 'listening-tiles',
        promptJa: '店員さんの質問を聞いて、同じ語順に並べよう',
        subPrompt: 'カフェやレストランで100%聞かれる定番フレーズです',
        sceneImage: ASSETS.cafe,
        englishAudioText: 'Would you like anything else?',
        phoneticGuide: '/wʊd ju laɪk ˈeniθɪŋ els/',
        katakanaRhythm: 'ウッジュー ライク エニシング エルス',
        correctTokens: ['Would you', 'like', 'anything', 'else?'],
        distractorTokens: ['other', 'something', 'do'],
        explanation: {
          headline: 'Would + you がつながって「ウッジュー」と響く！',
          coreRule: 'd の音と y の音が重なると「ヂュ (dju)」に変化します（同化現象）。"Would you" は「ウッジュー」と聞こえるのが自然です。',
          literalOrder: 'ご希望ですか (Would you like) → 何か (anything) → ほかに (else)',
          nuanceNote: '「以上です」と答えるときは "That’s all, thank you!"（それで全部です、ありがとう！）と返せば完璧です。',
          grammarBlocks: [
            { role: 'V', label: '丁寧な質問', english: 'Would you like', japanese: 'ご希望ですか' },
            { role: 'O', label: '何を', english: 'anything else?', japanese: 'ほかに何か' },
          ],
        },
      },
      {
        id: 'u2-q4',
        unitId: 'unit-2',
        type: 'vocab-choice',
        promptJa: '【実践・単語】What dessert do you ( ___ ) at this cafe?',
        subPrompt: '店員さんに「このカフェではどのデザートがおすすめですか？」と聞くときの動詞は？',
        sceneImage: ASSETS.cafe,
        englishAudioText: 'What dessert do you recommend at this cafe?',
        phoneticGuide: '/wʌt dɪˈzɜːrt duː juː ˌrekəˈmend æt ðɪs kæˈfeɪ/',
        katakanaRhythm: 'ワット デザート ドゥ ユー レコメンド アット ディス カフェ',
        options: [
          {
            id: 'u2-v-a',
            textEn: 'recommend',
            labelJa: '〜をおすすめする・推薦する（正解）',
            whyWrongOrRight: 'recommend はカフェや買い物で「おすすめは何ですか？」と聞くときの最重要動詞です。',
          },
          {
            id: 'u2-v-b',
            textEn: 'remember',
            labelJa: '〜を覚えている・思い出す',
            whyWrongOrRight: '記憶を表す動詞なので文脈に合いません。',
          },
          {
            id: 'u2-v-c',
            textEn: 'receive',
            labelJa: '〜を受け取る',
            whyWrongOrRight: '手紙や荷物を受け取るときに使います。',
          },
          {
            id: 'u2-v-d',
            textEn: 'repeat',
            labelJa: '〜を繰り返す',
            whyWrongOrRight: 'もう一度言うときに使います。',
          },
        ],
        correctOptionId: 'u2-v-a',
        explanation: {
          headline: 'お店でも英検3級・準2級でも大活躍の動詞「recommend（おすすめする）」！',
          coreRule: 'What do you recommend?（おすすめは何ですか？）は丸ごと口から出るようにしておくと旅行でも無敵です。',
          literalOrder: 'どのデザートを (What dessert) → あなたはおすすめしますか (do you recommend) → このカフェで (at this cafe)',
          nuanceNote: 'dessert（デザート：後ろにアクセント）と desert（砂漠：前にアクセント）のスペル違いも英検でよく狙われます！',
          grammarBlocks: [
            { role: 'O', label: '何を (疑問)', english: 'What dessert', japanese: 'どのデザートを' },
            { role: 'S', label: '誰が', english: 'do you', japanese: 'あなたは' },
            { role: 'V', label: 'おすすめする', english: 'recommend', japanese: 'おすすめしますか' },
          ],
        },
      },
    ],
  },
  {
    id: 'unit-3',
    unitNumber: 3,
    title: '空港と前置詞の空間イメージ',
    subtitle: 'at（点）・on（接触）・in（箱の中）をイラスト感覚で攻略',
    category: '前置詞のイメージ · 旅行英語',
    estimatedMinutes: 4,
    xpReward: 45,
    accentColor: 'amber',
    offsetX: 1,
    coreConceptSummary: {
      keyTakeaway: '前置詞は日本語訳で丸暗記せず、「空間のイラスト（点・面・箱）」で捉えると一瞬で使い分けられます。',
      jpVsEnComparison: 'at ＝ 指先でツンと指せる「1点」（at Gate 24 / at 3:00）\non ＝ ペタッと触れている「面・線」（on the flight / on Monday）\nin ＝ すっぽり包まれた「空間」（in Tokyo / in July）',
      visualFormula: 'at [1点ターゲット] < on [接触・乗り物デッキ] < in [広い空間・都市]',
      commonMistake: 'I am in Gate B24.',
      naturalFix: 'I am at Gate B24.',
    },
    questions: [
      {
        id: 'u3-q1',
        unitId: 'unit-3',
        type: 'core-image',
        promptJa: '「私は今、B24番搭乗口（ゲート）のところにいます」にぴったりの前置詞は？',
        subPrompt: '空港マップ上の「1点のスポット」を指差すイメージ！',
        sceneImage: ASSETS.airport,
        englishAudioText: 'I am waiting at Gate B24.',
        phoneticGuide: '/aɪ æm ˈweɪtɪŋ æt ɡeɪt biː twenti fɔːr/',
        katakanaRhythm: 'アイ アム ウェイティング アット ゲート ビー トゥエンティフォー',
        options: [
          {
            id: 'opt-at',
            textEn: 'I am waiting at Gate B24.',
            labelJa: 'at ＝ 地図上の「1点スポット」を指す（正解）',
            politenessLevel: 'コアイメージ：● 1点',
            whyWrongOrRight: '搭乗口やバス停、駅などの「待ち合わせスポット（地点）」には、ターゲットを点で捉える at が最適です。',
          },
          {
            id: 'opt-on',
            textEn: 'I am waiting on Gate B24.',
            labelJa: 'on ＝ ゲート看板の上にまたがっている！？',
            politenessLevel: 'コアイメージ：━ 接触',
            whyWrongOrRight: 'on は表面に接触しているイメージなので、看板や扉の上に乗っかっているような奇妙な絵になってしまいます。',
          },
          {
            id: 'opt-in',
            textEn: 'I am waiting in Gate B24.',
            labelJa: 'in ＝ 壁の中に入り込んでいる',
            politenessLevel: 'コアイメージ：□ 包み込み',
            whyWrongOrRight: 'in は部屋や都市のように「四方を囲まれた広い空間」に使います（例：in the terminal）。',
          },
        ],
        correctOptionId: 'opt-at',
        explanation: {
          headline: 'スポット（地点）はすべて「at」！',
          coreRule: 'at のコアイメージは「地図上のピン（●）」。Gate B24、the bus stop、the entrance（入口）など、ピンポイントな場所はすべて at です。',
          literalOrder: '私は待っています (I am waiting) → という地点で (at) → B24ゲート (Gate B24)',
          nuanceNote: '時刻も「時計の針が指す1点」なので at 7:30 のように at を使います。空間と時間は同じルールで動いています！',
          grammarBlocks: [
            { role: 'S', label: '誰が (主語)', english: 'I', japanese: '私は' },
            { role: 'V', label: 'どうしている', english: 'am waiting', japanese: '待っています' },
            { role: 'M', label: 'どの地点で (at)', english: 'at Gate B24.', japanese: 'B24ゲートという地点で' },
          ],
        },
      },
      {
        id: 'u3-q2',
        unitId: 'unit-3',
        type: 'word-order',
        promptJa: '「手荷物を上の棚（オーバーヘッドビン）に入れてもいいですか？」を並べよう',
        subPrompt: '「箱の中にすっぽり入れる」なので前置詞 in を使います',
        sceneImage: ASSETS.airport,
        englishAudioText: 'Can I put my bag in the overhead bin?',
        phoneticGuide: '/kæn aɪ pʊt maɪ bæɡ ɪn ði ˈoʊvərhed bɪn/',
        katakanaRhythm: 'キャナイ プット マイ バッグ イン ジ オーヴァーヘッド ビン',
        correctTokens: ['Can I', 'put', 'my bag', 'in', 'the overhead bin?'],
        distractorTokens: ['at', 'putting'],
        explanation: {
          headline: 'put [モノ] in [箱] で「モノを箱の中に入れる」',
          coreRule: '英語の put は「何を (my bag)」のすぐ後ろに「どこへ (in the overhead bin)」をセットで並べることで意味が完成します。',
          literalOrder: '〜してもいい？ (Can I) → 置く (put) → 私のバッグを (my bag) → 〜の中に (in) → 頭上の収納棚 (the overhead bin)',
          nuanceNote: '機内の頭上収納棚は英語で "overhead bin"（または overhead locker）と呼びます。',
          grammarBlocks: [
            { role: 'V', label: '許可＋動詞', english: 'Can I put', japanese: '入れてもいいですか' },
            { role: 'O', label: '何を (目的語)', english: 'my bag', japanese: '私のバッグを' },
            { role: 'M', label: 'どこに (空間内)', english: 'in the overhead bin?', japanese: '上の収納棚の中に' },
          ],
        },
      },
      {
        id: 'u3-q3',
        unitId: 'unit-3',
        type: 'listening-tiles',
        promptJa: '空港アナウンスや係員の案内を聞いて並べよう',
        subPrompt: '飛行機や電車などの大型の乗り物には "on" を使います',
        sceneImage: ASSETS.airport,
        englishAudioText: 'Have a safe flight to London.',
        phoneticGuide: '/hæv ə seɪf flaɪt tə ˈlʌndən/',
        katakanaRhythm: 'ハヴァ セイフ フライト トゥ ロンドン',
        correctTokens: ['Have', 'a safe flight', 'to', 'London.'],
        distractorTokens: ['for', 'flying', 'in'],
        explanation: {
          headline: 'to は「矢印（→）の到達点」を表す前置詞！',
          coreRule: 'Have a safe flight!（安全な空の旅を！）に、到達地を指す矢印 "to London" をつなげるだけで温かいお見送り表現になります。',
          literalOrder: '持ってね (Have) → 安全なフライトを (a safe flight) → 〜へ向かう (to) → ロンドン (London)',
          nuanceNote: 'Have + a がつながって「ハヴァ (Have a)」と軽やかに発音されるのがポイントです。',
          grammarBlocks: [
            { role: 'V', label: '動詞 (祈願)', english: 'Have', japanese: '過ごしてね（持ってね）' },
            { role: 'O', label: '何を', english: 'a safe flight', japanese: '安全なフライトを' },
            { role: 'M', label: 'どこへ (到達点)', english: 'to London.', japanese: 'ロンドンへの' },
          ],
        },
      },
      {
        id: 'u3-q4',
        unitId: 'unit-3',
        type: 'vocab-choice',
        promptJa: '【旅行・単語】All ( ___ ) on Flight 108 must show their boarding passes at the gate.',
        subPrompt: '「108便のすべての乗客」を表す英単語を選ぼう',
        sceneImage: ASSETS.airport,
        englishAudioText: 'All passengers on Flight 108 must show their boarding passes at the gate.',
        phoneticGuide: '/ɔːl ˈpæsɪndʒərz ɑːn flaɪt wʌn oʊ eɪt/',
        katakanaRhythm: 'オール パッセンジャーズ オン フライト ワン オウ エイト',
        options: [
          {
            id: 'u3-v-a',
            textEn: 'passengers',
            labelJa: '乗客（電車・飛行機・バスなどに乗る人）（正解）',
            whyWrongOrRight: 'passenger（乗客）は英検3級・準2級の空港・交通アナウンス問題で最頻出の名詞です。',
          },
          {
            id: 'u3-v-b',
            textEn: 'passports',
            labelJa: 'パスポート（旅券）',
            whyWrongOrRight: '物なので must show their boarding passes（自分の搭乗券を見せる）の主語になりません。',
          },
          {
            id: 'u3-v-c',
            textEn: 'platforms',
            labelJa: '（駅の）プラットホーム',
            whyWrongOrRight: '駅の乗り場を表す名詞です。',
          },
          {
            id: 'u3-v-d',
            textEn: 'purposes',
            labelJa: '目的',
            whyWrongOrRight: 'What is the purpose of your visit?（滞在の目的は何ですか？）で使われる重要語です。',
          },
        ],
        correctOptionId: 'u3-v-a',
        explanation: {
          headline: '空港・鉄道問題の常連単語「passenger（乗客）」！',
          coreRule: 'pass（通り抜けて移動する）＋ -er（人）が語源イメージ。自分で運転するのではなく、乗り物に乗って移動する「乗客」を指します。',
          literalOrder: 'すべての乗客は (All passengers) → 108便に乗る (on Flight 108) → 見せなければならない (must show) → 搭乗券を (their boarding passes)',
          nuanceNote: '選択肢4つ目の purpose（目的）も入国審査で必ず聞かれる英検準2級必須単語です！',
          grammarBlocks: [
            { role: 'S', label: '誰が (主語)', english: 'All passengers on Flight 108', japanese: '108便の全乗客は' },
            { role: 'V', label: 'どうする', english: 'must show', japanese: '提示しなければならない' },
            { role: 'O', label: '何を', english: 'their boarding passes', japanese: '搭乗券を' },
          ],
        },
      },
    ],
  },
  {
    id: 'unit-4',
    unitNumber: 4,
    title: '現在完了の「今へのつながり」',
    subtitle: '過去形と have + 過去分詞 の違いがスッキリわかる',
    category: '時制のニュアンス · 日常表現',
    estimatedMinutes: 4,
    xpReward: 50,
    accentColor: 'emerald',
    offsetX: 0,
    coreConceptSummary: {
      keyTakeaway: '単なる過去形は「昔の写真（今はどうかわからない）」。現在完了 (have + 過去分詞) は「過去の出来事を、今も手元に持っている」感覚です！',
      jpVsEnComparison: '過去形：I lost my key.（なくした ※今は見つかったかも）\n現在完了：I have lost my key.（なくしてしまって、今も手元にない！）',
      visualFormula: 'I have [過去分詞] ＝ 過去の出来事が「今この瞬間」に直結している',
      commonMistake: 'I live in Tokyo for 5 years.',
      naturalFix: 'I have lived in Tokyo for 5 years.',
    },
    questions: [
      {
        id: 'u4-q1',
        unitId: 'unit-4',
        type: 'core-image',
        promptJa: '「鍵をなくしちゃった（だから今、家に入れなくて困っている！）」と伝えるなら？',
        subPrompt: '「今この瞬間も鍵がない状態が続いている」ことを表す形を選ぼう',
        englishAudioText: 'I have lost my key.',
        phoneticGuide: '/aɪ hæv lɔːst maɪ kiː/',
        katakanaRhythm: 'アイ ハヴ ロスト マイ キー',
        options: [
          {
            id: 'opt-perf',
            textEn: 'I have lost my key.',
            labelJa: '現在完了 ＝ なくした状態が「今」も続いている（正解）',
            politenessLevel: '時制：過去 ━━▶ 今',
            whyWrongOrRight: 'have（今も持っている）＋ lost（なくした状態）で、「なくした結果、今も鍵がなくて困っている」という現在の状況を伝えられます。',
          },
          {
            id: 'opt-past',
            textEn: 'I lost my key yesterday.',
            labelJa: '過去形 ＝ 昨日の事実だけを報告（今はあるかも）',
            politenessLevel: '時制：過去 ●（切り離し）',
            whyWrongOrRight: '過去形は「過去の一点」だけを切り取るため、今すでに鍵が見つかっていても使えます。',
          },
          {
            id: 'opt-pres',
            textEn: 'I lose my key.',
            labelJa: '現在形 ＝ 「私は普段からよく鍵をなくす体質だ」',
            politenessLevel: '時制：習慣',
            whyWrongOrRight: '現在形は反復する習慣を表すため、「鍵をなくすのが日課です」という意味になってしまいます。',
          },
        ],
        correctOptionId: 'opt-perf',
        explanation: {
          headline: '現在完了の正体は「過去を抱えて今ここにいる」感覚！',
          coreRule: '学校では「完了・経験・継続」と3つに分けて習いますが、ネイティブの頭の中は1つだけ：「過去の出来事が、今の自分にどう影響しているか」です。',
          literalOrder: '私は今抱えています (I have) → なくした状態を (lost) → 私の鍵を (my key)',
          nuanceNote: '日常会話では I have を短縮して "I’ve lost my key."（アイヴ ロスト マイ キー）と言うとさらに自然です。',
          grammarBlocks: [
            { role: 'S', label: '誰が (主語)', english: 'I', japanese: '私は' },
            { role: 'V', label: '今に直結 (現在完了)', english: 'have lost', japanese: 'なくして（今も無い）' },
            { role: 'O', label: '何を (目的語)', english: 'my key.', japanese: '自分の鍵を' },
          ],
        },
      },
      {
        id: 'u4-q2',
        unitId: 'unit-4',
        type: 'word-order',
        promptJa: '「私はこの映画を3回見たことがあります」を並べよう',
        subPrompt: '「見たという経験を、今3回分持っている」と考えます',
        englishAudioText: 'I have seen this movie three times.',
        phoneticGuide: '/aɪ hæv siːn ðɪs ˈmuːvi θriː taɪmz/',
        katakanaRhythm: 'アイ ハヴ シーン ディス ムーヴィー スリー タイムズ',
        correctTokens: ['I', 'have seen', 'this movie', 'three times.'],
        distractorTokens: ['saw', 'three time'],
        explanation: {
          headline: '経験も「今まで積み重ねた思い出を、今持っている」！',
          coreRule: '「〜したことがある」は have + 過去分詞 (seen)。回数を表す "three times"（3回）は文の一番最後に置きます。',
          literalOrder: '私は (I) → 見た経験を持っています (have seen) → この映画を (this movie) → 3回 (three times)',
          nuanceNote: 'time は「時間」のときは数えられませんが、「回数」の意味のときは three times のように s がつきます。',
          grammarBlocks: [
            { role: 'S', label: '誰が (主語)', english: 'I', japanese: '私は' },
            { role: 'V', label: '経験 (現在完了)', english: 'have seen', japanese: '見たことがあります' },
            { role: 'O', label: '何を (目的語)', english: 'this movie', japanese: 'この映画を' },
            { role: 'M', label: '何回 (回数)', english: 'three times.', japanese: '3回' },
          ],
        },
      },
      {
        id: 'u4-q3',
        unitId: 'unit-4',
        type: 'vocab-choice',
        promptJa: '【時制・単語】Studying in Canada for a year was an unforgettable ( ___ ) for me.',
        subPrompt: '「私にとって忘れられない経験（体験）だった」にあたる英単語は？',
        englishAudioText: 'Studying in Canada for a year was an unforgettable experience for me.',
        phoneticGuide: '/ˈstʌdiɪŋ ɪn ˈkænədə fɔːr ə jɪr wʌz ən ˌʌnfərˈɡetəbəl ɪkˈspɪriəns/',
        katakanaRhythm: 'スタディイング イン キャナダ フォー ラ イヤー ワズ アン アンフォゲッタブル イクスピアリアンス',
        options: [
          {
            id: 'u4-v-a',
            textEn: 'experience',
            labelJa: '経験・体験（正解）',
            whyWrongOrRight: 'experience は「実際に見聞きして得た経験・体験」。英検3級〜準2級で超頻出です！',
          },
          {
            id: 'u4-v-b',
            textEn: 'experiment',
            labelJa: '（科学などの）実験',
            whyWrongOrRight: 'スペルが似ていて準2級でよく出るひっかけ単語です！experiment＝実験、experience＝経験。',
          },
          {
            id: 'u4-v-c',
            textEn: 'equipment',
            labelJa: '設備・備品・用具',
            whyWrongOrRight: 'キャンプ用品や工場の設備などを表す不可算名詞です。',
          },
          {
            id: 'u4-v-d',
            textEn: 'entrance',
            labelJa: '入口・入学',
            whyWrongOrRight: '建物の入口や entrance exam（入試）で使います。',
          },
        ],
        correctOptionId: 'u4-v-a',
        explanation: {
          headline: '準2級で毎年狙われるそっくりペア「experience（経験）」と「experiment（実験）」！',
          coreRule: '両方とも ex-（外へ）＋ per（試す）が語源！人生の中で身をもって試したことが experience（経験）、理科室などで仮説を試すことが experiment（実験）です。',
          literalOrder: 'カナダで1年間学んだことは (Studying in Canada for a year) → でした (was) → 忘れられない経験 (an unforgettable experience)',
          nuanceNote: 'unforgettable（un＝否定 ＋ forget＝忘れる ＋ able＝できる → 忘れられない）も長文で大活躍します。',
          grammarBlocks: [
            { role: 'S', label: '何が (動名詞主語)', english: 'Studying in Canada for a year', japanese: 'カナダに1年留学したことは' },
            { role: 'V', label: '＝でした', english: 'was', japanese: '〜だった' },
            { role: 'C', label: 'どんな経験', english: 'an unforgettable experience', japanese: '忘れられない経験' },
          ],
        },
      },
    ],
  },
];

export const PHRASEBOOK_ITEMS: PhraseItem[] = [
  {
    id: 'ph-1',
    category: 'カフェ・食事',
    english: 'Could I get an iced latte, please?',
    japanese: 'アイスラテを1ついただけますか？',
    literalOrder: '私は手に入れられますか / アイスラテを / お願いします',
    phonetic: '/kʊd aɪ ɡet ən aɪst ˈlɑːteɪ pliːz/',
    katakanaRhythm: 'クッダイ ゲッタン アイスト ラテ プリーズ',
    coreNuance: '過去形 Could で心理的な距離を置くことで、押しつけがましくない爽やかな丁寧さになります。',
    politeness: '丁寧・フォーマル',
  },
  {
    id: 'ph-2',
    category: 'カフェ・食事',
    english: 'We need a table for two.',
    japanese: '2名で席をお願いします。',
    literalOrder: '私たちは必要です / 1つのテーブルが / 2人向けの',
    phonetic: '/wiː niːd ə ˈteɪbəl fɔːr tuː/',
    katakanaRhythm: 'ウィ ニーダ テイブル フォー トゥー',
    coreNuance: 'for two（2人用）を後ろから a table に添える、英語らしい後置修飾の代表フレーズです。',
    politeness: '標準・自然',
  },
  {
    id: 'ph-3',
    category: '空港・移動',
    english: 'I am waiting at Gate B24.',
    japanese: 'B24番搭乗口で待っています。',
    literalOrder: '私は待っています / B24ゲートという地点で',
    phonetic: '/aɪ æm ˈweɪtɪŋ æt ɡeɪt biː twenti fɔːr/',
    katakanaRhythm: 'アイ アム ウェイティング アット ゲート ビー トゥエンティフォー',
    coreNuance: 'マップ上の1点スポットを指す前置詞 at を使うことで、待ち合わせ場所がピンポイントに伝わります。',
    politeness: '標準・自然',
  },
  {
    id: 'ph-4',
    category: '空港・移動',
    english: 'Does this train go to downtown?',
    japanese: 'この電車は中心街（ダウンタウン）へ行きますか？',
    literalOrder: 'この電車は行きますか / 到達点（→）中心街へ',
    phonetic: '/dʌz ðɪs treɪn ɡoʊ tə ˈdaʊntaʊn/',
    katakanaRhythm: 'ダズ ディス トレイン ゴー トゥ ダウンタウン',
    coreNuance: '電車そのものを主語 (this train) にして「この電車は〜へ行きますか？」と尋ねる英語特有の自然な発想です。',
    politeness: '標準・自然',
  },
  {
    id: 'ph-5',
    category: '気持ち・雑談',
    english: 'The movie was really exciting!',
    japanese: 'その映画、本当に面白かった（ワクワクした）！',
    literalOrder: 'その映画は ＝ でした / 本当にワクワクさせる状態',
    phonetic: '/ðə ˈmuːvi wʌz ˈrɪəli ɪkˈsaɪtɪŋ/',
    katakanaRhythm: 'ザ ムーヴィー ワズ リアリー イクサイティング',
    coreNuance: '映画が「人をワクワクさせる側」なので exciting（-ing形）を使います。',
    politeness: 'カジュアル',
  },
  {
    id: 'ph-6',
    category: 'ビジネス・丁寧',
    english: 'I was wondering if you could help me.',
    japanese: 'もしよろしければ、少しお力添えいただけますでしょうか。',
    literalOrder: '私は思案していました / もしあなたが私を助けられるかどうか',
    phonetic: '/aɪ wʌz ˈwʌndərɪŋ ɪf ju kʊd help miː/',
    katakanaRhythm: 'アイ ワズ ワンダリング イフ ユー クッド ヘルプ ミー',
    coreNuance: '過去進行形 (was wondering) ＋ 過去形 (could) のダブル過去形で、英語の最高レベルの丁寧な依頼になります。',
    politeness: '丁寧・フォーマル',
  },
];
