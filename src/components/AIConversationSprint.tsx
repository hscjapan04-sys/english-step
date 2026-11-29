import React, { useState, useRef, useEffect } from 'react';
import {
  Mic,
  Square,
  Send,
  Volume2,
  VolumeX,
  Turtle,
  Sparkles,
  RotateCcw,
  Timer,
  MessageCircle,
  Trophy,
  Play,
  CheckCircle2,
  Loader2,
  Lightbulb,
  Eye,
  EyeOff,
} from 'lucide-react';
import { ASSETS } from '../data/curriculum';
import {
  speakEnglish,
  stopAllAudio,
  soundFX,
  unlockAudioPlayback,
  primeAudioFromBase64,
  preloadEnglishAudio,
} from '../utils/speech';

type ConversationTopicId =
  | 'daily'
  | 'food_cafe'
  | 'weekend_hobby'
  | 'school_work';

interface TopicConfig {
  id: ConversationTopicId;
  label: string;
  description: string;
  userStarterChips: string[];
  aiOpeners: Array<{
    aiReplyEn: string;
    aiReplyJa: string;
    suggestedRepliesEn: string[];
  }>;
}

const TOPICS: TopicConfig[] = [
  {
    id: 'daily',
    label: '日常あいさつ・雑談',
    description: "How's it going? や今日の出来事などネイティブ同士のリアル雑談",
    userStarterChips: [
      "Hey! How's it going?",
      "Yo, what're you up to right now?",
      "How's your day treating you?",
      'Nice weather today, huh?',
    ],
    aiOpeners: [
      {
        aiReplyEn: "Hey! Good to see you! How's your day treating you so far?",
        aiReplyJa: 'やっほー！今日ここまでどんな調子？',
        suggestedRepliesEn: [
          "Pretty chill so far! What about you?",
          "Doing awesome, can't complain!",
          'Honestly, kinda busy today!',
        ],
      },
      {
        aiReplyEn:
          "Yo, what's up! Taking a quick breather right now, or just chilling?",
        aiReplyJa: 'よっ、元気？今はちょっと一息ついてるとこ？それともまったり中？',
        suggestedRepliesEn: [
          'Just chilling at home right now!',
          'Taking a quick study break!',
          "Not much, how's your day going?",
        ],
      },
      {
        aiReplyEn:
          "Hey there! What've you been up to today—anything fun?",
        aiReplyJa: 'やっほー！今日は何してたの？なんか楽しいことあった？',
        suggestedRepliesEn: [
          'Hung out with my friends earlier!',
          'Pretty normal day, honestly!',
          'Not yet, maybe tonight! You?',
        ],
      },
      {
        aiReplyEn:
          'Hey! Quick question—are you more of a morning person or a night owl?',
        aiReplyJa: 'やあ！いきなりだけど、朝型タイプ？それとも完全に夜型？',
        suggestedRepliesEn: [
          '100% a night owl, haha!',
          "Actually, I'm an early bird!",
          'Kinda in between, honestly!',
        ],
      },
    ],
  },
  {
    id: 'food_cafe',
    label: '食べ物・カフェ',
    description: '今食べたいもの、行きつけカフェ、お気に入りグルメの話',
    userStarterChips: [
      "What're you craving right now?",
      'Grab anything good to eat today?',
      "What's your go-to café drink?",
      "Man, I'm starving right now!",
    ],
    aiOpeners: [
      {
        aiReplyEn:
          "Hey! Okay real talk—what're you lowkey craving right now?",
        aiReplyJa:
          'やっほー！ぶっちゃけ今、何食べたい気分？',
        suggestedRepliesEn: [
          "Honestly, I'm craving ramen!",
          'Something sweet like pancakes!',
          'Sushi sounds so good right now!',
        ],
      },
      {
        aiReplyEn:
          'Yo! Did you grab anything good to eat today, or not yet?',
        aiReplyJa:
          'よっ！今日なんかおいしいもの食べた？それともまだ？',
        suggestedRepliesEn: [
          'Had curry earlier—it hit the spot!',
          'Just grabbed a quick sandwich.',
          "Not yet, I'm starving! What about you?",
        ],
      },
      {
        aiReplyEn:
          "Hey! Whenever you hit up a café, what's your go-to drink order?",
        aiReplyJa:
          'やあ！カフェ入ったら、だいたいいつも何頼む派？',
        suggestedRepliesEn: [
          'Iced latte every single time!',
          'Usually hot tea or matcha!',
          'I love sweet caramel drinks!',
        ],
      },
      {
        aiReplyEn:
          "Hey! If we went out for dinner tonight, what kind of spot would you pick?",
        aiReplyJa:
          'やっほー！もし今夜ご飯行くとしたら、何系のお店にする？',
        suggestedRepliesEn: [
          "Let's go get yakiniku!",
          'Definitely a good ramen spot!',
          'Pizza or pasta sounds awesome!',
        ],
      },
    ],
  },
  {
    id: 'weekend_hobby',
    label: '趣味・週末・旅行',
    description: '週末の予定、ハマってる動画や音楽、行きたい場所トーク',
    userStarterChips: [
      'Got anything fun lined up this weekend?',
      'What do you do for fun?',
      'What kind of music are you into?',
      'Ever been to Japan before?',
    ],
    aiOpeners: [
      {
        aiReplyEn:
          'Hey! Got anything fun lined up for this weekend, or keeping it chill?',
        aiReplyJa:
          'やっほー！今週末なんか楽しそうな予定ある？それともゆっくりする感じ？',
        suggestedRepliesEn: [
          'Going shopping with my friends!',
          'Just planning to sleep in and chill!',
          'Nothing yet! Got any fun plans?',
        ],
      },
      {
        aiReplyEn:
          'Yo! What shows or YouTube channels have you been hooked on lately?',
        aiReplyJa:
          'よっ！最近ついつい見ちゃう番組とかYouTubeある？',
        suggestedRepliesEn: [
          'Been binge-watching anime lately!',
          'Mostly gaming and comedy videos!',
          'Watching a super good drama!',
        ],
      },
      {
        aiReplyEn:
          'Hey! When you get some free time, how do you usually like to chill?',
        aiReplyJa:
          'やあ！自由な時間できたときって、いつも何して過ごすのが好き？',
        suggestedRepliesEn: [
          'Listening to music in my room!',
          'Playing games or sports with friends!',
          'Watching movies with snacks! You?',
        ],
      },
      {
        aiReplyEn:
          'Hey! If you could hop on a plane tomorrow, where would you fly first?',
        aiReplyJa:
          'やっほー！もし明日ふらっと飛行機乗れるなら、真っ先にどこ行きたい？',
        suggestedRepliesEn: [
          'LA or New York for sure!',
          'Hawaii—I wanna chill on the beach!',
          'Hokkaido or Okinawa sounds amazing!',
        ],
      },
    ],
  },
  {
    id: 'school_work',
    label: '学校・英語・目標',
    description: '今週のスケジュール、英語や英検の目標、集中のコツ',
    userStarterChips: [
      "I'm grinding for my next Eiken test!",
      'How can I sound more natural in English?',
      "How's your week going so far?",
      'Where do you like to hang out?',
    ],
    aiOpeners: [
      {
        aiReplyEn:
          "Hey! Love that you're jumping in to chat! What got you hyped to practice English?",
        aiReplyJa:
          'やっほー！話しに来てくれて最高！英語しゃべりたいって思ったきっかけ何？',
        suggestedRepliesEn: [
          'Wanna travel abroad and make friends!',
          "Trying to pass my next Eiken test!",
          'Speaking English smoothly feels so cool!',
        ],
      },
      {
        aiReplyEn:
          "Yo! How's your week looking so far—super packed, or pretty chill?",
        aiReplyJa: 'よっ！今週どんな感じ？めっちゃ忙しい？それとも余裕ある？',
        suggestedRepliesEn: [
          'Kinda packed with school stuff!',
          'Pretty chill week, thankfully!',
          'Busy, but having fun! How about you?',
        ],
      },
      {
        aiReplyEn:
          "Hey! Quick one—do you focus better in dead silence, or with music on?",
        aiReplyJa:
          'やあ！集中するときって、完全無音派？それとも音楽かける派？',
        suggestedRepliesEn: [
          'Gotta have chill music playing!',
          'Dead silence works way better!',
          'Café background noise is the best!',
        ],
      },
      {
        aiReplyEn:
          'Hey! If you woke up 100% fluent in English tomorrow, what would you do first?',
        aiReplyJa:
          'やっほー！もし明日起きたら英語ペラペラになってたら、まず何したい？',
        suggestedRepliesEn: [
          'Watch movies with no subtitles!',
          'Take a solo trip to America!',
          'Talk to people all over the world!',
        ],
      },
    ],
  },
];

