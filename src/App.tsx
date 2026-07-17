import React, { useState, useEffect } from "react";
import WritingWorkspace from "./components/WritingWorkspace";
import AnalysisResults from "./components/AnalysisResults";
import ExerciseArea from "./components/ExerciseArea";
import HistoryTracker from "./components/HistoryTracker";
import { WritingHistoryItem, PETEvaluation } from "./types";
import { SAMPLE_PROMPTS } from "./components/SamplePrompts";
import { PenTool, History, Award, BookOpen, BrainCircuit, Sparkles, CheckCircle, Flame, Target, AlertCircle } from "lucide-react";

const LOCAL_STORAGE_KEY = "pet_writing_history_v1";

// Helper for initial seed data
const getInitialHistory = (): WritingHistoryItem[] => {
  const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
  if (saved) {
    try {
      return JSON.parse(saved);
    } catch (e) {
      console.error("Failed to parse history, seeding new:", e);
    }
  }

  // Seeding a beautiful initial completed PET essay so the student immediately sees how the system functions.
  const seedItem: WritingHistoryItem = {
    id: "sample_seed_picnic",
    timestamp: new Date(Date.now() - 3600 * 24 * 1000).toISOString(), // 1 day ago
    title: "Email: Picnic with Alice (Mẫu)",
    prompt: SAMPLE_PROMPTS[0].promptText,
    studentSubmission: "Hi Alice, I am very exciting about our picnic next Saturday! I think we should go to the West Park because it has many beautiful tree and big grass field. We can bring some sandwich, apples, and soda water. Also, we can play football or hide-and-seek together. It is very fun! What do you think? See you soon, Jo",
    evaluation: {
      overallScore: 14,
      bandLevel: "B1",
      generalFeedback: "Bài viết của Jo rất dễ thương và đáp ứng đầy đủ tất cả các yêu cầu của đề bài (địa điểm, đồ ăn, trò chơi). Bố cục bài viết mạch lạc, thân mật và tự nhiên, rất phù hợp với văn phong thư gửi cho bạn bè (email). Tuy nhiên, bạn đang mắc một số lỗi lặp lại về danh từ số nhiều và phân từ trạng thái ('exciting' vs 'excited') làm giảm đi độ mượt mà của ngôn ngữ.",
      criteria: {
        content: {
          score: 5,
          feedback: "Xuất sắc! Bạn đã trả lời trọn vẹn cả 3 câu hỏi của Alice: Địa điểm picnic (West Park), đồ ăn mang theo (sandwich, apples, soda) và trò chơi đề xuất (football, hide-and-seek). Độc giả mục tiêu nhận được đầy đủ thông tin cần thiết."
        },
        communicativeAchievement: {
          score: 4,
          feedback: "Tốt. Văn phong thân mật phù hợp cho một lá thư bạn bè (Hi Alice, See you soon). Người đọc dễ dàng nắm bắt thái độ nhiệt tình của bạn. Bạn nên sử dụng các từ viết tắt như 'I'm' thay vì 'I am' để tự nhiên hơn nữa."
        },
        organisation: {
          score: 3,
          feedback: "Đạt chuẩn. Bài viết sử dụng tốt từ nối chỉ nguyên nhân 'because' và liên từ nối 'also'. Bố cục có trình tự rõ ràng. Có thể cải thiện bằng cách sử dụng các từ nối đa dạng hơn (e.g. 'Regarding your question about...', 'Apart from that...')."
        },
        language: {
          score: 2,
          feedback: "Cần cải thiện. Có một vài lỗi ngữ pháp ảnh hưởng đến tính chính xác. Bạn nhầm lẫn giữa tính từ đuôi -ing và -ed ('exciting' vs 'excited') và thiếu danh từ số nhiều ('tree' thay vì 'trees', 'sandwich' thay vì 'sandwiches'). Những lỗi này tuy nhỏ nhưng lặp lại thường xuyên."
        }
      },
      errors: [
        {
          original: "I am very exciting",
          corrected: "I'm very excited",
          sentence: "I am very exciting about our picnic next Saturday!",
          explanation: "Sử dụng tính từ đuôi '-ed' để miêu tả cảm xúc của con người (excited), trong khi đuôi '-ing' dùng để miêu tả tính chất của sự vật/sự việc gây ra cảm xúc đó (an exciting picnic).",
          impact: "Medium",
          category: "Grammar"
        },
        {
          original: "many beautiful tree and big grass field",
          corrected: "many beautiful trees and a big grass field",
          sentence: "I think we should go to the West Park because it has many beautiful tree and big grass field.",
          explanation: "Sau từ chỉ số lượng 'many', danh từ bắt buộc phải ở dạng số nhiều ('trees'). Đối với danh từ đếm được số ít 'grass field', cần có mạo từ 'a'.",
          impact: "Medium",
          category: "Grammar"
        },
        {
          original: "sandwich",
          corrected: "sandwiches",
          sentence: "We can bring some sandwich, apples, and soda water.",
          explanation: "Sau lượng từ 'some', danh từ đếm được 'sandwich' phải chia ở dạng số nhiều ('sandwiches') vì chúng ta mang theo nhiều chiếc bánh sandwich.",
          impact: "Low",
          category: "Grammar"
        },
        {
          original: "It is very fun",
          corrected: "It will be great fun / It is very fun to do",
          sentence: "It is very fun!",
          explanation: "Trong văn phong tự nhiên của người bản xứ, người ta thường dùng cụm 'great fun' hoặc 'a lot of fun' thay vì 'very fun' khi nói về một hoạt động.",
          impact: "Low",
          category: "Vocabulary"
        }
      ],
      exercises: [
        {
          id: "seed_ex_1",
          type: "multiple_choice",
          question: "Choose the correct sentence to express feeling:",
          options: [
            "I am very exciting about my upcoming summer vacation.",
            "I am very excited about my upcoming summer vacation.",
            "I feel very excite about my upcoming summer vacation."
          ],
          correctAnswer: "I am very excited about my upcoming summer vacation.",
          explanation: "Tính từ đuôi '-ed' (excited) diễn tả cảm xúc chủ quan của con người khi hướng về một sự việc."
        },
        {
          id: "seed_ex_2",
          type: "fill_in_blank",
          question: "Complete the gap: 'There are many tall ______ (tree) in the schoolyard.'",
          correctAnswer: "trees",
          explanation: "Sau lượng từ 'many' là danh từ đếm được số nhiều, ta thêm đuôi '-s' vào sau từ 'tree' thành 'trees'."
        },
        {
          id: "seed_ex_3",
          type: "error_correction",
          question: "Correct the grammar error in this sentence: 'Can you buy some sandwich for lunch?'",
          correctAnswer: "Can you buy some sandwiches for lunch?",
          explanation: "Đối với lượng từ 'some', danh từ đếm được 'sandwich' chuyển thành dạng số nhiều kết thúc bằng đuôi '-es' là 'sandwiches'."
        }
      ]
    }
  };

  return [seedItem];
};

