import React, { useState } from "react";
import { PETEvaluation, WritingError } from "../types";
import { Award, BookOpen, Check, HelpCircle, AlertTriangle, Eye, ThumbsUp, Compass, Columns, List } from "lucide-react";

interface AnalysisResultsProps {
  evaluation: PETEvaluation;
  studentSubmission: string;
}

export default function AnalysisResults({ evaluation, studentSubmission }: AnalysisResultsProps) {
  const [activeCriterion, setActiveCriterion] = useState<'content' | 'communicativeAchievement' | 'organisation' | 'language'>('content');
  const [selectedError, setSelectedError] = useState<WritingError | null>(evaluation.errors[0] || null);
  const [viewMode, setViewMode] = useState<'highlight' | 'list'>('highlight');

  // Helpers
  const getScoreColor = (score: number) => {
    if (score >= 4.5) return "text-indigo-600 bg-indigo-50 border-indigo-100";
    if (score >= 3.5) return "text-blue-600 bg-blue-50 border-blue-100";
    if (score >= 2.5) return "text-amber-600 bg-amber-50 border-amber-100";
    return "text-rose-600 bg-rose-50 border-rose-100";
  };

  const getScoreProgressColor = (score: number) => {
    if (score >= 4) return "bg-indigo-500";
    if (score >= 3) return "bg-blue-500";
    if (score >= 2.5) return "bg-amber-500";
    return "bg-rose-500";
  };

  const getImpactBadge = (impact: 'High' | 'Medium' | 'Low') => {
    switch (impact) {
      case 'High':
        return <span className="bg-rose-50 text-rose-700 border border-rose-200 px-2 py-0.5 rounded text-[11px] font-bold flex items-center gap-1">⚠️ Lỗi Nặng (Cản trở Đọc hiểu)</span>;
      case 'Medium':
        return <span className="bg-amber-50 text-amber-700 border border-amber-200 px-2 py-0.5 rounded text-[11px] font-bold flex items-center gap-1">⚡ Lỗi Trung bình</span>;
      case 'Low':
        return <span className="bg-slate-50 text-slate-600 border border-slate-200 px-2 py-0.5 rounded text-[11px] font-medium flex items-center gap-1">✨ Lỗi Nhỏ</span>;
    }
  };

  const getCategoryBadge = (category: 'Grammar' | 'Vocabulary' | 'Spelling' | 'Punctuation') => {
    const labels = {
      Grammar: "Ngữ pháp",
      Vocabulary: "Từ vựng",
      Spelling: "Chính tả",
      Punctuation: "Dấu câu"
    };
    return <span className="bg-blue-50 text-blue-700 px-2 py-0.5 rounded text-[10px] font-semibold">{labels[category]}</span>;
  };

  // Render highlighted essay text
  const renderHighlightedEssay = () => {
    let text = studentSubmission;
    if (evaluation.errors.length === 0) {
      return <p className="leading-relaxed text-slate-700 whitespace-pre-wrap">{text}</p>;
    }

    // Sort errors by sentence length descending to avoid nested replacement issues
    const sortedErrors = [...evaluation.errors].sort((a, b) => b.sentence.length - a.sentence.length);

    // We can split the essay by sentences and render them as spans
    // For a cleaner interactive UI, we search for each error sentence and replace it with a styled interactive trigger
    const elements: React.ReactNode[] = [];
    let currentText = text;

    // We can build elements recursively or with index replacement.
    // Let's do a reliable matching method: we find occurrences, highlight them and slice.
    // To be perfectly robust, we can map sentences.
    const errorSentences = evaluation.errors.map(e => e.sentence);

    // Let's split current text by matching sentences.
    // A robust way in JS is to search and segment.
    let index = 0;
    while (currentText.length > 0) {
      let foundError: WritingError | null = null;
      let earliestPos = -1;

      for (const err of evaluation.errors) {
        const pos = currentText.indexOf(err.sentence);
        if (pos !== -1 && (earliestPos === -1 || pos < earliestPos)) {
          earliestPos = pos;
          foundError = err;
        }
      }

      if (foundError && earliestPos !== -1) {
        // Push preceding plain text
        if (earliestPos > 0) {
          elements.push(<span key={`text-${index}`} className="text-slate-700">{currentText.substring(0, earliestPos)}</span>);
        }

        // Push highlighted sentence
        const err = foundError;
        const isSelected = selectedError && selectedError.sentence === err.sentence;
        let underlineStyle = "border-b-2 border-dashed ";
        if (err.impact === "High") underlineStyle += "border-rose-400 bg-rose-50/75 text-rose-950 hover:bg-rose-100";
        else if (err.impact === "Medium") underlineStyle += "border-amber-400 bg-amber-50/50 text-amber-950 hover:bg-amber-100";
        else underlineStyle += "border-slate-400 bg-slate-50/50 text-slate-950 hover:bg-slate-100";

        elements.push(
          <button
            key={`err-${index}`}
            type="button"
            onClick={() => setSelectedError(err)}
            className={`transition-all rounded px-1 text-left inline-block mx-0.5 cursor-pointer font-sans leading-relaxed ${underlineStyle} ${
              isSelected ? "ring-2 ring-indigo-500 font-medium scale-[1.01] bg-indigo-50/20" : ""
            }`}
          >
            {err.sentence}
          </button>
        );

        currentText = currentText.substring(earliestPos + err.sentence.length);
      } else {
        // No more error sentences found
        elements.push(<span key={`text-end-${index}`} className="text-slate-700">{currentText}</span>);
        break;
      }
      index++;
    }

    return (
      <div className="bg-slate-50/75 rounded-xl border border-slate-200 p-5 font-sans leading-loose text-base whitespace-pre-wrap select-text">
        {elements}
      </div>
    );
  };

  const getBandExplanation = (band: string) => {
    switch (band) {
      case "B2":
        return "Vượt cấp B1! Thể hiện khả năng sử dụng tiếng Anh tự tin, trôi chảy, đạt trình độ Trung - Cao cấp (B2 Upper-Intermediate).";
      case "B1":
        return "Đạt chuẩn B1 Preliminary! Học viên có thể giao tiếp hiệu quả, viết thư, bài viết cơ bản tốt theo tiêu chuẩn Cambridge.";
      case "A2":
        return "Đạt trình độ Sơ cấp (A2 Key). Cần mở rộng vốn từ vựng và đa dạng hóa các cấu trúc ngữ pháp để lên mức B1.";
      default:
        return "Dưới mức A2. Hãy tập trung luyện tập các câu đơn giản và sửa các lỗi ảnh hưởng trực tiếp đến khả năng đọc hiểu.";
    }
  };

  const currentCriterionData = evaluation.criteria[activeCriterion];

  return (
    <div className="space-y-8 animate-fade-in" id="analysis-results">
      {/* 1. Score Summary Hero */}
      <div className="bg-gradient-to-br from-indigo-950 to-slate-900 text-white rounded-2xl p-6 shadow-md border border-indigo-900 flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="space-y-3 max-w-xl text-center md:text-left">
          <div className="inline-flex items-center gap-1.5 bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider">
            <Award className="w-4 h-4" /> Kết quả chấm thi PET
          </div>
          <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight">
            Điểm Đạt Được: {evaluation.overallScore}/20
          </h2>
          <div className="flex flex-col sm:flex-row items-center gap-2 sm:gap-4 justify-center md:justify-start">
            <span className="bg-white/10 px-4 py-1.5 rounded-lg text-lg font-bold border border-white/10 text-indigo-400">
              Trình độ ước lượng: {evaluation.bandLevel}
            </span>
            <span className="text-xs text-slate-300 leading-relaxed max-w-xs sm:text-left">
              {getBandExplanation(evaluation.bandLevel)}
            </span>
          </div>
          <p className="text-sm text-slate-300 border-t border-slate-800/80 pt-3 leading-relaxed">
            <span className="font-semibold text-indigo-400">Nhận xét tổng quan:</span> {evaluation.generalFeedback}
          </p>
        </div>

        {/* Big Circular Score Dial */}
        <div className="relative w-36 h-36 flex items-center justify-center bg-white/5 rounded-full border border-white/10 shadow-inner flex-shrink-0">
          <svg className="absolute w-full h-full -rotate-90">
            <circle
              cx="72"
              cy="72"
              r="64"
              className="stroke-white/10 fill-none"
              strokeWidth="8"
            />
            <circle
              cx="72"
              cy="72"
              r="64"
              className="stroke-indigo-500 fill-none transition-all duration-1000 ease-out"
              strokeWidth="8"
              strokeDasharray={`${2 * Math.PI * 64}`}
              strokeDashoffset={`${2 * Math.PI * 64 * (1 - evaluation.overallScore / 20)}`}
            />
          </svg>
          <div className="text-center z-10">
            <span className="block text-4xl font-black text-white">{evaluation.overallScore}</span>
            <span className="text-xs font-bold text-slate-400 uppercase tracking-widest border-t border-white/10 pt-0.5">Trên 20</span>
          </div>
        </div>
      </div>

      {/* 2. Four Core Criteria Progress Bars */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {(Object.keys(evaluation.criteria) as Array<keyof typeof evaluation.criteria>).map((key) => {
          const criterion = evaluation.criteria[key];
          const titles = {
            content: "Content",
            communicativeAchievement: "Comm. Achievement",
            organisation: "Organisation",
            language: "Language"
          };
          const isActive = activeCriterion === key;
          
          return (
            <button
              key={key}
              type="button"
              onClick={() => setActiveCriterion(key)}
              className={`text-left p-4 rounded-xl border transition-all cursor-pointer ${
                isActive
                  ? "bg-indigo-50/50 border-indigo-500 shadow-sm ring-1 ring-indigo-500"
                  : "bg-white border-slate-200 hover:border-slate-300"
              }`}
            >
              <div className="flex justify-between items-center mb-1.5">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">{titles[key]}</span>
                <span className="text-sm font-black text-slate-900">{criterion.score}/5</span>
              </div>
              <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                <div
                  className={`h-full ${getScoreProgressColor(criterion.score)} transition-all duration-500`}
                  style={{ width: `${(criterion.score / 5) * 100}%` }}
                />
              </div>
            </button>
          );
        })}
      </div>

      {/* Active Criteria Detailed Description Card */}
      <div className="bg-indigo-50/40 border border-indigo-100 rounded-xl p-5">
        <h4 className="text-sm font-bold text-indigo-950 uppercase tracking-wider flex items-center gap-2 mb-2">
          <Compass className="w-4 h-4 text-indigo-700 animate-spin-slow" />
          Chi tiết Tiêu Chí: {activeCriterion.toUpperCase()} ({evaluation.criteria[activeCriterion].score}/5)
        </h4>
        <p className="text-sm text-slate-800 leading-relaxed font-sans whitespace-pre-wrap">
          {evaluation.criteria[activeCriterion].feedback}
        </p>
      </div>

      {/* 3. Mistakes correction & Highlights */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
          <div>
            <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <Eye className="text-indigo-600 w-5 h-5" />
              Sửa Lỗi Chi Tiết & Tương Tác
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              Bấm vào từng câu được gạch chân dưới đây để xem giải thích ngữ pháp và lỗi ảnh hưởng đọc hiểu.
            </p>
          </div>

          {/* Toggle View Mode */}
          <div className="flex bg-slate-100 p-1 rounded-lg border border-slate-200 text-xs self-start sm:self-center">
            <button
              onClick={() => setViewMode("highlight")}
              className={`flex items-center gap-1 px-3 py-1.5 rounded-md font-semibold transition-all ${
                viewMode === "highlight" ? "bg-white text-indigo-700 shadow-sm" : "text-slate-500 hover:text-slate-800"
              }`}
            >
              <Columns className="w-3.5 h-3.5" /> Trực quan
            </button>
            <button
              onClick={() => setViewMode("list")}
              className={`flex items-center gap-1 px-3 py-1.5 rounded-md font-semibold transition-all ${
                viewMode === "list" ? "bg-white text-indigo-700 shadow-sm" : "text-slate-500 hover:text-slate-800"
              }`}
            >
              <List className="w-3.5 h-3.5" /> Danh sách ({evaluation.errors.length})
            </button>
          </div>
        </div>

        {viewMode === "highlight" ? (
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
            {/* Interactive text highlight */}
            <div className="lg:col-span-3 space-y-3">
              <span className="block text-xs font-semibold text-slate-400 uppercase tracking-wider">Bài viết của bạn:</span>
              {renderHighlightedEssay()}
            </div>

            {/* Selected Error description panel */}
            <div className="lg:col-span-2">
              <span className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">Thông tin lỗi chọn lọc:</span>
              {selectedError ? (
                <div className="bg-slate-50 border border-slate-100 rounded-xl p-5 space-y-4 animate-scale-up">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <div className="flex items-center gap-1.5">
                      {getCategoryBadge(selectedError.category)}
                      {getImpactBadge(selectedError.impact)}
                    </div>
                  </div>

                  <div className="space-y-2 border-t border-slate-200/60 pt-3">
                    <div>
                      <span className="block text-xs text-slate-400 font-semibold uppercase">Câu gốc của bạn:</span>
                      <p className="text-sm font-mono text-slate-800 bg-white border border-slate-100 px-3 py-2 rounded-lg mt-1 line-through decoration-rose-500/80 leading-relaxed select-all">
                        "{selectedError.original}"
                      </p>
                    </div>

                    <div className="pt-1">
                      <span className="block text-xs text-slate-400 font-semibold uppercase flex items-center gap-1">
                        <Check className="w-3.5 h-3.5 text-indigo-600" /> Sửa đổi đúng:
                      </span>
                      <p className="text-sm font-mono font-semibold text-indigo-800 bg-indigo-50/50 border border-indigo-100 px-3 py-2 rounded-lg mt-1 leading-relaxed select-all">
                        {selectedError.corrected}
                      </p>
                    </div>
                  </div>

                  <div className="bg-white border border-slate-100 p-4 rounded-xl">
                    <span className="block text-xs text-indigo-800 font-bold uppercase flex items-center gap-1 mb-1">
                      📖 Giải thích sư phạm:
                    </span>
                    <p className="text-xs text-slate-700 leading-relaxed">
                      {selectedError.explanation}
                    </p>
                  </div>
                </div>
              ) : (
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-6 text-center text-slate-500 h-48 flex flex-col items-center justify-center">
                  <ThumbsUp className="w-8 h-8 text-indigo-500 mb-2" />
                  <p className="text-sm font-semibold text-slate-700">Bài viết tuyệt vời!</p>
                  <p className="text-xs text-slate-400 mt-1 max-w-xs">Không tìm thấy lỗi sai nào trong bài viết của bạn. Hãy duy trì phong độ này!</p>
                </div>
              )}
            </div>
          </div>
        ) : (
          /* List Mode */
          <div className="space-y-4">
            {evaluation.errors.length > 0 ? (
              evaluation.errors.map((err, i) => (
                <div key={i} className="border border-slate-100 rounded-xl p-4 hover:border-slate-200 transition-colors bg-slate-50/30 grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div className="md:col-span-1 space-y-2">
                    <div className="flex items-center gap-1.5">
                      <span className="bg-indigo-600 text-white w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold">{i + 1}</span>
                      {getCategoryBadge(err.category)}
                    </div>
                    <div>
                      {getImpactBadge(err.impact)}
                    </div>
                  </div>
                  
                  <div className="md:col-span-3 space-y-3">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                      <div className="bg-rose-50/40 border border-rose-100/60 p-2 rounded-lg">
                        <span className="font-semibold text-rose-800">Sai:</span>
                        <code className="block mt-0.5 text-rose-950 font-mono break-all">{err.original}</code>
                      </div>
                      <div className="bg-indigo-50/40 border border-indigo-100/60 p-2 rounded-lg">
                        <span className="font-semibold text-indigo-800">Sửa:</span>
                        <code className="block mt-0.5 text-indigo-950 font-mono break-all font-bold">{err.corrected}</code>
                      </div>
                    </div>
                    <div className="text-xs text-slate-700 bg-white p-3 border border-slate-100 rounded-lg">
                      <span className="font-semibold text-slate-800 block mb-0.5">Giải thích lỗi:</span>
                      {err.explanation}
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="bg-indigo-50 border border-indigo-100 rounded-xl p-6 text-center">
                <p className="text-indigo-800 font-semibold">Tuyệt vời! Không tìm thấy lỗi sai nào.</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
