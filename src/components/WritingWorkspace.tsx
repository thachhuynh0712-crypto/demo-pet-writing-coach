import React, { useState, useEffect, useRef } from "react";
import { SAMPLE_PROMPTS } from "./SamplePrompts";
import { SamplePrompt } from "../types";
import { Play, Pause, RotateCcw, PenTool, BookOpen, AlertCircle, Sparkles, CheckCircle } from "lucide-react";

interface WritingWorkspaceProps {
  onAnalyze: (essay: string, prompt: string, promptType: string) => Promise<void>;
  isLoading: boolean;
}

export default function WritingWorkspace({ onAnalyze, isLoading }: WritingWorkspaceProps) {
  const [selectedPromptId, setSelectedPromptId] = useState<string>(SAMPLE_PROMPTS[0].id);
  const [customPrompt, setCustomPrompt] = useState<string>("");
  const [essayContent, setEssayContent] = useState<string>("");
  
  // Simulated Exam Timer (45 mins is standard for full B1 Preliminary Writing)
  const [timerSeconds, setTimerSeconds] = useState<number>(2700); // 45 * 60
  const [isTimerRunning, setIsTimerRunning] = useState<boolean>(false);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const selectedPrompt = SAMPLE_PROMPTS.find(p => p.id === selectedPromptId) || {
    id: "custom",
    type: "custom" as const,
    title: "Đề bài tự chọn",
    promptText: "Nhập đề bài tiếng Anh của riêng bạn bên dưới.",
    wordCountTarget: "khoảng 100 từ"
  };

  // Word count calculator
  const getWordCount = (text: string) => {
    const trimmed = text.trim();
    if (trimmed === "") return 0;
    return trimmed.split(/\s+/).length;
  };

  const wordCount = getWordCount(essayContent);
  const charCount = essayContent.length;

  // Timer Effect
  useEffect(() => {
    if (isTimerRunning && timerSeconds > 0) {
      timerRef.current = setInterval(() => {
        setTimerSeconds(prev => {
          if (prev <= 1) {
            setIsTimerRunning(false);
            if (timerRef.current) clearInterval(timerRef.current);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isTimerRunning, timerSeconds]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  const resetTimer = () => {
    setIsTimerRunning(false);
    setTimerSeconds(2700);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!essayContent.trim()) return;

    const finalPrompt = selectedPrompt.id === "custom" 
      ? customPrompt || "Tự chọn" 
      : selectedPrompt.promptText;

    onAnalyze(essayContent, finalPrompt, selectedPrompt.type);
  };

  // Fun tips to show during loading
  const [loadingTipIndex, setLoadingTipIndex] = useState(0);
  const loadingTips = [
    "Tiêu chuẩn PET yêu cầu bạn viết đúng trọng tâm đề bài (đáp ứng đủ cả 3 thông tin cần hỏi).",
    "Để đạt điểm 'Organisation' cao, hãy phân đoạn rõ ràng và sử dụng các từ nối như 'Because', 'Although', 'However', 'First', 'Then'...",
    "Tránh lặp từ! Hãy cố gắng sử dụng từ đồng nghĩa hoặc các từ vựng chỉ cảm xúc đa dạng hơn.",
    "Lỗi ảnh hưởng đọc hiểu (Comprehension-affecting errors) là các lỗi làm người đọc hiểu sai ý của bạn. Hãy ưu tiên sửa các lỗi này trước!",
    "B1 Preliminary đặc biệt đánh giá cao việc sử dụng đúng các thì Past Simple, Past Continuous và Present Perfect một cách linh hoạt."
  ];

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isLoading) {
      interval = setInterval(() => {
        setLoadingTipIndex(prev => (prev + 1) % loadingTips.length);
      }, 5000);
    }
    return () => clearInterval(interval);
  }, [isLoading]);

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 relative overflow-hidden" id="workspace-card">
      {isLoading && (
        <div className="absolute inset-0 bg-white/95 backdrop-blur-sm z-50 flex flex-col items-center justify-center p-8 text-center animate-fade-in">
          <div className="relative w-20 h-20 mb-6">
            <div className="absolute inset-0 rounded-full border-4 border-indigo-100 animate-pulse"></div>
            <div className="absolute inset-0 rounded-full border-4 border-indigo-600 border-t-transparent animate-spin"></div>
            <Sparkles className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-indigo-600 w-8 h-8 animate-bounce" />
          </div>
          
          <h3 className="text-xl font-bold text-slate-900 mb-2">Đang chấm bài & thiết kế bài tập...</h3>
          <p className="text-slate-500 text-sm max-w-md mb-8">
            Trí tuệ nhân tạo Gemini đang phân tích bài viết của bạn theo thang đo PET chuẩn của Cambridge. Quá trình này thường mất khoảng 5-10 giây.
          </p>

          <div className="bg-indigo-50 border border-indigo-100 rounded-xl p-4 max-w-lg animate-pulse">
            <div className="flex items-center gap-2 mb-1 justify-center text-indigo-800 font-medium text-xs uppercase tracking-wider">
              <BookOpen className="w-4 h-4" /> Bí quyết đạt điểm cao PET
            </div>
            <p className="text-indigo-700 text-sm leading-relaxed">
              {loadingTips[loadingTipIndex]}
            </p>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Header and Prompt selection */}
        <div>
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
            <div>
              <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                <PenTool className="text-indigo-600 w-5 h-5" />
                Luyện viết Writing B1 Preliminary (PET)
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                Lựa chọn các mẫu đề thi viết chuẩn hoặc tự soạn đề để bắt đầu chấm điểm & sửa lỗi.
              </p>
            </div>

            {/* Exam Simulation Timer */}
            <div className="flex items-center gap-3 bg-slate-50 px-3 py-1.5 rounded-full border border-slate-200 text-sm">
              <span className="font-mono font-medium text-slate-700 flex items-center gap-1.5">
                ⏱️ {formatTime(timerSeconds)}
              </span>
              <div className="h-4 w-[1px] bg-slate-200"></div>
              <button
                type="button"
                onClick={() => setIsTimerRunning(!isTimerRunning)}
                className="text-slate-500 hover:text-indigo-600 transition-colors"
                title={isTimerRunning ? "Tạm dừng" : "Bắt đầu tính giờ"}
              >
                {isTimerRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              </button>
              <button
                type="button"
                onClick={resetTimer}
                className="text-slate-500 hover:text-rose-500 transition-colors"
                title="Đặt lại đồng hồ"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="md:col-span-1">
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                Loại đề bài
              </label>
              <select
                value={selectedPromptId}
                onChange={(e) => {
                  setSelectedPromptId(e.target.value);
                  setEssayContent(""); // Clear current writing when prompt changes
                }}
                className="w-full bg-slate-50 border border-slate-200 hover:border-slate-300 focus:border-indigo-500 focus:bg-white rounded-lg px-3 py-2 text-sm text-slate-800 transition-all outline-none"
              >
                <optgroup label="Thư điện tử (Email)">
                  {SAMPLE_PROMPTS.filter(p => p.type === "email").map(p => (
                    <option key={p.id} value={p.id}>{p.title}</option>
                  ))}
                </optgroup>
                <optgroup label="Bài viết (Article)">
                  {SAMPLE_PROMPTS.filter(p => p.type === "article").map(p => (
                    <option key={p.id} value={p.id}>{p.title}</option>
                  ))}
                </optgroup>
                <optgroup label="Kể chuyện (Story)">
                  {SAMPLE_PROMPTS.filter(p => p.type === "story").map(p => (
                    <option key={p.id} value={p.id}>{p.title}</option>
                  ))}
                </optgroup>
                <option value="custom">✍️ Tự nhập đề bài tự do</option>
              </select>
            </div>

            <div className="md:col-span-3">
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 text-sm text-slate-700">
                <span className="font-semibold text-indigo-800 flex items-center gap-1.5 mb-1">
                  <BookOpen className="w-4 h-4" /> Đề bài yêu cầu:
                </span>
                <p className="whitespace-pre-line leading-relaxed italic">{selectedPrompt.promptText}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Custom prompt input if custom selected */}
        {selectedPromptId === "custom" && (
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400">
              Nhập đề bài hoặc gợi ý đề thi
            </label>
            <textarea
              value={customPrompt}
              onChange={(e) => setCustomPrompt(e.target.value)}
              placeholder="Ví dụ: Write an email to your friend asking about his holiday plans..."
              className="w-full border border-slate-200 hover:border-slate-300 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 rounded-xl p-3 text-sm text-slate-800 outline-none transition-all resize-none h-16"
            />
          </div>
        )}

        {/* Essay Text Area */}
        <div className="space-y-2">
          <div className="flex justify-between items-center">
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400">
              Nội dung bài viết của bạn
            </label>
            {/* Word count target status indicator */}
            <div className="flex items-center gap-1.5 text-xs">
              {wordCount < 80 ? (
                <span className="text-amber-600 flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5" /> Quá ngắn (yêu cầu khoảng 100 từ)
                </span>
              ) : wordCount > 130 ? (
                <span className="text-amber-600 flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5" /> Hơi dài (yêu cầu khoảng 100 từ)
                </span>
              ) : (
                <span className="text-indigo-600 flex items-center gap-1 font-medium">
                  <CheckCircle className="w-3.5 h-3.5" /> Độ dài hoàn hảo cho kỳ thi PET!
                </span>
              )}
            </div>
          </div>

          <textarea
            value={essayContent}
            onChange={(e) => {
              setEssayContent(e.target.value);
              if (!isTimerRunning && e.target.value.length === 1) {
                setIsTimerRunning(true); // Auto start timer on typing
              }
            }}
            placeholder="Hãy viết bài tiếng Anh của bạn tại đây..."
            className="w-full border border-slate-200 hover:border-slate-300 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 rounded-xl p-4 text-sm text-slate-800 outline-none transition-all h-64 font-sans leading-relaxed"
          />
        </div>

        {/* Counter and submit controls */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-slate-100 pt-4">
          <div className="flex gap-4 text-xs font-medium text-slate-500">
            <div>
              Số từ: <span className="text-slate-900 font-bold">{wordCount}</span>
            </div>
            <div className="w-[1px] bg-slate-200"></div>
            <div>
              Ký tự: <span className="text-slate-900 font-bold">{charCount}</span>
            </div>
            <div className="w-[1px] bg-slate-200"></div>
            <div>
              Mục tiêu PET: <span className="text-indigo-700 font-bold">80 - 120 từ</span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                if (window.confirm("Bạn có chắc chắn muốn nháp lại từ đầu?")) {
                  setEssayContent("");
                  resetTimer();
                }
              }}
              className="px-4 py-2 text-xs font-semibold text-slate-500 hover:text-rose-500 bg-slate-50 hover:bg-rose-50 rounded-lg transition-colors border border-slate-200"
            >
              Xóa nháp
            </button>
            <button
              type="submit"
              disabled={wordCount < 10 || isLoading}
              className={`px-5 py-2 text-xs font-semibold text-white rounded-lg shadow-sm transition-all flex items-center gap-1.5 ${
                wordCount < 10 || isLoading
                  ? "bg-slate-300 cursor-not-allowed"
                  : "bg-indigo-600 hover:bg-indigo-700 active:scale-95 shadow-md shadow-indigo-600/10"
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              Nộp bài & Chấm Điểm
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
