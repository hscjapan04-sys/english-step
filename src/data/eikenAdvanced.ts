import { SkillNode } from './curriculum';
import { EikenGradeCourse, EIKEN_BASIC_GRADES } from './eikenBasic';
import { EIKEN_VOCAB_BY_GRADE } from './eikenVocabQuestions';

export const EIKEN_ADVANCED_GRADES: EikenGradeCourse[] = [
  // ==========================================
  // 4. 英検2級 (Grade 2) - 全10問
  // ==========================================
  {
    id: 'eiken-2',
    gradeLabel: '英検2級',
    shortBadge: '2級',
    cefrLevel: 'CEFR B1 · 高校卒業・大学入試程度',
    levelDescription: '分詞構文・仮定法過去完了・関係代名詞 what・抽象度の高い語彙を駆使する実力証明レベル',
    targetSummary: '大学入試・ビジネス基礎にも直結する2級頻出語彙・熟語・高度文法を完全制覇（全10問）',
    accentColor: 'emerald',
    xpRewardPerQuestion: 20,
    examTips: {
      keyStrategy: '動詞語法（prevent O from -ing / take A for granted）と仮定法過去完了（would have + 過去分詞）が合否の分かれ目！',
      frequentGrammar: '[If S had + 過去分詞, S would have + 過去分詞] / [関係代名詞 what ＝〜すること・もの] / [分詞構文]',
      exampleComparison: '× We discussed about the environmental problem.\n◎ We discussed the environmental problem.（discuss は他動詞なので about は不要！）',
      commonTrap: 'The heavy snow prevented the flight to take off.',
      naturalFix: 'The heavy snow prevented the flight from taking off.',
    },
    parts: [
      {
        id: 'e2-p1',
        partNumber: 1,
        title: 'Part 1：2級・重要語彙とイディオム（4問）',
        subtitle: 'come up with / take ~ for granted / prevent O from -ing など',
        questionIds: ['e2-q1', 'e2-q2', 'e2-q3', 'e2-q4'],
      },
      {
        id: 'e2-p2',
        partNumber: 2,
        title: 'Part 2：2級・文法と文脈完成（3問）',
        subtitle: '仮定法過去完了・関係代名詞 what・群前置詞 in terms of',
        questionIds: ['e2-q5', 'e2-q6', 'e2-q7'],
      },
      {
        id: 'e2-p3',
        partNumber: 3,
        title: 'Part 3：高度語順整序・リスニング（3問）',
        subtitle: '知覚動詞・分詞構文 Not -ing・should have p.p.',
        questionIds: ['e2-q8', 'e2-q9', 'e2-q10'],
      },
    ],
    questions: [
      {
        id: 'e2-q1',
        unitId: 'eiken-2',
        type: 'core-image',
        promptJa: '【2級・熟語】Our team needs to come ( ___ ) with a new marketing idea before Friday.',
        subPrompt: '「金曜日までに新しいマーケティングのアイデアを思いつく（考え出す）必要がある」',
        englishAudioText: 'Our team needs to come up with a new marketing idea before Friday.',
        phoneticGuide: '/ˈaʊər tiːm niːdz tə kʌm ʌp wɪð ə nuː ˈmɑːrkɪtɪŋ aɪˈdiːə/',
        katakanaRhythm: 'アワ チーム ニーズ トゥ カム アップ ウィズ ア ニュー マーケティング アイディア',
        options: [
          {
            id: 'a',
            textEn: 'up (come up with a new idea ＝ 思いつく)',
            labelJa: 'come up with ~ ＝ 水面下からアイデアが浮上して手元に来る（正解）',
            politenessLevel: '2級最頻出：come up with',
            whyWrongOrRight: '頭の奥からアイデアがポコッと上へ浮かび上がり (come up)、それを伴って (with) 登場するイメージで「〜を思いつく・考え出す」となります。',
          },
          {
            id: 'b',
            textEn: 'down (come down with)',
            labelJa: 'come down with ~ ＝（風邪や病気に）かかる・寝込む',
            politenessLevel: '熟語：come down with（病気になる）',
            whyWrongOrRight: '体調が落ちて (down) 病気にかかるという意味になります（この表現自体も2級で頻出です！）。',
          },
          {
            id: 'c',
            textEn: 'along (come along with)',
            labelJa: 'come along with ~ ＝ 〜に同行する・一緒について行く',
            politenessLevel: '熟語：come along',
            whyWrongOrRight: 'アイデアを考案する意味にはなりません。',
          },
        ],
        correctOptionId: 'a',
        explanation: {
          headline: 'come up with（思いつく）と catch up with（追いつく）をセットで制覇！',
          coreRule: 'up は「下から上へ浮上する・近づききる」というコアイメージ。アイデアが浮上して手元に来るので come up with です。',
          literalOrder: '私たちのチームは〜する必要があります (Our team needs to) → 思いつく (come up with) → 新しいマーケティング案を (a new marketing idea)',
          nuanceNote: '反対に「風邪などで寝込む」は体が下へ沈むので come down with a cold と言います。',
          grammarBlocks: [
            { role: 'S', label: '誰が (主語)', english: 'Our team', japanese: '私たちのチームは' },
            { role: 'V', label: '思いつく必要がある', english: 'needs to come up with', japanese: '考え出す必要があります' },
            { role: 'O', label: '何を (目的語)', english: 'a new marketing idea', japanese: '新しいマーケティング案を' },
            { role: 'M', label: 'いつまでに', english: 'before Friday.', japanese: '金曜日までに' },
          ],
        },
      },
      {
        id: 'e2-q2',
        unitId: 'eiken-2',
        type: 'core-image',
        promptJa: '【2級・イディオム】We should not take clean water and electricity for ( ___ ).',
        subPrompt: '「きれいな水や電気があることを当たり前だと思ってはいけない」',
        englishAudioText: 'We should not take clean water and electricity for granted.',
        phoneticGuide: '/wiː ʃʊd nɑːt teɪk kliːn ˈwɔːtər ænd ɪˌlekˈtrɪsəti fɔːr ˈɡræntɪd/',
        katakanaRhythm: 'ウィ シュッド ノット テイク クリーン ウォーター アンド エレクトリシティ フォー グランティッド',
        options: [
          {
            id: 'a',
            textEn: 'granted (take ~ for granted ＝ 当然のことと思う)',
            labelJa: 'grant（与える）の過去分詞 granted ＝ 最初から与えられて当然のもの（正解）',
            politenessLevel: '2級必須イディオム：take A for granted',
            whyWrongOrRight: 'granted は「（神様や親から）最初から与えられた状態」。それを当然として受け取る (take) ので「〜を当たり前だと思う（感謝を忘れる）」になります。',
          },
          {
            id: 'b',
            textEn: 'certain (for certain ＝ 確かに)',
            labelJa: 'know for certain（確かに知っている）で使われる表現',
            politenessLevel: '熟語：for certain',
            whyWrongOrRight: 'take A for granted の決まった組み合わせを覚えましょう。',
          },
          {
            id: 'c',
            textEn: 'free (for free ＝ 無料で)',
            labelJa: 'get it for free（無料で手に入れる）',
            politenessLevel: '熟語：for free',
            whyWrongOrRight: '「当たり前だと思う」という意味にはなりません。',
          },
        ],
        correctOptionId: 'a',
        explanation: {
          headline: 'take A for granted ＝「Aを最初から与えられた当然のものと受け取る」！',
          coreRule: 'grant は「授ける・認める」。過去分詞 granted で「すでに授けられたもの」となり、感謝せずに当たり前だと思うニュアンスになります。',
          literalOrder: '私たちは受け取るべきではありません (We should not take) → きれいな水と電気を (clean water and electricity) → 当然に与えられたものとして (for granted)',
          nuanceNote: '英検2級の大問1だけでなく、長文読解や英作文でも絶大な威力を発揮する表現です！',
          grammarBlocks: [
            { role: 'S', label: '誰が (主語)', english: 'We', japanese: '私たちは' },
            { role: 'V', label: '受け取るべきでない', english: 'should not take', japanese: '〜と受け止めるべきではない' },
            { role: 'O', label: '何を (目的語)', english: 'clean water and electricity', japanese: 'きれいな水や電気を' },
            { role: 'C', label: 'どんなものとして', english: 'for granted.', japanese: '当たり前のものとして' },
          ],
        },
      },
      {
        id: 'e2-q3',
        unitId: 'eiken-2',
        type: 'core-image',
        promptJa: '【2級・動詞語法】The heavy snowstorm prevented the airplane ( ___ ) taking off on time.',
        subPrompt: '「猛吹雪のせいで、飛行機は時間通りに離陸できなかった」',
        englishAudioText: 'The heavy snowstorm prevented the airplane from taking off on time.',
        phoneticGuide: '/ðə ˈhevi ˈsnoʊstɔːrm prɪˈventɪd ði ˈerpleɪn frʌm ˈteɪkɪŋ ɔːf/',
        katakanaRhythm: 'ザ ヘヴィ スノウストーム プリヴェンティッド ジ エアプレイン フロム テイキング オフ',
        options: [
          {
            id: 'a',
            textEn: 'from (prevent O from -ing ＝ Oが〜するのを妨げる)',
            labelJa: 'from ＝ 引き離す矢印。「離陸すること」から飛行機を遠ざけて妨げる（正解）',
            politenessLevel: '2級鉄板構文：prevent O from -ing',
            whyWrongOrRight: 'prevent / keep / stop / discourage などの「妨げる・止める」動詞は、対象 (O) を動作 (-ing) から「引き離す (from)」というイメージで使います。',
          },
          {
            id: 'b',
            textEn: 'to (prevent the airplane to...)',
            labelJa: 'to は「そちらへ向かわせる矢印」なので妨害の動詞と合わない',
            politenessLevel: '× 定番のひっかけ',
            whyWrongOrRight: 'allow O to V（〜へ向かうのを許す）とは逆に、妨げるときは from -ing を使います。',
          },
          {
            id: 'c',
            textEn: 'by (prevent ... by)',
            labelJa: 'by は手段を表すため文意が通らない',
            politenessLevel: '× 不適切',
            whyWrongOrRight: 'prevent A from B の型で押さえましょう。',
          },
        ],
        correctOptionId: 'a',
        explanation: {
          headline: 'prevent / keep / stop ＋ O ＋ from -ing ＝「Oを〜することから引き離して止める」！',
          coreRule: 'またこの文は「無生物主語（猛吹雪が飛行機を離陸から遠ざけた＝猛吹雪のせいで離陸できなかった）」という英語らしい表現のお手本でもあります。',
          literalOrder: '猛吹雪が妨げました (The heavy snowstorm prevented) → 飛行機を (the airplane) → 定刻に離陸することから (from taking off on time)',
          nuanceNote: 'on time（時間通りに・定刻に）と in time（間に合って）の違いも2級の頻出ポイントです。',
          grammarBlocks: [
            { role: 'S', label: '何が (無生物主語)', english: 'The heavy snowstorm', japanese: '猛吹雪が（のせいで）' },
            { role: 'V', label: '妨げた (動詞)', english: 'prevented', japanese: '妨げました' },
            { role: 'O', label: '何を (目的語)', english: 'the airplane', japanese: 'その飛行機を' },
            { role: 'M', label: '何から (from -ing)', english: 'from taking off on time.', japanese: '定刻に離陸することから' },
          ],
        },
      },
      {
        id: 'e2-q4',
        unitId: 'eiken-2',
        type: 'core-image',
        promptJa: '【2級・語彙】The city government decided to ( ___ ) smoking in all public parks.',
        subPrompt: '「市政府はすべての公共の公園での喫煙を『禁止する』ことを決定した」',
        englishAudioText: 'The city government decided to ban smoking in all public parks.',
        phoneticGuide: '/ðə ˈsɪti ˈɡʌvərnmənt dɪˈsaɪdɪd tə bæn ˈsmoʊkɪŋ/',
        katakanaRhythm: 'ザ シティ ガヴァンメント ディサイディッド トゥ バン スモーキング',
        options: [
          {
            id: 'a',
            textEn: 'ban (公式に禁止する ＝ prohibit)',
            labelJa: 'ban ＝ 法律や規則で公式に禁止する（正解）',
            politenessLevel: '重要動詞：ban / prohibit',
            whyWrongOrRight: '公共の場での喫煙やプラスチック袋の使用などを「法的に禁止する」ときに ban（または prohibit）がよく使われます。',
          },
          {
            id: 'b',
            textEn: 'expand (拡大する・広げる)',
            labelJa: 'ビジネスや領土を「拡大する」という意味',
            politenessLevel: '動詞：expand',
            whyWrongOrRight: '公園での喫煙を拡大するとなってしまい不自然です。',
          },
          {
            id: 'c',
            textEn: 'admire (称賛する・感心する)',
            labelJa: '素晴らしい業績や景色に「感嘆する」という意味',
            politenessLevel: '動詞：admire',
            whyWrongOrRight: '市政府の規制に関する文脈に合いません。',
          },
        ],
        correctOptionId: 'a',
        explanation: {
          headline: 'ban ＝ prohibit ＝ forbid（〜を禁止する）！',
          coreRule: 'ニュース英語や英検の長文で「〜の禁止」というトピックが出るたび、動詞 ban または名詞 a ban on ~ が登場します。',
          literalOrder: '市政府は決定しました (The city government decided) → 喫煙を禁止することを (to ban smoking) → すべての公共公園で (in all public parks)',
          nuanceNote: 'prohibit を使うと "prohibit people from smoking" のように prevent と同じ from -ing の形をとります。',
          grammarBlocks: [
            { role: 'S', label: '誰が (主語)', english: 'The city government', japanese: '市政府は' },
            { role: 'V', label: '決定した', english: 'decided to ban', japanese: '禁止することを決定した' },
            { role: 'O', label: '何を (目的語)', english: 'smoking', japanese: '喫煙を' },
            { role: 'M', label: 'どこで (場所)', english: 'in all public parks.', japanese: 'すべての公共の公園で' },
          ],
        },
      },
      {
        id: 'e2-q5',
        unitId: 'eiken-2',
        type: 'core-image',
        promptJa: '【2級・仮定法過去完了】If I had known about the traffic jam, I ( ___ ) taken the train instead.',
        subPrompt: '「もしあのとき渋滞のことを知っていたら、代わりに電車に乗っていたのになあ（過去の後悔）」',
        englishAudioText: 'If I had known about the traffic jam, I would have taken the train instead.',
        phoneticGuide: '/ɪf aɪ hæd noʊn ... aɪ wʊd hæv ˈteɪkən ðə treɪn ɪnˈsted/',
        katakanaRhythm: 'イフ アイ ハッド ノウン ... アイ ウッド ハヴ テイクン ザ トレイン インステッド',
        options: [
          {
            id: 'a',
            textEn: 'would have (I would have taken the train)',
            labelJa: '過去の事実と反対の仮定：would have ＋ 過去分詞（正解）',
            politenessLevel: '文法：仮定法過去完了',
            whyWrongOrRight: '前半が If I had known（過去完了形）で「過去の事実と反対の仮定」を表しているため、後半は助動詞の過去形 would + have + 過去分詞 (taken) になります。',
          },
          {
            id: 'b',
            textEn: 'will have (I will have taken)',
            labelJa: '仮定法では助動詞も過去形 (would / could / might) にする',
            politenessLevel: '× 時制エラー',
            whyWrongOrRight: '現実と距離を置く仮定法なので will ではなく would を使います。',
          },
          {
            id: 'c',
            textEn: 'had (I had taken)',
            labelJa: '帰結節には助動詞 would / could が必要',
            politenessLevel: '× 助動詞不足',
            whyWrongOrRight: '「〜だっただろうに」という推量を表す would が不可欠です。',
          },
        ],
        correctOptionId: 'a',
        explanation: {
          headline: '過去のタイムスリップ妄想は「If S had 過去分詞, S would have 過去分詞」！',
          coreRule: '「今の妄想」が過去形なら、「すでに終わった過去の妄想」はさらに1段階過去へずらした大過去（had + 過去分詞 / would have + 過去分詞）で表します。',
          literalOrder: 'もし渋滞のことを知っていたなら (If I had known about the traffic jam,) → 私は乗っていただろうに (I would have taken) → 代わりに電車に (the train instead)',
          nuanceNote: '会話では would have が短縮されて "I would’ve (アイ ウッダヴ) taken..." と発音されます。',
          grammarBlocks: [
            { role: 'M', label: '過去の仮定 (If had p.p.)', english: 'If I had known about the traffic jam,', japanese: 'もし渋滞を知っていたら' },
            { role: 'S', label: '誰が (主語)', english: 'I', japanese: '私は' },
            { role: 'V', label: '〜しただろうに', english: 'would have taken', japanese: '乗っていたのになあ' },
            { role: 'O', label: '何に・代わりに', english: 'the train instead.', japanese: '代わりに電車に' },
          ],
        },
      },
      {
        id: 'e2-q6',
        unitId: 'eiken-2',
        type: 'core-image',
        promptJa: '【2級・関係代名詞 what】The hotel room was completely different from ( ___ ) I had expected.',
        subPrompt: '「ホテルの部屋は、私が予想していた『もの（こと）』とは全く違っていた」',
        englishAudioText: 'The hotel room was completely different from what I had expected.',
        phoneticGuide: '/ðə hoʊˈtel ruːm wʌz kəmˈpliːtli ˈdɪfrənt frʌm wɑːt aɪ hæd ɪkˈspektɪd/',
        katakanaRhythm: 'ザ ホテル ルーム ワズ コンプリートリー ディファレント フロム ワット アイ ハッド イクスペクティッド',
        options: [
          {
            id: 'a',
            textEn: 'what (different from what I had expected)',
            labelJa: 'what ＝ the thing which（〜すること・もの）先行詞を含む関係代名詞（正解）',
            politenessLevel: '文法：関係代名詞 what',
            whyWrongOrRight: '前置詞 from のすぐ後ろで前に先行詞（名詞）がなく、「私が予想していたこと・もの」という名詞の塊を作るのは what です。',
          },
          {
            id: 'b',
            textEn: 'which (from which I had expected)',
            labelJa: '前に説明される名詞（先行詞）がないため which は使えない',
            politenessLevel: '× 先行詞がない',
            whyWrongOrRight: 'the room which I had expected なら which ですが、先行詞がないときは what を使います。',
          },
          {
            id: 'c',
            textEn: 'that (from that I had expected)',
            labelJa: '前置詞の直後に接続詞 that は置けないし、expected の目的語も欠けている',
            politenessLevel: '× 文法エラー',
            whyWrongOrRight: 'expected の目的語を兼ねて「予想していたもの」になる what が正解です。',
          },
        ],
        correctOptionId: 'a',
        explanation: {
          headline: 'what S + V ＝「SがVするもの・こと」！',
          coreRule: '関係代名詞 what は自分の中に先行詞 (the thing) を飲み込んでいます。だから前に名詞を置かず、そのまま「私が期待していたもの」という名詞ブロックになります。',
          literalOrder: 'そのホテルの部屋は (The hotel room) → 全く違っていました (was completely different) → 私が予想していたものとは (from what I had expected)',
          nuanceNote: 'What is important is ~（大切なことは〜だ）のように主語としても頻繁に使われます。',
          grammarBlocks: [
            { role: 'S', label: '何が (主語)', english: 'The hotel room', japanese: 'そのホテルの部屋は' },
            { role: 'V', label: '＝ (be動詞)', english: 'was', japanese: '〜でした' },
            { role: 'C', label: 'どんな状態', english: 'completely different', japanese: '完全に異なる状態' },
            { role: 'M', label: '何から (what節)', english: 'from what I had expected.', japanese: '私が予想していたものとは' },
          ],
        },
      },
      {
        id: 'e2-q7',
        unitId: 'eiken-2',
        type: 'core-image',
        promptJa: '【2級・群前置詞】Our company offers great working conditions in ( ___ ) of salary and vacation days.',
        subPrompt: '「我が社は給与や休暇日数の『点において（観点から）』素晴らしい労働条件を提供している」',
        englishAudioText: 'Our company offers great working conditions in terms of salary and vacation days.',
        phoneticGuide: '/ɪn tɜːrmz əv ˈsæləri ænd veɪˈkeɪʃən deɪz/',
        katakanaRhythm: 'イン タームズ オブ サラリー アンド ヴァケイション デイズ',
        options: [
          {
            id: 'a',
            textEn: 'terms (in terms of ~ ＝ 〜の点では・〜の観点から)',
            labelJa: 'in terms of ~ ＝ 〜という条件・言葉の枠組みの中で（正解）',
            politenessLevel: '2級・準1級必須：in terms of',
            whyWrongOrRight: 'term には「条件・観点・専門用語」という意味があり、in terms of A で「Aの点においては・Aの観点から見ると」という重要表現になります。',
          },
          {
            id: 'b',
            textEn: 'spite (in spite of ~ ＝ 〜にもかかわらず)',
            labelJa: '逆接の意味になり、文脈が合わなくなる',
            politenessLevel: '熟語：in spite of',
            whyWrongOrRight: 'in spite of は despite と同じ「〜にもかかわらず」です。',
          },
          {
            id: 'c',
            textEn: 'charge (in charge of ~ ＝ 〜を担当して)',
            labelJa: 'be in charge of ~（〜の責任者である）',
            politenessLevel: '熟語：in charge of',
            whyWrongOrRight: '給与の観点という文脈には in terms of が最適です。',
          },
        ],
        correctOptionId: 'a',
        explanation: {
          headline: 'in terms of A ＝「Aという観点（モノサシ）で見ると」！',
          coreRule: '英検2級・準1級のリーディングと英作文で無類の強さを誇る表現です。「コストの面では (in terms of cost)」「健康の面では (in terms of health)」と何にでも使えます！',
          literalOrder: '我が社は提供しています (Our company offers) → 素晴らしい労働条件を (great working conditions) → 給与と休暇の観点において (in terms of salary and vacation days)',
          nuanceNote: 'in spite of（〜にもかかわらず）と in charge of（〜を担当して）も同時に整理しておきましょう！',
          grammarBlocks: [
            { role: 'S', label: '何が (主語)', english: 'Our company', japanese: '私たちの会社は' },
            { role: 'V', label: '提供している', english: 'offers', japanese: '提供しています' },
            { role: 'O', label: '何を (目的語)', english: 'great working conditions', japanese: '素晴らしい労働条件を' },
            { role: 'M', label: 'どの観点で', english: 'in terms of salary and vacation days.', japanese: '給与と休暇日数の面で' },
          ],
        },
      },
      {
        id: 'e2-q8',
        unitId: 'eiken-2',
        type: 'word-order',
        promptJa: '【2級・語順整序】「彼女がそんなに流暢にフランス語を話すのを聞いて、私たちは驚いた」を並べよう',
        subPrompt: '感情の原因を表す to不定詞（to hear her speak...）と知覚動詞の語順に注目！',
        englishAudioText: 'We were surprised to hear her speak French so fluently.',
        phoneticGuide: '/wiː wɜːr sərˈpraɪzd tə hɪr hɜːr spiːk frentʃ soʊ ˈfluːəntli/',
        katakanaRhythm: 'ウィ ワー サプライズド トゥ ヒア ハー スピーク フレンチ ソウ フルーエントリー',
        correctTokens: ['We were', 'surprised', 'to hear', 'her speak', 'French so fluently.'],
        distractorTokens: ['to speak', 'surprising'],
        explanation: {
          headline: '知覚動詞 hear ＋ 人 ＋ 原形（人が〜するのを聞く）！',
          coreRule: 'まず「私たちは驚いた (We were surprised)」、その理由「聞いて (to hear)」、何を？「彼女がフランス語を話すのを (her speak French)」とつなげます。hear の後ろなので to speak ではなく原形 speak です。',
          literalOrder: '私たちは驚きました (We were surprised) → 聞いて (to hear) → 彼女がフランス語をとても流暢に話すのを (her speak French so fluently)',
          nuanceNote: 'see / hear / watch / feel などの知覚動詞は、使役動詞と同じく「目的語 ＋ 動詞の原形（または -ing）」をとります。',
          grammarBlocks: [
            { role: 'S', label: '主語＋状態', english: 'We were surprised', japanese: '私たちは驚きました' },
            { role: 'M', label: '原因 (〜して)', english: 'to hear', japanese: '〜を聞いて' },
            { role: 'O', label: '誰がどうするのを', english: 'her speak French', japanese: '彼女がフランス語を話すのを' },
            { role: 'M', label: 'どのように', english: 'so fluently.', japanese: 'とても流暢に' },
          ],
        },
      },
      {
        id: 'e2-q9',
        unitId: 'eiken-2',
        type: 'word-order',
        promptJa: '【2級・語順整序】「何をすべきかわからなかったので、私は先生に助けを求めた」を並べよう',
        subPrompt: '分詞構文の否定形は「Not ＋ -ing (Not knowing what to do)」から始めます！',
        englishAudioText: 'Not knowing what to do, I asked my teacher for help.',
        phoneticGuide: '/nɑːt ˈnoʊɪŋ wɑːt tə duː aɪ æskt maɪ ˈtiːtʃər fɔːr help/',
        katakanaRhythm: 'ノット ノウイング ワット トゥ ドゥ アイ アスクト マイ ティーチャー フォー ヘルプ',
        correctTokens: ['Not knowing', 'what to do,', 'I asked', 'my teacher', 'for help.'],
        distractorTokens: ['Knowing not', 'how'],
        explanation: {
          headline: '分詞構文の否定は必ず「Not ＋ -ing」の語順！',
          coreRule: 'Because I didn’t know what to do をコンパクトにしたのが分詞構文 "Not knowing what to do," です。準動詞（-ing や to不定詞）を否定するときは必ず直前に Not を置きます。',
          literalOrder: '何をすべきかわからなかったので (Not knowing what to do,) → 私は頼みました (I asked) → 先生に (my teacher) → 助けを求めて (for help)',
          nuanceNote: 'ask 人 for モノ（人にモノを求める）の語法も2級の必須知識です。',
          grammarBlocks: [
            { role: 'M', label: '分詞構文 (理由)', english: 'Not knowing what to do,', japanese: '何をすべきかわからず、' },
            { role: 'S', label: '主語＋動詞', english: 'I asked', japanese: '私は求めました' },
            { role: 'O', label: '誰に (対象)', english: 'my teacher', japanese: '私の先生に' },
            { role: 'M', label: '何を求めて', english: 'for help.', japanese: '助けを' },
          ],
        },
      },
      {
        id: 'e2-q10',
        unitId: 'eiken-2',
        type: 'listening-tiles',
        promptJa: '【2級・リスニング】音声を聞いて、聞こえた通りの語順に並べよう',
        subPrompt: '「もっと早く予約しておけばよかったなあ」という後悔を表す重要表現です',
        englishAudioText: 'I should have booked the hotel earlier.',
        phoneticGuide: '/aɪ ʃʊd hæv bʊkt ðə hoʊˈtel ˈɜːrliər/',
        katakanaRhythm: 'アイ シュッダヴ ブックト ザ ホテル アーリーアー',
        correctTokens: ['I', 'should have', 'booked', 'the hotel', 'earlier.'],
        distractorTokens: ['must', 'book'],
        explanation: {
          headline: 'should have ＋ 過去分詞 ＝「（実際はしなかったけど）〜すべきだったのに」！',
          coreRule: 'should have + 過去分詞は「過去の後悔」を表します。また動詞の book は「台帳に名前を書き込む ＝ 予約する」という意味で頻出です。',
          literalOrder: '私は (I) → 〜すべきだったのに (should have) → 予約した状態に (booked) → そのホテルを (the hotel) → もっと早くに (earlier)',
          nuanceNote: 'ネイティブ音声では should have がつながって「シュッダヴ (should’ve)」と発音されます。',
          grammarBlocks: [
            { role: 'S', label: '誰が (主語)', english: 'I', japanese: '私は' },
            { role: 'V', label: '過去の後悔', english: 'should have booked', japanese: '予約しておくべきだったのに' },
            { role: 'O', label: '何を (目的語)', english: 'the hotel', japanese: 'そのホテルを' },
            { role: 'M', label: 'いつ (比較級)', english: 'earlier.', japanese: 'もっと早くに' },
          ],
        },
      },
    ],
  },

  // ==========================================
  // 5. 英検準1級 (Grade Pre-1) - 全10問
  // ==========================================
  {
    id: 'eiken-pre1',
    gradeLabel: '英検準1級',
    shortBadge: '準1級',
    cefrLevel: 'CEFR B2 · 大学中級・実務英語レベル',
    levelDescription: 'ニュース・学術記事・ビジネス交渉で実際に使われる洗練された語彙・句動詞・倒置構文を操るレベル',
    targetSummary: '準1級の壁である「アカデミック語彙」「句動詞」「倒置・強調構文」を語源＆コアイメージで突破（全10問）',
    accentColor: 'sky',
    xpRewardPerQuestion: 25,
    examTips: {
      keyStrategy: '接頭辞（deter- / alleviate / inevitable）のコアイメージと、句動詞（brush up on / do away with / live up to）の空間感覚を掴もう！',
      frequentGrammar: '[否定の副詞が文頭に出る倒置 Never have I ~] / [仮定法倒置 Had it not been for ~]',
      exampleComparison: '平叙文：I had hardly arrived at the station when it started to rain.\n倒置文：Hardly had I arrived at the station when it started to rain.',
      commonTrap: 'Never I have seen such a breathtaking view.',
      naturalFix: 'Never have I seen such a breathtaking view.',
    },
    parts: [
      {
        id: 'ep1-p1',
        partNumber: 1,
        title: 'Part 1：準1級・アカデミック語彙（4問）',
        subtitle: 'alleviate / inevitable / reluctant / deteriorate など核心単語',
        questionIds: ['ep1-q1', 'ep1-q2', 'ep1-q3', 'ep1-q4'],
      },
      {
        id: 'ep1-p2',
        partNumber: 2,
        title: 'Part 2：準1級・重要句動詞（3問）',
        subtitle: 'live up to / do away with / brush up on など3語イディオム',
        questionIds: ['ep1-q5', 'ep1-q6', 'ep1-q7'],
      },
      {
        id: 'ep1-p3',
        partNumber: 3,
        title: 'Part 3：倒置構文・高度リスニング（3問）',
        subtitle: '否定語文頭の倒置・仮定法倒置・準1級ビジネス音声',
        questionIds: ['ep1-q8', 'ep1-q9', 'ep1-q10'],
      },
    ],
    questions: [
      {
        id: 'ep1-q1',
        unitId: 'eiken-pre1',
        type: 'core-image',
        promptJa: '【準1級・語彙】The new railway line helped to ( ___ ) traffic congestion in the metropolitan area.',
        subPrompt: '「新しい鉄道路線は、首都圏の交通渋滞を『緩和する（和らげる）』のに役立った」',
        englishAudioText: 'The new railway line helped to alleviate traffic congestion in the metropolitan area.',
        phoneticGuide: '/helpt tə əˈliːvieɪt ˈtræfɪk kənˈdʒestʃən/',
        katakanaRhythm: 'ヘルプト トゥ アリーヴィエイト トラフィック コンジェスチョン',
        options: [
          {
            id: 'a',
            textEn: 'alleviate (痛み・問題・渋滞などを緩和する・軽減する)',
            labelJa: '語源 lev（軽くする＝エレベーターと同じ語源）→ 重荷を軽くする（正解）',
            politenessLevel: '準1級最重要動詞：alleviate',
            whyWrongOrRight: 'al-（〜へ）＋ levi（軽くする：elevator や lever と同じ語源）で、渋滞や痛みなどの負担を「軽くする・緩和する」という意味になります。',
          },
          {
            id: 'b',
            textEn: 'aggravate (悪化させる・さらに重くする)',
            labelJa: '語源 grav（重力 gravity のように重くする）→ 悪化させる',
            politenessLevel: '対義語：aggravate（悪化させる）',
            whyWrongOrRight: 'helped to（役立った）というプラスの文脈なので、悪化させる aggravate は逆になります。',
          },
          {
            id: 'c',
            textEn: 'confiscate (没収する・押収する)',
            labelJa: '規則違反の持ち物などを「没収する」',
            politenessLevel: '動詞：confiscate',
            whyWrongOrRight: '交通渋滞を目的語にはとれません。',
          },
        ],
        correctOptionId: 'a',
        explanation: {
          headline: '語源で一発記憶！lev（軽くする：alleviate）⇔ grav（重くする：aggravate）',
          coreRule: 'エレベーター (elevator) は人を「軽く持ち上げる」機械。だから alleviate は苦痛や渋滞を「軽くして和らげる（緩和する）」です！',
          literalOrder: '新しい鉄道路線は役立ちました (The new railway line helped) → 交通渋滞を緩和するのに (to alleviate traffic congestion) → 首都圏における (in the metropolitan area)',
          nuanceNote: 'congestion（渋滞・密集）も準1級の大問1・長文ともに超頻出の名詞です。',
          grammarBlocks: [
            { role: 'S', label: '何が (主語)', english: 'The new railway line', japanese: 'その新しい鉄道路線は' },
            { role: 'V', label: '役立った', english: 'helped to alleviate', japanese: '緩和するのに役立った' },
            { role: 'O', label: '何を (目的語)', english: 'traffic congestion', japanese: '交通渋滞を' },
            { role: 'M', label: 'どこで', english: 'in the metropolitan area.', japanese: '首都圏において' },
          ],
        },
      },
      {
        id: 'ep1-q2',
        unitId: 'eiken-pre1',
        type: 'core-image',
        promptJa: '【準1級・語彙】Given the rapid aging of the population, a shortage of workers seems ( ___ ).',
        subPrompt: '「急速な少子高齢化を考えると、労働者不足は『避けられない（不可避だ）』ように思える」',
        englishAudioText: 'Given the rapid aging of the population, a shortage of workers seems inevitable.',
        phoneticGuide: '/ə ˈʃɔːrtɪdʒ əv ˈwɜːrkərz siːmz ɪnˈevɪtəbəl/',
        katakanaRhythm: 'ア ショーティッジ オブ ワーカーズ シームズ イネヴィタブル',
        options: [
          {
            id: 'a',
            textEn: 'inevitable (避けられない・必然的な)',
            labelJa: 'in-（否定）＋ evit（避ける evade）＋ able ＝ 避けることができない（正解）',
            politenessLevel: '準1級頻出形容詞：inevitable',
            whyWrongOrRight: 'どれだけ努力しても起こることが「避けられない（unavoidable）」という意味で、社会問題のエッセイでも使える最重要単語です。',
          },
          {
            id: 'b',
            textEn: 'obscure (世に知られていない・曖昧な)',
            labelJa: '光が遮られて「薄暗い・無名の・わかりにくい」',
            politenessLevel: '形容詞：obscure',
            whyWrongOrRight: '文脈に合いません。',
          },
          {
            id: 'c',
            textEn: 'affluent (裕福な・豊かな)',
            labelJa: 'お金や物が流れ込んで (fluent)「裕福な (= wealthy)」',
            politenessLevel: '形容詞：affluent',
            whyWrongOrRight: '人手不足の性質を表す言葉としては不適切です。',
          },
        ],
        correctOptionId: 'a',
        explanation: {
          headline: 'Given A（Aを考慮すると）＋ inevitable（避けられない）の社会論説コンビ！',
          coreRule: '文頭の Given ~ は「〜という前提条件が与えられると（＝〜を考慮すると）」という意味の準1級必須表現です。',
          literalOrder: '人口の急速な高齢化を考慮すると (Given the rapid aging of the population,) → 労働者不足は (a shortage of workers) → 避けられないように思えます (seems inevitable)',
          nuanceNote: '英検準1級のライティング（意見論述）でも "It seems inevitable that..." と書くと高い評価が得られます。',
          grammarBlocks: [
            { role: 'M', label: '前提条件 (Given ~)', english: 'Given the rapid aging of the population,', japanese: '急速な高齢化を考慮すると、' },
            { role: 'S', label: '何が (主語)', english: 'a shortage of workers', japanese: '労働者の不足は' },
            { role: 'V', label: '〜に思える', english: 'seems', japanese: '〜のように思われる' },
            { role: 'C', label: 'どんな状態 (補語)', english: 'inevitable.', japanese: '避けられない状態' },
          ],
        },
      },
      {
        id: 'ep1-q3',
        unitId: 'eiken-pre1',
        type: 'core-image',
        promptJa: '【準1級・語彙】Sarah was ( ___ ) to accept the transfer because she did not want to leave her hometown.',
        subPrompt: '「故郷を離れたくなかったので、サラはその転勤を受け入れるのに『気が進まなかった（渋った）』」',
        englishAudioText: 'Sarah was reluctant to accept the transfer because she did not want to leave her hometown.',
        phoneticGuide: '/ˈserə wʌz rɪˈlʌktənt tə əkˈsept ðə ˈtrænsfɜːr/',
        katakanaRhythm: 'サラ ワズ リラクタント トゥ アクセプト ザ トランスファー',
        options: [
          {
            id: 'a',
            textEn: 'reluctant (気が進まない・〜するのを渋る ＝ unwilling)',
            labelJa: 'be reluctant to V ＝ 後ろ向きに抵抗して〜したがらない（正解）',
            politenessLevel: '準1級鉄板：be reluctant to V',
            whyWrongOrRight: 're-（後ろへ）＋ luct（戦う・もがく）で、心の中で抵抗して「気が進まない・〜したがらない」という意味になります。',
          },
          {
            id: 'b',
            textEn: 'eager (熱望している・乗り気である)',
            labelJa: 'be eager to V ＝ やりたくてうずうずしている（正反対の意味）',
            politenessLevel: '対義語：eager',
            whyWrongOrRight: '故郷を離れたくなかったという理由と矛盾します。',
          },
          {
            id: 'c',
            textEn: 'indifferent (無関心な・どうでもよい)',
            labelJa: 'be indifferent to 名詞 ＝ 違いを感じない → 無関心だ',
            politenessLevel: '形容詞：indifferent',
            whyWrongOrRight: '転勤を受け入れることに消極的だったという文脈には reluctant が最適です。',
          },
        ],
        correctOptionId: 'a',
        explanation: {
          headline: 'be reluctant to V（渋々・気が進まない）⇔ be eager / willing to V（乗り気）！',
          coreRule: 'reluctant は常に "be reluctant to + 動詞の原形" のセットで使われます。副詞 reluctantly（渋々・いやいやながら）も長文の登場人物の心情問題で頻出です！',
          literalOrder: 'サラは気が進まない状態でした (Sarah was reluctant) → 転勤を受け入れることに (to accept the transfer) → 故郷を離れたくなかったので (because she did not want to leave her hometown)',
          nuanceNote: 'transfer（転勤・移動・乗り換え）も多義語として押さえておきましょう。',
          grammarBlocks: [
            { role: 'S', label: '誰が (主語)', english: 'Sarah', japanese: 'サラは' },
            { role: 'V', label: '＝ (be動詞)', english: 'was', japanese: '〜でした' },
            { role: 'C', label: '心情＋行動', english: 'reluctant to accept the transfer', japanese: '転勤を受け入れるのに消極的' },
            { role: 'M', label: '理由 (because)', english: 'because she did not want to leave her hometown.', japanese: '故郷を離れたくなかったため' },
          ],
        },
      },
      {
        id: 'ep1-q4',
        unitId: 'eiken-pre1',
        type: 'core-image',
        promptJa: '【準1級・語彙】Without proper maintenance, the condition of the historic bridge will rapidly ( ___ ).',
        subPrompt: '「適切な保守点検がなければ、その歴史的な橋の状態は急速に『悪化する（劣化する）』だろう」',
        englishAudioText: 'Without proper maintenance, the condition of the historic bridge will rapidly deteriorate.',
        phoneticGuide: '/wɪl ˈræpɪdli dɪˈtɪriəreɪt/',
        katakanaRhythm: 'ウィル ラピッドリー ディティリアレイト',
        options: [
          {
            id: 'a',
            textEn: 'deteriorate (状態・品質・関係などが悪化する・劣化する)',
            labelJa: 'de-（下へ）＋ terior（より悪い）＝ どんどん質が落ちる（正解）',
            politenessLevel: '準1級最頻出動詞：deteriorate',
            whyWrongOrRight: '建物・健康・天候・国際関係などが「元の状態から下へ (de-) 悪化する・劣化する」を表す準1級屈指の重要動詞です。',
          },
          {
            id: 'b',
            textEn: 'flourish (繁栄する・生き生きと栄える)',
            labelJa: 'flower（花）と同じ語源 → 花が開くように繁栄する (= thrive)',
            politenessLevel: '対義語：flourish / thrive',
            whyWrongOrRight: 'メンテナンスなしで繁栄するのは文脈に合いません。',
          },
          {
            id: 'c',
            textEn: 'comprise (〜から構成される)',
            labelJa: '全体が部分を含む (= consist of)',
            politenessLevel: '動詞：comprise',
            whyWrongOrRight: '状態の劣化を表す文脈には入りません。',
          },
        ],
        correctOptionId: 'a',
        explanation: {
          headline: 'de-（下へ落ちる）のコアイメージで deteriorate（悪化する・劣化する）を掴む！',
          coreRule: 'decline（減少・衰退する）、decrease（減る）、degrade（質が下がる）と同じく、接頭辞 de- は「下へ（↓）」向かうベクトルを表します。',
          literalOrder: '適切な保守がなければ (Without proper maintenance,) → 歴史的な橋の状態は (the condition of the historic bridge) → 急速に劣化するでしょう (will rapidly deteriorate)',
          nuanceNote: 'Without ~（もし〜がなければ）は仮定法の働きもする重要表現です。',
          grammarBlocks: [
            { role: 'M', label: '条件 (〜がなければ)', english: 'Without proper maintenance,', japanese: '適切なメンテナンスがなければ、' },
            { role: 'S', label: '何が (主語)', english: 'the condition of the historic bridge', japanese: 'その歴史的な橋の状態は' },
            { role: 'V', label: 'どうなる (未来)', english: 'will rapidly deteriorate.', japanese: '急速に劣化するだろう' },
          ],
        },
      },
      {
        id: 'ep1-q5',
        unitId: 'eiken-pre1',
        type: 'core-image',
        promptJa: '【準1級・句動詞】The sequel to the movie was entertaining, but it failed to live ( ___ ) to the director’s high expectations.',
        subPrompt: '「映画の続編は面白かったが、監督の高い期待に『応える（到達する）』ことはできなかった」',
        englishAudioText: "The sequel to the movie was entertaining, but it failed to live up to the director's high expectations.",
        phoneticGuide: '/ɪt feɪld tə lɪv ʌp tə ðə dəˈrektərz haɪ ˌekspekˈteɪʃənz/',
        katakanaRhythm: 'イット フェイルド トゥ リヴ アップ トゥ ザ ディレクターズ ハイ エクスペクテイションズ',
        options: [
          {
            id: 'a',
            textEn: 'up (live up to ~ ＝ 期待や基準の高さまで到達して応える)',
            labelJa: '高いハードル（expectations）のところまで上へ（up）届かせる（正解）',
            politenessLevel: '準1級鉄板句動詞：live up to',
            whyWrongOrRight: '高い位置にある期待や評判に対して、自分の行動を「上へ (up) 引き上げて到達させる (to)」イメージで「〜（期待・基準）に応える」となります。',
          },
          {
            id: 'b',
            textEn: 'down (live down)',
            labelJa: 'live down ＝ 過去の失敗や恥を（立派に生きて）帳消しにする',
            politenessLevel: '句動詞：live down',
            whyWrongOrRight: 'expectations（期待）とセットになるのは常に live up to です。',
          },
          {
            id: 'c',
            textEn: 'through (live through)',
            labelJa: 'live through ~ ＝ 困難や戦争などを生き延びる',
            politenessLevel: '句動詞：live through',
            whyWrongOrRight: '期待に応える意味にはなりません。',
          },
        ],
        correctOptionId: 'a',
        explanation: {
          headline: 'live up to [expectations / one’s reputation] ＝「高い期待・評判のレベルまで届く」！',
          coreRule: 'up（上へ引き上げる）＋ to（その基準のラインにピタッと到達する）の組み合わせです。',
          literalOrder: 'その続編は面白かったですが (The sequel was entertaining,) → 期待の高さに届くことができませんでした (but it failed to live up to the director’s high expectations)',
          nuanceNote: 'fail to V は「〜し損なう・〜できない」という意味で、単なる couldn’t よりも客観的な響きになります。',
          grammarBlocks: [
            { role: 'S', label: '何が (主語)', english: 'The sequel to the movie', japanese: '映画の続編は' },
            { role: 'V', label: '前半の評価', english: 'was entertaining,', japanese: '楽しませてくれるものだったが、' },
            { role: 'V', label: '後半の動詞', english: 'but it failed to live up to', japanese: '〜に応えることはできなかった' },
            { role: 'O', label: '何に (到達目標)', english: "the director's high expectations.", japanese: '監督の高い期待に' },
          ],
        },
      },
      {
        id: 'ep1-q6',
        unitId: 'eiken-pre1',
        type: 'core-image',
        promptJa: '【準1級・句動詞】Many companies are trying to do ( ___ ) with unnecessary paperwork by introducing digital tools.',
        subPrompt: '「多くの企業がデジタルツールの導入によって不要な書類仕事を『廃止しよう（なくそう）』としている」',
        englishAudioText: 'Many companies are trying to do away with unnecessary paperwork by introducing digital tools.',
        phoneticGuide: '/ˈmeni ˈkʌmpəniz ɑːr ˈtraɪɪŋ tə duː əˈweɪ wɪð ʌnˈnesəseri ˈpeɪpərwɜːrk/',
        katakanaRhythm: 'メニー カンパニーズ アー トライイング トゥ ドゥ アウェイ ウィズ アンネセサリー ペーパーワーク',
        options: [
          {
            id: 'a',
            textEn: 'away (do away with ~ ＝ 〜を廃止する・処分する)',
            labelJa: 'away ＝ 遠くへ離す。古い制度や不要なものを遠くへ追いやる（正解）',
            politenessLevel: '準1級頻出句動詞：do away with',
            whyWrongOrRight: 'with の後ろにある不要なものを「あっちへ遠くに (away) 処理する (do)」というコアイメージで「〜を廃止する (abolish) / 取り除く (get rid of)」になります。',
          },
          {
            id: 'b',
            textEn: 'over (do over)',
            labelJa: 'do over ＝ 最初からやり直す・部屋を改装する',
            politenessLevel: '句動詞：do over',
            whyWrongOrRight: '不要な書類仕事を廃止するという文脈には do away with が正解です。',
          },
          {
            id: 'c',
            textEn: 'without (do without ~ ＝ 〜なしで済ませる)',
            labelJa: 'do without の後ろには with はつかない',
            politenessLevel: '要注意：do without',
            whyWrongOrRight: '空欄の後ろに with があるため、do away with となります。',
          },
        ],
        correctOptionId: 'a',
        explanation: {
          headline: 'do away with ~ ＝ get rid of ~ ＝ abolish（不要なものを遠くへ追いやって廃止する）！',
          coreRule: 'away のコアイメージは「その場から消えて遠くへ行く」。古い規則や無駄な手続きをなくすときにぴったりの表現です。',
          literalOrder: '多くの企業が廃止しようとしています (Many companies are trying to do away with) → 不要な書類作業を (unnecessary paperwork) → デジタルツールを導入することで (by introducing digital tools)',
          nuanceNote: 'paperwork（書類作業）は数えられない不可算名詞なので a や s はつきません。',
          grammarBlocks: [
            { role: 'S', label: '誰が (主語)', english: 'Many companies', japanese: '多くの企業が' },
            { role: 'V', label: '廃止しようとしている', english: 'are trying to do away with', japanese: '〜をなくそうとしている' },
            { role: 'O', label: '何を (目的語)', english: 'unnecessary paperwork', japanese: '不要な書類作業を' },
            { role: 'M', label: '手段 (by -ing)', english: 'by introducing digital tools.', japanese: 'デジタルツールの導入によって' },
          ],
        },
      },
      {
        id: 'ep1-q7',
        unitId: 'eiken-pre1',
        type: 'core-image',
        promptJa: '【準1級・句動詞】Before moving to Madrid, I need to brush ( ___ ) on my Spanish conversation skills.',
        subPrompt: '「マドリードへ引っ越す前に、スペイン語会話のスキルを『磨き直す（復習する）』必要がある」',
        englishAudioText: 'Before moving to Madrid, I need to brush up on my Spanish conversation skills.',
        phoneticGuide: '/aɪ niːd tə brʌʃ ʌp ɑːn maɪ ˈspænɪʃ ˌkɑːnvərˈseɪʃən skɪlz/',
        katakanaRhythm: 'アイ ニード トゥ ブラッシュ アップ オン マイ スパニッシュ カンヴァセイション スキルズ',
        options: [
          {
            id: 'a',
            textEn: 'up (brush up on ~ ＝ 錆びついた知識やスキルを磨き直す)',
            labelJa: 'ブラシをかけてピカピカに上へ（up）仕上げる（正解）',
            politenessLevel: '準1級頻出：brush up on',
            whyWrongOrRight: '以前学んだ語学やスキルにブラシ (brush) をかけてピカピカに蘇らせる (up) イメージで「〜を復習する・磨き直す」となります。',
          },
          {
            id: 'b',
            textEn: 'off (brush off)',
            labelJa: 'brush off ＝（ほこりや相手の意見を）払いのける・無視する',
            politenessLevel: '句動詞：brush off',
            whyWrongOrRight: 'off は払い落とすイメージなので逆の意味になります。',
          },
          {
            id: 'c',
            textEn: 'aside (brush aside)',
            labelJa: 'brush aside ＝（反対意見などを）軽くあしらう・脇へ追いやる',
            politenessLevel: '句動詞：brush aside',
            whyWrongOrRight: 'スキルを磨く場合は brush up on です。',
          },
        ],
        correctOptionId: 'a',
        explanation: {
          headline: 'brush up on [知識・語学] ＝「ブラシをかけてピカピカに復習する」！',
          coreRule: '日本語でも「ブラッシュアップする」と言いますが、英語では対象の前に接触の「on」を添えて brush up on ~ の形で使います。',
          literalOrder: 'マドリードへ引っ越す前に (Before moving to Madrid,) → 私は磨き直す必要があります (I need to brush up on) → スペイン語会話のスキルを (my Spanish conversation skills)',
          nuanceNote: '準1級のリスニングPart 1（日常・キャンパス会話）でも非常によく出る表現です！',
          grammarBlocks: [
            { role: 'M', label: '時 (〜の前に)', english: 'Before moving to Madrid,', japanese: 'マドリードへ移る前に、' },
            { role: 'S', label: '誰が (主語)', english: 'I', japanese: '私は' },
            { role: 'V', label: '磨き直す必要がある', english: 'need to brush up on', japanese: '〜を復習する必要がある' },
            { role: 'O', label: '何を (スキル)', english: 'my Spanish conversation skills.', japanese: 'スペイン語会話力を' },
          ],
        },
      },
      {
        id: 'ep1-q8',
        unitId: 'eiken-pre1',
        type: 'word-order',
        promptJa: '【準1級・語順整序】「これほど息をのむほど美しい景色を、私はこれまで一度も見たことがない」を並べよう',
        subPrompt: '否定語 Never が文頭に出ると、後ろは疑問文と同じ「have I seen」の倒置語順になります！',
        englishAudioText: 'Never have I seen such a breathtaking view.',
        phoneticGuide: '/ˈnevər hæv aɪ siːn sʌtʃ ə ˈbreθteɪkɪŋ vjuː/',
        katakanaRhythm: 'ネヴァー ハヴ アイ シーン サッチ ア ブレステイキング ヴュー',
        correctTokens: ['Never', 'have I', 'seen', 'such a', 'breathtaking view.'],
        distractorTokens: ['I have', 'so'],
        explanation: {
          headline: '否定語（Never / Little / Seldom）が文頭に飛び出したら「疑問文の語順（倒置）」！',
          coreRule: '「一度も〜ない (Never)」を強くアピールするために文頭へ出すと、英語のリズム上、後ろが「have I seen（助動詞＋主語＋動詞）」と疑問文の順番にひっくり返ります。',
          literalOrder: 'ただの一度も〜ない (Never) → 私がこれまでに見たことは (have I seen) → このような息をのむ絶景を (such a breathtaking view)',
          nuanceNote: 'such + a + 形容詞 + 名詞（such a breathtaking view）の語順も準1級の重要ポイントです。',
          grammarBlocks: [
            { role: 'M', label: '強調の否定語', english: 'Never', japanese: 'これまで一度も〜ない' },
            { role: 'V', label: '倒置 (助動詞＋主語)', english: 'have I seen', japanese: '私は見たことが（ない）' },
            { role: 'O', label: '何を (such a ~)', english: 'such a breathtaking view.', japanese: 'これほど息をのむような絶景を' },
          ],
        },
      },
      {
        id: 'ep1-q9',
        unitId: 'eiken-pre1',
        type: 'word-order',
        promptJa: '【準1級・語順整序】「彼女のタイムリーな助言がなければ、そのプロジェクトは失敗していただろう」を並べよう',
        subPrompt: 'If it had not been for ~ の If が省略されて「Had it not been for ~」と倒置された形です',
        englishAudioText: 'Had it not been for her timely advice, the project would have failed.',
        phoneticGuide: '/hæd ɪt nɑːt bɪn fɔːr hɜːr ˈtaɪmli ədˈvaɪs/',
        katakanaRhythm: 'ハッド イット ノット ビーン フォー ハー タイムリー アドヴァイス',
        correctTokens: ['Had it', 'not been for', 'her timely advice,', 'the project', 'would have failed.'],
        distractorTokens: ['If had', 'will fail'],
        explanation: {
          headline: 'Had it not been for A ＝「（あの時）もしAがなかったら」！',
          coreRule: '本来の "If it had not been for A" から If を省略すると、had が前に出て "Had it not been for A" になります。準1級・1級の読解と文法で最も美しい倒置表現です。',
          literalOrder: 'もしあの時〜がなかったら (Had it not been for) → 彼女の的確な助言が (her timely advice,) → プロジェクトは失敗していただろう (the project would have failed)',
          nuanceNote: '2語で言い換えると "Without her timely advice," または "But for her timely advice," になります。',
          grammarBlocks: [
            { role: 'M', label: '仮定法倒置 (もし〜がなければ)', english: 'Had it not been for', japanese: 'もしあの時〜がなかったら' },
            { role: 'O', label: '何が', english: 'her timely advice,', japanese: '彼女のタイムリーな助言が、' },
            { role: 'S', label: '主語', english: 'the project', japanese: 'そのプロジェクトは' },
            { role: 'V', label: '結果 (would have p.p.)', english: 'would have failed.', japanese: '失敗していただろう' },
          ],
        },
      },
      {
        id: 'ep1-q10',
        unitId: 'eiken-pre1',
        type: 'listening-tiles',
        promptJa: '【準1級・リスニング】音声を聞いて、聞こえた通りの語順に並べよう',
        subPrompt: '「私たちは計画を修正せざるを得なかった」',
        englishAudioText: 'We had no choice but to modify our plan.',
        phoneticGuide: '/wiː hæd noʊ tʃɔɪs bʌt tə ˈmɑːdɪfaɪ ˈaʊər plæn/',
        katakanaRhythm: 'ウィ ハッド ノウ チョイス バット トゥ モディファイ アワ プラン',
        correctTokens: ['We', 'had no choice', 'but to', 'modify', 'our plan.'],
        distractorTokens: ['modifying', 'except'],
        explanation: {
          headline: 'have no choice but to V ＝「Vする以外に選択肢がない（〜せざるを得ない）」！',
          coreRule: 'この but は「〜を除いて (except)」という意味。「計画を修正すること (to modify) を除いて選択肢がゼロだった」＝「修正せざるを得なかった」となります。',
          literalOrder: '私たちは選択肢がありませんでした (We had no choice) → 〜することを除いては (but to) → 計画を修正する (modify our plan)',
          nuanceNote: 'cannot help -ing（〜せずにはいられない）との書き換えも頻出です！',
          grammarBlocks: [
            { role: 'S', label: '誰が (主語)', english: 'We', japanese: '私たちは' },
            { role: 'V', label: '選択肢がなかった', english: 'had no choice', japanese: '選ぶ余地がなかった' },
            { role: 'M', label: '〜する以外に', english: 'but to modify', japanese: '修正するほかには' },
            { role: 'O', label: '何を (目的語)', english: 'our plan.', japanese: '私たちの計画を' },
          ],
        },
      },
    ],
  },

  // ==========================================
  // 6. 英検1級 (Grade 1) - 全10問
  // ==========================================
  {
    id: 'eiken-1',
    gradeLabel: '英検1級',
    shortBadge: '1級',
    cefrLevel: 'CEFR C1 · 大学上級・国際プロフェッショナルレベル',
    levelDescription: '国際誌（The Economist / Time）・学術論文・高度な討論で使われる最高峰の語彙・句動詞・修辞構文レベル',
    targetSummary: '1級合格の鍵を握る「超上級語彙（exacerbate / ubiquitous / meticulous）」「句動詞」「高度倒置」を語源で完全攻略（全10問）',
    accentColor: 'amber',
    xpRewardPerQuestion: 30,
    examTips: {
      keyStrategy: '1級単語も丸暗記は不要！ラテン語源（ex- / omni- / circum- / bene-）のパーツ分解で意味が透けて見える！',
      frequentGrammar: '[仮定法現在・要求提案 recommend that S (should) be ~] / [So + 形容詞 + be動詞 + S + that 倒置]',
      exampleComparison: '平叙文：The demand for semiconductors was so high that factories operated 24 hours a day.\n1級倒置：So high was the demand for semiconductors that factories operated 24 hours a day.',
      commonTrap: 'The committee recommended that the policy is revised immediately.',
      naturalFix: 'The committee recommended that the policy be revised immediately.',
    },
    parts: [
      {
        id: 'e1-p1',
        partNumber: 1,
        title: 'Part 1：1級・最高峰アカデミック語彙（4問）',
        subtitle: 'exacerbate / ubiquitous / meticulous / ephemeral など1級象徴語彙',
        questionIds: ['e1-q1', 'e1-q2', 'e1-q3', 'e1-q4'],
      },
      {
        id: 'e1-p2',
        partNumber: 2,
        title: 'Part 2：1級・プロフェッショナル句動詞＆語法（3問）',
        subtitle: 'clamp down on / boil down to / 要求・提案の仮定法現在',
        questionIds: ['e1-q5', 'e1-q6', 'e1-q7'],
      },
      {
        id: 'e1-p3',
        partNumber: 3,
        title: 'Part 3：1級・修辞倒置＆高度リスニング（3問）',
        subtitle: 'So + 形容詞の文頭倒置・It goes without saying・1級音声',
        questionIds: ['e1-q8', 'e1-q9', 'e1-q10'],
      },
    ],
    questions: [
      {
        id: 'e1-q1',
        unitId: 'eiken-1',
        type: 'core-image',
        promptJa: '【1級・最頻出語彙】Rising energy prices have further ( ___ ) the economic crisis in the region.',
        subPrompt: '「エネルギー価格の高騰が、その地域の経済危機をさらに『悪化させた（激化させた）』」',
        englishAudioText: 'Rising energy prices have further exacerbated the economic crisis in the region.',
        phoneticGuide: '/hæv ˈfɜːrðər ɪɡˈzæsərbeɪtɪd ði ˌiːkəˈnɑːmɪk ˈkraɪsɪs/',
        katakanaRhythm: 'ハヴ ファーザー イグザサベイティッド ジ エコノミック クライシス',
        options: [
          {
            id: 'a',
            textEn: 'exacerbated (問題・危機・症状をさらに悪化させた)',
            labelJa: 'ex-（徹底的に）＋ acerb（酸っぱい・刺すように苦い）＝ 事態をさらに深刻化させる（正解）',
            politenessLevel: '1級象徴動詞：exacerbate',
            whyWrongOrRight: '悪い状態にある問題や対立、病状などを「さらにひどくする・悪化させる (= aggravate / worsen)」という意味の英検1級代名詞ともいえる動詞です。',
          },
          {
            id: 'b',
            textEn: 'mitigated (被害や苦痛を緩和した・軽減した)',
            labelJa: 'mitigate ＝ 厳しさや被害を和らげる（alleviate と同義で正反対）',
            politenessLevel: '対義語：mitigate（緩和する）',
            whyWrongOrRight: 'エネルギー価格の高騰が危機をどうしたかという文脈なので、悪化させた exacerbated が正解です。',
          },
          {
            id: 'c',
            textEn: 'placated (怒っている人をなだめた)',
            labelJa: 'placate ＝ 譲歩などをして相手の怒りを静める (= appease)',
            politenessLevel: '動詞：placate',
            whyWrongOrRight: '経済危機を目的語にして「さらに〜した」とは言えません。',
          },
        ],
        correctOptionId: 'a',
        explanation: {
          headline: '1級の2大巨頭！exacerbate（悪化させる）⇔ mitigate（緩和する）',
          coreRule: '語源の acerb は「酢 (acid) のようにツンと鋭く苦い」という意味。傷口に酸を塗るように「事態をさらに悪化させる」のが exacerbate です。',
          literalOrder: '上昇するエネルギー価格は (Rising energy prices) → さらに悪化させました (have further exacerbated) → その地域の経済危機を (the economic crisis in the region)',
          nuanceNote: '1級英作文（エッセイ）でも「環境問題を悪化させる (exacerbate environmental problems)」「被害を軽減する (mitigate the damage)」は大活躍します！',
          grammarBlocks: [
            { role: 'S', label: '何が (主語)', english: 'Rising energy prices', japanese: 'エネルギー価格の高騰が' },
            { role: 'V', label: 'さらに悪化させた', english: 'have further exacerbated', japanese: 'さらに深刻化させた' },
            { role: 'O', label: '何を (目的語)', english: 'the economic crisis', japanese: '経済危機を' },
            { role: 'M', label: 'どこで', english: 'in the region.', japanese: 'その地域における' },
          ],
        },
      },
      {
        id: 'e1-q2',
        unitId: 'eiken-1',
        type: 'core-image',
        promptJa: '【1級・語彙】Smartphones have become so ( ___ ) that it is rare to see someone without one today.',
        subPrompt: '「スマートフォンはあまりにも『至る所に存在する（遍在する）』ようになったため、今日持っていない人を見るのは稀だ」',
        englishAudioText: 'Smartphones have become so ubiquitous that it is rare to see someone without one today.',
        phoneticGuide: '/ˈsmɑːrtfoʊnz hæv bɪˈkʌm soʊ juːˈbɪkwɪtəs/',
        katakanaRhythm: 'スマートフォунズ ハヴ ビカム ソウ ユビキタス',
        options: [
          {
            id: 'a',
            textEn: 'ubiquitous (至る所に存在する・どこにでも見られる ＝ omnipresent)',
            labelJa: 'ラテン語 ubique（どこにでも）→ 空気のようにどこにでもある（正解）',
            politenessLevel: '1級頻出形容詞：ubiquitous',
            whyWrongOrRight: '「同時にあらゆる場所で見かけるほど普及している」という意味の形容詞で、テクノロジーや文化の普及を語る際の必須語です。',
          },
          {
            id: 'b',
            textEn: 'clandestine (秘密の・極秘に行われる)',
            labelJa: 'clandestine meeting（極秘会合）のように人目を忍んで行われる様子',
            politenessLevel: '形容詞：clandestine',
            whyWrongOrRight: '誰もが持っているという後半の文脈と合いません。',
          },
          {
            id: 'c',
            textEn: 'sporadic (散発的な・たまにあちこちで起こる)',
            labelJa: '継続的ではなく「ポツポツと散発的に起こる」',
            politenessLevel: '形容詞：sporadic',
            whyWrongOrRight: '持っていない人が稀だという文脈と逆になります。',
          },
        ],
        correctOptionId: 'a',
        explanation: {
          headline: 'ubiquitous ＝ omnipresent ＝「どこを見渡してもそこに存在する」！',
          coreRule: '日本語でもIT用語で「ユビキタス社会（いつでもどこでもネットにつながる社会）」と言いますが、英語では「どこにでも当たり前に普及している」という形容詞として使われます。',
          literalOrder: 'スマートフォンはあまりに遍在するようになったので (Smartphones have become so ubiquitous) → 今日持っていない人を見るのは稀です (that it is rare to see someone without one today)',
          nuanceNote: '対義語は scarce（乏しい・珍しい）や rare です。',
          grammarBlocks: [
            { role: 'S', label: '何が (主語)', english: 'Smartphones', japanese: 'スマートフォンは' },
            { role: 'V', label: '〜になった', english: 'have become', japanese: '〜の状態になった' },
            { role: 'C', label: 'どんな状態 (so ~)', english: 'so ubiquitous', japanese: 'あまりにも至る所に存在する状態' },
            { role: 'M', label: '結果 (that節)', english: 'that it is rare to see someone without one today.', japanese: '今日持たない人を見るのが稀なほど' },
          ],
        },
      },
      {
        id: 'e1-q3',
        unitId: 'eiken-1',
        type: 'core-image',
        promptJa: '【1級・語彙】Restoring the ancient fresco required ( ___ ) attention to every tiny detail.',
        subPrompt: '「その古代のフレスコ画の修復には、あらゆる細部への『細心の（極めて綿密な）』注意が必要だった」',
        englishAudioText: 'Restoring the ancient fresco required meticulous attention to every tiny detail.',
        phoneticGuide: '/rɪˈstɔːrɪŋ ði ˈeɪnʃənt ˈfreskoʊ rɪˈkwaɪərd məˈtɪkjələs əˈtenʃən/',
        katakanaRhythm: 'リストアリング ジ エインシェント フレスコ リクワイアード メティキュラス アテンション',
        options: [
          {
            id: 'a',
            textEn: 'meticulous (細部まで極めて綿密な・細心の・几帳面な)',
            labelJa: 'ミスを恐れるほど隅々まで気を配る → 綿密な・細心の（正解）',
            politenessLevel: '1級頻出形容詞：meticulous',
            whyWrongOrRight: '芸術品の修復や科学研究、帳簿のチェックなどで「小さな細部 (every tiny detail) まで一切の妥協なく綿密に行う」ときに meticulous を使います。',
          },
          {
            id: 'b',
            textEn: 'nonchalant (無頓着な・さりげなく平然とした)',
            labelJa: '熱くならず (non-chalant) ケロッとして気にかけない様子',
            politenessLevel: '対義語：nonchalant',
            whyWrongOrRight: '細部への注意という文脈と正反対になります。',
          },
          {
            id: 'c',
            textEn: 'redundant (余剰の・不要に重複した)',
            labelJa: '波が押し寄せるように「余分で重複している・人員整理された」',
            politenessLevel: '形容詞：redundant',
            whyWrongOrRight: '修復作業に必要な注意の性質には合いません。',
          },
        ],
        correctOptionId: 'a',
        explanation: {
          headline: 'meticulous research / meticulous attention ＝「ミリ単位の狂いもない綿密さ」！',
          coreRule: '類義語の scrupulous（良心的で綿密な）や painstaking（骨の折れるほど入念な）と並んで、1級長文の科学者や職人の描写で繰り返し登場します。',
          literalOrder: '古代フレスコ画を修復することは (Restoring the ancient fresco) → 必要としました (required) → 細心の注意を (meticulous attention) → あらゆる微細な点への (to every tiny detail)',
          nuanceNote: '動名詞 "Restoring the ancient fresco" が文全体の主語 (S) になっています。',
          grammarBlocks: [
            { role: 'S', label: '何が (動名詞主語)', english: 'Restoring the ancient fresco', japanese: '古代フレスコ画を修復することは' },
            { role: 'V', label: '必要とした', english: 'required', japanese: '必要とした' },
            { role: 'O', label: '何を (目的語)', english: 'meticulous attention', japanese: '極めて綿密な（細心の）注意を' },
            { role: 'M', label: '何に対する', english: 'to every tiny detail.', japanese: 'あらゆる微細な箇所に対する' },
          ],
        },
      },
      {
        id: 'e1-q4',
        unitId: 'eiken-1',
        type: 'core-image',
        promptJa: '【1級・語彙】Internet trends are often ( ___ ); what is wildly popular today may be forgotten next month.',
        subPrompt: '「ネットの流行はしばしば『つかの間の（短命な）』ものだ。今日大人気でも来月には忘れられるかもしれない」',
        englishAudioText: 'Internet trends are often ephemeral; what is wildly popular today may be forgotten next month.',
        phoneticGuide: '/ˈɪntərnet trendz ɑːr ˈɔːfən ɪˈfemərəl/',
        katakanaRhythm: 'インターネット トレンズ アー オーフン イフェメラル',
        options: [
          {
            id: 'a',
            textEn: 'ephemeral (つかの間の・短命な・儚い ＝ fleeting / transient)',
            labelJa: 'ギリシャ語 ephemeros（1日だけの・カゲロウのような）→ 儚い・短命な（正解）',
            politenessLevel: '1級重要形容詞：ephemeral',
            whyWrongOrRight: '後半に「今日大人気でも来月には忘れられる」とあるため、「長続きしない・つかの間の (short-lived / fleeting)」を意味する ephemeral がぴったりです。',
          },
          {
            id: 'b',
            textEn: 'perpetual (永続的な・絶え間ない)',
            labelJa: 'per-（最後までずっと）向かい続ける → 永久の（正反対）',
            politenessLevel: '対義語：perpetual / permanent',
            whyWrongOrRight: 'すぐ忘れられるという後半の説明と矛盾します。',
          },
          {
            id: 'c',
            textEn: 'lucrative (利益の上がる・もうかる)',
            labelJa: 'lucrative business（大もうけできるビジネス）',
            politenessLevel: '形容詞：lucrative',
            whyWrongOrRight: '時間の短さ・儚さの対比にはなりません。',
          },
        ],
        correctOptionId: 'a',
        explanation: {
          headline: 'セミコロン（;）の後ろは「前の文の言い換え解説」！',
          coreRule: '英検1級の大問1では、セミコロン（;）やコロン（:）の後ろに空欄のヒント（今日人気でも来月忘れられる ＝ 短命な ephemeral）が必ず隠されています。',
          literalOrder: 'ネットの流行はしばしば儚いものです (Internet trends are often ephemeral;) → 今日大人気なものが (what is wildly popular today) → 来月には忘れられるかもしれません (may be forgotten next month)',
          nuanceNote: '同義語：fleeting（疾走するように過ぎ去る）、transient（一時通過するだけの）。',
          grammarBlocks: [
            { role: 'S', label: '何が (主語)', english: 'Internet trends', japanese: 'インターネットの流行は' },
            { role: 'V', label: '＝ (be動詞)', english: 'are often', japanese: 'しばしば〜である' },
            { role: 'C', label: 'どんな状態', english: 'ephemeral;', japanese: 'つかの間の（短命な）ものだ' },
            { role: 'M', label: '具体説明', english: 'what is wildly popular today may be forgotten next month.', japanese: '今日の大人気も来月には忘れられうる' },
          ],
        },
      },
      {
        id: 'e1-q5',
        unitId: 'eiken-1',
        type: 'core-image',
        promptJa: '【1級・句動詞】The authorities have vowed to clamp ( ___ ) on tax evasion and financial fraud.',
        subPrompt: '「当局は脱税と金融詐欺を厳しく『取り締まる（弾圧する）』ことを誓った」',
        englishAudioText: 'The authorities have vowed to clamp down on tax evasion and financial fraud.',
        phoneticGuide: '/ði əˈθɔːrətiz hæv vaʊd tə klæmp daʊn ɑːn tæks ɪˈveɪʒən/',
        katakanaRhythm: 'ジ オーソリティーズ ハヴ ヴァウド トゥ クランプ ダウン オン タックス イヴェイジョン',
        options: [
          {
            id: 'a',
            textEn: 'down (clamp down on ~ ＝ 違法行為などを厳しく取り締まる)',
            labelJa: '万力（clamp）で上から下へ（down）ギュッと押さえつける（正解）',
            politenessLevel: '1級最頻出句動詞：clamp down on',
            whyWrongOrRight: 'clamp は工具の「万力・留め具」。違法行為の上に (on) 上から下へ (down) ガチッと圧力をかけて押さえ込むので「厳しく取り締まる (= crack down on)」になります。',
          },
          {
            id: 'b',
            textEn: 'up (clamp up ＝ 貝のように口を閉ざす)',
            labelJa: 'clam up（黙り込む）と似た表現',
            politenessLevel: '要注意',
            whyWrongOrRight: '後ろに on + 違法行為が続くときは clamp down on（または crack down on）です。',
          },
          {
            id: 'c',
            textEn: 'out (clamp out)',
            labelJa: '英語の句動詞として不自然',
            politenessLevel: '× 不適切',
            whyWrongOrRight: '取り締まりの「上から押さえつける」イメージは down です。',
          },
        ],
        correctOptionId: 'a',
        explanation: {
          headline: 'clamp down on ~ ＝ crack down on ~ ＝「上から圧力をかけて厳しく取り締まる」！',
          coreRule: 'down のコアイメージには「動きを封じて押さえつける」という力があります（put down a rebellion ＝ 反乱を鎮圧する）。',
          literalOrder: '当局は誓いました (The authorities have vowed) → 厳しく取り締まることを (to clamp down on) → 脱税と金融詐欺を (tax evasion and financial fraud)',
          nuanceNote: 'tax evasion（脱税：違法）と tax avoidance（節税・租税回避：合法）の違いもニュース英語で重要です。',
          grammarBlocks: [
            { role: 'S', label: '誰が (主語)', english: 'The authorities', japanese: '当局は' },
            { role: 'V', label: '誓った＋取り締まる', english: 'have vowed to clamp down on', japanese: '〜を厳しく取り締まると誓った' },
            { role: 'O', label: '何を (対象)', english: 'tax evasion and financial fraud.', japanese: '脱税および金融詐欺を' },
          ],
        },
      },
      {
        id: 'e1-q6',
        unitId: 'eiken-1',
        type: 'core-image',
        promptJa: '【1級・句動詞】The dispute between the two departments ultimately boils ( ___ ) to how the budget should be allocated.',
        subPrompt: '「2つの部署間の対立は、突き詰めると予算をどう配分すべきかという問題に『帰着する（要約される）』」',
        englishAudioText: 'The dispute between the two departments ultimately boils down to how the budget should be allocated.',
        phoneticGuide: '/ˈʌltɪmətli bɔɪlz daʊn tə haʊ ðə ˈbʌdʒɪt ʃʊd bi ˈæləkeɪtɪd/',
        katakanaRhythm: 'アルティメットリー ボイルズ ダウン トゥ ハウ ザ バジェット シュッド ビー アロケイティッド',
        options: [
          {
            id: 'a',
            textEn: 'down (boil down to ~ ＝ 煮詰めていくと〜に行き着く・帰着する)',
            labelJa: 'スープをグツグツ煮詰めて（boil down）最後に残るエッセンス（to）（正解）',
            politenessLevel: '1級必須句動詞：boil down to',
            whyWrongOrRight: '鍋の水分を飛ばして煮詰めていくと (boil down)、最後に本当に大事な核心だけが残る (to) という料理の比喩から「結局のところ〜に帰着する・要するに〜だ」となります。',
          },
          {
            id: 'b',
            textEn: 'over (boil over ＝ 吹きこぼれる・感情が爆発する)',
            labelJa: '鍋から外へ吹きこぼれる → 怒りや紛争が爆発する',
            politenessLevel: '句動詞：boil over',
            whyWrongOrRight: '後ろに to how...（どのように配分するかという点に）とあるため boils down to が正解です。',
          },
          {
            id: 'c',
            textEn: 'up (boil up)',
            labelJa: 'boil down to のセットとして使われない',
            politenessLevel: '× 不適切',
            whyWrongOrRight: '「煮詰めて量が減り、核心に至る」ので down を使います。',
          },
        ],
        correctOptionId: 'a',
        explanation: {
          headline: 'boil down to A ＝「余分な水分を煮詰めていくと、核心Aに行き着く」！',
          coreRule: '日本語の「議論を煮詰める（本来は結論が出るまで凝縮させる意味）」とまったく同じ料理の発想です！',
          literalOrder: '2部署間の対立は (The dispute between the two departments) → 最終的に帰着します (ultimately boils down to) → 予算をどう配分すべきかという点に (how the budget should be allocated)',
          nuanceNote: 'allocate（予算や資源を割り当てる・配分する）も1級・ビジネス英語の必須動詞です。',
          grammarBlocks: [
            { role: 'S', label: '何が (主語)', english: 'The dispute between the two departments', japanese: '2つの部署間の対立は' },
            { role: 'V', label: '結局〜に帰着する', english: 'ultimately boils down to', japanese: '突き詰めると〜に行き着く' },
            { role: 'O', label: '何に (核心)', english: 'how the budget should be allocated.', japanese: '予算をどう配分すべきかという点に' },
          ],
        },
      },
      {
        id: 'e1-q7',
        unitId: 'eiken-1',
        type: 'core-image',
        promptJa: '【1級・仮定法現在】The independent panel recommended that the safety protocol ( ___ ) revised immediately.',
        subPrompt: '「独立調査委員会は、安全規定を直ちに改定するよう勧告した」（recommend that S + [ ? ]）',
        englishAudioText: 'The independent panel recommended that the safety protocol be revised immediately.',
        phoneticGuide: '/ˌrekəˈmendɪd ðæt ðə ˈseɪfti ˈproʊtəkɔːl biː rɪˈvaɪzd ɪˈmiːdiətli/',
        katakanaRhythm: 'レコメンディッド ザット ザ セイフティ プロトコル ビー リヴァイズド イミーディエイトリー',
        options: [
          {
            id: 'a',
            textEn: 'be (that the safety protocol be revised)',
            labelJa: '提案・要求動詞（recommend / insist / demand）の that節内は (should) ＋ 原形 be（正解）',
            politenessLevel: '高度文法：要求・提案の仮定法現在',
            whyWrongOrRight: 'recommend（勧告する）の内容は「これから実現すべき理想」なので、that節の中は should + 原形、または should を省略した「動詞の原形 (be)」を使います。',
          },
          {
            id: 'b',
            textEn: 'was (was revised)',
            labelJa: '時制の一致で過去形にしてしまう一番多いひっかけ！',
            politenessLevel: '× 定番のひっかけ',
            whyWrongOrRight: 'メインの動詞が過去形 recommended でも、提案の中身は「まだ起きていない未来の課題」なので原形 be を使います。',
          },
          {
            id: 'c',
            textEn: 'has been (has been revised)',
            labelJa: 'すでに改定された事実の報告になってしまう',
            politenessLevel: '× 意味が変わる',
            whyWrongOrRight: 'これから改定するよう勧告しているため原形 be です。',
          },
        ],
        correctOptionId: 'a',
        explanation: {
          headline: '提案・要求・不可欠（recommend / demand / imperative）の that節は「(should) ＋ 原形」！',
          coreRule: 'なぜ is や was ではなく原形 be なのか？それは「現実に起きた事実」ではなく「こうあるべきだ（should be）」という頭の中の理念を表しているからです。',
          literalOrder: '独立委員会は勧告しました (The independent panel recommended) → 安全規定が直ちに改定されるべきだと (that the safety protocol be revised immediately)',
          nuanceNote: 'It is imperative / essential / vital that S (should) + 原形 の形でも頻出です！',
          grammarBlocks: [
            { role: 'S', label: '誰が (主語)', english: 'The independent panel', japanese: '独立調査委員会は' },
            { role: 'V', label: '勧告した', english: 'recommended', japanese: '勧告（提言）した' },
            { role: 'O', label: '何を (that節)', english: 'that the safety protocol', japanese: '安全規定が' },
            { role: 'V', label: '仮定法現在 (原形)', english: 'be revised immediately.', japanese: '直ちに改定されるよう' },
          ],
        },
      },
      {
        id: 'e1-q8',
        unitId: 'eiken-1',
        type: 'word-order',
        promptJa: '【1級・語順整序】「その嵐はあまりにも激しかったため、すべてのフェリー便が欠航となった」を並べよう',
        subPrompt: '「So ＋ 形容詞 (So fierce)」を文頭に出して強調する1級の倒置構文です！',
        englishAudioText: 'So fierce was the storm that all ferry services were canceled.',
        phoneticGuide: '/soʊ fɪrs wʌz ðə stɔːrm ðæt ɔːl ˈferi ˈsɜːrvɪsɪz wɜːr ˈkænsəld/',
        katakanaRhythm: 'ソウ フィアス ワズ ザ ストーム ザット オール フェリー サーヴィシーズ ワー キャンセールド',
        correctTokens: ['So fierce', 'was', 'the storm', 'that', 'all ferry services were canceled.'],
        distractorTokens: ['the storm was', 'such'],
        explanation: {
          headline: 'So ＋ 形容詞 ＋ be動詞 ＋ 主語 ＋ that ... ＝「あまりにも〜だったので…だ」！',
          coreRule: '元の文 "The storm was so fierce that..." の "So fierce（あまりにも激しかった）" を文頭に出して強調したため、後ろが「was (V) + the storm (S)」と倒置されています。',
          literalOrder: 'あまりにも激しかったのです (So fierce was) → その嵐は (the storm) → そのためすべてのフェリー便が欠航になりました (that all ferry services were canceled)',
          nuanceNote: '1級のエッセイやスピーチで1文入れるだけで、圧倒的な表現力をアピールできる修辞構文です。',
          grammarBlocks: [
            { role: 'C', label: '強調 (So + 形容詞)', english: 'So fierce', japanese: 'あまりにも激しかった' },
            { role: 'V', label: '倒置 (V + S)', english: 'was the storm', japanese: 'その嵐は、' },
            { role: 'M', label: '結果 (that節)', english: 'that all ferry services were canceled.', japanese: '全フェリー便が欠航になるほど' },
          ],
        },
      },
      {
        id: 'e1-q9',
        unitId: 'eiken-1',
        type: 'word-order',
        promptJa: '【1級・語順整序】「言論の自由が民主主義の礎（いしずえ）であることは言うまでもない」を並べよう',
        subPrompt: 'It goes without saying that ~（〜は言うまでもない）と cornerstone（礎・土台）を使います',
        englishAudioText: 'It goes without saying that freedom of speech is a cornerstone of democracy.',
        phoneticGuide: '/ɪt ɡoʊz wɪˈðaʊt ˈseɪɪŋ ðæt ˈfriːdəm əv spiːtʃ ɪz ə ˈkɔːrnərstoʊn əv dɪˈmɑːkrəsi/',
        katakanaRhythm: 'イット ゴーズ ウィズアウト セイイング ザット フリーダム オブ スピーチ イズ ア コーナーストーン オブ デモクラシー',
        correctTokens: [
          'It goes',
          'without saying',
          'that',
          'freedom of speech',
          'is a cornerstone of democracy.',
        ],
        distractorTokens: ['to say', 'without say'],
        explanation: {
          headline: 'It goes without saying that ~ ＝「わざわざ言葉にしなくても当然通じる（言うまでもない）」！',
          coreRule: 'without saying（言うことなしに）話が進む (It goes) という意味から「〜は言うまでもない (= Needless to say,)」となります。cornerstone（建物の隅を支える礎石）も1級ライティングの定番語です。',
          literalOrder: '言うまでもありません (It goes without saying) → ということは (that) → 言論の自由が (freedom of speech) → 民主主義の礎である (is a cornerstone of democracy)',
          nuanceNote: '1級二次面接（スピーチ）の導入や結論でも非常に使いやすい格式高い表現です。',
          grammarBlocks: [
            { role: 'S', label: '言うまでもない', english: 'It goes without saying', japanese: '〜は言うまでもない' },
            { role: 'M', label: '接続詞', english: 'that', japanese: '〜ということは' },
            { role: 'S', label: 'that節の主語', english: 'freedom of speech', japanese: '言論の自由が' },
            { role: 'C', label: '民主主義の礎', english: 'is a cornerstone of democracy.', japanese: '民主主義の礎である' },
          ],
        },
      },
      {
        id: 'e1-q10',
        unitId: 'eiken-1',
        type: 'listening-tiles',
        promptJa: '【1級・リスニング】音声を聞いて、聞こえた通りの語順に並べよう',
        subPrompt: '「画期的な進歩にもかかわらず、倫理的な懸念が依然として残っている」',
        englishAudioText: 'Despite the breakthrough, ethical concerns still remain.',
        phoneticGuide: '/dɪˈspaɪt ðə ˈbreɪkθruː ˈeθɪkəl kənˈsɜːrnz stɪl rɪˈmeɪn/',
        katakanaRhythm: 'ディスパイト ザ ブレイクスルー エシカル コンサーンズ スティル リメイン',
        correctTokens: ['Despite', 'the breakthrough,', 'ethical', 'concerns', 'still remain.'],
        distractorTokens: ['Although', 'Despite of'],
        explanation: {
          headline: 'Despite ＋ 名詞（〜にもかかわらず）！※ Despite of とは絶対に言わない！',
          coreRule: 'in spite of は of がつきますが、despite は1語の前置詞なので of はつきません。また、後ろに「主語＋動詞」を続けるときは接続詞 Although を使います。',
          literalOrder: '画期的な躍進にもかかわらず (Despite the breakthrough,) → 倫理的な懸念が (ethical concerns) → 今なお残っています (still remain)',
          nuanceNote: 'breakthrough（壁を突き破る画期的な進歩・発見）と ethical concerns（倫理的な懸念）は1級の科学・医療系リスニングで超頻出です。',
          grammarBlocks: [
            { role: 'M', label: '譲歩 (Despite + 名詞)', english: 'Despite the breakthrough,', japanese: '画期的な進歩にもかかわらず、' },
            { role: 'S', label: '何が (主語)', english: 'ethical concerns', japanese: '倫理的な懸念が' },
            { role: 'V', label: 'どうしている', english: 'still remain.', japanese: '依然として残っている' },
          ],
        },
      },
    ],
  },
];

