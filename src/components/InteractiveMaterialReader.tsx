import React, { useState, useEffect } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  ExternalLink,
  Eye,
  FileText,
  HelpCircle,
  Link2,
  MessageSquare,
  Play,
  Presentation,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  X,
  XCircle,
} from 'lucide-react';
import {
  AssignmentSubmission,
  ChapterBundleData,
  GlossaryTerm,
} from '../data/initialSociologyData';
import { parseSmartEmbed } from '../lib/smartEmbed';

interface InteractiveMaterialReaderProps {
  chapter: ChapterBundleData;
  isCompleted: boolean;
  initialStep?: number;
  quizScore?: number;
  existingAssignment?: AssignmentSubmission;
  existingReflection?: string;
  onStepChange: (chapterId: string, stepIndex: number) => void;
  onMarkCompleted: (chapterId: string) => void;
  onSaveQuizScore: (chapterId: string, score: number) => Promise<void>;
  onSaveAssignment: (
    chapterId: string,
    submission: AssignmentSubmission
  ) => Promise<void>;
  onSaveReflection: (chapterId: string, reflectionText: string) => Promise<void>;
  onOpenForumKasus: () => void;
  onOpenLabRiset: () => void;
  isTeacher: boolean;
  onEditChapter?: (chapter: ChapterBundleData) => void;
}

const SIX_STEPS = [
  { id: 0, label: '1. Fenomena', short: 'Fenomena', icon: Eye },
  { id: 1, label: '2. Konsep', short: 'Konsep', icon: BookOpen },
  { id: 2, label: '3. Diskusi', short: 'Diskusi', icon: MessageSquare },
  { id: 3, label: '4. Amati', short: 'Amati', icon: ShieldAlert },
  { id: 4, label: '5. Cek Paham', short: 'Cek Paham', icon: ClipboardCheck },
  { id: 5, label: '6. Refleksi', short: 'Refleksi', icon: Sparkles },
];

