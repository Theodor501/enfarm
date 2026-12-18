import React, { useRef, useState } from 'react';
import { Download, RotateCcw, Upload, X, Check } from 'lucide-react';
import { DEFAULT_QUESTIONS, MAP_STATIONS } from '../data/questions';
import { QuestionItem, QuestionType } from '../types/game';

interface QuestionEditorModalProps {
  questions: QuestionItem[];
  onSave: (updated: QuestionItem[]) => void;
  onClose: () => void;
}

export const QuestionEditorModal: React.FC<QuestionEditorModalProps> = ({
  questions,
  onSave,
  onClose,
}) => {
  const [draft, setDraft] = useState<QuestionItem[]>(() =>
    JSON.parse(JSON.stringify(questions))
  );
  const [selectedMap, setSelectedMap] = useState<number>(0);
  const [importError, setImportError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const mapQuestions = draft.filter((q) => q.mapIndex === selectedMap);

  const updateQuestion = (id: string, patch: Partial<QuestionItem>) => {
    setDraft((prev) =>
      prev.map((q) => (q.id === id ? { ...q, ...patch } : q))
    );
  };

  const updateOptionText = (qId: string, optId: string, text: string) => {
    setDraft((prev) =>
      prev.map((q) =>
        q.id === qId
          ? {
              ...q,
              options: q.options.map((o) =>
                o.id === optId ? { ...o, text } : o
              ),
            }
          : q
      )
    );
  };

  const toggleCorrectOption = (qId: string, optId: string, type: QuestionType) => {
    setDraft((prev) =>
      prev.map((q) => {
        if (q.id !== qId) return q;
        if (type === 'multi') {
          const exists = q.correctOptionIds.includes(optId);
          const next = exists
            ? q.correctOptionIds.filter((id) => id !== optId)
            : [...q.correctOptionIds, optId];
          return {
            ...q,
            correctOptionIds: next.length > 0 ? next : [optId],
          };
        }
        return { ...q, correctOptionIds: [optId] };
      })
    );
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(draft, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `enfarm-questions-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImportError(null);
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (!Array.isArray(parsed) || parsed.length === 0) {
          setImportError('File JSON phải là một mảng chứa ít nhất 1 câu hỏi.');
          return;
        }
        const valid = parsed.every(
          (item) =>
            item &&
            typeof item.id === 'string' &&
            typeof item.prompt === 'string' &&
            Array.isArray(item.options) &&
            item.options.length >= 2 &&
            Array.isArray(item.correctOptionIds) &&
            item.correctOptionIds.length >= 1
        );
        if (!valid) {
          setImportError('Cấu trúc JSON không đúng chuẩn câu hỏi enfarm.');
          return;
        }
        setDraft(parsed as QuestionItem[]);
      } catch {
        setImportError('Không thể đọc file JSON. Vui lòng kiểm tra cú pháp.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleResetDefault = () => {
    setDraft(JSON.parse(JSON.stringify(DEFAULT_QUESTIONS)));
    setImportError(null);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-[#F9FBF7] border border-[#D5E1CA] rounded-2xl w-full max-w-5xl max-h-[90vh] flex flex-col overflow-hidden shadow-2xl">
        {/* Header */}
        <div className="bg-white border-b border-[#E2EBD9] px-6 py-4 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-[#1D2B19]">
              Trình biên tập câu hỏi ({draft.length} câu · 6 Trạm)
            </h2>
            <p className="text-xs text-[#4B5E44]">
              Chỉnh sửa trực tiếp câu hỏi, đáp án, thời gian hoặc Import/Export JSON
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept=".json,application/json"
              onChange={handleImportJson}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg border border-[#D5E1CA] bg-white text-[#1D2B19] hover:bg-[#F1F6EC] cursor-pointer whitespace-nowrap"
            >
              <Upload className="w-3.5 h-3.5" />
              Import JSON
            </button>
            <button
              type="button"
              onClick={handleExportJson}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg border border-[#D5E1CA] bg-white text-[#1D2B19] hover:bg-[#F1F6EC] cursor-pointer whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5" />
              Export JSON
            </button>
            <button
              type="button"
              onClick={handleResetDefault}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg border border-[#D5E1CA] bg-white text-[#6B4F35] hover:bg-[#FEF3C7] cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Khôi phục mặc định
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-lg text-[#4B5E44] hover:bg-[#F1F6EC] cursor-pointer"
              aria-label="Đóng"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {importError && (
          <div className="bg-red-50 border-b border-red-200 px-6 py-2.5 text-xs text-red-700 font-medium">
            {importError}
          </div>
        )}

        {/* Map Filter Tabs */}
        <div className="bg-white border-b border-[#E2EBD9] px-6 py-2.5 flex items-center gap-2 overflow-x-auto">
          {MAP_STATIONS.map((st) => (
            <button
              key={st.index}
              type="button"
              onClick={() => setSelectedMap(st.index)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                selectedMap === st.index
                  ? 'bg-[#306B1B] text-white'
                  : 'bg-[#F1F6EC] text-[#4B5E44] hover:text-[#1D2B19]'
              }`}
            >
              Map {st.index + 1}: {st.name}
            </button>
          ))}
        </div>

        {/* Questions List */}
        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          {mapQuestions.map((q, idx) => {
            const globalIdx = draft.findIndex((item) => item.id === q.id);
            return (
            <div
              key={q.id}
              className="bg-white border border-[#DCE7D2] rounded-xl p-5 space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-sm font-bold text-[#306B1B]">
                  <span>Câu {(globalIdx >= 0 ? globalIdx : idx) + 1}</span>
                  <span aria-hidden="true">·</span>
                  <span className="text-[#4B5E44] font-medium">
                    {q.type === 'boss'
                      ? 'Câu Boss (x2 điểm)'
                      : q.type === 'multi'
                      ? 'Chọn nhiều đáp án'
                      : 'Trắc nghiệm 1 đáp án'}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-3 text-xs">
                  <label className="flex items-center gap-1.5 text-[#4B5E44]">
                    Dạng:
                    <select
                      value={q.type}
                      onChange={(e) => {
                        const nextType = e.target.value as QuestionType;
                        updateQuestion(q.id, {
                          type: nextType,
                          points: nextType === 'boss' ? 200 : 100,
                          correctOptionIds:
                            nextType === 'multi'
                              ? q.correctOptionIds
                              : [q.correctOptionIds[0] || q.options[0].id],
                        });
                      }}
                      className="border border-[#D5E1CA] rounded-md px-2 py-1 bg-[#F9FBF7] text-[#1D2B19] font-medium"
                    >
                      <option value="single">1 đáp án</option>
                      <option value="multi">Nhiều đáp án</option>
                      <option value="boss">Boss (x2)</option>
                    </select>
                  </label>

                  <label className="flex items-center gap-1.5 text-[#4B5E44]">
                    Giây:
                    <input
                      type="number"
                      min={15}
                      max={120}
                      value={q.timeLimitSec}
                      onChange={(e) =>
                        updateQuestion(q.id, {
                          timeLimitSec: Math.max(15, Number(e.target.value) || 30),
                        })
                      }
                      className="w-16 border border-[#D5E1CA] rounded-md px-2 py-1 font-mono bg-[#F9FBF7] text-[#1D2B19]"
                    />
                  </label>

                  <label className="flex items-center gap-1.5 text-[#4B5E44]">
                    Điểm:
                    <input
                      type="number"
                      min={50}
                      max={500}
                      step={50}
                      value={q.points}
                      onChange={(e) =>
                        updateQuestion(q.id, {
                          points: Math.max(50, Number(e.target.value) || 100),
                        })
                      }
                      className="w-16 border border-[#D5E1CA] rounded-md px-2 py-1 font-mono bg-[#F9FBF7] text-[#1D2B19]"
                    />
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#4B5E44] mb-1">
                  Nội dung câu hỏi
                </label>
                <textarea
                  rows={2}
                  value={q.prompt}
                  onChange={(e) => updateQuestion(q.id, { prompt: e.target.value })}
                  className="w-full border border-[#D5E1CA] rounded-lg px-3 py-2 text-sm text-[#1D2B19] bg-[#F9FBF7] focus:outline-none focus:border-[#306B1B]"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {q.options.map((opt, optIdx) => {
                  const isCorrect = q.correctOptionIds.includes(opt.id);
                  const letter = String.fromCharCode(65 + optIdx);
                  return (
                    <div
                      key={opt.id}
                      className={`flex items-center gap-2 p-2 rounded-lg border ${
                        isCorrect
                          ? 'bg-[#EEF6EA] border-[#306B1B]'
                          : 'bg-[#F9FBF7] border-[#E2EBD9]'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => toggleCorrectOption(q.id, opt.id, q.type)}
                        title="Đánh dấu đáp án đúng"
                        className={`w-8 h-8 rounded-md flex items-center justify-center text-xs font-bold shrink-0 cursor-pointer transition-colors ${
                          isCorrect
                            ? 'bg-[#306B1B] text-white'
                            : 'bg-white border border-[#D5E1CA] text-[#4B5E44]'
                        }`}
                      >
                        {isCorrect ? <Check className="w-4 h-4" /> : letter}
                      </button>
                      <input
                        type="text"
                        value={opt.text}
                        onChange={(e) =>
                          updateOptionText(q.id, opt.id, e.target.value)
                        }
                        className="flex-1 bg-transparent text-xs text-[#1D2B19] focus:outline-none"
                      />
                    </div>
                  );
                })}
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#4B5E44] mb-1">
                  Giải thích thực chiến (hiển thị sau khi trả lời)
                </label>
                <input
                  type="text"
                  value={q.explanation}
                  onChange={(e) =>
                    updateQuestion(q.id, { explanation: e.target.value })
                  }
                  className="w-full border border-[#D5E1CA] rounded-lg px-3 py-1.5 text-xs text-[#4B5E44] bg-[#F9FBF7] focus:outline-none focus:border-[#306B1B]"
                />
              </div>
            </div>
          );
          })}
        </div>

        {/* Footer */}
        <div className="bg-white border-t border-[#E2EBD9] px-6 py-3.5 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-sm font-semibold rounded-lg border border-[#D5E1CA] text-[#4B5E44] hover:bg-[#F1F6EC] cursor-pointer"
          >
            Hủy
          </button>
          <button
            type="button"
            onClick={() => {
              onSave(draft);
              onClose();
            }}
            className="px-5 py-2 text-sm font-semibold rounded-lg bg-[#306B1B] text-white hover:bg-[#255414] cursor-pointer"
          >
            Lưu thay đổi bộ câu hỏi
          </button>
        </div>
      </div>
    </div>
  );
};