export const EIKEN_GRADES: EikenGradeCourse[] = [
  ...EIKEN_BASIC_GRADES,
  ...EIKEN_ADVANCED_GRADES,
].map((grade) => {
  const vocabPack = EIKEN_VOCAB_BY_GRADE[grade.id];
  if (!vocabPack) return grade;

  // Keep 3 high-frequency 4-choice vocabulary questions in Part 1 + 7 core exam questions (3 + 2 + 2) = 10 questions total per grade
  const selectedVocabQuestions = vocabPack.questions.slice(0, 3);
  const vocabPart = {
    ...vocabPack.part,
    partNumber: 1,
    title: vocabPack.part.title.replace(
      /（\d+問）/,
      `（${selectedVocabQuestions.length}問）`
    ),
    questionIds: selectedVocabQuestions.map((q) => q.id),
  };

  const selectedRemainingQuestions: typeof grade.questions = [];
  const renumberedExistingParts = grade.parts.map((part, idx) => {
    const partPool = grade.questions.filter((q) =>
      part.questionIds.includes(q.id)
    );
    let chosenForPart = partPool;
    if (idx === 0) {
      // Idioms & core usage: 3 questions
      chosenForPart = partPool.slice(0, 3);
    } else if (idx === 1) {
      // Grammar & contextual conversation: 2 questions
      chosenForPart = partPool.slice(0, 2);
    } else {
      // Word-order + Listening: 2 questions (1st word-order + final listening)
      chosenForPart =
        partPool.length >= 2
          ? [partPool[0], partPool[partPool.length - 1]]
          : partPool.slice(0, 2);
    }

    selectedRemainingQuestions.push(...chosenForPart);

    const cleanSuffix = (
      part.title.includes('：') ? part.title.split('：')[1] : part.title
    ).replace(/（\d+問）/, `（${chosenForPart.length}問）`);

    return {
      ...part,
      partNumber: idx + 2,
      title: `Part ${idx + 2}：${cleanSuffix}`,
      questionIds: chosenForPart.map((q) => q.id),
    };
  });

  const updatedQuestions = [
    ...selectedVocabQuestions,
    ...selectedRemainingQuestions,
  ].slice(0, 10);

  return {
    ...grade,
    targetSummary: grade.targetSummary.replace(
      /（全\d+問）/,
      `（単語問題入り・全${updatedQuestions.length}問）`
    ),
    parts: [vocabPart, ...renumberedExistingParts],
    questions: updatedQuestions,
  };
});

