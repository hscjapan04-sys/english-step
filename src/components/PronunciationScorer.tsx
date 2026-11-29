import React, { useState, useRef, useEffect } from 'react';
import {
  Mic,
  Square,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  Volume2,
  Turtle,
  RotateCcw,
  Loader2,
} from 'lucide-react';
import { speakEnglish, soundFX } from '../utils/speech';

export interface WordScoreItem {
  word: string;
  status: 'perfect' | 'good' | 'needs_work';
  tip: string;
}

export interface PronunciationEvalResult {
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

interface PronunciationScorerProps {
  targetPhrase: string;
  phoneticGuide?: string;
  katakanaRhythm?: string;
  soundChangeRule?: string;
  phraseMeaningJa?: string;
  compact?: boolean;
  onScored?: (result: PronunciationEvalResult) => void;
}

export const PronunciationScorer: React.FC<PronunciationScorerProps> = ({
  targetPhrase,
  phoneticGuide = '',
  katakanaRhythm = '',
  soundChangeRule = '',
  phraseMeaningJa = '',
  compact = false,
  onScored,
}) => {
  const [isRecording, setIsRecording] = useState<boolean>(false);
  const [isFinalizingSpeech, setIsFinalizingSpeech] = useState<boolean>(false);
  const [isEvaluating, setIsEvaluating] = useState<boolean>(false);
  const [liveTranscript, setLiveTranscript] = useState<string>('');
  const [evalResult, setEvalResult] = useState<PronunciationEvalResult | null>(
    null
  );
  const [micError, setMicError] = useState<string | null>(null);
  const [recordingSeconds, setRecordingSeconds] = useState<number>(0);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const recognitionRef = useRef<any>(null);
  const transcriptRef = useRef<string>('');
  const committedPrefixRef = useRef<string>('');
  const activeSegmentRef = useRef<string>('');
  const isRecordingRef = useRef<boolean>(false);
  const isFinalizingRef = useRef<boolean>(false);
  const timerRef = useRef<number | null>(null);

  // Reset state when targetPhrase changes
  useEffect(() => {
    stopAllRecordingResources();
    setIsRecording(false);
    setIsFinalizingSpeech(false);
    setIsEvaluating(false);
    setLiveTranscript('');
    setEvalResult(null);
    setMicError(null);
    setRecordingSeconds(0);
  }, [targetPhrase]);

  useEffect(() => {
    return () => {
      stopAllRecordingResources();
    };
  }, []);

  const stopAllRecordingResources = () => {
    isRecordingRef.current = false;
    isFinalizingRef.current = false;
    if (timerRef.current) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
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

  const submitForEvaluation = async (
    audioBlob: Blob | null,
    recognizedText: string
  ) => {
    setIsEvaluating(true);
    setMicError(null);

    try {
      let audioBase64 = '';
      let mimeType = 'audio/webm';
      if (audioBlob && audioBlob.size > 0) {
        audioBase64 = await blobToBase64(audioBlob);
        mimeType = audioBlob.type || 'audio/webm';
      }

      const response = await fetch('/api/evaluate-pronunciation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          targetPhrase,
          phoneticGuide,
          katakanaRhythm,
          soundChangeRule,
          audioBase64,
          mimeType,
          clientTranscript: recognizedText.trim(),
        }),
      });

      if (!response.ok) {
        throw new Error('AI採点サーバーとの通信に失敗しました');
      }

      const data = (await response.json()) as PronunciationEvalResult;
      setEvalResult(data);
      if (data.overallScore >= 60) {
        soundFX.playCorrect();
      } else {
        soundFX.playIncorrect();
      }
      if (onScored) {
        onScored(data);
      }
    } catch (err: unknown) {
      setMicError(
        err instanceof Error
          ? err.message
          : '発音の採点中にエラーが発生しました。もう一度お試しください。'
      );
    } finally {
      setIsEvaluating(false);
    }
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
      };

      recognition.onerror = () => {
        // Keep MediaRecorder running continuously as backup
      };

      recognition.onend = () => {
        // Seamlessly restart if user paused mid-sentence while still recording
        if (isRecordingRef.current) {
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
            if (isRecordingRef.current) {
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

  const cancelRecording = () => {
    soundFX.playTileClick();
    stopAllRecordingResources();
    setIsRecording(false);
    setIsFinalizingSpeech(false);
    setLiveTranscript('');
    transcriptRef.current = '';
    committedPrefixRef.current = '';
    activeSegmentRef.current = '';
    audioChunksRef.current = [];
    setRecordingSeconds(0);
  };

  const startRecording = async () => {
    if (isEvaluating || isFinalizingRef.current) return;
    soundFX.playTileClick();
    setMicError(null);
    setEvalResult(null);
    setLiveTranscript('');
    transcriptRef.current = '';
    committedPrefixRef.current = '';
    activeSegmentRef.current = '';
    audioChunksRef.current = [];
    setRecordingSeconds(0);
    isRecordingRef.current = true;

    // 1. Start Browser SpeechRecognition if supported
    startSpeechRecognitionSegment();

    // 2. Start Microphone MediaRecorder (lightweight 24kbps voice encoding for fast upload)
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
        recorder = new MediaRecorder(stream, { audioBitsPerSecond: 24000 });
      } catch {
        recorder = new MediaRecorder(stream);
      }
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) {
          audioChunksRef.current.push(e.data);
        }
      };

      recorder.start(200);
      setIsRecording(true);

      timerRef.current = window.setInterval(() => {
        setRecordingSeconds((prev) => {
          // Generous 25-second ceiling so long sentences are NEVER cut off mid-speech!
          if (prev >= 25) {
            stopRecordingAndScore();
            return 25;
          }
          return prev + 1;
        });
      }, 1000);
    } catch {
      if (recognitionRef.current) {
        setIsRecording(true);
        timerRef.current = window.setInterval(() => {
          setRecordingSeconds((prev) => {
            if (prev >= 25) {
              stopRecordingAndScore();
              return 25;
            }
            return prev + 1;
          });
        }, 1000);
      } else {
        isRecordingRef.current = false;
        setMicError(
          'マイクへのアクセスが許可されていないか、マイクが見つかりません。ブラウザのマイク許可を確認してください。'
        );
      }
    }
  };

  const stopRecordingAndScore = async () => {
    if (!isRecordingRef.current || isFinalizingRef.current) return;
    isRecordingRef.current = false;
    isFinalizingRef.current = true;
    setIsRecording(false);
    setIsFinalizingSpeech(true);

    if (timerRef.current) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }

    const activeRecognition = recognitionRef.current;
    const activeRecorder = mediaRecorderRef.current;

    // Wait up to 380ms for SpeechRecognition to emit trailing words after .stop()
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

      const timeout = window.setTimeout(finish, 380);
      activeRecognition.onend = () => {
        window.clearTimeout(timeout);
        finish();
      };
      activeRecognition.onerror = () => {
        window.clearTimeout(timeout);
        finish();
      };

      try {
        activeRecognition.stop();
      } catch {
        window.clearTimeout(timeout);
        finish();
      }
    });

    // Wait up to 380ms in parallel for MediaRecorder to flush final audio chunk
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

      const timeout = window.setTimeout(() => {
        const partialBlob =
          audioChunksRef.current.length > 0
            ? new Blob(audioChunksRef.current, {
                type: activeRecorder.mimeType || 'audio/webm',
              })
            : null;
        finish(partialBlob);
      }, 380);

      activeRecorder.onstop = () => {
        window.clearTimeout(timeout);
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
        window.clearTimeout(timeout);
        finish(null);
      }
    });

    const [, audioBlob] = await Promise.all([
      recognitionFlushPromise,
      recorderFlushPromise,
    ]);

    isFinalizingRef.current = false;
    setIsFinalizingSpeech(false);
    submitForEvaluation(audioBlob, transcriptRef.current);
  };

  return (
    <div
      className={`rounded-2xl border-2 border-[#0284C7]/35 bg-[#F0F9FF]/70 ${
        compact ? 'p-4 space-y-3' : 'p-5 space-y-4'
      }`}
    >
      {/* Header & Target Phrase to Pronounce */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#BAE6FD] pb-3">
        <div className="space-y-0.5">
          <div className="flex items-center gap-1.5 text-xs font-extrabold text-[#0284C7]">
            <Mic className="w-4 h-4" />
            <span>あなたが発音してAIが採点するスピーキング問題</span>
          </div>
          <div className="text-base md:text-lg font-extrabold text-[#1E242B]">
            “{targetPhrase}”
          </div>
          {phraseMeaningJa && (
            <div className="text-xs text-[#5C6672]">
              意味：{phraseMeaningJa}
            </div>
          )}
          {katakanaRhythm && (
            <div className="text-xs font-mono font-bold text-[#16A34A]">
              発音リズム目安：{katakanaRhythm}{' '}
              {phoneticGuide && (
                <span className="text-[#5C6672] font-normal">
                  ({phoneticGuide})
                </span>
              )}
            </div>
          )}
        </div>

        {/* Model Audio Reference Buttons */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => speakEnglish(targetPhrase, 1.0)}
            className="px-2.5 py-1.5 rounded-xl bg-white border border-[#BAE6FD] text-xs font-bold text-[#16A34A] hover:bg-[#E0F2FE] flex items-center gap-1 cursor-pointer"
            title="お手本音声を聞く"
          >
            <Volume2 className="w-3.5 h-3.5" />
            お手本 1.0x
          </button>
          <button
            type="button"
            onClick={() => speakEnglish(targetPhrase, 0.68)}
            className="px-2.5 py-1.5 rounded-xl bg-white border border-[#BAE6FD] text-xs font-bold text-[#0284C7] hover:bg-[#E0F2FE] flex items-center gap-1 cursor-pointer"
            title="ゆっくりお手本を聞く"
          >
            <Turtle className="w-3.5 h-3.5" />
            0.7x
          </button>
        </div>
      </div>

      {/* Prominent Full-Width 発音スタート Action Control */}
      <div className="space-y-2.5">
        {!isRecording ? (
          <button
            type="button"
            disabled={isEvaluating || isFinalizingSpeech}
            onClick={startRecording}
            className="btn-tactile-sky w-full px-6 py-4 rounded-2xl text-sm md:text-base font-extrabold flex items-center justify-center gap-2.5 cursor-pointer disabled:opacity-60"
          >
            {isFinalizingSpeech ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin shrink-0" />
                <span>最後の言葉まで聞き取りを確定中...</span>
              </>
            ) : isEvaluating ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin shrink-0" />
                <span>AIがあなたの発音・リンキングを採点中...</span>
              </>
            ) : (
              <>
                <Mic className="w-5 h-5 shrink-0" />
                <span>
                  {evalResult
                    ? 'もう一度「発音スタート」（AI再採点）'
                    : '発音スタート（マイクで録音＆AI採点）'}
                </span>
              </>
            )}
          </button>
        ) : (
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
            <button
              type="button"
              onClick={stopRecordingAndScore}
              className="flex-1 px-6 py-4 rounded-2xl bg-[#E11D48] hover:bg-[#BE123C] text-white border-b-4 border-[#9F1239] text-sm md:text-base font-extrabold flex items-center justify-center gap-2.5 cursor-pointer"
            >
              <Square className="w-5 h-5 fill-current shrink-0" />
              <span>
                話し終わり・AI採点する（録音中 {recordingSeconds}秒）
              </span>
            </button>
            <button
              type="button"
              onClick={cancelRecording}
              className="btn-tactile-neutral px-4 py-4 rounded-2xl text-xs font-extrabold flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
            >
              <RotateCcw className="w-4 h-4 text-[#5C6672]" />
              <span>やり直し</span>
            </button>
          </div>
        )}

        {(isRecording || isFinalizingSpeech) && (
          <div className="p-3 rounded-xl bg-white border border-[#BAE6FD] text-xs font-bold text-[#0284C7] space-y-1 text-center">
            <div className="flex items-center justify-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-[#E11D48] animate-ping shrink-0" />
              <span>
                {isFinalizingSpeech
                  ? '最後の単語までしっかり聞き取り中...'
                  : '途中で止まっても勝手に判定されません！最後まで発音してから「話し終わり・AI採点する」を押してください'}
              </span>
            </div>
            {liveTranscript && (
              <div className="text-sm font-extrabold text-[#1E242B]">
                聞き取り中: “{liveTranscript}”
              </div>
            )}
          </div>
        )}
      </div>

      {/* Error Notice */}
      {micError && (
        <div className="p-3 rounded-xl bg-[#FFF1F2] border border-[#FECDD3] text-xs font-bold text-[#BE123C] flex items-center justify-between gap-2">
          <span>{micError}</span>
          <button
            type="button"
            onClick={() => submitForEvaluation(null, targetPhrase)}
            className="px-2.5 py-1 rounded-lg bg-white border border-[#FECDD3] text-[11px] font-extrabold text-[#1E242B] shrink-0 cursor-pointer"
          >
            サンプル採点を試す
          </button>
        </div>
      )}

      {/* AI Pronunciation Scorecard Results */}
      {evalResult && (
        <div className="p-4 rounded-2xl bg-white border-2 border-[#BAE6FD] space-y-3.5">
          {/* Top Score Row */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E6E1D6] pb-3">
            <div className="flex items-center gap-3">
              <div
                className={`w-12 h-12 rounded-2xl flex items-center justify-center text-xl font-extrabold font-mono border-2 ${
                  evalResult.overallScore >= 85
                    ? 'bg-[#DCFCE7] text-[#15803D] border-[#16A34A]'
                    : evalResult.overallScore >= 65
                    ? 'bg-[#E0F2FE] text-[#0369A1] border-[#0284C7]'
                    : 'bg-[#FEF3C7] text-[#B45309] border-[#F59E0B]'
                }`}
              >
                {evalResult.gradeBadge}
              </div>
              <div>
                <div className="flex items-center gap-1.5 text-xs font-extrabold text-[#0284C7]">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>AI発音採点スコア</span>
                </div>
                <div className="text-2xl font-extrabold font-mono tabular-nums text-[#1E242B]">
                  {evalResult.overallScore}
                  <span className="text-xs font-bold text-[#5C6672] ml-1">
                    / 100点
                  </span>
                </div>
              </div>
            </div>

            {/* 3 Sub-Scores: Accuracy, Linking, Rhythm */}
            <div className="flex items-center gap-2 text-xs font-mono">
              <div className="px-2.5 py-1.5 rounded-xl bg-[#FBF9F5] border border-[#E6E1D6] text-center">
                <div className="text-[10px] font-sans font-bold text-[#5C6672]">
                  正確さ
                </div>
                <div className="font-extrabold text-[#16A34A]">
                  {evalResult.accuracyScore}点
                </div>
              </div>
              <div className="px-2.5 py-1.5 rounded-xl bg-[#FBF9F5] border border-[#E6E1D6] text-center">
                <div className="text-[10px] font-sans font-bold text-[#5C6672]">
                  リンキング
                </div>
                <div className="font-extrabold text-[#0284C7]">
                  {evalResult.linkingScore}点
                </div>
              </div>
              <div className="px-2.5 py-1.5 rounded-xl bg-[#FBF9F5] border border-[#E6E1D6] text-center">
                <div className="text-[10px] font-sans font-bold text-[#5C6672]">
                  リズム
                </div>
                <div className="font-extrabold text-[#D97706]">
                  {evalResult.rhythmScore}点
                </div>
              </div>
            </div>
          </div>

          {/* Heard Transcript vs Target */}
          <div className="p-2.5 rounded-xl bg-[#FBF9F5] border border-[#E6E1D6] text-xs space-y-1">
            <div className="flex items-center justify-between gap-2">
              <span className="font-bold text-[#5C6672]">
                AIが聞き取ったあなたの発音：
              </span>
              <span className="font-mono font-extrabold text-[#0284C7]">
                “{evalResult.heardText || targetPhrase}”
              </span>
            </div>
          </div>

          {/* Word-by-Word Pronunciation Badges */}
          {evalResult.wordByWord && evalResult.wordByWord.length > 0 && (
            <div className="space-y-1.5">
              <div className="text-[11px] font-bold text-[#5C6672]">
                単語ごとの発音判定（緑＝完璧 / 青＝良好 / 黄＝もう一歩）：
              </div>
              <div className="flex flex-wrap gap-1.5">
                {evalResult.wordByWord.map((item, idx) => {
                  const badgeClass =
                    item.status === 'perfect'
                      ? 'bg-[#DCFCE7] text-[#15803D] border-[#86EFAC]'
                      : item.status === 'good'
                      ? 'bg-[#E0F2FE] text-[#0369A1] border-[#7DD3FC]'
                      : 'bg-[#FEF3C7] text-[#B45309] border-[#FCD34D]';
                  return (
                    <div
                      key={idx}
                      title={item.tip}
                      className={`px-2.5 py-1 rounded-lg border text-xs font-extrabold flex items-center gap-1 ${badgeClass}`}
                    >
                      {item.status === 'perfect' ? (
                        <CheckCircle2 className="w-3.5 h-3.5" />
                      ) : item.status === 'good' ? (
                        <CheckCircle2 className="w-3.5 h-3.5" />
                      ) : (
                        <AlertCircle className="w-3.5 h-3.5" />
                      )}
                      <span>{item.word}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* AI Coach Feedback & Improvement Advice */}
          <div className="space-y-1.5 text-xs leading-relaxed">
            <div className="p-2.5 rounded-xl bg-[#F0FDF4] border border-[#BBF7D0] text-[#15803D] font-bold">
              <strong>AIコーチ講評：</strong>
              {evalResult.praiseJa}
            </div>
            <div className="p-2.5 rounded-xl bg-[#F0F9FF] border border-[#BAE6FD] text-[#0369A1]">
              <strong>さらにネイティブに近づくコツ：</strong>
              {evalResult.improvementTipJa}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