export const InteractiveMaterialReader: React.FC<InteractiveMaterialReaderProps> = ({
  chapter,
  isCompleted,
  initialStep = 0,
  quizScore,
  existingAssignment,
  existingReflection = '',
  onStepChange,
  onMarkCompleted,
  onSaveQuizScore,
  onSaveAssignment,
  onSaveReflection,
  onOpenForumKasus,
  onOpenLabRiset,
  isTeacher,
  onEditChapter,
}) => {
  const [step, setStep] = useState<number>(Math.min(5, Math.max(0, initialStep)));
  const [selectedGlossary, setSelectedGlossary] = useState<GlossaryTerm | null>(
    chapter.glossary[0] || null
  );
  const [activeMediaTab, setActiveMediaTab] = useState<'youtube' | 'document'>('youtube');

  // Step 1 local answer
  const [phenomenonNote, setPhenomenonNote] = useState('');

  // Step 4 Amati (Observation) local form
  const [obsLinkUrl, setObsLinkUrl] = useState(existingAssignment?.linkUrl || '');
  const [obsNotes, setObsNotes] = useState(existingAssignment?.essayText || '');
  const [ethicsChecked, setEthicsChecked] = useState(Boolean(existingAssignment));
  const [obsSavedMsg, setObsSavedMsg] = useState('');

  // Step 5 Cek Paham (5-question quiz) local state
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [computedScore, setComputedScore] = useState<number | null>(
    typeof quizScore === 'number' ? quizScore : null
  );

  // Step 6 Refleksi local state
  const [reflectionText, setReflectionText] = useState(existingReflection);
  const [reflectionSaved, setReflectionSaved] = useState(false);

  useEffect(() => {
    setStep(Math.min(5, Math.max(0, initialStep)));
    setSelectedGlossary(chapter.glossary[0] || null);
    setObsLinkUrl(existingAssignment?.linkUrl || '');
    setObsNotes(existingAssignment?.essayText || '');
    setEthicsChecked(Boolean(existingAssignment));
    setObsSavedMsg('');
    setSelectedAnswers({});
    setQuizSubmitted(false);
    setComputedScore(typeof quizScore === 'number' ? quizScore : null);
    setReflectionText(existingReflection);
    setReflectionSaved(false);
  }, [chapter.id]);

  const goToStep = (next: number) => {
    const bounded = Math.min(5, Math.max(0, next));
    setStep(bounded);
    onStepChange(chapter.id, bounded);
  };

  const youtubeEmbed = parseSmartEmbed(chapter.youtubeUrl);
  const externalEmbed = parseSmartEmbed(chapter.externalUrl);

  const renderParagraphWithGlossary = (paragraphText: string, pIdx: number) => {
    const cleanText = paragraphText.replace(/\*\*/g, '');
    if (chapter.glossary.length === 0) {
      return (
        <p key={pIdx} className="text-[#172230] leading-[1.75] mb-5 text-base max-w-[70ch]">
          {cleanText}
        </p>
      );
    }

    const sortedTerms = [...chapter.glossary].sort((a, b) => b.term.length - a.term.length);
    const escapedTerms = sortedTerms
      .map((g) => g.term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
      .filter(Boolean);

    if (escapedTerms.length === 0) {
      return (
        <p key={pIdx} className="text-[#172230] leading-[1.75] mb-5 text-base max-w-[70ch]">
          {cleanText}
        </p>
      );
    }

    const pattern = new RegExp(`(${escapedTerms.join('|')})`, 'gi');
    const parts = cleanText.split(pattern);

    return (
      <p key={pIdx} className="text-[#172230] leading-[1.75] mb-5 text-base max-w-[70ch]">
        {parts.map((part, idx) => {
          const matchedGlossary = chapter.glossary.find(
            (g) => g.term.toLowerCase() === part.toLowerCase()
          );
          if (matchedGlossary) {
            const isSelected =
              selectedGlossary?.term.toLowerCase() === matchedGlossary.term.toLowerCase();
            return (
              <button
                key={idx}
                type="button"
                onClick={() => setSelectedGlossary(matchedGlossary)}
                title={`Klik untuk melihat arti: ${matchedGlossary.term}`}
                className={`inline font-bold underline decoration-2 underline-offset-4 transition-colors px-1 rounded ${
                  isSelected
                    ? 'bg-[#E8871E]/25 text-[#172230] decoration-[#E8871E]'
                    : 'text-[#1F4E79] decoration-[#1F4E79]/50 hover:bg-[#1F4E79]/10'
                }`}
              >
                {part}
              </button>
            );
          }
          return <React.Fragment key={idx}>{part}</React.Fragment>;
        })}
      </p>
    );
  };

  const renderMarkdownBlocks = (md: string) => {
    const blocks = md
      .split('\n\n')
      .map((b) => b.trim())
      .filter(Boolean);
    return blocks.map((block, idx) => {
      if (block.startsWith('### ')) {
        return (
          <h3 key={idx} className="text-lg sm:text-xl font-bold text-[#1F4E79] mt-7 mb-3">
            {block.replace(/^###\s+/, '')}
          </h3>
        );
      }
      if (block.startsWith('- ')) {
        const lines = block.split('\n').filter((l) => l.trim().startsWith('- '));
        return (
          <ul key={idx} className="space-y-3 mb-5 pl-1">
            {lines.map((line, lIdx) => (
              <li key={lIdx} className="flex items-start gap-2.5 text-base text-[#172230] leading-relaxed">
                <span className="mt-2 w-2 h-2 rounded-full bg-[#E8871E] shrink-0" />
                <span>{renderParagraphWithGlossary(line.replace(/^-\s+/, ''), lIdx)}</span>
              </li>
            ))}
          </ul>
        );
      }
      return renderParagraphWithGlossary(block, idx);
    });
  };

  const questions = chapter.quizQuestions;
  const allAnswered =
    questions.length > 0 &&
    questions.every((q) => typeof selectedAnswers[q.id] === 'number');

  const handleSubmitQuiz = async (e: React.FormEvent) => {
    e.preventDefault();
    if (questions.length === 0) return;
    let correct = 0;
    questions.forEach((q) => {
      if (selectedAnswers[q.id] === q.correctIndex) correct += 1;
    });
    const score = Math.round((correct / questions.length) * 100);
    setComputedScore(score);
    setQuizSubmitted(true);
    await onSaveQuizScore(chapter.id, score);
  };

  const handleSaveObservation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ethicsChecked || (!obsNotes.trim() && !obsLinkUrl.trim())) return;
    await onSaveAssignment(chapter.id, {
      linkUrl: obsLinkUrl.trim(),
      essayText: obsNotes.trim(),
      submittedAtStr: new Date().toLocaleString('id-ID', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }),
      status: existingAssignment?.teacherScore ? 'Dinilai' : 'Terkumpul',
      teacherScore: existingAssignment?.teacherScore,
    });
    setObsSavedMsg('Catatan observasimu sudah tersimpan! Kamu berhak meraih Lencana Pengamat.');
  };

  const handleSaveReflectionSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (reflectionText.trim().length < 10) return;
    await onSaveReflection(chapter.id, reflectionText.trim());
    onMarkCompleted(chapter.id);
    setReflectionSaved(true);
  };

  const progressPercent = Math.round(((step + 1) / SIX_STEPS.length) * 100);

  return (
    <div className="space-y-6">
      {/* Module Header & 6-Step Progress Bar */}
      <div className="bg-white border border-slate-200/90 rounded-2xl p-6 sm:p-8 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2 text-sm text-slate-600 font-medium">
            <span className="font-bold text-[#1F4E79]">Materi {chapter.subject}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono font-semibold text-slate-800">{chapter.gradeLevel}</span>
            {chapter.meetingInfo && (
              <>
                <span aria-hidden="true">·</span>
                <span>{chapter.meetingInfo}</span>
              </>
            )}
            {isCompleted && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-bold text-teal-700">Status: Selesai</span>
              </>
            )}
          </div>

          {isTeacher && onEditChapter && (
            <button
              type="button"
              onClick={() => onEditChapter(chapter)}
              className="px-4 py-2 text-sm font-bold text-[#172230] bg-[#E8871E] hover:bg-[#d67a16] rounded-xl transition-colors whitespace-nowrap shrink-0"
            >
              Edit Modul Ini
            </button>
          )}
        </div>

        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1F4E79] leading-tight mb-2">
            {chapter.title}
          </h1>
          <p className="text-base text-slate-700 max-w-[70ch]">
            {chapter.learningGoal || chapter.subtitle}
          </p>
        </div>

        {/* 6-Step Progress Indicator & Interactive Step Tabs */}
        <div className="space-y-3 pt-2">
          <div className="flex items-center justify-between text-sm font-semibold text-slate-700">
            <span>
              Langkah {step + 1} dari 6: <strong className="text-[#1F4E79]">{SIX_STEPS[step].label}</strong>
            </span>
            <span className="font-mono tabular-nums text-[#1F4E79]">{progressPercent}%</span>
          </div>

          <div className="w-full h-2.5 bg-[#FAF8F3] rounded-full overflow-hidden border border-slate-200">
            <div
              className="h-full bg-[#1F4E79] transition-all duration-300 rounded-full"
              style={{ width: `${progressPercent}%` }}
            />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 pt-1">
            {SIX_STEPS.map((s) => {
              const Icon = s.icon;
              const isCurrent = step === s.id;
              const isPassed = s.id < step;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => goToStep(s.id)}
                  className={`flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl text-sm font-semibold border transition-colors whitespace-nowrap ${
                    isCurrent
                      ? 'bg-[#1F4E79] text-white border-[#1F4E79]'
                      : isPassed
                      ? 'bg-[#FAF8F3] text-[#1F4E79] border-[#1F4E79]/30'
                      : 'bg-white text-slate-600 border-slate-200 hover:bg-[#FAF8F3]'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{s.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Main Step Content Area */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 bg-white border border-slate-200/90 rounded-2xl p-6 sm:p-8 space-y-6">
          {/* STEP 1: FENOMENA */}
          {step === 0 && (
            <div className="space-y-6">
              <div>
                <div className="text-sm font-mono font-bold text-[#1F4E79] mb-1">
                  Langkah 1 · Mengamati Fenomena Lokal
                </div>
                <h2 className="text-xl sm:text-2xl font-bold text-[#172230]">
                  {chapter.phenomenonTitle || `Fenomena Pemantik: ${chapter.title}`}
                </h2>
              </div>

              <div className="p-6 rounded-2xl bg-[#FAF8F3] border border-slate-200 space-y-4">
                <p className="text-base text-[#172230] leading-relaxed">
                  {chapter.phenomenonStory || chapter.subtitle}
                </p>
                <div className="pt-4 border-t border-slate-200/90">
                  <div className="text-sm font-bold text-[#1F4E79] mb-1">
                    Pertanyaan Pemantik untuk Kamu:
                  </div>
                  <p className="text-base font-semibold text-[#172230]">
                    {chapter.phenomenonQuestion ||
                      'Apa yang sebenarnya sedang terjadi dan diperebutkan oleh pihak-pihak dalam peristiwa ini?'}
                  </p>
                </div>
              </div>

              <div className="space-y-2">
                <label className="block text-base font-bold text-[#172230]">
                  Catatan Awal Pengamatanmu (Opsional — untuk bahan diskusi)
                </label>
                <textarea
                  rows={4}
                  value={phenomenonNote}
                  onChange={(e) => setPhenomenonNote(e.target.value)}
                  placeholder="Tuliskan dugaan awal kamu tentang penyebab perselisihan atau fenomena di atas..."
                  className="w-full px-4 py-3 text-base border border-slate-300 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-[#1F4E79]"
                />
              </div>
            </div>
          )}

          {/* STEP 2: KONSEP (Materi Interaktif + Glosarium + Smart Embed) */}
          {step === 1 && (
            <div className="space-y-6">
              <div>
                <div className="text-sm font-mono font-bold text-[#1F4E79] mb-1">
                  Langkah 2 · Memahami Konsep & Teori
                </div>
                <h2 className="text-xl sm:text-2xl font-bold text-[#172230]">
                  Uraian Konsep & Media Belajar
                </h2>
              </div>

              {selectedGlossary && (
                <div className="p-5 rounded-2xl bg-[#FAF8F3] border border-[#E8871E]/60 flex items-start justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2 text-sm font-bold text-[#1F4E79] mb-1">
                      <HelpCircle className="w-4 h-4 text-[#E8871E] shrink-0" />
                      <span>Kamus Istilah Aktif: {selectedGlossary.term}</span>
                    </div>
                    <p className="text-base text-[#172230] leading-relaxed">
                      {selectedGlossary.definition}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedGlossary(null)}
                    aria-label="Tutup definisi"
                    className="p-1.5 text-slate-500 hover:text-slate-900 rounded-lg"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              )}

              <article>{renderMarkdownBlocks(chapter.contentMarkdown)}</article>

              {/* Smart Embed Media Section */}
              <div className="pt-6 border-t border-slate-200 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="text-base font-bold text-[#1F4E79]">
                      Video & Slide Pendukung (Smart Embed · 0% Firebase Storage)
                    </h3>
                  </div>
                  <div className="flex items-center gap-1 p-1 bg-[#FAF8F3] border border-slate-200 rounded-xl">
                    <button
                      type="button"
                      onClick={() => setActiveMediaTab('youtube')}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-semibold rounded-lg transition-colors whitespace-nowrap ${
                        activeMediaTab === 'youtube'
                          ? 'bg-[#1F4E79] text-white'
                          : 'text-slate-700 hover:text-slate-900'
                      }`}
                    >
                      <Play className="w-4 h-4" />
                      Video YouTube
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveMediaTab('document')}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-semibold rounded-lg transition-colors whitespace-nowrap ${
                        activeMediaTab === 'document'
                          ? 'bg-[#1F4E79] text-white'
                          : 'text-slate-700 hover:text-slate-900'
                      }`}
                    >
                      <Presentation className="w-4 h-4" />
                      Slide Canva / Drive
                    </button>
                  </div>
                </div>

                {activeMediaTab === 'youtube' ? (
                  youtubeEmbed.embedUrl ? (
                    <div className="rounded-2xl overflow-hidden border border-slate-200 bg-slate-900">
                      <div className="aspect-video w-full">
                        <iframe
                          src={youtubeEmbed.embedUrl}
                          title={`Video ${chapter.title}`}
                          className="w-full h-full"
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                          allowFullScreen
                        />
                      </div>
                      <div className="px-4 py-2.5 bg-slate-900 text-slate-200 text-sm flex items-center justify-between">
                        <span className="font-mono text-xs">{youtubeEmbed.badgeText}</span>
                        <a
                          href={youtubeEmbed.originalUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-[#E8871E] font-semibold hover:underline"
                        >
                          Buka di YouTube
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      </div>
                    </div>
                  ) : (
                    <div className="p-5 rounded-xl bg-[#FAF8F3] border border-slate-200 text-base text-slate-600">
                      Belum ada tautan video pada modul ini.
                    </div>
                  )
                ) : (
                  <div className="p-5 rounded-2xl bg-[#FAF8F3] border border-slate-200 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <div className="text-xs font-mono font-bold text-[#1F4E79]">
                          {externalEmbed.badgeText}
                        </div>
                        <div className="text-base font-bold text-[#172230]">
                          {chapter.externalLabel || 'Slide & Ringkasan Modul'}
                        </div>
                      </div>
                      {chapter.externalUrl && (
                        <a
                          href={chapter.externalUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-bold text-[#172230] bg-[#E8871E] hover:bg-[#d67a16] rounded-xl transition-colors whitespace-nowrap"
                        >
                          Buka Slide Penuh
                          <ExternalLink className="w-4 h-4" />
                        </a>
                      )}
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {chapter.glossary.slice(0, 4).map((g, i) => (
                        <div
                          key={i}
                          className="p-4 rounded-xl bg-white border border-slate-200"
                        >
                          <div className="text-sm font-bold text-[#1F4E79] mb-1">
                            0{i + 1}. {g.term}
                          </div>
                          <p className="text-sm text-slate-700 leading-relaxed">
                            {g.definition}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* STEP 3: DISKUSI */}
          {step === 2 && (
            <div className="space-y-6">
              <div>
                <div className="text-sm font-mono font-bold text-[#1F4E79] mb-1">
                  Langkah 3 · Diskusi Forum Kasus (Bobot Nilai 25%)
                </div>
                <h2 className="text-xl sm:text-2xl font-bold text-[#172230]">
                  Tulis Pendapatmu & Tanggapi Dua Teman
                </h2>
              </div>

              <div className="p-6 rounded-2xl bg-[#FAF8F3] border border-slate-200 space-y-3">
                <div className="text-sm font-bold text-[#1F4E79]">
                  Pertanyaan Diskusi Wajib:
                </div>
                <p className="text-base font-semibold text-[#172230] leading-relaxed">
                  {chapter.discussionPrompt ||
                    '"Apakah konflik selalu buruk?" Tulis pendapatmu minimal 100 kata memakai satu teori, lalu tanggapi dua teman dengan santun.'}
                </p>
                <div className="pt-3 border-t border-slate-200 text-sm text-slate-700 space-y-1">
                  <div>• Syarat nilai penuh (25%): memakai teori tokoh (Marx / Coser / Dahrendorf) dan menanggapi 2 teman dengan santun.</div>
                  <div>• Guru akan memoderasi dan menandai tanggapan terbaik di Forum Kasus.</div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={onOpenForumKasus}
                  className="inline-flex items-center gap-2 px-5 py-3 text-base font-bold text-[#172230] bg-[#E8871E] hover:bg-[#d67a16] rounded-xl transition-colors"
                >
                  <MessageSquare className="w-5 h-5" />
                  Buka Forum Kasus & Tulis Pendapatmu
                </button>
              </div>
            </div>
          )}

          {/* STEP 4: AMATI (Observasi Lapangan & Pengingat Etika) */}
          {step === 3 && (
            <div className="space-y-6">
              <div>
                <div className="text-sm font-mono font-bold text-[#1F4E79] mb-1">
                  Langkah 4 · Amati & Wawancara Lapangan (Bobot Nilai 40%)
                </div>
                <h2 className="text-xl sm:text-2xl font-bold text-[#172230]">
                  Tugas Observasi & Catatan Lapangan
                </h2>
              </div>

              <div className="p-5 rounded-2xl bg-[#FAF8F3] border border-slate-200 space-y-2">
                <div className="text-sm font-bold text-[#1F4E79]">Instruksi Pengamatan:</div>
                <p className="text-base text-[#172230] leading-relaxed">
                  {chapter.observationPrompt || chapter.assignmentPrompt}
                </p>
              </div>

              {/* Pengingat Etika Penelitian */}
              <div className="p-5 rounded-2xl bg-amber-50 border border-[#E8871E]/60 space-y-2">
                <div className="flex items-center gap-2 text-base font-bold text-[#172230]">
                  <ShieldAlert className="w-5 h-5 text-[#E8871E] shrink-0" />
                  <span>Pengingat Etika Observasi (Wajib Dijaga)</span>
                </div>
                <p className="text-sm text-[#172230] leading-relaxed">
                  Selalu minta izin informan sebelum bertanya, jelaskan bahwa ini untuk tugas sekolah, dan <strong>samarkan nama asli serta alamat informan</strong> (misalnya tulis &ldquo;Informan A&rdquo; atau &ldquo;Ibu S&rdquo;).
                </p>
                <label className="flex items-center gap-2.5 pt-2 cursor-pointer text-sm font-bold text-[#172230]">
                  <input
                    type="checkbox"
                    checked={ethicsChecked}
                    onChange={(e) => setEthicsChecked(e.target.checked)}
                    className="w-4 h-4 accent-[#1F4E79]"
                  />
                  <span>Aku sudah meminta izin informan dan menyamarkan nama aslinya.</span>
                </label>
              </div>

              <form onSubmit={handleSaveObservation} className="space-y-4">
                <div>
                  <label className="block text-base font-bold text-[#172230] mb-1.5">
                    Catatan Hasil Wawancara / Observasi Lapanganmu
                  </label>
                  <textarea
                    rows={5}
                    required
                    value={obsNotes}
                    onChange={(e) => setObsNotes(e.target.value)}
                    placeholder="Ceritakan hasil wawancaramu (gunakan nama samaran): apa penyebab perselisihan, bagaimana proses damainya, dan konsep apa yang muncul..."
                    className="w-full px-4 py-3 text-base border border-slate-300 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-[#1F4E79]"
                  />
                </div>

                <div>
                  <label className="block text-base font-bold text-[#172230] mb-1.5">
                    Tautan Dokumen Laporan / Poster Canva (Opsional)
                  </label>
                  <div className="relative">
                    <input
                      type="url"
                      value={obsLinkUrl}
                      onChange={(e) => setObsLinkUrl(e.target.value)}
                      placeholder="https://docs.google.com/document/d/... atau https://www.canva.com/..."
                      className="w-full pl-10 pr-4 py-2.5 text-base border border-slate-300 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-[#1F4E79]"
                    />
                    <Link2 className="w-4 h-4 text-slate-500 absolute left-3.5 top-3.5" />
                  </div>
                </div>

                {obsSavedMsg && (
                  <div className="p-4 rounded-xl bg-teal-50 border border-teal-300 text-sm font-semibold text-teal-900 flex items-center gap-2">
                    <CheckCircle2 className="w-5 h-5 text-teal-700 shrink-0" />
                    <span>{obsSavedMsg}</span>
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={onOpenLabRiset}
                    className="px-4 py-2.5 text-sm font-bold text-[#1F4E79] bg-[#FAF8F3] hover:bg-slate-200/70 border border-[#1F4E79]/30 rounded-xl transition-colors"
                  >
                    Ajukan Rencana ke Lab Riset →
                  </button>

                  <button
                    type="submit"
                    disabled={!ethicsChecked || (!obsNotes.trim() && !obsLinkUrl.trim())}
                    className="px-5 py-2.5 text-base font-bold text-[#172230] bg-[#E8871E] hover:bg-[#d67a16] disabled:opacity-50 rounded-xl transition-colors"
                  >
                    Simpan Catatan Observasi
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* STEP 5: CEK PAHAM (5 Soal Pilihan Ganda + Penjelasan) */}
          {step === 4 && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <div className="text-sm font-mono font-bold text-[#1F4E79] mb-1">
                    Langkah 5 · Cek Paham (Bobot Nilai 20% · Auto-Grading Klien)
                  </div>
                  <h2 className="text-xl sm:text-2xl font-bold text-[#172230]">
                    Latihan {questions.length} Soal Pemahaman
                  </h2>
                </div>
                {typeof computedScore === 'number' && (
                  <div className="px-4 py-2 rounded-xl bg-[#FAF8F3] border border-[#1F4E79]/30 text-right">
                    <div className="text-xs font-semibold text-slate-600">Nilai Cek Paham</div>
                    <div className="text-xl font-extrabold text-[#1F4E79] font-mono tabular-nums">
                      {computedScore} / 100
                    </div>
                  </div>
                )}
              </div>

              <form onSubmit={handleSubmitQuiz} className="space-y-5">
                {questions.map((q, qIdx) => {
                  const chosen = selectedAnswers[q.id];
                  const isCorrect = chosen === q.correctIndex;
                  return (
                    <div
                      key={q.id}
                      className="p-5 rounded-2xl bg-[#FAF8F3] border border-slate-200 space-y-3"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-mono font-bold text-[#1F4E79]">
                          Soal {qIdx + 1} dari {questions.length}
                        </span>
                        {quizSubmitted && (
                          <span
                            className={`inline-flex items-center gap-1.5 text-sm font-bold ${
                              isCorrect ? 'text-teal-700' : 'text-red-700'
                            }`}
                          >
                            {isCorrect ? (
                              <>
                                <CheckCircle2 className="w-4 h-4" />
                                Benar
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

                      <p className="text-base font-bold text-[#172230] leading-snug">
                        {q.question}
                      </p>

                      <div className="space-y-2">
                        {q.options.map((opt, optIdx) => {
                          const isSelected = chosen === optIdx;
                          const isKey = q.correctIndex === optIdx;
                          let style =
                            'bg-white border-slate-200 text-[#172230] hover:border-[#1F4E79]';
                          if (quizSubmitted) {
                            if (isKey) {
                              style =
                                'bg-teal-50 border-teal-600 text-teal-950 font-bold';
                            } else if (isSelected && !isKey) {
                              style = 'bg-red-50 border-red-400 text-red-900';
                            }
                          } else if (isSelected) {
                            style =
                              'bg-[#1F4E79] border-[#1F4E79] text-white font-bold';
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
                              className={`w-full text-left px-4 py-3 rounded-xl border text-base transition-colors flex items-start gap-3 ${style}`}
                            >
                              <span className="font-mono font-bold">
                                {String.fromCharCode(65 + optIdx)}.
                              </span>
                              <span>{opt}</span>
                            </button>
                          );
                        })}
                      </div>

                      {quizSubmitted && q.explanation && (
                        <div className="pt-3 border-t border-slate-200 text-sm text-[#172230] leading-relaxed">
                          <strong className="text-[#1F4E79]">Penjelasan Jawaban:</strong>{' '}
                          {q.explanation}
                        </div>
                      )}
                    </div>
                  );
                })}

                <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                  <span className="text-sm font-mono text-slate-600">
                    Terjawab: {Object.keys(selectedAnswers).length} / {questions.length} soal
                  </span>

                  <div className="flex items-center gap-3">
                    {quizSubmitted ? (
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedAnswers({});
                          setQuizSubmitted(false);
                        }}
                        className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-bold text-[#1F4E79] bg-[#FAF8F3] border border-slate-300 rounded-xl hover:bg-slate-200/70"
                      >
                        <RotateCcw className="w-4 h-4" />
                        Ulangi Cek Paham
                      </button>
                    ) : (
                      <button
                        type="submit"
                        disabled={!allAnswered}
                        className="inline-flex items-center gap-2 px-5 py-3 text-base font-bold text-[#172230] bg-[#E8871E] hover:bg-[#d67a16] disabled:opacity-50 rounded-xl transition-colors"
                      >
                        <Award className="w-5 h-5" />
                        Periksa Jawaban & Simpan Nilai
                      </button>
                    )}
                  </div>
                </div>
              </form>
            </div>
          )}

          {/* STEP 6: REFLEKSI (Bobot Nilai 15%) */}
          {step === 5 && (
            <div className="space-y-6">
              <div>
                <div className="text-sm font-mono font-bold text-[#1F4E79] mb-1">
                  Langkah 6 · Refleksi Pribadi (Bobot Nilai 15%)
                </div>
                <h2 className="text-xl sm:text-2xl font-bold text-[#172230]">
                  Tarik Makna untuk Keseharianmu
                </h2>
              </div>

              <div className="p-5 rounded-2xl bg-[#FAF8F3] border border-slate-200">
                <div className="text-sm font-bold text-[#1F4E79] mb-1">
                  Pertanyaan Refleksi:
                </div>
                <p className="text-base font-semibold text-[#172230]">
                  {chapter.reflectionPrompt ||
                    'Apa caramu menghadapi perbedaan setelah mempelajari modul ini?'}
                </p>
              </div>

              <form onSubmit={handleSaveReflectionSubmit} className="space-y-4">
                <div>
                  <label className="block text-base font-bold text-[#172230] mb-1.5">
                    Tulisan Refleksimu (Kaitkan dengan pengalaman nyatamu sendiri)
                  </label>
                  <textarea
                    rows={5}
                    required
                    minLength={10}
                    value={reflectionText}
                    onChange={(e) => setReflectionText(e.target.value)}
                    placeholder="Ceritakan pengalaman pribadimu dan perubahan sikap yang ingin kamu terapkan setelah belajar topik ini..."
                    className="w-full px-4 py-3 text-base border border-slate-300 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-[#1F4E79]"
                  />
                </div>

                {reflectionSaved && (
                  <div className="p-4 rounded-xl bg-teal-50 border border-teal-300 text-sm font-semibold text-teal-900 flex items-center gap-2">
                    <CheckCircle2 className="w-5 h-5 text-teal-700 shrink-0" />
                    <span>Refleksi berhasil disimpan dan modul ini ditandai Selesai!</span>
                  </div>
                )}

                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={reflectionText.trim().length < 10}
                    className="inline-flex items-center gap-2 px-5 py-3 text-base font-bold text-[#172230] bg-[#E8871E] hover:bg-[#d67a16] disabled:opacity-50 rounded-xl transition-colors"
                  >
                    <CheckCircle2 className="w-5 h-5" />
                    Simpan Refleksi & Selesaikan Modul
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Bottom Step Navigation: Tombol Sebelumnya & Berikutnya */}
          <div className="pt-6 border-t border-slate-200 flex items-center justify-between gap-4">
            <button
              type="button"
              disabled={step === 0}
              onClick={() => goToStep(step - 1)}
              className="inline-flex items-center gap-2 px-5 py-3 text-base font-bold text-[#1F4E79] bg-[#FAF8F3] hover:bg-slate-200/70 disabled:opacity-40 border border-slate-300 rounded-xl transition-colors whitespace-nowrap"
            >
              <ArrowLeft className="w-4 h-4" />
              Sebelumnya
            </button>

            {step < 5 ? (
              <button
                type="button"
                onClick={() => goToStep(step + 1)}
                className="inline-flex items-center gap-2 px-5 py-3 text-base font-bold text-[#172230] bg-[#E8871E] hover:bg-[#d67a16] rounded-xl transition-colors whitespace-nowrap"
              >
                Berikutnya
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => onMarkCompleted(chapter.id)}
                className="inline-flex items-center gap-2 px-5 py-3 text-base font-bold text-white bg-[#1F4E79] hover:bg-[#173c5d] rounded-xl transition-colors whitespace-nowrap"
              >
                <CheckCircle2 className="w-4 h-4" />
                {isCompleted ? 'Modul Selesai' : 'Tandai Selesai'}
              </button>
            )}
          </div>
        </div>

        {/* Right 4 Columns: Interactive Kamus Istilah Modul & Bobot Penilaian */}
        <aside className="lg:col-span-4 space-y-6">
          <div className="bg-white border border-slate-200/90 rounded-2xl p-6">
            <h3 className="text-lg font-bold text-[#1F4E79] mb-1">
              Istilah Penting Modul Ini
            </h3>
            <p className="text-sm text-slate-600 mb-4">
              Klik istilah di bawah ini atau istilah bergaris bawah di langkah Konsep untuk membaca artinya.
            </p>
            <div className="space-y-2.5">
              {chapter.glossary.map((item, idx) => {
                const isSelected = selectedGlossary?.term === item.term;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setSelectedGlossary(item)}
                    className={`w-full text-left p-4 rounded-xl border transition-colors ${
                      isSelected
                        ? 'bg-[#FAF8F3] border-[#E8871E] text-[#172230]'
                        : 'bg-white border-slate-200 hover:bg-[#FAF8F3]'
                    }`}
                  >
                    <div className="text-base font-bold text-[#1F4E79] mb-1">
                      {item.term}
                    </div>
                    <p className="text-sm text-slate-700 leading-relaxed">
                      {item.definition}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="bg-[#1F4E79] text-white rounded-2xl p-6 space-y-3">
            <div className="text-xs font-mono font-bold text-[#E8871E]">
              BOBOT PENILAIAN MODUL RUANG AMATI
            </div>
            <h3 className="text-lg font-bold text-white">
              Belajar dari Pengamatan, Bukan Sekadar Kuis
            </h3>
            <ul className="space-y-2 text-sm text-slate-100">
              <li className="flex justify-between">
                <span>Laporan Observasi (Amati)</span>
                <strong className="font-mono text-[#E8871E]">40%</strong>
              </li>
              <li className="flex justify-between">
                <span>Diskusi Forum Kasus</span>
                <strong className="font-mono text-[#E8871E]">25%</strong>
              </li>
              <li className="flex justify-between">
                <span>Cek Paham (Kuis)</span>
                <strong className="font-mono text-[#E8871E]">20%</strong>
              </li>
              <li className="flex justify-between">
                <span>Refleksi Pribadi</span>
                <strong className="font-mono text-[#E8871E]">15%</strong>
              </li>
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
};