export default function App() {
  const [activeTab, setActiveTab] = useState<"workspace" | "results" | "exercises" | "history">("workspace");
  const [history, setHistory] = useState<WritingHistoryItem[]>([]);
  const [currentEvaluation, setCurrentEvaluation] = useState<PETEvaluation | null>(null);
  const [currentEssay, setCurrentEssay] = useState<string>("");
  const [currentPrompt, setCurrentPrompt] = useState<string>("");
  const [currentPromptType, setCurrentPromptType] = useState<string>("");
  
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // Load history on mount
  useEffect(() => {
    const initial = getInitialHistory();
    setHistory(initial);
    // If we have history, pre-load the latest item as the default active result
    if (initial.length > 0) {
      setCurrentEvaluation(initial[0].evaluation);
      setCurrentEssay(initial[0].studentSubmission);
      setCurrentPrompt(initial[0].prompt);
    }
  }, []);

  // Save history to localStorage
  const saveHistoryToStorage = (updated: WritingHistoryItem[]) => {
    setHistory(updated);
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(updated));
  };

  const handleAnalyzeEssay = async (essay: string, prompt: string, promptType: string) => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ essay, prompt, promptType })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Có lỗi xảy ra trong quá trình chấm điểm.");
      }

      const evaluation: PETEvaluation = await response.json();
      setCurrentEvaluation(evaluation);
      setCurrentEssay(essay);
      setCurrentPrompt(prompt);
      setCurrentPromptType(promptType);

      // Save to History
      const title = promptType === "email" ? "Email: " + prompt.substring(0, 30) + "..."
                  : promptType === "article" ? "Article: " + prompt.substring(0, 30) + "..."
                  : promptType === "story" ? "Story: " + prompt.substring(0, 30) + "..."
                  : "Bài Viết: " + essay.substring(0, 25) + "...";

      const newHistoryItem: WritingHistoryItem = {
        id: "writing_" + Date.now(),
        timestamp: new Date().toISOString(),
        title,
        prompt,
        studentSubmission: essay,
        evaluation
      };

      saveHistoryToStorage([newHistoryItem, ...history]);
      
      // Auto transition to results
      setActiveTab("results");
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Không thể kết nối với máy chủ AI. Vui lòng kiểm tra lại kết nối mạng hoặc khóa API.");
    } finally {
      setIsLoading(false);
    }
  };

  // Select historical draft
  const handleSelectPastItem = (item: WritingHistoryItem) => {
    setCurrentEvaluation(item.evaluation);
    setCurrentEssay(item.studentSubmission);
    setCurrentPrompt(item.prompt);
    setActiveTab("results");
  };

  // Delete single history draft
  const handleDeleteItem = (id: string) => {
    if (window.confirm("Bạn có muốn xóa bài viết này khỏi lịch sử không?")) {
      const updated = history.filter(item => item.id !== id);
      saveHistoryToStorage(updated);
      
      // If deleted active evaluation, reset
      const activeSeedItem = history.find(item => item.id === id);
      if (activeSeedItem && currentEssay === activeSeedItem.studentSubmission) {
        if (updated.length > 0) {
          setCurrentEvaluation(updated[0].evaluation);
          setCurrentEssay(updated[0].studentSubmission);
          setCurrentPrompt(updated[0].prompt);
        } else {
          setCurrentEvaluation(null);
          setCurrentEssay("");
          setCurrentPrompt("");
        }
      }
    }
  };

  // Clear all history
  const handleClearHistory = () => {
    saveHistoryToStorage([]);
    setCurrentEvaluation(null);
    setCurrentEssay("");
    setCurrentPrompt("");
    setActiveTab("workspace");
  };

  // Calculate streak (days submitted in row)
  const calculateStreak = () => {
    if (history.length === 0) return 0;
    
    const uniqueDates = Array.from(new Set(
      history.map(item => new Date(item.timestamp).toDateString())
    )).map((dateStr: string) => new Date(dateStr));

    // Sort descending
    uniqueDates.sort((a, b) => b.getTime() - a.getTime());

    let streak = 0;
    const today = new Date();
    today.setHours(0,0,0,0);
    
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    // Verify if first date is today or yesterday
    if (uniqueDates[0].getTime() < yesterday.getTime()) {
      return 0; // Streak broken
    }

    let currentCheckDate = uniqueDates[0];
    streak = 1;

    for (let i = 1; i < uniqueDates.length; i++) {
      const expectedPrev = new Date(currentCheckDate);
      expectedPrev.setDate(expectedPrev.getDate() - 1);
      
      if (uniqueDates[i].getTime() === expectedPrev.getTime()) {
        streak++;
        currentCheckDate = uniqueDates[i];
      } else {
        break;
      }
    }

    return streak;
  };

  const currentStreak = calculateStreak();

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col font-sans" id="main-container">
      {/* 1. Global Navigation Header */}
      <header className="sticky top-0 z-40 bg-white border-b border-slate-200 shadow-sm px-8 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center shadow-md shadow-indigo-600/10 flex-shrink-0">
            <span className="text-white font-bold text-base">A</span>
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-slate-800 flex items-center gap-1.5">
              Aura Writing <span className="text-indigo-600 font-extrabold">PET</span>
            </h1>
            <p className="text-xs text-slate-400 font-medium">Hỗ trợ học viên chấm điểm, sửa lỗi cản trở đọc hiểu và ôn luyện bổ trợ thông minh</p>
          </div>
        </div>

        {/* Motivational Indicators */}
        <div className="flex items-center gap-4 text-xs font-semibold self-start sm:self-center">
          <div className="flex items-center gap-1.5 bg-amber-50 text-amber-800 border border-amber-200 px-3 py-1.5 rounded-full shadow-sm">
            <Flame className="w-4 h-4 text-amber-600 animate-pulse" />
            <span>Chuỗi liên tục: <strong className="text-sm font-extrabold">{currentStreak}</strong> ngày</span>
          </div>
          <div className="flex items-center gap-1.5 bg-indigo-50 text-indigo-800 border border-indigo-100 px-3 py-1.5 rounded-full shadow-sm">
            <Target className="w-4 h-4 text-indigo-600" />
            <span>Mục tiêu: B1 Preliminary</span>
          </div>
        </div>
      </header>

      {/* 2. Error Banner if API Call fails */}
      {error && (
        <div className="max-w-7xl mx-auto w-full px-8 pt-6">
          <div className="bg-rose-50 border border-rose-200 rounded-xl p-4 flex items-start gap-3 text-rose-900 shadow-sm animate-shake">
            <AlertCircle className="w-5 h-5 text-rose-600 mt-0.5 flex-shrink-0" />
            <div className="space-y-1">
              <span className="font-bold">Lỗi chấm bài:</span>
              <p className="text-sm text-rose-800/90">{error}</p>
            </div>
          </div>
        </div>
      )}

      {/* 3. Main Dashboard Layout Container */}
      <main className="max-w-7xl mx-auto w-full p-6 sm:p-8 flex-1 grid grid-cols-1 gap-6">
        {/* Navigation Tabs Bar */}
        <div className="flex bg-white p-1 rounded-2xl border border-slate-200 shadow-sm self-start flex-wrap gap-1">
          <button
            onClick={() => setActiveTab("workspace")}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === "workspace"
                ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/10"
                : "text-slate-500 hover:text-slate-800 hover:bg-slate-50"
            }`}
          >
            <PenTool className="w-4 h-4" /> Bàn làm việc Writing
          </button>
          
          <button
            onClick={() => {
              if (currentEvaluation) setActiveTab("results");
              else alert("Vui lòng nộp bài viết trước để xem phân tích chi tiết.");
            }}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              !currentEvaluation ? "opacity-50 cursor-not-allowed" : ""
            } ${
              activeTab === "results"
                ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/10"
                : "text-slate-500 hover:text-slate-800 hover:bg-slate-50"
            }`}
          >
            <Award className="w-4 h-4" /> Chấm điểm & Sửa lỗi
          </button>

          <button
            onClick={() => {
              if (currentEvaluation) setActiveTab("exercises");
              else alert("Vui lòng nộp bài viết trước để mở khóa bài tập bổ trợ.");
            }}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              !currentEvaluation ? "opacity-50 cursor-not-allowed" : ""
            } ${
              activeTab === "exercises"
                ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/10"
                : "text-slate-500 hover:text-slate-800 hover:bg-slate-50"
            }`}
          >
            <BookOpen className="w-4 h-4" /> Góc Luyện Tập Bổ Trợ
          </button>

          <button
            onClick={() => setActiveTab("history")}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === "history"
                ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/10"
                : "text-slate-500 hover:text-slate-800 hover:bg-slate-50"
            }`}
          >
            <History className="w-4 h-4" /> Lịch sử tiến trình
          </button>
        </div>

        {/* Tab Contents Coordination */}
        <div className="min-h-[400px]">
          {activeTab === "workspace" && (
            <WritingWorkspace onAnalyze={handleAnalyzeEssay} isLoading={isLoading} />
          )}

          {activeTab === "results" && currentEvaluation && (
            <AnalysisResults evaluation={currentEvaluation} studentSubmission={currentEssay} />
          )}

          {activeTab === "exercises" && currentEvaluation && (
            <ExerciseArea exercises={currentEvaluation.exercises} />
          )}

          {activeTab === "history" && (
            <HistoryTracker
              history={history}
              onSelectPastItem={handleSelectPastItem}
              onClearHistory={handleClearHistory}
              onDeleteItem={handleDeleteItem}
            />
          )}
        </div>
      </main>

      {/* 4. Elegant Footer */}
      <footer className="bg-white border-t border-slate-200 py-6 text-center text-xs text-slate-400 mt-12">
        <div className="max-w-7xl mx-auto px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-1.5 font-medium">
            <span>Powered by</span>
            <span className="font-extrabold text-indigo-600 flex items-center gap-0.5">
              <Sparkles className="w-3.5 h-3.5" /> Gemini 3.5 AI
            </span>
          </div>
          <p>© 2026 Aura Cambridge Preliminary B1 Writing Companion. Crafted with excellence.</p>
        </div>
      </footer>
    </div>
  );
}
