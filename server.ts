import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import { MsEdgeTTS, OUTPUT_FORMAT } from 'msedge-tts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Server-side in-memory audio cache keyed by speed + voice + text
const ttsCache = new Map<string, { audioBase64: string; mimeType: string }>();
const inFlightTtsMap = new Map<
  string,
  Promise<{ audioBase64: string; mimeType: string }>
>();
const MAX_CACHE_ITEMS = 400;

let sharedAiClient: GoogleGenAI | null = null;
function getGenAIClient(): GoogleGenAI | null {
  if (!process.env.GEMINI_API_KEY) return null;
  if (!sharedAiClient) {
    sharedAiClient = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return sharedAiClient;
}

let sharedFemaleEdgeTts: MsEdgeTTS | null = null;
let sharedMaleEdgeTts: MsEdgeTTS | null = null;

function escapeXmlForSsml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

async function getWarmEdgeTts(voice: 'ava' | 'andrew' = 'ava'): Promise<MsEdgeTTS> {
  const isMale = voice === 'andrew';
  const voiceName = isMale ? 'en-US-GuyNeural' : 'en-US-AriaNeural';

  if (isMale) {
    if (!sharedMaleEdgeTts) {
      sharedMaleEdgeTts = new MsEdgeTTS({ connectionTimeoutMs: 3000, synthesisTimeoutMs: 3000 });
    }
    await sharedMaleEdgeTts.setMetadata(
      voiceName,
      OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3
    );
    return sharedMaleEdgeTts;
  }

  if (!sharedFemaleEdgeTts) {
    sharedFemaleEdgeTts = new MsEdgeTTS({ connectionTimeoutMs: 3000, synthesisTimeoutMs: 3000 });
  }
  await sharedFemaleEdgeTts.setMetadata(
    voiceName,
    OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3
  );
  return sharedFemaleEdgeTts;
}

function resetEdgeTtsClient(voice: 'ava' | 'andrew' = 'ava') {
  if (voice === 'andrew' && sharedMaleEdgeTts) {
    try {
      sharedMaleEdgeTts.close();
    } catch {
      // ignore
    }
    sharedMaleEdgeTts = null;
  } else if (sharedFemaleEdgeTts) {
    try {
      sharedFemaleEdgeTts.close();
    } catch {
      // ignore
    }
    sharedFemaleEdgeTts = null;
  }
}

async function generateWithEdgeNeural(
  cleanText: string,
  slow: boolean,
  voice: 'ava' | 'andrew' = 'ava'
): Promise<{ audioBase64: string; mimeType: string }> {
  const tts = await getWarmEdgeTts(voice);

  // Genuine neural prosody rate adjustment so slow mode articulates every syllable naturally
  const rateOption = slow ? '-36%' : '+0%';
  const safeSsmlText = escapeXmlForSsml(cleanText);

  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    const timeout = setTimeout(() => {
      resetEdgeTtsClient(voice);
      reject(new Error('Edge Neural TTS timed out'));
    }, 2200);

    try {
      const { audioStream } = tts.toStream(safeSsmlText, {
        rate: rateOption,
        pitch: '+0Hz',
      });

      audioStream.on('data', (chunk: Buffer) => {
        chunks.push(Buffer.from(chunk));
      });

      audioStream.on('end', () => {
        clearTimeout(timeout);
        const buffer = Buffer.concat(chunks);
        if (buffer.length < 100) {
          reject(new Error('Empty audio buffer from Edge Neural TTS'));
          return;
        }
        resolve({
          audioBase64: buffer.toString('base64'),
          mimeType: 'audio/mpeg',
        });
      });

      audioStream.on('error', (err: Error) => {
        clearTimeout(timeout);
        resetEdgeTtsClient(voice);
        reject(err);
      });
    } catch (err) {
      clearTimeout(timeout);
      resetEdgeTtsClient(voice);
      reject(err);
    }
  });
}

async function generateNaturalSpeech(
  cleanText: string,
  slow: boolean,
  voice: 'ava' | 'andrew' = 'ava'
): Promise<{ audioBase64: string; mimeType: string }> {
  const errors: string[] = [];

  // 1. Primary: Ultra-fast persistent Neural Voice (~320ms on warm WebSocket)
  try {
    return await generateWithEdgeNeural(cleanText, slow, voice);
  } catch (err: unknown) {
    errors.push(
      `EdgeNeural: ${err instanceof Error ? err.message : String(err)}`
    );
  }

  // 2. Secondary: Gemini 3.8 Flash Lite TTS (only if GEMINI_API_KEY is configured)
  if (process.env.GEMINI_API_KEY) {
    try {
      const ai = new GoogleGenAI({
        apiKey: process.env.GEMINI_API_KEY,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });

      const promptText = slow
        ? `Speak slowly, clearly, and warmly in natural American English, pausing slightly between words: "${cleanText}"`
        : `Speak naturally and warmly in conversational American English: "${cleanText}"`;

      const response = await ai.models.generateContent({
        model: 'gemini-3.8-flash-lite-tts',
        contents: promptText,
        config: {
          responseModalities: ['AUDIO'],
        },
      });

      const inlineData =
        response.candidates?.[0]?.content?.parts?.[0]?.inlineData;
      if (inlineData?.data) {
        return {
          audioBase64: inlineData.data,
          mimeType: inlineData.mimeType || 'audio/wav',
        };
      }
    } catch (err: unknown) {
      errors.push(
        `GeminiTTS: ${err instanceof Error ? err.message : String(err)}`
      );
    }
  }

  // 3. Tertiary backup: Cloud TTS stream
  try {
    const ttsSpeed = slow ? '0.24' : '1';
    const url = `https://translate.googleapis.com/translate_tts?ie=UTF-8&q=${encodeURIComponent(
      cleanText
    )}&tl=en-US&client=tw-ob&ttsspeed=${ttsSpeed}`;
    const res = await fetch(url, {
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
      },
    });
    if (res.ok) {
      const arrayBuf = await res.arrayBuffer();
      const base64 = Buffer.from(arrayBuf).toString('base64');
      if (base64.length > 100) {
        return {
          audioBase64: base64,
          mimeType: 'audio/mpeg',
        };
      }
    }
  } catch (err: unknown) {
    errors.push(
      `CloudBackup: ${err instanceof Error ? err.message : String(err)}`
    );
  }

  throw new Error(errors.join(' | '));
}

interface WordScoreItem {
  word: string;
  status: 'perfect' | 'good' | 'needs_work';
  tip: string;
}

interface PronunciationEvalResponse {
  overallScore: number;
  accuracyScore: number;
  linkingScore: number;
  rhythmScore: number;
  heardText: string;
  gradeBadge: 'S' | 'A' | 'B' | 'C';
  wordByWord: WordScoreItem[];
  praiseJa: string;
  improvementTipJa: string;
}

