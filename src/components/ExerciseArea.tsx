import React, { useState } from "react";
import { RemedialExercise } from "../types";
import { CheckCircle2, XCircle, ArrowRight, HelpCircle, RotateCcw, AlertCircle, Sparkles } from "lucide-react";

interface ExerciseAreaProps {
  exercises: RemedialExercise[];
}

export default function ExerciseArea({ exercises }: ExerciseAreaProps) {
  const [currentIdx, setCurrentIdx] = useState<number>(0);
  const [selectedOption, setSelectedOption] = useState<string>("");
  const [textAnswer, setTextAnswer] = useState<string>("");
  const [isSubmitted, setIsSubmitted] = useState<boolean>(false);
  const [score, setScore] = useState<number>(0);
  const [answersState, setAnswersState] = useState<{ [key: string]: { correct: boolean; userAnswer: string } }>({});
  const [quizCompleted, setQuizCompleted] = useState<boolean>(false);

  if (!exercises || exercises.length === 0) {
    return (
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 text-center text-gray-500 py-12">
        <AlertCircle className="w-12 h-12 text-gray-300 mx-auto mb-3 animate-bounce" />
        <h3 className="text-lg font-bold text-gray-700">Chưa có bài tập bổ trợ</h3>
        <p className="text-sm text-gray-400 mt-1 max-w-sm mx-auto">
          Hãy gửi bài viết của bạn để hệ thống AI phát hiện lỗi sai và tự động biên soạn các bài tập ôn luyện phù hợp nhất.
        </p>
      </div>
    );
  }

  const currentExercise = exercises[currentIdx];

  const handleOptionSelect = (option: string) => {
    if (isSubmitted) return;
    setSelectedOption(option);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitted) return;

    let userAnswer = currentExercise.type === "multiple_choice" ? selectedOption : textAnswer;
    if (!userAnswer.trim()) return;

    // Check correction
    let isCorrect = false;
    if (currentExercise.type === "multiple_choice") {
      isCorrect = userAnswer.trim().toLowerCase() === currentExercise.correctAnswer.trim().toLowerCase();
    } else {
      // For text-based, standardizing comparison: trim, lowercase, remove extra spaces
      const cleanUser = userAnswer.trim().toLowerCase().replace(/[.,\/#!$%\^&\*;:{}=\-_`~()]/g, "").replace(/\s+/g, " ");
      const cleanCorrect = currentExercise.correctAnswer.trim().toLowerCase().replace(/[.,\/#!$%\^&\*;:{}=\-_`~()]/g, "").replace(/\s+/g, " ");
      
      // Also allow flexible matches or partial checks if needed, but strict is fine for standard keys
      isCorrect = cleanUser === cleanCorrect;
    }

    if (isCorrect) {
      setScore(prev => prev + 1);
    }

    setAnswersState(prev => ({
      ...prev,
      [currentExercise.id]: { correct: isCorrect, userAnswer }
    }));

    setIsSubmitted(true);
  };

  const handleNext = () => {
    if (currentIdx < exercises.length - 1) {
      setCurrentIdx(prev => prev + 1);
      setSelectedOption("");
      setTextAnswer("");
      setIsSubmitted(false);
    } else {
      setQuizCompleted(true);
    }
  };

  const handleReset = () => {
    setCurrentIdx(0);
    setSelectedOption("");
    setTextAnswer("");
    setIsSubmitted(false);
    setScore(0);
    setAnswersState({});
    setQuizCompleted(false);
  };

  // Status for current question
  const isCurrentCorrect = answersState[currentExercise?.id]?.correct;

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-6" id="exercise-zone">
      <div className="border-b border-slate-100 pb-4">
        <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
          <Sparkles className="text-indigo-500 w-5 h-5 animate-pulse" />
          Bài Tập Ôn Luyện Cá Nhân Hóa (Remedial Drills)
        </h3>
        <p className="text-xs text-slate-500 mt-1">
          Hệ thống AI tự thiết kế các bài luyện tập dựa trên lỗi ngữ pháp/từ vựng thực tế trong bài viết của bạn.
        </p>
      </div>

      {!quizCompleted ? (
        <div className="space-y-6 animate-scale-up">
          {/* Progress bar */}
          <div className="space-y-1.5">
            <div className="flex justify-between items-center text-xs font-semibold text-slate-400">
              <span>BÀI TẬP {currentIdx + 1} / {exercises.length}</span>
              <span>Độ chính xác: {Math.round((score / exercises.length) * 100)}%</span>
            </div>
            <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
              <div
                className="h-full bg-indigo-500 transition-all duration-300"
                style={{ width: `${((currentIdx) / exercises.length) * 100}%` }}
              />
            </div>
          </div>

          {/* Question Card */}
          <div className="bg-slate-50 border border-slate-100 rounded-xl p-5 space-y-4">
            <span className="inline-flex items-center gap-1 bg-indigo-50 border border-indigo-100 text-indigo-800 px-2.5 py-0.5 rounded text-[11px] font-bold uppercase tracking-wider">
              {currentExercise.type === "multiple_choice" && "Trắc nghiệm"}
              {currentExercise.type === "fill_in_blank" && "Điền vào chỗ trống"}
              {currentExercise.type === "error_correction" && "Tìm và sửa lỗi sai"}
            </span>

            <h4 className="text-base font-semibold text-slate-800 leading-relaxed font-sans">
              {currentExercise.question}
            </h4>

            {/* Answer Controls */}
            <form onSubmit={handleSubmit} className="space-y-4">
              {currentExercise.type === "multiple_choice" ? (
                <div className="grid grid-cols-1 gap-2">
                  {currentExercise.options?.map((option, i) => {
                    const isSelected = selectedOption === option;
                    let optionStyle = "border-slate-200 bg-white text-slate-700 hover:bg-slate-50";
                    
                    if (isSelected) {
                      optionStyle = "border-indigo-500 ring-1 ring-indigo-500 bg-indigo-50/20 text-indigo-900 font-medium";
                    }

                    if (isSubmitted) {
                      const isCorrectAnswer = option === currentExercise.correctAnswer;
                      if (isCorrectAnswer) {
                        optionStyle = "border-emerald-500 bg-emerald-50/30 text-emerald-950 font-semibold ring-1 ring-emerald-500";
                      } else if (isSelected && !isCurrentCorrect) {
                        optionStyle = "border-rose-300 bg-rose-50/30 text-rose-950 line-through";
                      } else {
                        optionStyle = "border-slate-100 bg-slate-50/50 text-slate-400 cursor-not-allowed";
                      }
                    }

                    return (
                      <button
                        key={i}
                        type="button"
                        disabled={isSubmitted}
                        onClick={() => handleOptionSelect(option)}
                        className={`text-left p-3.5 rounded-xl border text-sm transition-all flex items-center justify-between cursor-pointer ${optionStyle}`}
                      >
                        <span className="flex items-center gap-2">
                          <span className={`w-5 h-5 rounded-full border text-xs font-bold flex items-center justify-center ${
                            isSelected ? "border-indigo-600 bg-indigo-600 text-white" : "border-slate-300 text-slate-400 bg-slate-50"
                          }`}>
                            {String.fromCharCode(65 + i)}
                          </span>
                          {option}
                        </span>

                        {isSubmitted && option === currentExercise.correctAnswer && (
                          <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0" />
                        )}
                        {isSubmitted && isSelected && !isCurrentCorrect && (
                          <XCircle className="w-5 h-5 text-rose-500 flex-shrink-0" />
                        )}
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div className="space-y-3">
                  <input
                    type="text"
                    value={textAnswer}
                    disabled={isSubmitted}
                    onChange={(e) => setTextAnswer(e.target.value)}
                    placeholder={
                      currentExercise.type === "fill_in_blank"
                        ? "Điền từ/cụm từ đúng..."
                        : "Viết lại cả câu đúng..."
                    }
                    className={`w-full border p-3.5 rounded-xl text-sm outline-none transition-all ${
                      isSubmitted
                        ? isCurrentCorrect
                          ? "border-emerald-400 bg-emerald-50/20 text-emerald-950 font-semibold"
                          : "border-rose-400 bg-rose-50/20 text-rose-950 line-through"
                        : "border-slate-200 hover:border-slate-300 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                    }`}
                  />

                  {isSubmitted && !isCurrentCorrect && (
                    <div className="bg-emerald-50 border border-emerald-100 rounded-xl p-3 text-xs text-emerald-950 font-medium">
                      🎯 Đáp án chính xác: <code className="bg-white/80 px-2 py-0.5 rounded border border-emerald-200 font-mono text-sm">{currentExercise.correctAnswer}</code>
                    </div>
                  )}
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex justify-end pt-2">
                {!isSubmitted ? (
                  <button
                    type="submit"
                    disabled={currentExercise.type === "multiple_choice" ? !selectedOption : !textAnswer.trim()}
                    className={`px-5 py-2 rounded-lg text-xs font-bold text-white shadow-sm transition-all ${
                      (currentExercise.type === "multiple_choice" ? selectedOption : textAnswer.trim())
                        ? "bg-indigo-600 hover:bg-indigo-700 active:scale-95 cursor-pointer shadow-md shadow-indigo-600/10"
                        : "bg-slate-300 cursor-not-allowed"
                    }`}
                  >
                    Kiểm Tra Đáp Án
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleNext}
                    className="bg-slate-900 hover:bg-slate-800 text-white px-5 py-2 rounded-lg text-xs font-bold shadow-sm active:scale-95 transition-all flex items-center gap-1 cursor-pointer"
                  >
                    {currentIdx < exercises.length - 1 ? "Tiếp tục" : "Hoàn thành"}
                    <ArrowRight className="w-4 h-4" />
                  </button>
                )}
              </div>
            </form>
          </div>

          {/* Sư phạm explanation card after submit */}
          {isSubmitted && (
            <div className={`border rounded-xl p-4 space-y-2 animate-slide-up ${
              isCurrentCorrect 
                ? "bg-emerald-50/40 border-emerald-100 text-emerald-950" 
                : "bg-rose-50/30 border-rose-100 text-rose-950"
            }`}>
              <div className="flex items-center gap-2 font-bold text-xs uppercase tracking-wider">
                {isCurrentCorrect ? (
                  <span className="text-emerald-700 flex items-center gap-1">🎉 Xuất sắc! Bạn trả lời đúng rồi</span>
                ) : (
                  <span className="text-rose-700 flex items-center gap-1">💡 Đừng nản lòng, hãy xem giải thích nhé</span>
                )}
              </div>
              <p className="text-xs leading-relaxed font-sans text-slate-700">
                {currentExercise.explanation}
              </p>
            </div>
          )}
        </div>
      ) : (
        /* Completed view */
        <div className="text-center py-8 space-y-6 animate-scale-up">
          <div className="relative w-24 h-24 mx-auto">
            <div className="absolute inset-0 bg-indigo-500/10 rounded-full animate-ping"></div>
            <div className="relative bg-indigo-600 rounded-full w-24 h-24 flex items-center justify-center">
              <CheckCircle2 className="w-12 h-12 text-white" />
            </div>
          </div>

          <div className="space-y-2">
            <h4 className="text-xl font-bold text-slate-900">Hoàn Thành Bài Tập Sửa Lỗi!</h4>
            <p className="text-sm text-slate-500 max-w-sm mx-auto">
              Chúc mừng bạn đã hoàn thành loạt bài tập rèn luyện cá nhân hóa ngày hôm nay!
            </p>
          </div>

          <div className="bg-slate-50 max-w-xs mx-auto p-4 rounded-xl border border-slate-200 text-sm">
            Kết quả của bạn: <span className="font-bold text-indigo-600 text-lg">{score}</span> / <span className="text-slate-500 font-semibold">{exercises.length}</span> câu đúng
          </div>

          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-bold shadow transition-all hover:scale-[1.02] cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Luyện tập lại
          </button>
        </div>
      )}
    </div>
  );
}