interface ChatMessage {
  id: string;
  role: 'user' | 'ai';
  textEn: string;
  textJa?: string;
  betterUserEn?: string;
  coachTipJa?: string;
}

export type SprintGradeRank = 'S' | 'A' | 'B' | 'C';

interface SprintGradeEvaluation {
  rank: SprintGradeRank;
  overallScore: number;
  rallyScore: number;
  expressionScore: number;
  nativeFlowScore: number;
  xpReward: number;
  headlineJa: string;
  feedbackJa: string;
  nextRankTipJa: string;
}

function evaluateSprintGrade(messages: ChatMessage[]): SprintGradeEvaluation {
  const userMsgs = messages.filter(
    (m) => m.role === 'user' && !m.textEn.includes('聞き取り中')
  );
  const turns = userMsgs.length;

  if (turns === 0) {
    return {
      rank: 'C',
      overallScore: 25,
      rallyScore: 20,
      expressionScore: 25,
      nativeFlowScore: 30,
      xpReward: 0,
      headlineJa: 'まずは1フレーズ声に出してみよう！',
      feedbackJa:
        '今回は発話が記録されませんでした。短くても "Hey! How\'s it going?" のひとことから気軽に話しかけてみましょう！',
      nextRankTipJa:
        '下の「返事アイデア」をタップするかそのまま読み上げるだけでも2〜3往復ですぐ B〜A ランクに上がれます！',
    };
  }

  const allWords = userMsgs.flatMap((m) =>
    m.textEn
      .toLowerCase()
      .replace(/[^a-z0-9'\s]/g, ' ')
      .split(/\s+/)
      .filter(Boolean)
  );
  const totalWords = allWords.length;
  const uniqueWords = new Set(allWords).size;
  const avgWords = totalWords / turns;

  // 1. Rally & Tempo Score (45% weight)
  const rallyTable = [20, 46, 63, 76, 86, 94, 98];
  const rallyScore =
    turns < rallyTable.length
      ? rallyTable[turns]
      : Math.min(100, 98 + (turns - 6));

  // 2. Expression & Vocabulary Volume Score (30% weight)
  const wordVolumePart = Math.min(60, Math.round((totalWords / 30) * 60));
  const avgLenPart = Math.min(25, Math.round((avgWords / 5.5) * 25));
  const varietyPart = Math.min(15, Math.round((uniqueWords / 18) * 15));
  const expressionScore = Math.max(
    38,
    Math.min(100, wordVolumePart + avgLenPart + varietyPart)
  );

  // 3. Native Conversational Flow Score (25% weight)
  const askedBackCount = userMsgs.filter((m) =>
    /\?|how about you|what about you|and you|you\?/.test(
      m.textEn.toLowerCase()
    )
  ).length;
  const casualNativeMarkers = userMsgs.filter((m) =>
    /\b(i'm|it's|don't|gonna|wanna|kinda|pretty|honestly|actually|really|love|usually|thanks|chill|awesome|great|definitely|maybe|sure)\b/.test(
      m.textEn.toLowerCase()
    )
  ).length;
  const fullPhraseCount = userMsgs.filter(
    (m) => m.textEn.trim().split(/\s+/).length >= 4
  ).length;

  const nativeFlowScore = Math.max(
    42,
    Math.min(
      100,
      Math.round(
        48 +
          Math.min(22, askedBackCount * 12) +
          Math.min(18, casualNativeMarkers * 6) +
          Math.min(12, (fullPhraseCount / turns) * 12)
      )
    )
  );

  const overallScore = Math.round(
    rallyScore * 0.45 + expressionScore * 0.3 + nativeFlowScore * 0.25
  );

  let rank: SprintGradeRank = 'C';
  if (overallScore >= 88 && turns >= 5) {
    rank = 'S';
  } else if (overallScore >= 73 && turns >= 3) {
    rank = 'A';
  } else if ((overallScore >= 52 && turns >= 2) || overallScore >= 58) {
    rank = 'B';
  } else {
    rank = 'C';
  }

  const xpByRank: Record<SprintGradeRank, number> = {
    S: 120,
    A: 95,
    B: 70,
    C: 45,
  };

  const metaByRank: Record<
    SprintGradeRank,
    { headlineJa: string; feedbackJa: string; nextRankTipJa: string }
  > = {
    S: {
      headlineJa: 'S判定！ネイティブ友達感覚の神テンポ・ラリー！',
      feedbackJa: `60秒間で ${turns}回（計 ${totalWords}語）もテンポよく英語でキャッチボールできました！リアクションも語数も文句なしの最高評価です！`,
      nextRankTipJa:
        'さらに別テーマでも "What about you?" や "Honestly, ~" を使って連続 S ランク制覇を狙ってみましょう！',
    },
    A: {
      headlineJa: 'A判定！かなり自然なテンポで英会話できています！',
      feedbackJa: `60秒で ${turns}回（計 ${totalWords}語）しっかり自分の言葉で返せました！実践的な日常会話が十分成立しています。`,
      nextRankTipJa:
        askedBackCount === 0
          ? 'あと1回 "What about you?" と相手に聞き返しつつ5往復以上できると、次は S ランク確定です！'
          : 'あと1〜2往復テンポよく重ねて合計30語を超えると、最高ランク S に到達します！',
    },
    B: {
      headlineJa: 'B判定！ナイス会話成立！いいリズムを掴めています！',
      feedbackJa: `60秒間で ${turns}回（計 ${totalWords}語）やり取りできました！英語で返事をする感覚がしっかり身についています。`,
      nextRankTipJa:
        '単語だけでなく4〜6語の短い文（例: "Pretty chill! What about you?"）で3〜4回返すと一気に A ランクへ上がります！',
    },
    C: {
      headlineJa: 'C判定！ナイス第一歩！次は回数アップを狙おう！',
      feedbackJa: `まずは声や文字で英語を出せたのが素晴らしい一歩です！（発話 ${turns}回・${totalWords}語）`,
      nextRankTipJa:
        '完璧な文法を気にせず、短い相づち＋ひとこと（2回以上のラリー）を返すだけで次は B〜A ランクにジャンプアップできます！',
    },
  };

  return {
    rank,
    overallScore,
    rallyScore,
    expressionScore,
    nativeFlowScore,
    xpReward: xpByRank[rank],
    ...metaByRank[rank],
  };
}

interface AIConversationTurnApiResult {
  heardUserEn: string;
  aiReplyEn: string;
  aiReplyJa: string;
  betterUserEn: string;
  coachTipJa: string;
  suggestedRepliesEn: string[];
  ttsAudioBase64?: string;
  ttsMimeType?: string;
}

interface AIConversationSprintProps {
  onEarnXp: (amount: number) => void;
  soundMuted?: boolean;
  onUnmuteAudio?: () => void;
}

const SPRINT_DURATION_SECONDS = 60;

export const AIConversationSprint: React.FC<AIConversationSprintProps> = ({
  onEarnXp,
  soundMuted = false,
  onUnmuteAudio,
}) => {
  const [selectedTopicId, setSelectedTopicId] =
    useState<ConversationTopicId>('daily');
  const [phase, setPhase] = useState<'ready' | 'active' | 'finished'>('ready');
  const [timeLeft, setTimeLeft] = useState<number>(SPRINT_DURATION_SECONDS);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [suggestedReplies, setSuggestedReplies] = useState<string[]>([]);
  const [showJapaneseSub, setShowJapaneseSub] = useState<boolean>(true);

  const [isRecording, setIsRecording] = useState<boolean>(false);
  const [isFinalizingSpeech, setIsFinalizingSpeech] = useState<boolean>(false);
  const [isThinking, setIsThinking] = useState<boolean>(false);
  const [speakingMsgId, setSpeakingMsgId] = useState<string | null>(null);
  const [liveTranscript, setLiveTranscript] = useState<string>('');
  const [textDraft, setTextDraft] = useState<string>('');
  const [errorBanner, setErrorBanner] = useState<string | null>(null);
  const [earnedSessionXp, setEarnedSessionXp] = useState<number>(0);
  const [gradeEvaluation, setGradeEvaluation] =
    useState<SprintGradeEvaluation | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const recognitionRef = useRef<any>(null);
  const transcriptRef = useRef<string>('');
  const committedPrefixRef = useRef<string>('');
  const activeSegmentRef = useRef<string>('');
  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const xpAwardedRef = useRef<boolean>(false);
  const phaseRef = useRef<'ready' | 'active' | 'finished'>('ready');
  const messagesRef = useRef<ChatMessage[]>([]);
  const isSubmittingRef = useRef<boolean>(false);
  const isFinalizingSpeechRef = useRef<boolean>(false);
  const isRecordingRef = useRef<boolean>(false);
  const lastOpenerIdxByTopicRef = useRef<Record<string, number>>({});

  phaseRef.current = phase;
  messagesRef.current = messages;

  const currentTopic =
    TOPICS.find((t) => t.id === selectedTopicId) || TOPICS[0];

  const isAudioMuted = soundMuted || soundFX.muted;

  const speakAiReply = (msgId: string, textEn: string, rate: number = 1.0) => {
    setSpeakingMsgId(msgId);
    speakEnglish(textEn, rate, () => {
      setSpeakingMsgId((prev) => (prev === msgId ? null : prev));
    });
  };

  // Preload current topic's AI openers so AI-first kickoff speaks in 0ms
  useEffect(() => {
    currentTopic.aiOpeners.forEach((op) => {
      preloadEnglishAudio(op.aiReplyEn);
    });
  }, [currentTopic]);

  // Auto-scroll chat area on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isThinking, liveTranscript]);

  // Cleanup mic & audio on unmount
  useEffect(() => {
    return () => {
      cleanupRecording();
      stopAllAudio();
    };
  }, []);

  // 60-second active countdown (pauses while flushing final spoken words or while AI is thinking!)
  useEffect(() => {
    if (phase !== 'active') return;

    const interval = window.setInterval(() => {
      if (isSubmittingRef.current || isFinalizingSpeechRef.current) return;
      setTimeLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(interval);
          finishSprintSession();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(interval);
  }, [phase]);

  const cleanupRecording = () => {
    isRecordingRef.current = false;
    isFinalizingSpeechRef.current = false;
    if (recognitionRef.current) {
      try {
        recognitionRef.current.onresult = null;
        recognitionRef.current.onend = null;
        recognitionRef.current.onerror = null;
        recognitionRef.current.stop();
      } catch {
        // ignore
      }
      recognitionRef.current = null;
    }
    if (
      mediaRecorderRef.current &&
      mediaRecorderRef.current.state !== 'inactive'
    ) {
      try {
        mediaRecorderRef.current.onstop = null;
        mediaRecorderRef.current.stop();
      } catch {
        // ignore
      }
    }
    if (mediaRecorderRef.current?.stream) {
      mediaRecorderRef.current.stream.getTracks().forEach((t) => t.stop());
    }
    mediaRecorderRef.current = null;
  };

  const finishSprintSession = () => {
    const wasSpeakingAtBuzzer = isRecordingRef.current;
    const buzzerTranscript = transcriptRef.current.trim();
    cleanupRecording();
    setIsRecording(false);
    setIsFinalizingSpeech(false);
    setLiveTranscript('');

    let finalMessages = messagesRef.current;
    if (wasSpeakingAtBuzzer && buzzerTranscript.length >= 2) {
      const buzzerUserMsg: ChatMessage = {
        id: `user-buzzer-${Date.now()}`,
        role: 'user',
        textEn: buzzerTranscript,
      };
      finalMessages = [...finalMessages, buzzerUserMsg];
      messagesRef.current = finalMessages;
      setMessages(finalMessages);
    }

    const evaluation = evaluateSprintGrade(finalMessages);
    setGradeEvaluation(evaluation);
    setPhase('finished');

    if (!xpAwardedRef.current) {
      xpAwardedRef.current = true;
      setEarnedSessionXp(evaluation.xpReward);
      if (evaluation.xpReward > 0) {
        soundFX.playFanfare();
        onEarnXp(evaluation.xpReward);
      }
    }
  };

  const startSprintUserFirst = () => {
    unlockAudioPlayback();
    soundFX.playTileClick();
    stopAllAudio();
    setSpeakingMsgId(null);
    cleanupRecording();
    xpAwardedRef.current = false;
    setEarnedSessionXp(0);
    setGradeEvaluation(null);
    setErrorBanner(null);
    setMessages([]);
    setSuggestedReplies(currentTopic.userStarterChips);
    setTextDraft('');
    setLiveTranscript('');
    setTimeLeft(SPRINT_DURATION_SECONDS);
    setPhase('active');
  };

  const startSprintAiFirst = () => {
    unlockAudioPlayback();
    soundFX.playTileClick();
    stopAllAudio();
    setSpeakingMsgId(null);
    cleanupRecording();
    xpAwardedRef.current = false;
    setEarnedSessionXp(0);
    setGradeEvaluation(null);
    setErrorBanner(null);
    setTextDraft('');
    setLiveTranscript('');
    setTimeLeft(SPRINT_DURATION_SECONDS);

    // Cycle through all 4 casual native openers per topic without repeating the previous opener!
    const prevIdx = lastOpenerIdxByTopicRef.current[currentTopic.id] ?? -1;
    const nextIdx = (prevIdx + 1) % currentTopic.aiOpeners.length;
    lastOpenerIdxByTopicRef.current[currentTopic.id] = nextIdx;
    const chosenOpener =
      currentTopic.aiOpeners[nextIdx] || currentTopic.aiOpeners[0];

    const openerId = `ai-open-${Date.now()}`;
    const openerMsg: ChatMessage = {
      id: openerId,
      role: 'ai',
      textEn: chosenOpener.aiReplyEn,
      textJa: chosenOpener.aiReplyJa,
    };

    setMessages([openerMsg]);
    setSuggestedReplies(chosenOpener.suggestedRepliesEn);
    setPhase('active');
    speakAiReply(openerId, chosenOpener.aiReplyEn, 1.0);
  };

  const blobToBase64 = (blob: Blob): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        const res = reader.result as string;
        const base64 = res.includes(',') ? res.split(',')[1] : res;
        resolve(base64 || '');
      };
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  };

  const sendTurnToAI = async (
    spokenOrTypedText: string,
    audioBlob: Blob | null = null
  ) => {
    if (isSubmittingRef.current || phaseRef.current !== 'active') return;
    const cleanText = spokenOrTypedText.trim();
    if (!cleanText && (!audioBlob || audioBlob.size < 300)) {
      setErrorBanner(
        '声が聞き取れませんでした。マイクの近くでもう一度話すか、下の候補ボタン・入力欄を使ってみてください！'
      );
      return;
    }

    isSubmittingRef.current = true;
    setIsThinking(true);
    setErrorBanner(null);
    setLiveTranscript('');
    setTextDraft('');

    const tempUserId = `user-${Date.now()}`;
    const optimisticText = cleanText || '🎤 (音声を聞き取り中...)';
    const historyForApi = messagesRef.current.map((m) => ({
      role: m.role,
      textEn: m.textEn,
    }));

    setMessages((prev) => [
      ...prev,
      {
        id: tempUserId,
        role: 'user',
        textEn: optimisticText,
      },
    ]);

    try {
      let audioBase64 = '';
      let mimeType = 'audio/webm';
      if (audioBlob && audioBlob.size > 0) {
        audioBase64 = await blobToBase64(audioBlob);
        mimeType = audioBlob.type || 'audio/webm';
      }

      const controller = new AbortController();
      const clientHardTimeout = window.setTimeout(
        () => controller.abort(),
        2150
      );

      const res = await fetch('/api/ai-conversation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          topic: selectedTopicId,
          userMessage: cleanText,
          audioBase64,
          mimeType,
          history: historyForApi,
        }),
      }).finally(() => window.clearTimeout(clientHardTimeout));

      if (!res.ok) {
        throw new Error('AI会話サーバーとの通信に失敗しました');
      }

      const data = (await res.json()) as AIConversationTurnApiResult;

      if (data.ttsAudioBase64) {
        primeAudioFromBase64(
          data.aiReplyEn,
          data.ttsAudioBase64,
          data.ttsMimeType || 'audio/mpeg',
          false
        );
      }

      const aiMsgId = `ai-${Date.now()}`;

      setMessages((prev) => {
        const updated = prev.map((m) =>
          m.id === tempUserId
            ? {
                ...m,
                textEn: data.heardUserEn || cleanText || 'Hello!',
                betterUserEn: data.betterUserEn,
                coachTipJa: data.coachTipJa,
              }
            : m
        );
        return [
          ...updated,
          {
            id: aiMsgId,
            role: 'ai',
            textEn: data.aiReplyEn,
            textJa: data.aiReplyJa,
          },
        ];
      });

      if (
        Array.isArray(data.suggestedRepliesEn) &&
        data.suggestedRepliesEn.length > 0
      ) {
        setSuggestedReplies(data.suggestedRepliesEn);
      }

      if (phaseRef.current === 'active') {
        speakAiReply(aiMsgId, data.aiReplyEn, 1.0);
      }
    } catch (err: unknown) {
      setErrorBanner(
        err instanceof Error
          ? err.message
          : '応答の取得中にエラーが発生しました。もう一度送ってみてください。'
      );
    } finally {
      isSubmittingRef.current = false;
      setIsThinking(false);
    }
  };

  const cancelVoiceTurn = () => {
    soundFX.playTileClick();
    cleanupRecording();
    setIsRecording(false);
    setIsFinalizingSpeech(false);
    setLiveTranscript('');
    transcriptRef.current = '';
    committedPrefixRef.current = '';
    activeSegmentRef.current = '';
    audioChunksRef.current = [];
  };

  const stopRecordingAndSend = async () => {
    unlockAudioPlayback();
    if (!isRecordingRef.current || isFinalizingSpeechRef.current) return;

    // Immediately mark recording stopped & pause 60s timer while flushing trailing spoken words
    isRecordingRef.current = false;
    isFinalizingSpeechRef.current = true;
    setIsRecording(false);
    setIsFinalizingSpeech(true);

    const activeRecognition = recognitionRef.current;
    const activeRecorder = mediaRecorderRef.current;

    // 1. Wait up to 380ms for SpeechRecognition to emit its final buffered words after .stop()
    const recognitionFlushPromise = new Promise<void>((resolve) => {
      if (!activeRecognition) {
        resolve();
        return;
      }
      let settled = false;
      const finish = () => {
        if (settled) return;
        settled = true;
        try {
          activeRecognition.onresult = null;
          activeRecognition.onend = null;
          activeRecognition.onerror = null;
        } catch {
          // ignore
        }
        if (recognitionRef.current === activeRecognition) {
          recognitionRef.current = null;
        }
        resolve();
      };

      const timer = window.setTimeout(finish, 380);
      activeRecognition.onend = () => {
        window.clearTimeout(timer);
        finish();
      };
      activeRecognition.onerror = () => {
        window.clearTimeout(timer);
        finish();
      };

      try {
        activeRecognition.stop();
      } catch {
        window.clearTimeout(timer);
        finish();
      }
    });

    // 2. Wait up to 350ms in parallel for MediaRecorder to flush final audio chunk
    const recorderFlushPromise = new Promise<Blob | null>((resolve) => {
      if (!activeRecorder) {
        resolve(null);
        return;
      }
      if (activeRecorder.state === 'inactive') {
        try {
          activeRecorder.stream.getTracks().forEach((t) => t.stop());
        } catch {
          // ignore
        }
        mediaRecorderRef.current = null;
        const existingBlob =
          audioChunksRef.current.length > 0
            ? new Blob(audioChunksRef.current, {
                type: activeRecorder.mimeType || 'audio/webm',
              })
            : null;
        resolve(existingBlob);
        return;
      }

      let settled = false;
      const finish = (blob: Blob | null) => {
        if (settled) return;
        settled = true;
        try {
          activeRecorder.stream.getTracks().forEach((t) => t.stop());
        } catch {
          // ignore
        }
        if (mediaRecorderRef.current === activeRecorder) {
          mediaRecorderRef.current = null;
        }
        resolve(blob);
      };

      const timer = window.setTimeout(() => {
        const partialBlob =
          audioChunksRef.current.length > 0
            ? new Blob(audioChunksRef.current, {
                type: activeRecorder.mimeType || 'audio/webm',
              })
            : null;
        finish(partialBlob);
      }, 350);

      activeRecorder.onstop = () => {
        window.clearTimeout(timer);
        const finalBlob =
          audioChunksRef.current.length > 0
            ? new Blob(audioChunksRef.current, {
                type: activeRecorder.mimeType || 'audio/webm',
              })
            : null;
        finish(finalBlob);
      };

      try {
        activeRecorder.stop();
      } catch {
        window.clearTimeout(timer);
        finish(null);
      }
    });

    const [, audioBlob] = await Promise.all([
      recognitionFlushPromise,
      recorderFlushPromise,
    ]);

    isFinalizingSpeechRef.current = false;
    setIsFinalizingSpeech(false);

    if (phaseRef.current !== 'active') return;

    const capturedText = transcriptRef.current.trim();
    const wordCount = capturedText
      ? capturedText.split(/\s+/).filter(Boolean).length
      : 0;

    // Use pure text for <1.3s ultra-fast reply when SpeechRecognition captured full phrase;
    // send full audioBlob if SpeechRecognition heard nothing or <=1 word despite >10KB of recorded voice!
    const shouldSendAudio =
      !capturedText ||
      (wordCount <= 1 && Boolean(audioBlob && audioBlob.size > 10000));

    sendTurnToAI(capturedText, shouldSendAudio ? audioBlob : null);
  };

  const startSpeechRecognitionSegment = () => {
    const SpeechRecognitionAPI =
      (window as any).SpeechRecognition ||
      (window as any).webkitSpeechRecognition;
    if (!SpeechRecognitionAPI || !isRecordingRef.current) return false;

    try {
      const recognition = new SpeechRecognitionAPI();
      recognition.lang = 'en-US';
      recognition.continuous = true;
      recognition.interimResults = true;

      recognition.onresult = (event: any) => {
        let segment = '';
        for (let i = 0; i < event.results.length; i++) {
          segment += event.results[i][0].transcript + ' ';
        }
        activeSegmentRef.current = segment.trim();
        const fullTranscript = [
          committedPrefixRef.current,
          activeSegmentRef.current,
        ]
          .filter(Boolean)
          .join(' ')
          .replace(/\s+/g, ' ')
          .trim();

        transcriptRef.current = fullTranscript;
        setLiveTranscript(fullTranscript);
        // NOTE: Never auto-stop on pause! Wait until the user explicitly taps Stop/Send so mid-sentence pauses NEVER trigger premature evaluation.
      };

      recognition.onerror = () => {
        // Keep MediaRecorder running continuously as backup
      };

      recognition.onend = () => {
        // If user is STILL speaking (merely paused to think/breathe), commit segment & seamlessly restart recognition!
        if (isRecordingRef.current && phaseRef.current === 'active') {
          if (activeSegmentRef.current) {
            committedPrefixRef.current = [
              committedPrefixRef.current,
              activeSegmentRef.current,
            ]
              .filter(Boolean)
              .join(' ')
              .replace(/\s+/g, ' ')
              .trim();
            activeSegmentRef.current = '';
            transcriptRef.current = committedPrefixRef.current;
            setLiveTranscript(committedPrefixRef.current);
          }
          window.setTimeout(() => {
            if (isRecordingRef.current && phaseRef.current === 'active') {
              startSpeechRecognitionSegment();
            }
          }, 40);
        }
      };

      recognition.start();
      recognitionRef.current = recognition;
      return true;
    } catch {
      return false;
    }
  };

  const startVoiceTurn = async () => {
    if (isThinking || isFinalizingSpeech || phase !== 'active') return;
    unlockAudioPlayback();
    // Immediately cut off AI TTS if user starts speaking so zero seconds are wasted!
    stopAllAudio();
    setSpeakingMsgId(null);
    soundFX.playTileClick();
    setErrorBanner(null);
    setLiveTranscript('');
    transcriptRef.current = '';
    committedPrefixRef.current = '';
    activeSegmentRef.current = '';
    audioChunksRef.current = [];
    isRecordingRef.current = true;
    setIsRecording(true);

    startSpeechRecognitionSegment();

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          channelCount: 1,
          echoCancellation: true,
          noiseSuppression: true,
        },
      });
      if (!isRecordingRef.current) {
        stream.getTracks().forEach((t) => t.stop());
        return;
      }
      let recorder: MediaRecorder;
      try {
        recorder = new MediaRecorder(stream, { audioBitsPerSecond: 16000 });
      } catch {
        recorder = new MediaRecorder(stream);
      }
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) {
          audioChunksRef.current.push(e.data);
        }
      };

      recorder.start(150);
    } catch {
      if (!recognitionRef.current) {
        isRecordingRef.current = false;
        setIsRecording(false);
        setErrorBanner(
          'マイクへのアクセスが許可されていないため、下のテキスト入力またはワンタップ候補で会話できます！'
        );
      }
    }
  };

  // Allow pressing Enter while recording to finish & send immediately
  useEffect(() => {
    if (!isRecording || phase !== 'active') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Enter' && !e.isComposing) {
        const tag = (e.target as HTMLElement | null)?.tagName;
        if (tag === 'INPUT' || tag === 'TEXTAREA') return;
        e.preventDefault();
        stopRecordingAndSend();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isRecording, phase]);

  const userTurnsCount = messages.filter((m) => m.role === 'user').length;
  const totalWordsSpoken = messages
    .filter((m) => m.role === 'user')
    .reduce(
      (sum, m) =>
        sum +
        m.textEn
          .trim()
          .split(/\s+/)
          .filter(Boolean).length,
      0
    );

  const progressPct = Math.max(
    0,
    Math.min(100, Math.round((timeLeft / SPRINT_DURATION_SECONDS) * 100))
  );

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Top Header Banner */}
      <div className="bg-white rounded-3xl border border-[#E6E1D6] p-6 md:p-7 flex flex-col md:flex-row md:items-center justify-between gap-5">
        <div className="flex items-start gap-4">
          <img
            src={ASSETS.mascot}
            alt="AI Conversation Partner Emma"
            referrerPolicy="no-referrer"
            className="w-16 h-16 rounded-2xl object-cover border-2 border-[#0284C7] shrink-0"
          />
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-[#0284C7]">
              <span>60秒スピーキング実践</span>
              <span aria-hidden="true">·</span>
              <span>音声マイク＆テキスト両対応</span>
              <span aria-hidden="true">·</span>
              <span className="text-[#16A34A]">最大 +120 XP</span>
            </div>
            <h1 className="text-2xl font-extrabold text-[#1E242B]">
              AIパートナー・Emmaと60秒日常英会話ラリー
            </h1>
            <p className="text-xs md:text-sm text-[#5C6672] leading-relaxed">
              60秒間でできるだけたくさん英語でキャッチボールしよう！自分から「How are you?」と質問しても、AIから質問してもらってもOK。自然な返答とワンポイントアドバイスがリアルタイムで届きます。
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start md:self-center shrink-0">
          <button
            type="button"
            onClick={() => {
              unlockAudioPlayback();
              if (isAudioMuted && onUnmuteAudio) {
                onUnmuteAudio();
              }
              speakAiReply(
                'voice-check',
                "Hi! I'm Emma! Let's enjoy speaking English together!",
                1.0
              );
            }}
            className="btn-tactile-sky px-3.5 py-2.5 rounded-xl text-xs font-extrabold flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Volume2 className="w-4 h-4" />
            <span>
              {speakingMsgId === 'voice-check'
                ? 'Emmaの声 再生中...'
                : 'AIの声をテスト'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setShowJapaneseSub((prev) => !prev)}
            className="btn-tactile-neutral px-3.5 py-2.5 rounded-xl text-xs font-extrabold flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
          >
            {showJapaneseSub ? (
              <>
                <Eye className="w-4 h-4 text-[#0284C7]" />
                <span>日本語訳：表示中</span>
              </>
            ) : (
              <>
                <EyeOff className="w-4 h-4 text-[#5C6672]" />
                <span>日本語訳：OFF（英語のみ）</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Mute Warning Banner if Volume OFF was enabled in Settings */}
      {isAudioMuted && (
        <div className="bg-[#FFF1F2] border-2 border-[#E11D48] rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 text-xs md:text-sm font-extrabold text-[#BE123C]">
            <VolumeX className="w-5 h-5 shrink-0 text-[#E11D48]" />
            <span>
              現在「設定」で音量が OFF（消音中）になっているため、AIの音声が鳴りません。
            </span>
          </div>
          {onUnmuteAudio && (
            <button
              type="button"
              onClick={() => {
                unlockAudioPlayback();
                onUnmuteAudio();
                const lastAi = [...messages]
                  .reverse()
                  .find((m) => m.role === 'ai');
                speakAiReply(
                  lastAi ? lastAi.id : 'voice-check',
                  lastAi
                    ? lastAi.textEn
                    : "Hi! My voice is on now! Let's talk!",
                  1.0
                );
              }}
              className="btn-tactile-emerald px-4 py-2.5 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Volume2 className="w-4 h-4" />
              <span>音量を ON にしてAIの声を聞く</span>
            </button>
          )}
        </div>
      )}

      {/* ================================================================= */}
      {/* PHASE 1: READY SCREEN (Choose Topic & Start User-First or AI-First) */}
      {/* ================================================================= */}
      {phase === 'ready' && (
        <div className="bg-white rounded-3xl border-2 border-[#E6E1D6] p-6 md:p-8 space-y-6">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-extrabold text-[#1E242B]">
                1. 話したい日常テーマを選ぶ（途中から別の話題に変えてもOK！）
              </h2>
              <span className="text-xs font-mono font-bold text-[#16A34A]">
                制限時間 60秒
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {TOPICS.map((topic) => {
                const isSelected = topic.id === selectedTopicId;
                return (
                  <button
                    key={topic.id}
                    type="button"
                    onClick={() => {
                      soundFX.playTileClick();
                      setSelectedTopicId(topic.id);
                    }}
                    className={`p-4 rounded-2xl text-left transition-all cursor-pointer ${
                      isSelected
                        ? 'btn-tactile-selected'
                        : 'btn-tactile-neutral'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-extrabold text-[#1E242B]">
                        {topic.label}
                      </span>
                      {isSelected && (
                        <span className="text-xs font-extrabold text-[#0284C7]">
                          ✓ 選択中
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-[#5C6672] mt-1">
                      {topic.description}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Example Exchange Preview */}
          <div className="p-4 rounded-2xl bg-[#FBF9F5] border border-[#E6E1D6] space-y-2 text-xs">
            <div className="font-extrabold text-[#1E242B] flex items-center gap-1.5">
              <Lightbulb className="w-4 h-4 text-[#D97706]" />
              <span>60秒でいっぱい話すコツ（短くテンポよく！）</span>
            </div>
            <p className="text-[#5C6672] leading-relaxed">
              たとえばあなたが <strong className="text-[#1E242B]">"Hi! How are you?"</strong> と聞くと、Emmaが <strong className="text-[#0284C7]">"I'm doing great, thanks for asking! How about you?"</strong> のように自然な答え方で返しつつ質問もしてくれます。AIが考えている間は60秒タイマーが一時停止するので、焦らずたくさん話せます！
            </p>
          </div>

          {/* 2 Kickoff Modes */}
          <div className="space-y-3">
            <h2 className="text-sm font-extrabold text-[#1E242B]">
              2. スタート方法を選んで60秒スタート！
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <button
                type="button"
                onClick={startSprintUserFirst}
                className="btn-tactile-emerald py-4 px-5 rounded-2xl text-sm md:text-base font-extrabold flex items-center justify-center gap-2.5 cursor-pointer"
              >
                <Mic className="w-5 h-5 shrink-0" />
                <span>自分から話しかけてスタート！</span>
              </button>

              <button
                type="button"
                onClick={startSprintAiFirst}
                className="btn-tactile-sky py-4 px-5 rounded-2xl text-sm md:text-base font-extrabold flex items-center justify-center gap-2.5 cursor-pointer"
              >
                <MessageCircle className="w-5 h-5 shrink-0" />
                <span>AIから質問してもらってスタート！</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* PHASE 2: ACTIVE 60-SECOND CONVERSATION RALLY                      */}
      {/* ================================================================= */}
      {phase === 'active' && (
        <div className="bg-white rounded-3xl border-2 border-[#0284C7] p-5 md:p-6 space-y-4 shadow-sm">
          {/* Sticky Timer & Rally Counter Bar */}
          <div className="space-y-2 pb-3 border-b border-[#E6E1D6]">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div
                  className={`px-3.5 py-1.5 rounded-2xl font-mono text-lg font-extrabold flex items-center gap-2 border-2 ${
                    timeLeft <= 10
                      ? 'bg-[#FFF1F2] border-[#E11D48] text-[#BE123C]'
                      : timeLeft <= 20
                      ? 'bg-[#FFFBEB] border-[#F59E0B] text-[#B45309]'
                      : 'bg-[#F0F9FF] border-[#0284C7] text-[#0369A1]'
                  }`}
                >
                  <Timer className="w-5 h-5 shrink-0" />
                  <span className="tabular-nums">残り {timeLeft}秒</span>
                </div>

                <div className="text-xs font-extrabold text-[#1E242B] flex items-center gap-2">
                  <span className="px-2.5 py-1 rounded-xl bg-[#F0FDF4] border border-[#BBF7D0] text-[#15803D] font-mono tabular-nums">
                    発話 {userTurnsCount}回
                  </span>
                  {(isThinking || isFinalizingSpeech) && (
                    <span className="text-[#0284C7] flex items-center gap-1">
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>
                        {isFinalizingSpeech
                          ? '最後の単語まで聞き取り中（タイマー停止中）'
                          : 'AI返答中（タイマー停止中）'}
                      </span>
                    </span>
                  )}
                </div>
              </div>

              <button
                type="button"
                onClick={finishSprintSession}
                className="px-3 py-1.5 rounded-xl text-xs font-bold text-[#5C6672] hover:text-[#1E242B] hover:bg-[#F3EFE6] cursor-pointer"
              >
                終了して結果を見る
              </button>
            </div>

            {/* Countdown Progress Bar */}
            <div className="h-2.5 bg-[#F3EFE6] rounded-full overflow-hidden">
              <div
                className={`h-full transition-all duration-500 rounded-full ${
                  timeLeft <= 10
                    ? 'bg-[#E11D48]'
                    : timeLeft <= 20
                    ? 'bg-[#F59E0B]'
                    : 'bg-[#0284C7]'
                }`}
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>

          {/* Conversation Messages Scroll Box */}
          <div className="min-h-64 max-h-96 overflow-y-auto space-y-3.5 pr-1 py-1">
            {messages.length === 0 && !isRecording && (
              <div className="p-5 rounded-2xl bg-[#FBF9F5] border border-dashed border-[#CBD5E1] text-center space-y-1.5">
                <p className="text-sm font-extrabold text-[#1E242B]">
                  マイクボタンを押して英語で話しかけてみましょう！
                </p>
                <p className="text-xs text-[#5C6672]">
                  例：<span className="font-mono font-bold text-[#0284C7]">"Hi! How are you?"</span> や下の英語ボタンをタップしてもすぐ始められます
                </p>
              </div>
            )}

            {messages.map((msg) =>
              msg.role === 'ai' ? (
                <div
                  key={msg.id}
                  className="flex items-start gap-3 max-w-[92%]"
                >
                  <img
                    src={ASSETS.mascot}
                    alt="Emma"
                    referrerPolicy="no-referrer"
                    className="w-10 h-10 rounded-2xl object-cover border border-[#E6E1D6] shrink-0 mt-0.5"
                  />
                  <div className="bg-[#F0F9FF] border border-[#BAE6FD] rounded-2xl rounded-tl-sm p-3.5 space-y-1.5 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <div className="space-y-1">
                        {speakingMsgId === msg.id && (
                          <div className="inline-flex items-center gap-1 text-[11px] font-extrabold text-[#0284C7]">
                            <Volume2 className="w-3.5 h-3.5 animate-pulse" />
                            <span>Emmaが話しています...</span>
                          </div>
                        )}
                        <p className="text-sm md:text-base font-extrabold text-[#1E242B] leading-snug">
                          {msg.textEn}
                        </p>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            unlockAudioPlayback();
                            if (isAudioMuted && onUnmuteAudio) {
                              onUnmuteAudio();
                            }
                            speakAiReply(msg.id, msg.textEn, 1.0);
                          }}
                          title="1.0x で聞く"
                          className="px-2 py-1.5 rounded-lg bg-white border border-[#BAE6FD] text-[#0284C7] hover:bg-[#E0F2FE] text-[11px] font-extrabold flex items-center gap-1 cursor-pointer"
                        >
                          <Volume2 className="w-3.5 h-3.5" />
                          <span>聞く</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            unlockAudioPlayback();
                            if (isAudioMuted && onUnmuteAudio) {
                              onUnmuteAudio();
                            }
                            speakAiReply(msg.id, msg.textEn, 0.68);
                          }}
                          title="ゆっくり (0.7x) 聞く"
                          className="p-1.5 rounded-lg bg-white border border-[#BAE6FD] text-[#16A34A] hover:bg-[#DCFCE7] cursor-pointer"
                        >
                          <Turtle className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                    {showJapaneseSub && msg.textJa && (
                      <p className="text-xs text-[#475569]">{msg.textJa}</p>
                    )}
                  </div>
                </div>
              ) : (
                <div
                  key={msg.id}
                  className="flex flex-col items-end space-y-1.5"
                >
                  <div className="bg-[#16A34A] text-white rounded-2xl rounded-tr-sm px-4 py-2.5 max-w-[88%] shadow-2xs">
                    <p className="text-sm md:text-base font-extrabold leading-snug">
                      {msg.textEn}
                    </p>
                  </div>
                  {(msg.coachTipJa ||
                    (msg.betterUserEn &&
                      msg.betterUserEn.toLowerCase() !==
                        msg.textEn.toLowerCase())) && (
                    <div className="max-w-[88%] px-3 py-1.5 rounded-xl bg-[#FBF9F5] border border-[#E6E1D6] text-[11px] text-[#5C6672] space-y-0.5">
                      {msg.betterUserEn &&
                        msg.betterUserEn.toLowerCase() !==
                          msg.textEn.toLowerCase() && (
                          <div className="font-bold text-[#0284C7]">
                            💡 表現アップ："{msg.betterUserEn}"
                          </div>
                        )}
                      {msg.coachTipJa && <div>{msg.coachTipJa}</div>}
                    </div>
                  )}
                </div>
              )
            )}

            {(isRecording || isFinalizingSpeech) && (
              <div className="flex justify-end">
                <div className="bg-[#FEF2F2] border-2 border-[#E11D48] text-[#BE123C] rounded-2xl px-4 py-3 text-sm font-extrabold space-y-1 max-w-[92%]">
                  <div className="flex items-center gap-2 text-xs text-[#E11D48]">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#E11D48] animate-ping shrink-0" />
                    <span>
                      {isFinalizingSpeech
                        ? '最後の言葉までしっかり聞き取り確定中...'
                        : '録音中（途中で止まっても勝手に判定されません！最後まで話してから「話し終わり・判定する」を押してください）'}
                    </span>
                  </div>
                  <p className="text-sm md:text-base text-[#1E242B] leading-snug">
                    {liveTranscript
                      ? `“${liveTranscript}”`
                      : '英語を聞き取り中... ゆっくり考えながら話してOKです！'}
                  </p>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {errorBanner && (
            <div className="p-3 rounded-xl bg-[#FFFBEB] border border-[#FCD34D] text-xs font-bold text-[#B45309]">
              {errorBanner}
            </div>
          )}

          {/* Quick-Say / One-Tap Reply Ideas so User Never Freezes */}
          {suggestedReplies.length > 0 && (
            <div className="space-y-1.5 pt-1 border-t border-[#E6E1D6]">
              <div className="text-[11px] font-bold text-[#5C6672] flex items-center justify-between">
                <span>
                  💬 返事アイデア（そのまま声に出すか、タップで即送信もOK！）
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                {suggestedReplies.map((hint, idx) => (
                  <button
                    key={`${hint}-${idx}`}
                    type="button"
                    disabled={isThinking || isRecording || isFinalizingSpeech}
                    onClick={() => {
                      unlockAudioPlayback();
                      stopAllAudio();
                      setSpeakingMsgId(null);
                      soundFX.playTileClick();
                      sendTurnToAI(hint, null);
                    }}
                    className="px-3 py-1.5 rounded-xl bg-[#FBF9F5] hover:bg-[#E0F2FE] border border-[#CBD5E1] hover:border-[#0284C7] text-xs font-extrabold text-[#1E242B] transition-colors cursor-pointer disabled:opacity-50"
                  >
                    {hint}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Primary Voice Mic Control + Fast Keyboard Input */}
          <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
            {!isRecording ? (
              <button
                type="button"
                disabled={isThinking || isFinalizingSpeech}
                onClick={startVoiceTurn}
                className="btn-tactile-emerald py-3.5 px-6 rounded-2xl text-sm md:text-base font-extrabold flex items-center justify-center gap-2 shrink-0 cursor-pointer disabled:opacity-50"
              >
                {isFinalizingSpeech ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin shrink-0" />
                    <span>聞き取り確定中...</span>
                  </>
                ) : (
                  <>
                    <Mic className="w-5 h-5 shrink-0" />
                    <span>マイクで話す</span>
                  </>
                )}
              </button>
            ) : (
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={stopRecordingAndSend}
                  className="flex-1 sm:flex-initial bg-[#E11D48] hover:bg-[#BE123C] text-white border-b-4 border-[#881337] py-3.5 px-5 rounded-2xl text-sm md:text-base font-extrabold flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Square className="w-4 h-4 fill-current shrink-0" />
                  <span>話し終わり・判定する</span>
                </button>
                <button
                  type="button"
                  onClick={cancelVoiceTurn}
                  title="送信せずに録音をやり直す"
                  className="btn-tactile-neutral py-3.5 px-3.5 rounded-2xl text-xs font-extrabold flex items-center justify-center gap-1 cursor-pointer shrink-0"
                >
                  <RotateCcw className="w-4 h-4 text-[#5C6672]" />
                  <span>やり直し</span>
                </button>
              </div>
            )}

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (
                  !textDraft.trim() ||
                  isThinking ||
                  isRecording ||
                  isFinalizingSpeech
                ) {
                  return;
                }
                unlockAudioPlayback();
                stopAllAudio();
                setSpeakingMsgId(null);
                soundFX.playTileClick();
                sendTurnToAI(textDraft.trim(), null);
              }}
              className="flex-1 flex items-center gap-2"
            >
              <input
                type="text"
                value={textDraft}
                disabled={isThinking || isRecording || isFinalizingSpeech}
                onChange={(e) => setTextDraft(e.target.value)}
                placeholder='英語を入力して会話もOK（例: How are you?）'
                className="flex-1 px-4 py-3 rounded-2xl bg-[#FBF9F5] border-2 border-[#E6E1D6] focus:border-[#0284C7] focus:outline-hidden text-sm font-bold text-[#1E242B]"
              />
              <button
                type="submit"
                disabled={
                  !textDraft.trim() ||
                  isThinking ||
                  isRecording ||
                  isFinalizingSpeech
                }
                aria-label="送信"
                className="btn-tactile-sky p-3.5 rounded-2xl cursor-pointer disabled:opacity-45 shrink-0"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* PHASE 3: 60-SECOND SPRINT FINISHED SUMMARY                        */}
      {/* ================================================================= */}
      {phase === 'finished' && (() => {
        const evalResult = gradeEvaluation || evaluateSprintGrade(messages);
        const rankStyleMap: Record<
          SprintGradeRank,
          {
            cardBorder: string;
            badgeBg: string;
            badgeBorder: string;
            badgeText: string;
            barColor: string;
            label: string;
          }
        > = {
          S: {
            cardBorder: 'border-[#16A34A]',
            badgeBg: 'bg-[#F0FDF4]',
            badgeBorder: 'border-[#16A34A]',
            badgeText: 'text-[#15803D]',
            barColor: 'bg-[#16A34A]',
            label: '最高ランク S（ネイティブ級）',
          },
          A: {
            cardBorder: 'border-[#0284C7]',
            badgeBg: 'bg-[#F0F9FF]',
            badgeBorder: 'border-[#0284C7]',
            badgeText: 'text-[#0369A1]',
            barColor: 'bg-[#0284C7]',
            label: '優秀ランク A（実践クリア）',
          },
          B: {
            cardBorder: 'border-[#F59E0B]',
            badgeBg: 'bg-[#FFFBEB]',
            badgeBorder: 'border-[#F59E0B]',
            badgeText: 'text-[#B45309]',
            barColor: 'bg-[#F59E0B]',
            label: '合格ランク B（ナイス会話）',
          },
          C: {
            cardBorder: 'border-[#E11D48]',
            badgeBg: 'bg-[#FFF1F2]',
            badgeBorder: 'border-[#E11D48]',
            badgeText: 'text-[#BE123C]',
            barColor: 'bg-[#E11D48]',
            label: 'チャレンジャー C（伸びしろ大）',
          },
        };
        const style = rankStyleMap[evalResult.rank];

        return (
          <div
            className={`bg-white rounded-3xl border-2 ${style.cardBorder} p-6 md:p-8 space-y-6`}
          >
            {/* Top Grade S / A / B / C Evaluation Hero */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 border-b border-[#E6E1D6] pb-6">
              <div className="flex items-center gap-5">
                {/* Giant C / B / A / S Medallion */}
                <div
                  className={`w-24 h-24 md:w-28 md:h-28 rounded-3xl border-4 ${style.badgeBorder} ${style.badgeBg} flex flex-col items-center justify-center shrink-0 shadow-xs`}
                >
                  <span className="text-[11px] font-extrabold text-[#5C6672] tracking-wider">
                    RANK
                  </span>
                  <span
                    className={`text-5xl md:text-6xl font-black font-mono leading-none ${style.badgeText}`}
                  >
                    {evalResult.rank}
                  </span>
                  <span className="text-xs font-mono font-extrabold text-[#1E242B] mt-1">
                    {evalResult.overallScore} / 100点
                  </span>
                </div>

                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`inline-flex items-center gap-1 text-xs font-extrabold ${style.badgeText}`}
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>60秒英会話 採点結果：{style.label}</span>
                    </span>
                    {earnedSessionXp > 0 && (
                      <span className="px-2.5 py-0.5 rounded-lg bg-[#F0FDF4] border border-[#86EFAC] text-[#15803D] font-mono text-xs font-extrabold">
                        +{earnedSessionXp} XP 獲得！
                      </span>
                    )}
                  </div>

                  <h2 className="text-xl md:text-2xl font-extrabold text-[#1E242B]">
                    {evalResult.headlineJa}
                  </h2>

                  <p className="text-xs md:text-sm text-[#5C6672] leading-relaxed">
                    {evalResult.feedbackJa}
                  </p>
                </div>
              </div>

              {/* 4-Step Rank Scale Indicator: C -> B -> A -> S */}
              <div className="flex flex-col items-start md:items-end gap-1.5 shrink-0">
                <span className="text-[11px] font-bold text-[#5C6672]">
                  4段階採点ランク（C・B・A・S）
                </span>
                <div className="flex items-center gap-2">
                  {(['C', 'B', 'A', 'S'] as const).map((r) => {
                    const isCurrent = evalResult.rank === r;
                    return (
                      <div
                        key={r}
                        className={`w-11 h-11 rounded-2xl font-mono font-black text-lg flex items-center justify-center border-2 transition-all ${
                          isCurrent
                            ? `${style.badgeBg} ${style.badgeBorder} ${style.badgeText} scale-110 shadow-xs`
                            : 'bg-[#FBF9F5] border-[#E6E1D6] text-[#94A3B8]'
                        }`}
                      >
                        {r}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* 3-Axis Scoring Breakdown + Next Rank Advice */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
              {[
                {
                  label: 'ラリー回数・テンポ',
                  score: evalResult.rallyScore,
                  detail: `発話 ${userTurnsCount}回 / 60秒`,
                },
                {
                  label: '語彙・伝えるボリューム',
                  score: evalResult.expressionScore,
                  detail: `合計 ${totalWordsSpoken} words`,
                },
                {
                  label: 'ネイティブ自然度・聞き返し',
                  score: evalResult.nativeFlowScore,
                  detail: '相づち・質問返し・文の自然さ',
                },
              ].map((metric) => (
                <div
                  key={metric.label}
                  className="p-4 rounded-2xl bg-[#FBF9F5] border border-[#E6E1D6] space-y-2"
                >
                  <div className="flex items-center justify-between text-xs font-extrabold text-[#1E242B]">
                    <span>{metric.label}</span>
                    <span className={`font-mono text-sm ${style.badgeText}`}>
                      {metric.score}点
                    </span>
                  </div>
                  <div className="h-2 bg-[#E6E1D6] rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${style.barColor}`}
                      style={{ width: `${metric.score}%` }}
                    />
                  </div>
                  <div className="text-[11px] text-[#5C6672] font-medium">
                    {metric.detail}
                  </div>
                </div>
              ))}
            </div>

            <div className="p-4 rounded-2xl bg-[#F0F9FF] border border-[#BAE6FD] flex items-start gap-2.5 text-xs md:text-sm">
              <Lightbulb className="w-4 h-4 text-[#0284C7] shrink-0 mt-0.5" />
              <div>
                <span className="font-extrabold text-[#0369A1]">
                  ランクアップのコツ：
                </span>
                <span className="text-[#1E242B] font-medium">
                  {evalResult.nextRankTipJa}
                </span>
              </div>
            </div>

          {/* Full Transcript Review with Audio Replay */}
          {messages.length > 0 && (
            <div className="space-y-3">
              <h3 className="text-sm font-extrabold text-[#1E242B] flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-[#0284C7]" />
                <span>今回の会話ログと表現フィードバック（音声で復習できます）</span>
              </h3>
              <div className="space-y-2.5 max-h-96 overflow-y-auto pr-1">
                {messages.map((m) => (
                  <div
                    key={m.id}
                    className={`p-3.5 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                      m.role === 'ai'
                        ? 'bg-[#F0F9FF] border-[#BAE6FD]'
                        : 'bg-[#FBF9F5] border-[#E6E1D6]'
                    }`}
                  >
                    <div className="space-y-1">
                      <div className="text-[11px] font-extrabold text-[#5C6672]">
                        {m.role === 'ai' ? 'Emma (AIパートナー)' : 'あなた'}
                      </div>
                      <div className="text-sm font-extrabold text-[#1E242B]">
                        {m.textEn}
                      </div>
                      {m.textJa && (
                        <div className="text-xs text-[#5C6672]">{m.textJa}</div>
                      )}
                      {m.betterUserEn &&
                        m.betterUserEn.toLowerCase() !==
                          m.textEn.toLowerCase() && (
                          <div className="text-xs font-bold text-[#0284C7]">
                            💡 自然な表現例："{m.betterUserEn}"
                          </div>
                        )}
                      {m.coachTipJa && (
                        <div className="text-xs text-[#15803D]">
                          {m.coachTipJa}
                        </div>
                      )}
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          unlockAudioPlayback();
                          if (isAudioMuted && onUnmuteAudio) {
                            onUnmuteAudio();
                          }
                          speakAiReply(m.id, m.textEn, 1.0);
                        }}
                        className="btn-tactile-neutral px-2.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1 cursor-pointer"
                      >
                        <Volume2 className="w-3.5 h-3.5 text-[#16A34A]" />
                        <span>1.0x</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          unlockAudioPlayback();
                          if (isAudioMuted && onUnmuteAudio) {
                            onUnmuteAudio();
                          }
                          speakAiReply(m.id, m.textEn, 0.68);
                        }}
                        className="btn-tactile-neutral px-2.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1 cursor-pointer"
                      >
                        <Turtle className="w-3.5 h-3.5 text-[#0284C7]" />
                        <span>0.7x</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Action Buttons to Play Another 60s Round */}
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={startSprintUserFirst}
              className="btn-tactile-emerald px-5 py-3.5 rounded-2xl text-sm font-extrabold flex items-center gap-2 cursor-pointer"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>もう1回 自分から話して60秒チャレンジ</span>
            </button>
            <button
              type="button"
              onClick={startSprintAiFirst}
              className="btn-tactile-sky px-5 py-3.5 rounded-2xl text-sm font-extrabold flex items-center gap-2 cursor-pointer"
            >
              <MessageCircle className="w-4 h-4" />
              <span>AIから質問してもらって60秒チャレンジ</span>
            </button>
            <button
              type="button"
              onClick={() => {
                soundFX.playTileClick();
                setPhase('ready');
              }}
              className="btn-tactile-neutral px-4 py-3.5 rounded-2xl text-xs font-extrabold flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>テーマを選び直す</span>
            </button>
          </div>
          </div>
        );
      })()}
    </div>
  );
};
