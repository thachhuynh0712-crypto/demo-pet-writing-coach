import React, { useState } from "react";
import { WritingHistoryItem, PETEvaluation } from "../types";
import { TrendingUp, BookOpen, Clock, Award, Trash2, ChevronRight, BarChart3, Star, AlertCircle, FileText } from "lucide-react";

interface HistoryTrackerProps {
  history: WritingHistoryItem[];
  onSelectPastItem: (item: WritingHistoryItem) => void;
  onClearHistory: () => void;
  onDeleteItem: (id: string) => void;
}

export default function HistoryTracker({ history, onSelectPastItem, onClearHistory, onDeleteItem }: HistoryTrackerProps) {
  const [selectedItemForModal, setSelectedItemForModal] = useState<WritingHistoryItem | null>(null);

  if (history.length === 0) {
    return (
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-8 text-center text-gray-500 py-16">
        <TrendingUp className="w-12 h-12 text-gray-300 mx-auto mb-3 animate-pulse" />
        <h3 className="text-lg font-bold text-gray-700">Chưa có lịch sử làm bài</h3>
        <p className="text-sm text-gray-400 mt-1 max-w-sm mx-auto">
          Hoàn thành bài viết đầu tiên của bạn để theo dõi điểm số, sự tiến bộ và phân tích lỗi sai chi tiết theo thời gian.
        </p>
      </div>
    );
  }

  // Calculate statistics
  const totalSubmissions = history.length;
  const scores = history.map(h => h.evaluation.overallScore);
  const averageScore = Math.round((scores.reduce((a, b) => a + b, 0) / totalSubmissions) * 10) / 10;
  const highestScore = Math.max(...scores);
  
  // Count error categories across history
  const errorCounts = { Grammar: 0, Vocabulary: 0, Spelling: 0, Punctuation: 0 };
  let highImpactErrorsCount = 0;
  history.forEach(item => {
    item.evaluation.errors.forEach(err => {
      if (err.category in errorCounts) {
        errorCounts[err.category as keyof typeof errorCounts]++;
      }
      if (err.impact === "High") {
        highImpactErrorsCount++;
      }
    });
  });

  // SVG Chart Dimensions & Computations
  const width = 500;
  const height = 150;
  const padding = 25;
  const chartWidth = width - padding * 2;
  const chartHeight = height - padding * 2;

  // Render SVG Chart Points
  // Sort history chronologically for the chart
  const chronologicalHistory = [...history].sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());
  
  const points = chronologicalHistory.map((item, index) => {
    const x = padding + (index / (chronologicalHistory.length - 1 || 1)) * chartWidth;
    // Map score 0-20 to chart coordinates (score 20 is at top/padding, score 0 is at height-padding)
    const y = padding + (1 - item.evaluation.overallScore / 20) * chartHeight;
    return { x, y, score: item.evaluation.overallScore, date: new Date(item.timestamp).toLocaleDateString("vi-VN"), title: item.title };
  });

  const linePath = points.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x} ${p.y}`).join(" ");
  const areaPath = points.length > 0
    ? `${linePath} L ${points[points.length - 1].x} ${height - padding} L ${points[0].x} ${height - padding} Z`
    : "";

  return (
    <div className="space-y-8 animate-fade-in" id="history-tracker">
      {/* 1. Dashboard Overview Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 p-5 rounded-2xl shadow-sm flex items-center gap-4">
          <div className="p-3.5 bg-indigo-50 rounded-xl text-indigo-600">
            <TrendingUp className="w-6 h-6" />
          </div>
          <div>
            <span className="block text-xs font-semibold text-slate-400 uppercase">Điểm trung bình</span>
            <span className="text-xl font-bold text-slate-800">{averageScore} / 20</span>
          </div>
        </div>

        <div className="bg-white border border-slate-200 p-5 rounded-2xl shadow-sm flex items-center gap-4">
          <div className="p-3.5 bg-amber-50 rounded-xl text-amber-600">
            <Star className="w-6 h-6" />
          </div>
          <div>
            <span className="block text-xs font-semibold text-slate-400 uppercase">Điểm cao nhất</span>
            <span className="text-xl font-bold text-slate-800">{highestScore} / 20</span>
          </div>
        </div>

        <div className="bg-white border border-slate-200 p-5 rounded-2xl shadow-sm flex items-center gap-4">
          <div className="p-3.5 bg-blue-50 rounded-xl text-blue-600">
            <Clock className="w-6 h-6" />
          </div>
          <div>
            <span className="block text-xs font-semibold text-slate-400 uppercase">Tổng số bài làm</span>
            <span className="text-xl font-bold text-slate-800">{totalSubmissions} bài viết</span>
          </div>
        </div>

        <div className="bg-white border border-slate-200 p-5 rounded-2xl shadow-sm flex items-center gap-4">
          <div className="p-3.5 bg-rose-50 rounded-xl text-rose-600">
            <AlertCircle className="w-6 h-6" />
          </div>
          <div>
            <span className="block text-xs font-semibold text-slate-400 uppercase">Lỗi cản trở đọc hiểu</span>
            <span className="text-xl font-bold text-slate-800">{highImpactErrorsCount} lỗi</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* 2. Visual Progress Chart Card */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <BarChart3 className="text-indigo-600 w-5 h-5" /> Biểu Đồ Tiến Trình Điểm Số
            </h3>
            <span className="text-xs font-medium text-indigo-600 bg-indigo-50 px-2.5 py-0.5 rounded-full">PET 0 - 20 Điểm</span>
          </div>

          <div className="relative">
            {chronologicalHistory.length < 2 ? (
              <div className="bg-slate-50 border border-slate-200 rounded-xl h-[150px] flex items-center justify-center text-center p-4">
                <p className="text-xs text-slate-400">Hãy hoàn thành từ 2 bài viết trở lên để bắt đầu hiển thị đường xu hướng điểm số.</p>
              </div>
            ) : (
              <div className="w-full">
                <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto overflow-visible">
                  {/* Grid lines */}
                  {[0, 5, 10, 15, 20].map((gridVal) => {
                    const gridY = padding + (1 - gridVal / 20) * chartHeight;
                    return (
                      <g key={gridVal}>
                        <line
                          x1={padding}
                          y1={gridY}
                          x2={width - padding}
                          y2={gridY}
                          className="stroke-slate-100"
                          strokeWidth="1"
                          strokeDasharray="4 4"
                        />
                        <text
                          x={padding - 6}
                          y={gridY + 3}
                          className="text-[9px] fill-slate-400 font-mono text-right"
                          textAnchor="end"
                        >
                          {gridVal}
                        </text>
                      </g>
                    );
                  })}

                  {/* Area fill */}
                  {areaPath && (
                    <path
                      d={areaPath}
                      fill="url(#gradient-indigo)"
                      className="opacity-20"
                    />
                  )}

                  {/* Trend line */}
                  <path
                    d={linePath}
                    fill="none"
                    className="stroke-indigo-500"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />

                  {/* Data points */}
                  {points.map((p, i) => (
                    <g key={i} className="group cursor-pointer">
                      <circle
                        cx={p.x}
                        cy={p.y}
                        r="4"
                        className="fill-white stroke-indigo-600"
                        strokeWidth="2.5"
                        onClick={() => setSelectedItemForModal(chronologicalHistory[i])}
                      />
                      {/* Interactive Tooltip showing score */}
                      <text
                        x={p.x}
                        y={p.y - 8}
                        className="text-[10px] fill-indigo-800 font-extrabold text-center"
                        textAnchor="middle"
                      >
                        {p.score}
                      </text>
                    </g>
                  ))}

                  {/* Gradients */}
                  <defs>
                    <linearGradient id="gradient-indigo" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#4f46e5" />
                      <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
                    </linearGradient>
                  </defs>
                </svg>
              </div>
            )}
          </div>
        </div>

        {/* 3. Error Breakdown & Smart Recommendations */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
          <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <Award className="text-indigo-600 w-5 h-5" /> Nhận Xét Khắc Phục Lỗi
          </h3>

          <div className="space-y-3.5">
            <div className="text-xs text-slate-500 leading-relaxed">
              Dựa trên dữ liệu các bài làm trước, đây là tỷ lệ phân bố lỗi sai tích lũy của bạn:
            </div>

            <div className="space-y-2 text-xs">
              {Object.entries(errorCounts).map(([cat, count]) => {
                const colors = {
                  Grammar: "bg-blue-500 text-blue-700",
                  Vocabulary: "bg-indigo-500 text-indigo-700",
                  Spelling: "bg-amber-500 text-amber-700",
                  Punctuation: "bg-slate-500 text-slate-700"
                };
                const total = Object.values(errorCounts).reduce((a, b) => a + b, 0) || 1;
                const percentage = Math.round((count / total) * 100);

                return (
                  <div key={cat} className="space-y-1">
                    <div className="flex justify-between font-semibold">
                      <span className="text-slate-700">{cat === "Grammar" ? "Ngữ pháp" : cat === "Vocabulary" ? "Từ vựng" : cat === "Spelling" ? "Chính tả" : "Dấu câu"}</span>
                      <span className="text-slate-500">{count} lỗi ({percentage}%)</span>
                    </div>
                    <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                      <div className={`h-full ${colors[cat as keyof typeof colors].split(" ")[0]}`} style={{ width: `${percentage}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="bg-indigo-50/50 border border-indigo-100 p-3.5 rounded-xl text-xs text-indigo-950 space-y-1 mt-2">
              <span className="font-bold flex items-center gap-1">⚡ Đề xuất tối ưu trình độ:</span>
              <p className="leading-relaxed font-sans text-slate-700">
                {highImpactErrorsCount > totalSubmissions 
                  ? "Bạn đang mắc nhiều lỗi ảnh hưởng đọc hiểu (High Impact). Hãy viết câu ngắn hơn, tập trung ôn chắc thì quá khứ đơn (Past Simple) và sử dụng đúng trạng từ chỉ thời gian."
                  : "Phong độ của bạn rất ổn định! Hãy thử thách bản thân bằng cách bổ sung thêm nhiều liên từ chỉ lý do hoặc độ tương phản (although, despite, in order to) để kéo điểm Organisation lên mức 5."
                }
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* 4. Submissions List */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
        <div className="flex justify-between items-center border-b border-slate-50 pb-3">
          <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <FileText className="text-indigo-600 w-5 h-5" /> Danh Sách Bài Viết Đã Lưu
          </h3>
          <button
            onClick={() => {
              if (window.confirm("Bạn có chắc chắn muốn xóa toàn bộ lịch sử luyện viết? Hành động này không thể hoàn tác.")) {
                onClearHistory();
              }
            }}
            className="text-xs text-rose-500 hover:text-rose-600 font-semibold flex items-center gap-1 cursor-pointer transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" /> Xóa tất cả lịch sử
          </button>
        </div>

        <div className="divide-y divide-slate-100">
          {[...history].sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()).map((item) => (
            <div key={item.id} className="py-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 first:pt-0 last:pb-0">
              <div className="space-y-1 cursor-pointer group flex-1" onClick={() => onSelectPastItem(item)}>
                <div className="flex items-center gap-2 flex-wrap">
                  <h4 className="font-bold text-sm text-slate-800 group-hover:text-indigo-600 transition-colors">
                    {item.title}
                  </h4>
                  <span className="bg-indigo-50 text-indigo-800 border border-indigo-100 px-2 py-0.5 rounded text-[10px] font-bold">
                    Score: {item.evaluation.overallScore}/20
                  </span>
                  <span className="bg-slate-100 text-slate-600 px-2 py-0.5 rounded text-[10px] font-medium font-mono">
                    {item.evaluation.bandLevel}
                  </span>
                </div>
                <div className="flex items-center gap-3 text-xs text-slate-400">
                  <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {new Date(item.timestamp).toLocaleString("vi-VN")}</span>
                  <span>•</span>
                  <span>{item.studentSubmission.split(/\s+/).length} từ</span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => onSelectPastItem(item)}
                  className="px-3.5 py-1.5 bg-slate-50 hover:bg-indigo-50 hover:text-indigo-700 text-slate-600 border border-slate-200 hover:border-indigo-200 rounded-lg text-xs font-semibold flex items-center gap-1 cursor-pointer transition-all"
                >
                  Xem lại
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => onDeleteItem(item.id)}
                  className="p-1.5 hover:bg-rose-50 hover:text-rose-600 text-slate-400 border border-transparent hover:border-rose-100 rounded-lg transition-colors cursor-pointer"
                  title="Xóa bài viết này"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