export function convertEikenGradeToSkillNode(
  grade: EikenGradeCourse,
  options?: { partId?: string; singleQuestionId?: string }
): SkillNode {
  const targetPart = options?.partId
    ? grade.parts.find((p) => p.id === options.partId)
    : undefined;

  let filteredQuestions = grade.questions;
  let title = `${grade.gradeLabel} 総合演習（全${grade.questions.length}問）`;
  let subtitle = grade.targetSummary;

  if (options?.singleQuestionId) {
    const idx = grade.questions.findIndex((q) => q.id === options.singleQuestionId);
    if (idx !== -1) {
      // Start from the selected question through the rest of the grade!
      filteredQuestions = [
        ...grade.questions.slice(idx),
        ...grade.questions.slice(0, idx),
      ];
      title = `${grade.gradeLabel} · 第${idx + 1}問からスタート`;
    }
  } else if (targetPart) {
    filteredQuestions = grade.questions.filter((q) =>
      targetPart.questionIds.includes(q.id)
    );
    title = `${grade.gradeLabel} · ${targetPart.title}`;
    subtitle = targetPart.subtitle;
  }

  return {
    id: options?.partId ? `${grade.id}-${options.partId}` : grade.id,
    unitNumber: EIKEN_GRADES.findIndex((g) => g.id === grade.id) + 1,
    title,
    subtitle,
    category: `${grade.gradeLabel} · ${grade.cefrLevel}`,
    estimatedMinutes: Math.max(2, Math.round(filteredQuestions.length * 0.8)),
    xpReward: filteredQuestions.length * grade.xpRewardPerQuestion,
    accentColor: grade.accentColor,
    offsetX: 0,
    coreConceptSummary: {
      keyTakeaway: grade.examTips.keyStrategy,
      jpVsEnComparison: grade.examTips.exampleComparison,
      visualFormula: grade.examTips.frequentGrammar,
      commonMistake: grade.examTips.commonTrap,
      naturalFix: grade.examTips.naturalFix,
    },
    questions: filteredQuestions,
  };
}