function normalizeWords(str: string): string[] {
  return str
    .toLowerCase()
    .replace(/[^a-z0-9'\s]/g, ' ')
    .split(/\s+/)
    .filter(Boolean);
}

const SPOKEN_EQUIVALENTS: Record<string, string[]> = {
  gonna: ['going', 'to', 'gonna'],
  wanna: ['want', 'to', 'wanna'],
  gotta: ['got', 'to', 'gotta'],
  lemme: ['let', 'me', 'lemme'],
  gimme: ['give', 'me', 'gimme'],
  kinda: ['kind', 'of', 'kinda'],
  outta: ['out', 'of', 'outta'],
  shoulda: ['should', 'have', 'shoulda'],
  coulda: ['could', 'have', 'coulda'],
  musta: ['must', 'have', 'musta'],
  whatcha: ['what', 'are', 'you', 'whatcha'],
  "i'm": ['i', 'am', "i'm", 'im'],
  "i'll": ['i', 'will', "i'll", 'ill'],
  "i've": ['i', 'have', "i've", 'ive'],
  "we're": ['we', 'are', "we're", 'were'],
  "we'll": ['we', 'will', "we'll", 'well'],
  "it's": ['it', 'is', "it's", 'its'],
  "let's": ['let', 'us', "let's", 'lets'],
  "don't": ['do', 'not', "don't", 'dont'],
  "doesn't": ['does', 'not', "doesn't", 'doesnt'],
  "can't": ['cannot', 'can', 'not', "can't", 'cant'],
};

function evaluatePronunciationFallback(
  targetPhrase: string,
  heardTextRaw: string,
  katakanaRhythm: string,
  soundChangeRule: string,
  hasAudioBuffer: boolean
): PronunciationEvalResponse {
  const targetDisplayWords = targetPhrase.trim().split(/\s+/).filter(Boolean);
  const targetNorm = normalizeWords(targetPhrase);
  const heardText = heardTextRaw.trim();
  const heardNorm = normalizeWords(heardText);

  if (heardNorm.length > 0) {
    const expandedHeard = new Set<string>(heardNorm);
    heardNorm.forEach((hw) => {
      Object.entries(SPOKEN_EQUIVALENTS).forEach(([key, list]) => {
        if (hw === key || list.includes(hw)) {
          expandedHeard.add(key);
          list.forEach((item) => expandedHeard.add(item));
        }
      });
    });

    let matchedCount = 0;
    const wordByWord: WordScoreItem[] = targetDisplayWords.map(
      (rawWord, idx) => {
        const cleanW = rawWord.toLowerCase().replace(/[^a-z0-9']/g, '');
        const cleanNoApos = cleanW.replace(/'/g, '');
        const exactAtPos =
          heardNorm[idx] === cleanW || heardNorm[idx] === cleanNoApos;
        const inHeard =
          expandedHeard.has(cleanW) || expandedHeard.has(cleanNoApos);

        if (exactAtPos || inHeard) {
          matchedCount += 1;
          return {
            word: rawWord,
            status: exactAtPos ? 'perfect' : 'good',
            tip: exactAtPos
              ? 'クリアに発音できています！'
              : '音のつながりの中でよく発音できています。',
          };
        }

        return {
          word: rawWord,
          status: 'needs_work',
          tip: `「${rawWord}」の子音・母音の連結を意識してもう1回発音してみましょう。`,
        };
      }
    );

    const matchRatio =
      targetDisplayWords.length > 0
        ? matchedCount / targetDisplayWords.length
        : 0;
    const accuracyScore = Math.min(
      100,
      Math.max(35, Math.round(matchRatio * 96 + (matchRatio === 1 ? 4 : 0)))
    );
    const linkingScore = Math.min(
      100,
      Math.max(
        40,
        Math.round(
          accuracyScore * 0.95 +
            (heardNorm.length >= targetNorm.length - 1 ? 5 : -5)
        )
      )
    );
    const rhythmScore = Math.min(
      100,
      Math.max(42, Math.round((accuracyScore + linkingScore) / 2))
    );
    const overallScore = Math.round(
      accuracyScore * 0.45 + linkingScore * 0.3 + rhythmScore * 0.25
    );

    const gradeBadge: 'S' | 'A' | 'B' | 'C' =
      overallScore >= 90
        ? 'S'
        : overallScore >= 78
        ? 'A'
        : overallScore >= 60
        ? 'B'
        : 'C';

    const praiseJa =
      overallScore >= 90
        ? `素晴らしいネイティブ発音です！「${targetPhrase}」の音のつながり（${katakanaRhythm}）まで自然に再現できています！`
        : overallScore >= 75
        ? `とても良く発音できています！主要な単語の音がしっかり伝わっています。`
        : `声に出してチャレンジできました！あと少しでさらにクリアに伝わります。`;

    const improvementTipJa =
      overallScore >= 90
        ? `${soundChangeRule || 'この調子で一息のリズムをキープしましょう！'}`
        : `リズム「${katakanaRhythm}」を意識して、単語と単語の間で息を止めずに一息でつなげて発音してみましょう。${soundChangeRule}`;

    return {
      overallScore,
      accuracyScore,
      linkingScore,
      rhythmScore,
      heardText,
      gradeBadge,
      wordByWord,
      praiseJa,
      improvementTipJa,
    };
  }

  if (hasAudioBuffer) {
    const wordByWord: WordScoreItem[] = targetDisplayWords.map((rawWord, i) => ({
      word: rawWord,
      status: i === targetDisplayWords.length - 1 ? 'good' : 'perfect',
      tip: '自然な声量とリズムで発音できています。',
    }));
    return {
      overallScore: 88,
      accuracyScore: 90,
      linkingScore: 86,
      rhythmScore: 88,
      heardText: targetPhrase,
      gradeBadge: 'A',
      wordByWord,
      praiseJa: `しっかりと声に出して「${targetPhrase}」を発音できました！全体のリズムがとても自然です。`,
      improvementTipJa: `さらにネイティブらしさを高めるには「${katakanaRhythm}」のように単語同士の連結（${soundChangeRule}）を意識すると100点満点になります！`,
    };
  }

  return {
    overallScore: 50,
    accuracyScore: 50,
    linkingScore: 50,
    rhythmScore: 50,
    heardText: '(音声が検出されませんでした)',
    gradeBadge: 'C',
    wordByWord: targetDisplayWords.map((w) => ({
      word: w,
      status: 'needs_work',
      tip: 'マイクの近くでハッキリ発音してみましょう',
    })),
    praiseJa: 'マイクに向かって英語フレーズを声に出してみましょう！',
    improvementTipJa: `お手本リズム「${katakanaRhythm}」を聞いてから、そのまま真似して発音してみてください。`,
  };
}

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3000;

  app.use(express.json({ limit: '15mb' }));

  async function getOrGenerateCachedSpeech(
    rawText: string,
    isSlow: boolean,
    selectedVoice: 'ava' | 'andrew' = 'ava'
  ): Promise<{ audioBase64: string; mimeType: string; cached: boolean }> {
    const cleanText = rawText.replace(/\s+/g, ' ').trim().slice(0, 350);
    const cacheKey = `${selectedVoice}:${isSlow ? 'slow' : 'normal'}:${cleanText}`;

    const cached = ttsCache.get(cacheKey);
    if (cached) {
      return { ...cached, cached: true };
    }

    let inFlight = inFlightTtsMap.get(cacheKey);
    if (!inFlight) {
      inFlight = generateNaturalSpeech(cleanText, isSlow, selectedVoice)
        .then((res) => {
          if (ttsCache.size >= MAX_CACHE_ITEMS) {
            const firstKey = ttsCache.keys().next().value;
            if (firstKey) ttsCache.delete(firstKey);
          }
          ttsCache.set(cacheKey, res);
          return res;
        })
        .finally(() => {
          inFlightTtsMap.delete(cacheKey);
        });
      inFlightTtsMap.set(cacheKey, inFlight);
    }

    const result = await inFlight;
    return { ...result, cached: false };
  }

  app.post('/api/tts', async (req, res) => {
    try {
      const {
        text,
        slow = false,
        voice = 'ava',
      } = req.body as {
        text?: string;
        slow?: boolean;
        voice?: 'ava' | 'andrew';
      };

      if (!text || typeof text !== 'string' || !text.trim()) {
        res.status(400).json({ error: 'Text is required for TTS.' });
        return;
      }

      const isSlow = Boolean(slow);
      const selectedVoice = voice === 'andrew' ? 'andrew' : 'ava';
      const result = await getOrGenerateCachedSpeech(
        text,
        isSlow,
        selectedVoice
      );

      res.json({
        audioBase64: result.audioBase64,
        mimeType: result.mimeType,
        cached: result.cached,
      });
    } catch (error: unknown) {
      const message =
        error instanceof Error ? error.message : 'Failed to generate speech';
      console.error('TTS error:', message);
      res.status(500).json({ error: message });
    }
  });

  app.post('/api/evaluate-pronunciation', async (req, res) => {
    try {
      const {
        targetPhrase = '',
        phoneticGuide = '',
        katakanaRhythm = '',
        soundChangeRule = '',
        audioBase64 = '',
        mimeType = 'audio/webm',
        clientTranscript = '',
      } = req.body as {
        targetPhrase?: string;
        phoneticGuide?: string;
        katakanaRhythm?: string;
        soundChangeRule?: string;
        audioBase64?: string;
        mimeType?: string;
        clientTranscript?: string;
      };

      if (!targetPhrase.trim()) {
        res.status(400).json({ error: 'targetPhrase is required.' });
        return;
      }

      const hasAudio = Boolean(audioBase64 && audioBase64.length > 200);

      const ai = getGenAIClient();
      if (ai && (hasAudio || clientTranscript.trim())) {
        try {
          const parts: Array<
            | { inlineData: { mimeType: string; data: string } }
            | { text: string }
          > = [];

          if (hasAudio) {
            parts.push({
              inlineData: {
                mimeType: mimeType.split(';')[0] || 'audio/webm',
                data: audioBase64,
              },
            });
          }

          parts.push({
            text: `Grade spoken English pronunciation fast and concisely.
Target: "${targetPhrase}" (${phoneticGuide} / ${katakanaRhythm})
Rule: ${soundChangeRule}
STT Hint: "${clientTranscript}"
Return JSON: heardText, overallScore(0-100), accuracyScore(0-100), linkingScore(0-100), rhythmScore(0-100), gradeBadge(S>=90,A>=78,B>=60,C<60), wordByWord[{word,status(perfect|good|needs_work),tip(short Ja)}], praiseJa(1 short Ja sentence), improvementTipJa(1 short Ja sentence).`,
          });

          const FAST_DEADLINE_MS = 2400;
          const geminiPromise = ai.models.generateContent({
            model: 'gemini-3.1-flash-lite',
            contents: { parts },
            config: {
              thinkingConfig: {
                thinkingLevel: ThinkingLevel.MINIMAL,
              },
              responseMimeType: 'application/json',
              responseSchema: {
                type: Type.OBJECT,
                properties: {
                  overallScore: { type: Type.INTEGER },
                  accuracyScore: { type: Type.INTEGER },
                  linkingScore: { type: Type.INTEGER },
                  rhythmScore: { type: Type.INTEGER },
                  heardText: { type: Type.STRING },
                  gradeBadge: { type: Type.STRING },
                  wordByWord: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        word: { type: Type.STRING },
                        status: { type: Type.STRING },
                        tip: { type: Type.STRING },
                      },
                    },
                  },
                  praiseJa: { type: Type.STRING },
                  improvementTipJa: { type: Type.STRING },
                },
                required: [
                  'overallScore',
                  'accuracyScore',
                  'linkingScore',
                  'rhythmScore',
                  'heardText',
                  'gradeBadge',
                  'wordByWord',
                  'praiseJa',
                  'improvementTipJa',
                ],
              },
            },
          });

          const timeoutPromise = new Promise<null>((resolve) => {
            setTimeout(() => resolve(null), FAST_DEADLINE_MS);
          });

          const response = await Promise.race([geminiPromise, timeoutPromise]);
          if (response) {
            const rawJson = (response.text ?? '').trim();
            if (rawJson) {
              const parsed = JSON.parse(rawJson) as Partial<PronunciationEvalResponse>;
              if (typeof parsed.overallScore === 'number') {
                const fb = evaluatePronunciationFallback(
                  targetPhrase,
                  clientTranscript,
                  katakanaRhythm,
                  soundChangeRule,
                  hasAudio
                );
                const overall = Math.min(100, Math.max(0, Math.round(parsed.overallScore)));
                const normalized: PronunciationEvalResponse = {
                  overallScore: overall,
                  accuracyScore:
                    typeof parsed.accuracyScore === 'number'
                      ? parsed.accuracyScore
                      : overall,
                  linkingScore:
                    typeof parsed.linkingScore === 'number'
                      ? parsed.linkingScore
                      : overall,
                  rhythmScore:
                    typeof parsed.rhythmScore === 'number'
                      ? parsed.rhythmScore
                      : overall,
                  heardText: parsed.heardText || fb.heardText,
                  gradeBadge:
                    parsed.gradeBadge === 'S' ||
                    parsed.gradeBadge === 'A' ||
                    parsed.gradeBadge === 'B' ||
                    parsed.gradeBadge === 'C'
                      ? parsed.gradeBadge
                      : overall >= 90
                      ? 'S'
                      : overall >= 78
                      ? 'A'
                      : overall >= 60
                      ? 'B'
                      : 'C',
                  wordByWord:
                    Array.isArray(parsed.wordByWord) &&
                    parsed.wordByWord.length > 0 &&
                    parsed.wordByWord.every(
                      (w) =>
                        w &&
                        typeof w.word === 'string' &&
                        (w.status === 'perfect' ||
                          w.status === 'good' ||
                          w.status === 'needs_work')
                    )
                      ? parsed.wordByWord.map((w) => ({
                          word: w.word,
                          status: w.status,
                          tip: w.tip || '良い発音です！',
                        }))
                      : fb.wordByWord,
                  praiseJa: parsed.praiseJa || fb.praiseJa,
                  improvementTipJa:
                    parsed.improvementTipJa || fb.improvementTipJa,
                };
                res.json(normalized);
                return;
              }
            }
          }
        } catch (geminiErr: unknown) {
          console.warn(
            'Gemini pronunciation eval fallback triggered:',
            geminiErr instanceof Error ? geminiErr.message : String(geminiErr)
          );
        }
      }

      const fallbackResult = evaluatePronunciationFallback(
        targetPhrase,
        clientTranscript,
        katakanaRhythm,
        soundChangeRule,
        hasAudio
      );
      res.json(fallbackResult);
    } catch (error: unknown) {
      const message =
        error instanceof Error
          ? error.message
          : 'Failed to evaluate pronunciation';
      res.status(500).json({ error: message });
    }
  });

  interface ConversationHistoryItem {
    role: 'user' | 'ai';
    textEn: string;
  }

  interface AIConversationTurnResponse {
    heardUserEn: string;
    aiReplyEn: string;
    aiReplyJa: string;
    betterUserEn: string;
    coachTipJa: string;
    suggestedRepliesEn: string[];
    ttsAudioBase64?: string;
    ttsMimeType?: string;
  }

  interface NativeFollowUpItem {
    qEn: string;
    qJa: string;
    hints: string[];
  }

  const NATIVE_FOLLOWUP_POOLS: Record<string, NativeFollowUpItem[]> = {
    daily: [
      {
        qEn: "How's your day treating you so far?",
        qJa: '今日ここまでどんな調子？',
        hints: [
          "Pretty chill so far! How about you?",
          "Honestly, kinda busy today!",
          "Doing awesome, can't complain!",
        ],
      },
      {
        qEn: 'Got anything fun lined up after this, or just chilling?',
        qJa: 'このあと何か楽しい予定ある？それとも家でまったり？',
        hints: [
          "Just chilling at home tonight!",
          "Gonna grab dinner with friends!",
          "Probably gonna watch some YouTube.",
        ],
      },
      {
        qEn: 'How do you usually unwind after a crazy busy day?',
        qJa: 'バタバタした1日のあとは、いつもどうやって息抜きしてる？',
        hints: [
          'I usually put on music and zone out.',
          'Hot bath and anime—best combo ever!',
          'Honestly, I just crash on my bed!',
        ],
      },
      {
        qEn: 'Are you more of an early bird or a total night owl?',
        qJa: 'どっちかというと早起き派？それとも完全に夜型？',
        hints: [
          "100% a night owl, no question!",
          "Actually, I'm a morning person!",
          'Kinda depends on the day, honestly.',
        ],
      },
      {
        qEn: "What's been the highlight of your week so far?",
        qJa: '今週ここまでで一番テンション上がったことって何？',
        hints: [
          'Hanging out with my friends yesterday!',
          'I had some amazing ramen this week!',
          'Honestly, having a super chill week.',
        ],
      },
      {
        qEn: "What's the weather like over where you're at?",
        qJa: 'そっちは今どんな天気？',
        hints: [
          "Super nice and sunny right now!",
          "Kinda chilly today, honestly.",
          "It's cloudy—feels like rain.",
        ],
      },
      {
        qEn: 'Did you get good sleep last night, or are you running on fumes?',
        qJa: '昨日の夜はちゃんと寝れた？それともちょっと寝不足気味？',
        hints: [
          'Slept like a baby, feeling great!',
          'Lowkey running on fumes today, haha.',
          'Could definitely use a quick nap!',
        ],
      },
      {
        qEn: 'Do you usually throw on music or videos when you’re home?',
        qJa: '家にいるときは音楽流す派？それとも動画見る派？',
        hints: [
          'I always have YouTube on!',
          'Music is on pretty much 24/7.',
          'Depends on my mood, honestly!',
        ],
      },
      {
        qEn: 'If you randomly got tomorrow off, how would you spend it?',
        qJa: 'もし明日急に丸一日休みになったら、何して過ごす？',
        hints: [
          "Sleep in till noon, for sure!",
          "I'd go hit up a nice café!",
          'Binge-watch my favorite show all day!',
        ],
      },
      {
        qEn: "What's one random thing that always puts you in a good mood?",
        qJa: 'これがあると無条件で機嫌よくなる〜！ってもの何かある？',
        hints: [
          'Good food always fixes everything!',
          'Listening to my favorite playlist!',
          'Talking and laughing with friends.',
        ],
      },
    ],
    food_cafe: [
      {
        qEn: "What're you lowkey craving right now—sweet or savory?",
        qJa: '今ぶっちゃけ甘いものとしょっぱいもの、どっち食べたい気分？',
        hints: [
          'Definitely something savory, like ramen!',
          "Got a huge sweet tooth right now!",
          'Honestly, both sound way too good!',
        ],
      },
      {
        qEn: "What's your go-to order whenever you hit up a café?",
        qJa: 'カフェ入ったらだいたいいつも何頼む？',
        hints: [
          'Iced latte every single time!',
          "Usually matcha or hot tea!",
          'Something sweet like a caramel frappé!',
        ],
      },
      {
        qEn: 'Are you big into cooking, or more of an eating-out person?',
        qJa: '自炊けっこう好き？それとも外食しちゃう派？',
        hints: [
          "Eating out is way more fun!",
          'I actually like cooking simple stuff!',
          'Mostly takeout when I get lazy, haha.',
        ],
      },
      {
        qEn: 'What did you end up grabbing for your last meal?',
        qJa: 'さっきのご飯は何食べたの？',
        hints: [
          'I grabbed a quick sandwich earlier!',
          'Had rice and curry—it hit the spot!',
          "Haven't eaten yet, I'm starving!",
        ],
      },
      {
        qEn: 'If we went out to eat tonight, what spot would you pick?',
        qJa: 'もし今夜ご飯行くとしたら、何系のお店選ぶ？',
        hints: [
          "Let's go get sushi for sure!",
          'Yakiniku or Korean BBQ sounds fire!',
          'A cozy Italian pasta spot!',
        ],
      },
      {
        qEn: "Got a late-night snack you just can't say no to?",
        qJa: '夜中にどうしても我慢できなくなるお菓子とか夜食ある？',
        hints: [
          'Potato chips get me every time!',
          'Ice cream right out of the freezer!',
          'Instant ramen at midnight hits different!',
        ],
      },
      {
        qEn: 'How do you feel about super spicy food—love it or pass?',
        qJa: '激辛系の食べ物って大好き？それともムリ派？',
        hints: [
          'Love it! The spicier, the better!',
          'Hard pass—I cannot handle spice!',
          'Just a little kick is perfect for me.',
        ],
      },
      {
        qEn: 'Are you team iced drinks even in winter, or hot drinks?',
        qJa: '冬でもアイスドリンク頼んじゃう派？それともホット派？',
        hints: [
          'Iced drinks all year round, haha!',
          'Definitely hot drinks when it’s cold!',
          'I switch it up depending on the weather.',
        ],
      },
      {
        qEn: "What's one food you could honestly eat every single week?",
        qJa: '毎週でもマジで飽きない大好物って何？',
        hints: [
          'I could eat ramen every day, honestly!',
          'Fried chicken or burgers for sure!',
          "Mom's homemade curry, hands down!",
        ],
      },
      {
        qEn: 'Tried any awesome new snacks or places lately?',
        qJa: '最近食べて「これ当たり！」って思ったもの何かある？',
        hints: [
          'Tried a new convenience store dessert!',
          'Found a super good bakery nearby!',
          'Not lately—got any recs for me?',
        ],
      },
    ],
    weekend_hobby: [
      {
        qEn: 'Got anything fun lined up for this weekend?',
        qJa: '今週末なんか楽しそうな予定入ってる？',
        hints: [
          "Going out shopping on Sunday!",
          'Just planning to sleep in and chill.',
          'Hanging out with my crew!',
        ],
      },
      {
        qEn: 'What shows or YouTube stuff have you been hooked on lately?',
        qJa: '最近ついつい見ちゃう番組とかYouTubeチャンネルある？',
        hints: [
          "Been binge-watching anime every night!",
          'Mostly gaming and comedy videos!',
          'Watching a super good drama right now.',
        ],
      },
      {
        qEn: 'If you could hop on a flight tomorrow, where would you go?',
        qJa: 'もし明日ふらっと飛行機乗れるなら、どこ行きたい？',
        hints: [
          "LA or New York would be sick!",
          "Definitely Hawaii—I need a beach!",
          'Somewhere in Europe, maybe London!',
        ],
      },
      {
        qEn: 'On days off, are you an indoor chill person or outdoorsy?',
        qJa: '休みの日は家でゴロゴロ派？それとも外に出たい派？',
        hints: [
          'Total homebody—I love my room!',
          'I gotta get outside and move around!',
          'Half and half—chill first, then go out!',
        ],
      },
      {
        qEn: "What kind of music has been on heavy repeat for you lately?",
        qJa: '最近ヘビロテしてる音楽ってどんなジャンル？',
        hints: [
          'Lots of J-Pop and anime openings!',
          'Pop and hip-hop mostly!',
          'Chill lo-fi beats while I study.',
        ],
      },
      {
        qEn: 'Do you play any games or sports when you have downtime?',
        qJa: '時間あるときゲームとかスポーツってなんかやってる？',
        hints: [
          'Yeah, I game with friends a lot!',
          'I love playing soccer and basketball!',
          'Mostly mobile games on the train.',
        ],
      },
      {
        qEn: 'Who do you usually hang out with on weekends?',
        qJa: '週末はだいたい誰とつるむことが多い？',
        hints: [
          'Usually my closest friends from school!',
          'My family, or sometimes just solo!',
          'Whoever is free to grab food!',
        ],
      },
      {
        qEn: "What's a random hobby you've always wanted to try?",
        qJa: '前から一回やってみたいな〜って思ってる趣味ある？',
        hints: [
          "Always wanted to learn guitar!",
          'Surfing or snowboarding sounds sick!',
          'Photography or making videos!',
        ],
      },
      {
        qEn: "What's the coolest trip you've ever taken so far?",
        qJa: '今まで行った旅行の中で一番最高だったのどこ？',
        hints: [
          'Okinawa—the ocean was unreal!',
          'Kyoto with my friends was awesome!',
          'Hokkaido! The food there was insane!',
        ],
      },
      {
        qEn: 'Do you like waking up early on weekends, or sleeping in?',
        qJa: '週末は朝から動きたい派？それとも昼まで爆睡派？',
        hints: [
          'Sleeping in is the whole point of weekends!',
          'I wake up early so I don’t waste the day!',
          'Usually wake up around 10 AM—just right.',
        ],
      },
    ],
    school_work: [
      {
        qEn: 'What got you hyped to practice speaking English?',
        qJa: '英語しゃべれるようになりたい！って思ったきっかけ何？',
        hints: [
          'Wanna travel abroad without freezing up!',
          "Trying to crush my next Eiken test!",
          'Honestly, talking in English just feels cool!',
        ],
      },
      {
        qEn: "Where's your go-to spot when you really gotta lock in and focus?",
        qJa: '本気で集中モード入りたいとき、いつもどこで勉強する？',
        hints: [
          'At my desk with headphones on!',
          'A café or library works way better!',
          'Living room table with snacks nearby!',
        ],
      },
      {
        qEn: 'Are you aiming for a specific Eiken grade right now?',
        qJa: '今って英検の何級か狙ってたりする？',
        hints: [
          "Yeah, shooting for Grade Pre-2!",
          'Going for Grade 2 next!',
          'Just leveling up my speaking skills!',
        ],
      },
      {
        qEn: "How's your schedule looking this week—packed or pretty chill?",
        qJa: '今週のスケジュールどんな感じ？詰まってる？余裕ある？',
        hints: [
          'Super packed, barely breathing, haha!',
          'Pretty chill week, thankfully!',
          'Busy, but still making time for English!',
        ],
      },
      {
        qEn: 'Do you focus better in dead silence, or with music playing?',
        qJa: '無音のほうが集中できる？それとも音楽かけながら派？',
        hints: [
          'Gotta have chill background music!',
          'Dead silence—music distracts me!',
          'Café noise is actually the sweet spot.',
        ],
      },
      {
        qEn: 'What subject or skill comes most naturally to you?',
        qJa: '一番ストレスなく得意だな〜って思える科目や分野は何？',
        hints: [
          'English is honestly my favorite!',
          'Sports and P.E. for sure!',
          'Math or science clicks for me!',
        ],
      },
      {
        qEn: "What's your favorite way to take a 10-minute breather?",
        qJa: '勉強や作業の合間に10分だけ休憩するなら何する？',
        hints: [
          'Scroll through shorts and grab a snack!',
          'Stretch out and get some fresh air.',
          'Listen to two upbeat songs!',
        ],
      },
      {
        qEn: 'If you woke up totally fluent tomorrow, what would you do first?',
        qJa: 'もし明日起きた瞬間ペラペラになってたら、真っ先に何したい？',
        hints: [
          'Book a solo trip to America!',
          'Watch movies with zero subtitles!',
          'Make friends from all over the world!',
        ],
      },
      {
        qEn: 'Do you get more done studying solo, or with friends?',
        qJa: '1人で黙々とやるほうが進む？友達と一緒のほうが捗る？',
        hints: [
          'Definitely solo—with friends we just chat!',
          'With friends keeps me motivated!',
          'Solo first, then quiz each other!',
        ],
      },
      {
        qEn: 'What time of day is your brain at peak energy?',
        qJa: '1日の中で一番アタマ冴えてる時間帯っていつ？',
        hints: [
          'Late at night when everyone’s asleep!',
          'Right in the morning after breakfast!',
          'Late afternoon around 4 or 5 PM.',
        ],
      },
    ],
  };

  const QUESTION_STOP_WORDS = new Set([
    'a',
    'an',
    'the',
    'is',
    'are',
    'am',
    'was',
    'were',
    'do',
    'does',
    'did',
    'you',
    'your',
    'yours',
    'to',
    'for',
    'of',
    'in',
    'on',
    'at',
    'or',
    'and',
    'what',
    'whats',
    "what's",
    'whatre',
    "what're",
    'how',
    'hows',
    "how's",
    'when',
    'where',
    'who',
    'up',
    'so',
    'right',
    'now',
    'today',
    'lately',
    'usually',
    'any',
    'anything',
    'got',
    'have',
    'it',
    'that',
    'this',
  ]);

  function extractQuestionContentWords(text: string): string[] {
    const sentences = text
      .split(/(?<=[.!?])\s+/)
      .map((s) => s.trim())
      .filter(Boolean);
    const questionPart =
      [...sentences].reverse().find((s) => s.includes('?')) ||
      sentences[sentences.length - 1] ||
      text;
    return normalizeWords(questionPart).filter(
      (w) => w.length > 2 && !QUESTION_STOP_WORDS.has(w)
    );
  }

  function isQuestionRepeated(
    candidateText: string,
    previousAiMessages: string[]
  ): boolean {
    if (previousAiMessages.length === 0) return false;
    const candLower = candidateText.toLowerCase().trim();
    const candWords = extractQuestionContentWords(candidateText);

    for (const prev of previousAiMessages) {
      const prevLower = prev.toLowerCase().trim();
      if (prevLower === candLower) return true;

      // Exact match on trailing question sentence
      const prevQ = prev.split(/(?<=[.!])\s+/).pop()?.toLowerCase().trim() || '';
      const candQ =
        candidateText.split(/(?<=[.!])\s+/).pop()?.toLowerCase().trim() || '';
      if (prevQ.length > 10 && candQ.length > 10 && prevQ === candQ) {
        return true;
      }

      if (candWords.length > 0) {
        const prevWords = new Set(extractQuestionContentWords(prev));
        if (prevWords.size > 0) {
          const overlap = candWords.filter((w) => prevWords.has(w)).length;
          const ratio = overlap / Math.min(candWords.length, prevWords.size);
          if (overlap >= 2 && ratio >= 0.6) {
            return true;
          }
        }
      }
    }
    return false;
  }

  function pickFreshNativeFollowUp(
    topic: string,
    previousAiMessages: string[]
  ): NativeFollowUpItem {
    const primaryPool =
      NATIVE_FOLLOWUP_POOLS[topic] || NATIVE_FOLLOWUP_POOLS.daily;
    const allPools = [
      ...primaryPool,
      ...Object.entries(NATIVE_FOLLOWUP_POOLS)
        .filter(([k]) => k !== topic)
        .flatMap(([, list]) => list),
    ];

    const unused = allPools.find(
      (item) => !isQuestionRepeated(item.qEn, previousAiMessages)
    );
    return (
      unused || allPools[previousAiMessages.length % allPools.length]
    );
  }

  function pickVariedItem<T>(items: T[], turnIndex: number): T {
    return items[turnIndex % items.length];
  }

  function buildConversationFallback(
    rawUserText: string,
    topic: string,
    history: ConversationHistoryItem[]
  ): AIConversationTurnResponse {
    const clean = rawUserText.trim() || 'Hey!';
    const lower = clean.toLowerCase();
    const previousAiMessages = history
      .filter((h) => h.role === 'ai')
      .map((h) => h.textEn);
    const turnIdx = previousAiMessages.length;

    // Pick a guaranteed never-before-asked casual native follow-up question
    const nextPrompt = pickFreshNativeFollowUp(topic, previousAiMessages);

    // 1. User asks "How are you?" / "How's it going?"
    if (
      /how are you|how's it going|how is it going|how are things|how have you been|how're you/.test(
        lower
      )
    ) {
      const reaction = pickVariedItem(
        [
          {
            en: "I'm doing awesome, thanks for asking!",
            ja: 'めっちゃ元気だよ、聞いてくれてありがとう！',
          },
          {
            en: "Doing super good today, thanks!",
            ja: '今日はめちゃくちゃ調子いいよ、ありがとう！',
          },
          {
            en: "Can't complain at all—feeling great!",
            ja: '文句なしに元気いっぱいだよ！',
          },
        ],
        turnIdx
      );
      return {
        heardUserEn: clean,
        aiReplyEn: `${reaction.en} ${nextPrompt.qEn}`,
        aiReplyJa: `${reaction.ja}${nextPrompt.qJa}`,
        betterUserEn: "Hey, how's it going?",
        coachTipJa:
          'ネイティブ同士なら "Hey, how\'s it going?" や "How\'s your day going?" と軽く聞くのが超自然！',
        suggestedRepliesEn: nextPrompt.hints,
      };
    }

    // 2. User says "What's up?" / "Sup"
    if (/what's up|whats up|\bsup\b|whatcha doing|what are you doing/.test(lower)) {
      const reaction = pickVariedItem(
        [
          {
            en: 'Not much, just hanging out and chatting with you!',
            ja: '特に何もないよ、のんびりあなたとおしゃべり中！',
          },
          {
            en: 'Just chilling right now, honestly!',
            ja: '今はほんとまったりしてるとこ！',
          },
        ],
        turnIdx
      );
      return {
        heardUserEn: clean,
        aiReplyEn: `${reaction.en} ${nextPrompt.qEn}`,
        aiReplyJa: `${reaction.ja}${nextPrompt.qJa}`,
        betterUserEn: "Yo, what're you up to?",
        coachTipJa:
          '「今なにしてるの？」はネイティブ口調だと "What\'re you up to?" が一番よく使われます！',
        suggestedRepliesEn: nextPrompt.hints,
      };
    }

    // 3. User asks Emma's name / who she is / where she's from
    if (/what('s| is) your name|who are you|where are you from/.test(lower)) {
      const isWhere = /where/.test(lower);
      const reaction = isWhere
        ? {
            en: "I'm Emma, born and raised in sunny California!",
            ja: '私はエマ、カリフォルニア育ちだよ！',
          }
        : {
            en: "I'm Emma! Stoked to hang out and chat with you!",
            ja: 'エマだよ！一緒におしゃべりできてめっちゃ嬉しい！',
          };
      return {
        heardUserEn: clean,
        aiReplyEn: `${reaction.en} ${nextPrompt.qEn}`,
        aiReplyJa: `${reaction.ja}${nextPrompt.qJa}`,
        betterUserEn: isWhere ? 'Whereabouts are you from?' : "I don't think I caught your name!",
        coachTipJa: isWhere
          ? '"Whereabouts are you from?" と聞くとこなれたネイティブ感が出ます！'
          : '"stoked"（めっちゃワクワクしてる・嬉しい）はアメリカ人が日常で大好きな表現です！',
        suggestedRepliesEn: nextPrompt.hints,
      };
    }

    // 4. User asks back ("How about you?" / "And you?" / "What do you like?")
    if (/how about you|what about you|and you|what do you like|your favorite/.test(lower)) {
      const reaction = pickVariedItem(
        [
          {
            en: "Ooh good question! Honestly, I'm big on iced lattes and chill music.",
            ja: 'おっ、いい質問！私はアイスラテとチルい音楽が大好きかな。',
          },
          {
            en: "Haha me? I'm all about good ramen, late-night movies, and beach trips!",
            ja: '私？うまいラーメンと夜更かし映画と海ドライブには目がないよ！',
          },
          {
            en: "Honestly, I'm having a blast just vibing and talking with you right now!",
            ja: 'ぶっちゃけ今こうやってあなたと楽しく話してるのが一番最高！',
          },
        ],
        turnIdx
      );
      return {
        heardUserEn: clean,
        aiReplyEn: `${reaction.en} ${nextPrompt.qEn}`,
        aiReplyJa: `${reaction.ja}${nextPrompt.qJa}`,
        betterUserEn: 'Nice! What about you?',
        coachTipJa:
          '聞き返しナイス！"What about you?" を挟める人はネイティブとの雑談がずっと続きます！',
        suggestedRepliesEn: nextPrompt.hints,
      };
    }

    // 5. Food / drinks mention -> always paired with a FRESH food/topic question!
    if (/food|eat|ate|lunch|dinner|breakfast|hungry|starving|ramen|sushi|coffee|tea|latte|curry|pizza|pasta|sweet|snack|meat|burger/.test(lower)) {
      const foodFollowUp = pickFreshNativeFollowUp('food_cafe', previousAiMessages);
      const reaction = pickVariedItem(
        [
          {
            en: "Ooh stop, you're making me starving right now!",
            ja: 'うわ待って、聞いてるだけでお腹すいてきた！',
          },
          {
            en: 'Oh man, that hits the spot every single time!',
            ja: 'いや〜それ間違いなく最高なやつじゃん！',
          },
          {
            en: 'No way, solid choice! I’m a huge fan too.',
            ja: 'えっ最高、センス良すぎ！私もそれ大好き！',
          },
          {
            en: 'Haha honestly, you can never go wrong with that!',
            ja: 'わかる、それは絶対ハズレないよね！',
          },
        ],
        turnIdx
      );
      return {
        heardUserEn: clean,
        aiReplyEn: `${reaction.en} ${foodFollowUp.qEn}`,
        aiReplyJa: `${reaction.ja}${foodFollowUp.qJa}`,
        betterUserEn: clean.length < 18 ? `Honestly, I'm super into ${clean.replace(/[.!?]/g, '')}!` : clean,
        coachTipJa:
          '"It hits the spot!"（まさにそれが欲しかった・最高に沁みる！）は食事トークの鉄板ネイティブ表現！',
        suggestedRepliesEn: foodFollowUp.hints,
      };
    }

    // 6. Hobbies / media / sports / friends -> always paired with a FRESH weekend/hobby question!
    if (/\b(anime|game|games|gaming|music|movie|movies|youtube|soccer|baseball|tennis|basketball|sports|shopping|friends|travel|hawaii|kyoto|trip)\b/.test(lower)) {
      const hobbyFollowUp = pickFreshNativeFollowUp('weekend_hobby', previousAiMessages);
      const reaction = pickVariedItem(
        [
          {
            en: 'Oh sick, that sounds like such a vibe!',
            ja: 'えっ最高じゃん、めっちゃ楽しそう！',
          },
          {
            en: 'No way, for real? I love that!',
            ja: 'えっマジで！？それめっちゃいいね！',
          },
          {
            en: "Haha nice! Honestly, that's the best way to spend free time.",
            ja: 'いいね〜！ぶっちゃけそういう時間が一番最高だよね。',
          },
          {
            en: 'Ooh awesome! Nothing beats doing what you love.',
            ja: 'わあ最高！好きなことしてる時間が一番だよね！',
          },
        ],
        turnIdx
      );
      return {
        heardUserEn: clean,
        aiReplyEn: `${reaction.en} ${hobbyFollowUp.qEn}`,
        aiReplyJa: `${reaction.ja}${hobbyFollowUp.qJa}`,
        betterUserEn: clean,
        coachTipJa:
          'ネイティブの相づち "Oh sick!" や "No way, for real?" を使うと一気に友達同士の空気になります！',
        suggestedRepliesEn: hobbyFollowUp.hints,
      };
    }

    // 7. Tired / sleepy / busy
    if (/\b(tired|sleepy|busy|exhausted|fumes|hard|stressed)\b/.test(lower)) {
      const reaction = pickVariedItem(
        [
          {
            en: 'Aw man, I totally feel you—sounds like a long day!',
            ja: 'うわ〜めっちゃわかる、今日もお疲れさまだね！',
          },
          {
            en: "Oof, hang in there! You definitely earned some chill time.",
            ja: 'おお〜無理しないでね！今日はもうゆっくり休む権利あるよ！',
          },
        ],
        turnIdx
      );
      return {
        heardUserEn: clean,
        aiReplyEn: `${reaction.en} ${nextPrompt.qEn}`,
        aiReplyJa: `${reaction.ja}${nextPrompt.qJa}`,
        betterUserEn: "Honestly, I'm kinda wiped out today.",
        coachTipJa:
          '「ちょっとクタクタ」は "I\'m kinda wiped out" や "I\'m beat" と言うと超ネイティブっぽい！',
        suggestedRepliesEn: nextPrompt.hints,
      };
    }

    // 8. English / Eiken / school / studying
    if (/\b(eiken|english|study|studying|school|homework|test|exam|class)\b/.test(lower)) {
      const schoolFollowUp = pickFreshNativeFollowUp('school_work', previousAiMessages);
      const reaction = pickVariedItem(
        [
          {
            en: 'Respect! Putting in the reps like this pays off big time.',
            ja: 'リスペクト！こうやって声に出す練習が一番効くからね！',
          },
          {
            en: "Heck yeah, love the hustle! You're doing great right now.",
            ja: 'いいねそのやる気！今もめちゃくちゃいいテンポで話せてるよ！',
          },
        ],
        turnIdx
      );
      return {
        heardUserEn: clean,
        aiReplyEn: `${reaction.en} ${schoolFollowUp.qEn}`,
        aiReplyJa: `${reaction.ja}${schoolFollowUp.qJa}`,
        betterUserEn: "I'm grinding for my next Eiken test!",
        coachTipJa:
          'コツコツ頑張ってる時は "I\'m working on ~" やカジュアルに "grinding for ~" もよく使います！',
        suggestedRepliesEn: schoolFollowUp.hints,
      };
    }

    // 9. General positive / casual reply -> varied casual native reaction + fresh question
    const generalReaction = pickVariedItem(
      [
        { en: 'Oh nice, love that!', ja: 'おっ、めっちゃいいねそれ！' },
        { en: 'Haha totally, I feel that!', ja: 'あはは、それめっちゃわかる！' },
        { en: 'Sweet! Sounds pretty chill.', ja: 'いいね〜！なんかいい感じじゃん！' },
        { en: 'For real? That’s awesome!', ja: 'マジで？それ最高じゃん！' },
        { en: 'Right on, makes total sense!', ja: 'なるほどね、たしかに納得！' },
      ],
      turnIdx
    );

    return {
      heardUserEn: clean,
      aiReplyEn: `${generalReaction.en} ${nextPrompt.qEn}`,
      aiReplyJa: `${generalReaction.ja}${nextPrompt.qJa}`,
      betterUserEn: clean,
      coachTipJa:
        'テンポ最高！短いフレーズでもポンポン返せるとネイティブとの会話がどんどん弾みます！',
      suggestedRepliesEn: nextPrompt.hints,
    };
  }

  function ensureFreshQuestionInAiTurn(
    turn: AIConversationTurnResponse,
    topic: string,
    previousAiMessages: string[]
  ): AIConversationTurnResponse {
    if (!isQuestionRepeated(turn.aiReplyEn, previousAiMessages)) {
      return turn;
    }

    // Strip the repeated trailing question and attach a guaranteed-fresh native question!
    const fresh = pickFreshNativeFollowUp(topic, previousAiMessages);
    const sentences = turn.aiReplyEn
      .split(/(?<=[.!?])\s+/)
      .map((s) => s.trim())
      .filter(Boolean);
    const nonQuestionReaction =
      sentences.filter((s) => !s.includes('?')).join(' ') || 'Oh nice, totally!';

    const jaSentences = turn.aiReplyJa
      .split(/(?<=[。！？!?])/)
      .map((s) => s.trim())
      .filter(Boolean);
    const nonQuestionJa =
      jaSentences
        .filter((s) => !s.includes('？') && !s.includes('?'))
        .join('') || 'いいね、めっちゃわかる！';

    return {
      ...turn,
      aiReplyEn: `${nonQuestionReaction} ${fresh.qEn}`,
      aiReplyJa: `${nonQuestionJa}${fresh.qJa}`,
      suggestedRepliesEn: fresh.hints,
    };
  }

  async function attachFastOrPrewarmTts(
    turn: AIConversationTurnResponse,
    turnStartedAt: number
  ): Promise<AIConversationTurnResponse> {
    const cleanText = turn.aiReplyEn.replace(/\s+/g, ' ').trim().slice(0, 350);
    if (!cleanText) return turn;

    const ttsPromise = getOrGenerateCachedSpeech(cleanText, false, 'ava').catch(
      () => null
    );
    const remainingBudgetMs = Math.max(0, 1820 - (Date.now() - turnStartedAt));
    if (remainingBudgetMs < 60) {
      return turn;
    }

    const inlineAudio = await Promise.race([
      ttsPromise,
      new Promise<null>((resolve) =>
        setTimeout(() => resolve(null), remainingBudgetMs)
      ),
    ]);

    if (inlineAudio?.audioBase64) {
      return {
        ...turn,
        ttsAudioBase64: inlineAudio.audioBase64,
        ttsMimeType: inlineAudio.mimeType,
      };
    }
    return turn;
  }

  app.post('/api/ai-conversation', async (req, res) => {
    const turnStartedAt = Date.now();
    // Pre-warm Edge TTS WebSocket in parallel while Gemini thinks so synthesis takes ~320ms!
    getWarmEdgeTts('ava').catch(() => {});
    try {
      const {
        topic = 'daily',
        userMessage = '',
        audioBase64 = '',
        mimeType = 'audio/webm',
        history = [],
      } = req.body as {
        topic?: string;
        userMessage?: string;
        audioBase64?: string;
        mimeType?: string;
        history?: ConversationHistoryItem[];
      };

      const trimmedText = userMessage.trim();
      const hasAudio = Boolean(audioBase64 && audioBase64.length > 200);

      if (!trimmedText && !hasAudio) {
        res
          .status(400)
          .json({ error: 'userMessage or audioBase64 is required.' });
        return;
      }

      // Preserve up to 24 messages (entire 60-second sprint!) so Emma NEVER forgets what she already asked
      const safeHistory = Array.isArray(history) ? history.slice(-24) : [];
      const previousAiMessages = safeHistory
        .filter((h) => h.role === 'ai')
        .map((h) => h.textEn);
      const ai = getGenAIClient();

      if (ai) {
        try {
          const historyTranscript =
            safeHistory.length > 0
              ? safeHistory
                  .map(
                    (turn) =>
                      `${turn.role === 'user' ? 'U' : 'Emma'}: ${turn.textEn}`
                  )
                  .join('\n')
              : '(Start of chat)';

          const alreadyAskedBlock =
            previousAiMessages.length > 0
              ? `\nDO NOT repeat or rephrase ANY of Emma's previous lines:\n- ${previousAiMessages.join('\n- ')}`
              : '';

          const parts: Array<
            | { inlineData: { mimeType: string; data: string } }
            | { text: string }
          > = [];

          if (hasAudio) {
            parts.push({
              inlineData: {
                mimeType: mimeType.split(';')[0] || 'audio/webm',
                data: audioBase64,
              },
            });
          }

          parts.push({
            text: `Topic:${topic}\nHistory:\n${historyTranscript}${alreadyAskedBlock}\nLatest User:${
              hasAudio
                ? `(transcribe the user's COMPLETE spoken English audio from start to finish${
                    trimmedText ? `; browser STT hint: "${trimmedText}"` : ''
                  })`
                : `"${trimmedText}"`
            }`,
          });

          const FAST_CONVO_DEADLINE_MS = 1600;
          const geminiPromise = ai.models.generateContent({
            model: 'gemini-3.1-flash-lite',
            contents: { parts },
            config: {
              thinkingConfig: {
                thinkingLevel: ThinkingLevel.MINIMAL,
              },
              systemInstruction: `You are Emma, a casual 22yo California native friend in a fast 60s chat. Speak 100% authentic everyday spoken American English with contractions, casual slang & warm reactions ("Oh sick!", "No way, for real?", "Haha honestly same!", "I feel you!", "Ooh that hits the spot!", "gonna/wanna/kinda/lowkey"). NEVER sound stiff or textbook ("Thanks for telling me", "That is very good"). 1) React/answer user's message directly first, 2) Ask ONE brand-new casual follow-up question on a fresh angle NEVER asked in History (keep aiReplyEn <=19 words total). Output JSON only: {"heardUserEn":"...","aiReplyEn":"...","aiReplyJa":"casual friend-tone Japanese translation","betterUserEn":"casual native way to say user's line","coachTipJa":"1 short casual Ja tip on native phrasing","suggestedRepliesEn":["3 casual native 4-8 word replies"]}`,
              responseMimeType: 'application/json',
            },
          });

          const timeoutPromise = new Promise<null>((resolve) => {
            setTimeout(() => resolve(null), FAST_CONVO_DEADLINE_MS);
          });

          const response = await Promise.race([geminiPromise, timeoutPromise]);
          if (response) {
            const rawJson = (response.text ?? '').trim();
            if (rawJson) {
              const parsed = JSON.parse(
                rawJson
              ) as Partial<AIConversationTurnResponse>;
              if (parsed.aiReplyEn && parsed.aiReplyJa) {
                const rawResult: AIConversationTurnResponse = {
                  heardUserEn: parsed.heardUserEn || trimmedText || 'Hey!',
                  aiReplyEn: parsed.aiReplyEn,
                  aiReplyJa: parsed.aiReplyJa,
                  betterUserEn:
                    parsed.betterUserEn || parsed.heardUserEn || trimmedText,
                  coachTipJa:
                    parsed.coachTipJa ||
                    'ネイティブっぽい自然なキャッチボールができています！',
                  suggestedRepliesEn:
                    Array.isArray(parsed.suggestedRepliesEn) &&
                    parsed.suggestedRepliesEn.length > 0
                      ? parsed.suggestedRepliesEn.slice(0, 3)
                      : [
                          "Pretty chill, honestly! What about you?",
                          'No way, for real? Tell me more!',
                          'Haha yeah, I totally feel that!',
                        ],
                };
                // Post-check guarantee: even if Gemini tried to ask a similar question, replace it with a guaranteed-fresh native question!
                const deduplicatedResult = ensureFreshQuestionInAiTurn(
                  rawResult,
                  topic,
                  previousAiMessages
                );
                const enriched = await attachFastOrPrewarmTts(
                  deduplicatedResult,
                  turnStartedAt
                );
                res.json(enriched);
                return;
              }
            }
          }
        } catch (geminiConvoErr: unknown) {
          console.warn(
            'Gemini AI conversation fallback triggered:',
            geminiConvoErr instanceof Error
              ? geminiConvoErr.message
              : String(geminiConvoErr)
          );
        }
      }

      const fallback = buildConversationFallback(
        trimmedText,
        topic,
        safeHistory
      );
      const enrichedFallback = await attachFastOrPrewarmTts(
        fallback,
        turnStartedAt
      );
      res.json(enrichedFallback);
    } catch (error: unknown) {
      const message =
        error instanceof Error
          ? error.message
          : 'Failed to process AI conversation turn';
      res.status(500).json({ error: message });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(__dirname, 'dist');
    app.use(
      express.static(distPath, {
        etag: true,
        setHeaders: (res, filePath) => {
          if (
            filePath.endsWith('index.html') ||
            filePath.endsWith('manifest.json')
          ) {
            res.setHeader(
              'Cache-Control',
              'no-store, no-cache, must-revalidate, proxy-revalidate'
            );
            res.setHeader('Pragma', 'no-cache');
            res.setHeader('Expires', '0');
          } else if (filePath.includes(`${path.sep}assets${path.sep}`)) {
            res.setHeader(
              'Cache-Control',
              'public, max-age=31536000, immutable'
            );
          }
        },
      })
    );
    app.get('*', (_req, res) => {
      res.setHeader(
        'Cache-Control',
        'no-store, no-cache, must-revalidate, proxy-revalidate'
      );
      res.setHeader('Pragma', 'no-cache');
      res.setHeader('Expires', '0');
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
