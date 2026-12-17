import React, { useState, useEffect } from 'react';
import {
  Award,
  CheckCircle2,
  ExternalLink,
  FileCheck2,
  Link2,
  RotateCcw,
  Send,
  XCircle,
} from 'lucide-react';
import {
  AssignmentSubmission,
  ChapterBundleData,
} from '../data/initialSociologyData';
import { parseSmartEmbed } from '../lib/smartEmbed';

interface QuizAndAssignmentViewProps {
  chapters: ChapterBundleData[];
  selectedChapterId: string;
  onSelectChapter: (chapterId: string) => void;
  existingQuizScore?: number;
  existingAssignment?: AssignmentSubmission;
  onSaveQuizScore: (chapterId: string, score: number) => Promise<void>;
  onSaveAssignment: (
    chapterId: string,
    submission: AssignmentSubmission
  ) => Promise<void>;
}

export const QuizAndAssignmentView: React.FC<QuizAndAssignmentViewProps> = ({
  chapters,
  selectedChapterId,
  onSelectChapter,
  existingQuizScore,
  existingAssignment,
  onSaveQuizScore,
  onSaveAssignment,
}) => {
  const activeChapter =
    chapters.find((c) => c.id === selectedChapterId) || chapters[0];

  // Local buffered state for Quiz answers (0 Firestore writes until "Kumpulkan Kuis" is pressed)
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [computedScore, setComputedScore] = useState<number | null>(
    typeof existingQuizScore === 'number' ? existingQuizScore : null
  );
  const [isSavingQuiz, setIsSavingQuiz] = useState(false);

  // Local buffered state for Assignment submission
  const [linkUrl, setLinkUrl] = useState(existingAssignment?.linkUrl || '');
  const [essayText, setEssayText] = useState(existingAssignment?.essayText || '');
  const [isSavingTask, setIsSavingTask] = useState(false);
  const [taskSaveNotice, setTaskSaveNotice] = useState('');

  useEffect(() => {
    setSelectedAnswers({});
    setQuizSubmitted(false);
    setComputedScore(
      typeof existingQuizScore === 'number' ? existingQuizScore : null
    );
    setLinkUrl(existingAssignment?.linkUrl || '');
    setEssayText(existingAssignment?.essayText || '');
    setTaskSaveNotice('');
  }, [selectedChapterId, existingQuizScore, existingAssignment]);

  if (!activeChapter) return null;

  const questions = activeChapter.quizQuestions;
  const allAnswered =
    questions.length > 0 &&
    questions.every((q) => typeof selectedAnswers[q.id] === 'number');

  // Client-Side Auto-Grading (0 Server Function CPU, 1 Atomic WriteBatch on Submit)
  const handleAutoGradeAndSubmitQuiz = async (e: React.FormEvent) => {
    e.preventDefault();
    if (questions.length === 0) return;

    let correctCount = 0;
    questions.forEach((q) => {
      if (selectedAnswers[q.id] === q.correctIndex) {
        correctCount += 1;
      }
    });

    const finalScore = Math.round((correctCount / questions.length) * 100);
    setComputedScore(finalScore);
    setQuizSubmitted(true);

    setIsSavingQuiz(true);
    try {
      await onSaveQuizScore(activeChapter.id, finalScore);
    } finally {
      setIsSavingQuiz(false);
    }
  };

  const handleResetQuiz = () => {
    setSelectedAnswers({});
    setQuizSubmitted(false);
  };

  const handleTaskSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!linkUrl.trim() && !essayText.trim()) return;
    setIsSavingTask(true);
    try {
      const submission: AssignmentSubmission = {
        linkUrl: linkUrl.trim(),
        essayText: essayText.trim(),
        submittedAtStr: new Date().toLocaleString('id-ID', {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
        }),
        status: existingAssignment?.teacherScore ? 'Dinilai' : 'Terkumpul',
        teacherScore: existingAssignment?.teacherScore,
      };
      await onSaveAssignment(activeChapter.id, submission);
      setTaskSaveNotice(
        'Tugas berhasil disimpan dan dibundel ke dokumen progres Anda menggunakan 1 operasi writeBatch.'
      );
    } finally {
      setIsSavingTask(false);
    }
  };

  const previewEmbed = parseSmartEmbed(linkUrl);

  const activeSubject = activeChapter.subject || 'Sosiologi';
  const subjectChapters = chapters.filter(
    (c) => (c.subject || 'Sosiologi') === activeSubject
  );

  return (
    <div className="space-y-8">
      {/* Structured Subject & Grade Level Selector Bar */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-200">
          <div>
            <div className="text-xs font-mono text-indigo-700 font-semibold mb-1">
              Client-Side Auto-Grading & Buffered WriteBatch · Sosiologi & PKN (Kelas 10, 11, 12 & TKA)
            </div>
            <h1 className="text-2xl font-bold text-slate-900">
              Kuis Evaluasi & Pengumpulan Tugas ({activeSubject} — {activeChapter.gradeLevel})
            </h1>
          </div>

          {/* Subject Switcher: Sosiologi vs PKN */}
          <div className="flex items-center gap-1.5 p-1 bg-slate-100 rounded-xl">
            {(['Sosiologi', 'PKN'] as const).map((subj) => {
              const isCurrentSubj = activeSubject === subj;
              return (
                <button
                  key={subj}
                  type="button"
                  onClick={() => {
                    const firstInSubj = chapters.find((c) => c.subject === subj);
                    if (firstInSubj) onSelectChapter(firstInSubj.id);
                  }}
                  className={`px-4 py-2 text-xs font-bold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                    isCurrentSubj
                      ? 'bg-indigo-600 text-white shadow-xs'
                      : 'text-slate-700 hover:text-slate-900'
                  }`}
                >
                  Kuis & Tugas {subj}
                </button>
              );
            })}
          </div>
        </div>

        {/* Grade Level & TKA Tabs for the active subject */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {subjectChapters.map((ch) => {
            const isSelected = ch.id === activeChapter.id;
            const isTka = ch.gradeLevel === 'TKA';
            return (
              <button
                key={ch.id}
                type="button"
                onClick={() => onSelectChapter(ch.id)}
                className={`text-left p-3.5 rounded-xl border transition-colors ${
                  isSelected
                    ? 'bg-indigo-50/80 border-indigo-600 ring-1 ring-indigo-600'
                    : 'bg-slate-50/70 border-slate-200 hover:bg-slate-100'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span
                    className={`text-xs font-mono font-bold ${
                      isTka ? 'text-amber-700' : 'text-indigo-700'
                    }`}
                  >
                    {ch.subject} · {ch.gradeLevel}
                  </span>
                  <span className="text-[11px] text-slate-500 tabular-nums">
                    {ch.quizQuestions.length} Soal
                  </span>
                </div>
                <div className="text-xs font-bold text-slate-900 line-clamp-1">
                  {ch.title}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left 7 Columns: Bundled Multiple-Choice Quiz with Client-Side Auto-Grading */}
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-200">
            <div>
              <div className="text-xs text-slate-500 mb-1">
                {activeChapter.subject} · {activeChapter.gradeLevel} · {questions.length} Soal Pilihan Ganda (Bundled Array)
              </div>
              <h2 className="text-lg font-bold text-slate-900">
                {activeChapter.title}
              </h2>
            </div>

            {typeof computedScore === 'number' && (
              <div className="px-3.5 py-2 rounded-lg bg-teal-50 border border-teal-200 text-right">
                <div className="text-[11px] text-teal-800 font-medium">
                  Nilai Kuis Tersimpan
                </div>
                <div className="text-xl font-bold text-teal-900 font-mono tabular-nums">
                  {computedScore} / 100
                </div>
              </div>
            )}
          </div>

          <form onSubmit={handleAutoGradeAndSubmitQuiz} className="space-y-6">
            {questions.map((q, qIdx) => {
              const chosenIdx = selectedAnswers[q.id];
              const isCorrect = chosenIdx === q.correctIndex;

              return (
                <div
                  key={q.id}
                  className="p-5 rounded-xl bg-slate-50/70 border border-slate-200 space-y-3.5"
                >
                  <div className="flex items-start justify-between gap-3">
                    <span className="text-xs font-mono font-bold text-indigo-700">
                      Soal 0{qIdx + 1}
                    </span>
                    {quizSubmitted && (
                      <span
                        className={`inline-flex items-center gap-1 text-xs font-semibold ${
                          isCorrect ? 'text-teal-700' : 'text-red-700'
                        }`}
                      >
                        {isCorrect ? (
                          <>
                            <CheckCircle2 className="w-4 h-4" />
                            Jawaban Tepat
                          </>
                        ) : (
                          <>
                            <XCircle className="w-4 h-4" />
                            Kurang Tepat
                          </>
                        )}
                      </span>
                    )}
                  </div>

                  <p className="text-sm font-semibold text-slate-900 leading-relaxed">
                    {q.question}
                  </p>

                  <div className="space-y-2">
                    {q.options.map((opt, optIdx) => {
                      const isSelected = chosenIdx === optIdx;
                      const isAnswerKey = q.correctIndex === optIdx;

                      let optionStyle =
                        'bg-white border-slate-200 text-slate-700 hover:border-slate-300';
                      if (quizSubmitted) {
                        if (isAnswerKey) {
                          optionStyle =
                            'bg-teal-50 border-teal-500 text-teal-950 font-semibold';
                        } else if (isSelected && !isAnswerKey) {
                          optionStyle =
                            'bg-red-50 border-red-400 text-red-900';
                        }
                      } else if (isSelected) {
                        optionStyle =
                          'bg-indigo-50 border-indigo-600 text-indigo-950 font-semibold';
                      }

                      return (
                        <button
                          key={optIdx}
                          type="button"
                          disabled={quizSubmitted}
                          onClick={() =>
                            setSelectedAnswers((prev) => ({
                              ...prev,
                              [q.id]: optIdx,
                            }))
                          }
                          className={`w-full text-left px-4 py-2.5 rounded-lg border text-xs sm:text-sm transition-colors flex items-start gap-3 ${optionStyle}`}
                        >
                          <span className="font-mono font-bold text-xs mt-0.5">
                            {String.fromCharCode(65 + optIdx)}.
                          </span>
                          <span>{opt}</span>
                        </button>
                      );
                    })}
                  </div>

                  {quizSubmitted && q.explanation && (
                    <div className="pt-3 mt-3 border-t border-slate-200/80 text-xs text-slate-700 leading-relaxed">
                      <strong className="text-slate-900">Pembahasan Sosiologis:</strong>{' '}
                      {q.explanation}
                    </div>
                  )}
                </div>
              );
            })}

            <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
              <div className="text-xs text-slate-500 font-mono tabular-nums">
                Terjawab: {Object.keys(selectedAnswers).length} / {questions.length} soal (Disimpan di state lokal)
              </div>

              <div className="flex items-center gap-3">
                {quizSubmitted && (
                  <button
                    type="button"
                    onClick={handleResetQuiz}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Kerjakan Ulang Kuis
                  </button>
                )}

                {!quizSubmitted && (
                  <button
                    type="submit"
                    disabled={!allAnswered || isSavingQuiz}
                    className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 rounded-lg transition-colors whitespace-nowrap shrink-0"
                  >
                    <Award className="w-4 h-4" />
                    {isSavingQuiz
                      ? 'Menyimpan Nilai...'
                      : 'Kumpulkan & Nilai Otomatis'}
                  </button>
                )}
              </div>
            </div>
          </form>
        </div>

        {/* Right 5 Columns: Tugas Pengumpulan Tautan (Google Docs / Canva) & Esai Refleksi */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-5">
          <div className="pb-4 border-b border-slate-200">
            <div className="flex items-center justify-between gap-2 mb-1">
              <span className="text-xs font-mono text-teal-700 font-semibold">
                Tugas Mandiri & Observasi Sosiologi
              </span>
              {existingAssignment && (
                <span className="text-xs font-semibold text-teal-700">
                  Status: {existingAssignment.status}
                  {typeof existingAssignment.teacherScore === 'number'
                    ? ` (Nilai Guru: ${existingAssignment.teacherScore})`
                    : ''}
                </span>
              )}
            </div>
            <h2 className="text-lg font-bold text-slate-900">
              Lembar Pengumpulan Tugas Bab 0{activeChapter.number}
            </h2>
          </div>

          <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-700 leading-relaxed">
            <strong className="block text-slate-900 mb-1">
              Instruksi Tugas Guru:
            </strong>
            {activeChapter.assignmentPrompt ||
              'Buatlah refleksi sosiologis atau tautkan dokumen Google Docs / poster Canva hasil pengamatan kelompokmu.'}
          </div>

          <form onSubmit={handleTaskSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Tautan Dokumen Tugas (Google Docs / Google Drive / Canva) — Opsional
              </label>
              <div className="relative">
                <input
                  type="url"
                  maxLength={500}
                  value={linkUrl}
                  onChange={(e) => setLinkUrl(e.target.value)}
                  placeholder="https://docs.google.com/document/d/... atau https://www.canva.com/design/..."
                  className="w-full pl-9 pr-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
                <Link2 className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              </div>
              {linkUrl.trim() && (
                <div className="mt-2 flex items-center justify-between text-xs text-teal-800 bg-teal-50 border border-teal-200 rounded-lg px-3 py-2">
                  <span className="font-mono truncate">
                    Terdeteksi: {previewEmbed.badgeText} (0% Storage Firebase)
                  </span>
                  <a
                    href={linkUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-semibold text-indigo-700 hover:underline ml-2 whitespace-nowrap shrink-0"
                  >
                    Cek Link
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Esai Refleksi Sosiologis / Catatan Pengumpulan
              </label>
              <textarea
                rows={6}
                maxLength={2500}
                value={essayText}
                onChange={(e) => setEssayText(e.target.value)}
                placeholder="Tuliskan hasil observasi lapangan, analisis konsep sosiologi, atau ringkasan dokumen tugasmu di sini..."
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            {taskSaveNotice && (
              <div className="p-3 rounded-lg bg-teal-50 border border-teal-200 text-xs text-teal-900 flex items-center gap-2">
                <FileCheck2 className="w-4 h-4 text-teal-600 shrink-0" />
                <span>{taskSaveNotice}</span>
              </div>
            )}

            <div className="flex items-center justify-between gap-4 pt-2">
              <span className="text-[11px] font-mono text-slate-500">
                {existingAssignment?.submittedAtStr
                  ? `Terakhir dikirim: ${existingAssignment.submittedAtStr}`
                  : 'Belum dikumpulkan'}
              </span>
              <button
                type="submit"
                disabled={isSavingTask || (!linkUrl.trim() && !essayText.trim())}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold text-white bg-teal-700 hover:bg-teal-800 disabled:opacity-50 rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                <Send className="w-3.5 h-3.5" />
                {isSavingTask ? 'Menyimpan...' : 'Simpan & Kumpulkan Tugas'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
