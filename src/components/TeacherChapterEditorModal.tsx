import React, { useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  ListChecks,
  Plus,
  Save,
  Trash2,
  Video,
  X,
} from 'lucide-react';
import {
  ChapterBundleData,
  GlossaryTerm,
  GradeLevelType,
  GRADE_LEVEL_LIST,
  QuizQuestion,
  SubjectType,
  SUBJECT_LIST,
} from '../data/initialSociologyData';
import { extractYouTubeId, parseSmartEmbed } from '../lib/smartEmbed';

interface TeacherChapterEditorModalProps {
  initialChapter?: ChapterBundleData | null;
  defaultSubject?: SubjectType;
  defaultGradeLevel?: GradeLevelType;
  nextChapterNumber: number;
  currentUserId: string;
  onClose: () => void;
  onSaveChapterBundle: (chapter: ChapterBundleData) => Promise<void>;
}

export const TeacherChapterEditorModal: React.FC<TeacherChapterEditorModalProps> = ({
  initialChapter,
  defaultSubject = 'Sosiologi',
  defaultGradeLevel = 'Kelas 11',
  nextChapterNumber,
  currentUserId,
  onClose,
  onSaveChapterBundle,
}) => {
  const [activeTab, setActiveTab] = useState<'materi' | 'kuis'>('materi');
  const [subject, setSubject] = useState<SubjectType>(
    initialChapter?.subject || defaultSubject
  );
  const [gradeLevel, setGradeLevel] = useState<GradeLevelType>(
    initialChapter?.gradeLevel || defaultGradeLevel
  );
  const [number, setNumber] = useState<number>(
    initialChapter?.number || nextChapterNumber
  );
  const [title, setTitle] = useState(initialChapter?.title || '');
  const [subtitle, setSubtitle] = useState(initialChapter?.subtitle || '');
  const [learningGoal, setLearningGoal] = useState(
    initialChapter?.learningGoal ||
      'Kamu mampu memahami konsep inti modul ini, mengamati contohnya di masyarakat, dan mengusulkan langkah nyata.'
  );
  const [meetingInfo, setMeetingInfo] = useState(
    initialChapter?.meetingInfo || '2 Pertemuan + 1 Tugas Observasi'
  );
  const [phenomenonTitle, setPhenomenonTitle] = useState(
    initialChapter?.phenomenonTitle || ''
  );
  const [phenomenonStory, setPhenomenonStory] = useState(
    initialChapter?.phenomenonStory || ''
  );
  const [phenomenonQuestion, setPhenomenonQuestion] = useState(
    initialChapter?.phenomenonQuestion ||
      'Menurut kamu, apa akar persoalan dari fenomena tersebut?'
  );
  const [discussionPrompt, setDiscussionPrompt] = useState(
    initialChapter?.discussionPrompt ||
      'Tulis pendapatmu minimal 100 kata dengan memakai satu teori, lalu tanggapi dua teman secara santun.'
  );
  const [reflectionPrompt, setReflectionPrompt] = useState(
    initialChapter?.reflectionPrompt ||
      'Apa yang berubah dari cara pandangmu setelah mempelajari modul ini?'
  );

  const [contentMarkdown, setContentMarkdown] = useState(
    initialChapter?.contentMarkdown ||
      `### 1. Pengantar Konsep\nTuliskan uraian konsep inti di sini. Istilah yang ditambahkan di Glosarium otomatis dapat diklik oleh siswa.\n\n### 2. Analisis di Masyarakat\nJelaskan contoh nyata di lingkungan sekitar siswa.`
  );
  const [youtubeUrl, setYoutubeUrl] = useState(
    initialChapter?.youtubeUrl || 'https://www.youtube.com/watch?v=M7lc1UVf-VE'
  );
  const [externalUrl, setExternalUrl] = useState(
    initialChapter?.externalUrl ||
      'https://www.canva.com/design/DAGcSociology/view'
  );
  const [externalLabel, setExternalLabel] = useState(
    initialChapter?.externalLabel ||
      'Slide Presentasi Canva / Modul PDF Google Drive'
  );

  const [glossary, setGlossary] = useState<GlossaryTerm[]>(
    initialChapter?.glossary && initialChapter.glossary.length > 0
      ? initialChapter.glossary
      : [
          {
            term: 'Konflik Sosial',
            definition:
              'Pertentangan antarindividu atau kelompok akibat perbedaan kepentingan, nilai, atau sumber daya.',
          },
        ]
  );

  const [quizQuestions, setQuizQuestions] = useState<QuizQuestion[]>(
    initialChapter?.quizQuestions && initialChapter.quizQuestions.length > 0
      ? initialChapter.quizQuestions
      : [
          {
            id: `q1-${Date.now()}`,
            question:
              'Manakah langkah penyelesaian konflik yang melibatkan pihak ketiga tanpa memutuskan secara memaksa?',
            options: ['Arbitrasi', 'Mediasi', 'Koersi'],
            correctIndex: 1,
            explanation:
              'Mediasi melibatkan pihak ketiga netral sebagai penengah yang membantu kedua pihak berunding.',
          },
        ]
  );

  const [assignmentPrompt, setAssignmentPrompt] = useState(
    initialChapter?.assignmentPrompt ||
      'Wawancarai satu orang di lingkunganmu terkait tema modul ini. Samarkan nama asli informan dan jaga etika penelitian.'
  );

  const [isSaving, setIsSaving] = useState(false);

  const detectedYtId = extractYouTubeId(youtubeUrl);
  const detectedExternal = parseSmartEmbed(externalUrl);

  const handleAddGlossary = () => {
    setGlossary((prev) => [...prev, { term: '', definition: '' }]);
  };

  const handleRemoveGlossary = (idx: number) => {
    setGlossary((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleAddQuestion = () => {
    setQuizQuestions((prev) => [
      ...prev,
      {
        id: `q-${Date.now()}-${prev.length + 1}`,
        question: '',
        options: ['Pilihan A', 'Pilihan B', 'Pilihan C'],
        correctIndex: 0,
        explanation: '',
      },
    ]);
  };

  const handleRemoveQuestion = (idx: number) => {
    setQuizQuestions((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !contentMarkdown.trim()) return;
    setIsSaving(true);
    try {
      const cleanGlossary = glossary.filter(
        (g) => g.term.trim() && g.definition.trim()
      );
      const cleanQuestions = quizQuestions.filter((q) => q.question.trim());

      const bundle: ChapterBundleData = {
        id:
          initialChapter?.id ||
          `${subject.toLowerCase()}-${gradeLevel
            .toLowerCase()
            .replace(/\s+/g, '')}-${number}-${title
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .slice(0, 30)}`,
        subject,
        gradeLevel,
        number,
        title: title.trim(),
        subtitle:
          subtitle.trim() || `Modul Pembelajaran ${subject} ${gradeLevel}`,
        learningGoal: learningGoal.trim(),
        meetingInfo: meetingInfo.trim(),
        phenomenonTitle: phenomenonTitle.trim(),
        phenomenonStory: phenomenonStory.trim(),
        phenomenonQuestion: phenomenonQuestion.trim(),
        discussionPrompt: discussionPrompt.trim(),
        observationPrompt: assignmentPrompt.trim(),
        reflectionPrompt: reflectionPrompt.trim(),
        isLocked: initialChapter?.isLocked ?? false,
        contentMarkdown: contentMarkdown.trim(),
        youtubeUrl: youtubeUrl.trim(),
        externalUrl: externalUrl.trim(),
        externalLabel: externalLabel.trim(),
        glossary: cleanGlossary,
        quizQuestions: cleanQuestions,
        assignmentPrompt: assignmentPrompt.trim(),
        authorId: currentUserId,
        updatedAtMs: Date.now(),
      };
      await onSaveChapterBundle(bundle);
      onClose();
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#172230]/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white border border-[#1F4E79]/20 rounded-2xl max-w-4xl w-full max-h-[92vh] flex flex-col shadow-xl overflow-hidden">
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-[#1F4E79]/15 flex items-center justify-between gap-4 bg-[#FAF8F3]">
          <div>
            <div className="text-sm font-bold text-[#1F4E79]">
              Panel Guru Ruang Amati · {subject} · {gradeLevel}
            </div>
            <h2 className="text-xl font-bold text-[#172230]">
              {initialChapter
                ? `Edit Modul: ${initialChapter.title}`
                : '+ Buat Modul 6 Langkah Baru (Sosiologi / PKN)'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 text-[#4A5B6C] hover:text-[#172230] rounded-xl"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Sub-navigation Tabs */}
        <div className="px-6 py-3 border-b border-[#1F4E79]/10 bg-white flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('materi')}
            className={`inline-flex items-center gap-2 px-4 py-2 text-sm font-bold rounded-xl transition-colors ${
              activeTab === 'materi'
                ? 'bg-[#1F4E79] text-white'
                : 'bg-[#FAF8F3] text-[#3D4C5C] hover:text-[#172230]'
            }`}
          >
            <BookOpen className="w-4 h-4" />
            1. Fenomena, Konsep, Glosarium & Smart Embed
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('kuis')}
            className={`inline-flex items-center gap-2 px-4 py-2 text-sm font-bold rounded-xl transition-colors ${
              activeTab === 'kuis'
                ? 'bg-[#1F4E79] text-white'
                : 'bg-[#FAF8F3] text-[#3D4C5C] hover:text-[#172230]'
            }`}
          >
            <ListChecks className="w-4 h-4" />
            2. Diskusi, Amati, Cek Paham ({quizQuestions.length} Soal) & Refleksi
          </button>
        </div>

        {/* Scrollable Form Body */}
        <form
          onSubmit={handleSubmit}
          className="p-6 overflow-y-auto space-y-6 flex-1"
        >
          {activeTab === 'materi' ? (
            <>
              {/* Subject & Grade Level */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-2xl bg-[#FAF8F3] border border-[#1F4E79]/15">
                <div>
                  <label className="block text-sm font-bold text-[#172230] mb-1.5">
                    Mata Pelajaran
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {SUBJECT_LIST.map((subj) => (
                      <button
                        key={subj}
                        type="button"
                        onClick={() => setSubject(subj)}
                        className={`px-3 py-2 text-sm font-bold rounded-xl border transition-colors ${
                          subject === subj
                            ? 'bg-[#1F4E79] text-white border-[#1F4E79]'
                            : 'bg-white text-[#172230] border-[#1F4E79]/20'
                        }`}
                      >
                        Materi {subj}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-bold text-[#172230] mb-1.5">
                    Jenjang Kelas / TKA
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                    {GRADE_LEVEL_LIST.map((lvl) => (
                      <button
                        key={lvl}
                        type="button"
                        onClick={() => setGradeLevel(lvl)}
                        className={`px-2.5 py-2 text-sm font-bold rounded-xl border transition-colors whitespace-nowrap ${
                          gradeLevel === lvl
                            ? 'bg-[#E8871E] text-[#172230] border-[#E8871E]'
                            : 'bg-white text-[#172230] border-[#1F4E79]/20'
                        }`}
                      >
                        {lvl}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                <div>
                  <label className="block text-sm font-bold text-[#172230] mb-1.5">
                    Urutan Modul
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={50}
                    required
                    value={number}
                    onChange={(e) => setNumber(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 text-base border border-[#1F4E79]/25 rounded-xl font-mono"
                  />
                </div>
                <div className="sm:col-span-3">
                  <label className="block text-sm font-bold text-[#172230] mb-1.5">
                    Judul Modul
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={150}
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Contoh: Konflik Sosial: Penyebab, Kekerasan, & Resolusi Damai"
                    className="w-full px-4 py-2.5 text-base border border-[#1F4E79]/25 rounded-xl"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold text-[#172230] mb-1.5">
                    Ringkasan Singkat Modul
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={250}
                    value={subtitle}
                    onChange={(e) => setSubtitle(e.target.value)}
                    className="w-full px-4 py-2.5 text-base border border-[#1F4E79]/25 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-[#172230] mb-1.5">
                    Alokasi Pertemuan
                  </label>
                  <input
                    type="text"
                    maxLength={100}
                    value={meetingInfo}
                    onChange={(e) => setMeetingInfo(e.target.value)}
                    placeholder="2 Pertemuan + 1 Tugas Observasi"
                    className="w-full px-4 py-2.5 text-base border border-[#1F4E79]/25 rounded-xl"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-bold text-[#172230] mb-1.5">
                  Tujuan Belajar (Ditampilkan di Awal Modul)
                </label>
                <input
                  type="text"
                  maxLength={300}
                  value={learningGoal}
                  onChange={(e) => setLearningGoal(e.target.value)}
                  className="w-full px-4 py-2.5 text-base border border-[#1F4E79]/25 rounded-xl"
                />
              </div>

              {/* Langkah 1: Fenomena */}
              <div className="p-4 rounded-2xl bg-[#FFF8EE] border border-[#E8871E]/50 space-y-3">
                <div className="text-sm font-bold text-[#9A5106]">
                  Langkah 1 Modul: Pemantik Fenomena Lokal
                </div>
                <input
                  type="text"
                  value={phenomenonTitle}
                  onChange={(e) => setPhenomenonTitle(e.target.value)}
                  placeholder="Judul berita / fenomena lokal (opsional)"
                  className="w-full px-3.5 py-2 text-base border border-[#1F4E79]/20 rounded-xl bg-white"
                />
                <textarea
                  rows={3}
                  value={phenomenonStory}
                  onChange={(e) => setPhenomenonStory(e.target.value)}
                  placeholder="Ceritakan berita lokal atau peristiwa sosial yang memantik rasa ingin tahu siswa..."
                  className="w-full px-3.5 py-2 text-base border border-[#1F4E79]/20 rounded-xl bg-white"
                />
                <input
                  type="text"
                  value={phenomenonQuestion}
                  onChange={(e) => setPhenomenonQuestion(e.target.value)}
                  placeholder="Pertanyaan pemantik (mis: Apa yang sebenarnya diperebutkan?)"
                  className="w-full px-3.5 py-2 text-base border border-[#1F4E79]/20 rounded-xl bg-white"
                />
              </div>

              {/* Langkah 2: Konsep */}
              <div>
                <label className="block text-sm font-bold text-[#172230] mb-1.5">
                  Langkah 2 Modul: Teks Konsep (Markdown ### Subjudul + Glosarium Otomatis)
                </label>
                <textarea
                  required
                  rows={7}
                  maxLength={15000}
                  value={contentMarkdown}
                  onChange={(e) => setContentMarkdown(e.target.value)}
                  className="w-full px-4 py-3 text-base border border-[#1F4E79]/25 rounded-xl leading-relaxed"
                />
              </div>

              {/* Smart Embed Media */}
              <div className="p-4 rounded-2xl bg-[#FAF8F3] border border-[#1F4E79]/15 space-y-4">
                <div className="flex items-center gap-2 text-sm font-bold text-[#1F4E79]">
                  <Video className="w-5 h-5" />
                  <span>Smart Embed YouTube, Canva, & Google Drive (0% Storage)</span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-bold text-[#172230] mb-1">
                      Link Video YouTube
                    </label>
                    <input
                      type="text"
                      maxLength={300}
                      value={youtubeUrl}
                      onChange={(e) => setYoutubeUrl(e.target.value)}
                      placeholder="https://www.youtube.com/watch?v=..."
                      className="w-full px-3.5 py-2 text-sm border border-[#1F4E79]/25 rounded-xl bg-white"
                    />
                    <div className="mt-1.5 text-xs font-mono text-[#1F6B4B] flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      {detectedYtId
                        ? `ID Video Terdeteksi: ${detectedYtId}`
                        : 'Masukkan tautan YouTube'}
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-bold text-[#172230] mb-1">
                      Link Canva / Google Drive (PDF/Slide)
                    </label>
                    <input
                      type="text"
                      maxLength={500}
                      value={externalUrl}
                      onChange={(e) => setExternalUrl(e.target.value)}
                      placeholder="https://www.canva.com/design/..."
                      className="w-full px-3.5 py-2 text-sm border border-[#1F4E79]/25 rounded-xl bg-white"
                    />
                    <div className="mt-1.5 text-xs font-mono text-[#1F4E79]">
                      Tipe Embed: {detectedExternal.badgeText}
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-bold text-[#172230] mb-1">
                    Label Modul Canva / Drive
                  </label>
                  <input
                    type="text"
                    maxLength={120}
                    value={externalLabel}
                    onChange={(e) => setExternalLabel(e.target.value)}
                    className="w-full px-3.5 py-2 text-sm border border-[#1F4E79]/25 rounded-xl bg-white"
                  />
                </div>
              </div>

              {/* Glosarium */}
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <h3 className="text-base font-bold text-[#172230]">
                      Glosarium Istilah ({glossary.length})
                    </h3>
                    <p className="text-sm text-[#4A5B6C]">
                      Istilah ini otomatis tersambung ke Kamus dan dapat diklik saat membaca modul.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleAddGlossary}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-bold text-[#1F4E79] bg-[#FAF8F3] border border-[#1F4E79]/20 rounded-xl"
                  >
                    <Plus className="w-4 h-4" />
                    Tambah Istilah
                  </button>
                </div>

                <div className="space-y-2.5">
                  {glossary.map((item, idx) => (
                    <div
                      key={idx}
                      className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-start p-3 rounded-xl bg-[#FAF8F3] border border-[#1F4E79]/15"
                    >
                      <div className="sm:col-span-4">
                        <input
                          type="text"
                          placeholder="Istilah (mis: Mediasi)"
                          value={item.term}
                          onChange={(e) =>
                            setGlossary((prev) =>
                              prev.map((g, i) =>
                                i === idx ? { ...g, term: e.target.value } : g
                              )
                            )
                          }
                          className="w-full px-3 py-2 text-sm font-bold border border-[#1F4E79]/20 rounded-lg bg-white"
                        />
                      </div>
                      <div className="sm:col-span-7">
                        <input
                          type="text"
                          placeholder="Definisi singkat dan jelas..."
                          value={item.definition}
                          onChange={(e) =>
                            setGlossary((prev) =>
                              prev.map((g, i) =>
                                i === idx
                                  ? { ...g, definition: e.target.value }
                                  : g
                              )
                            )
                          }
                          className="w-full px-3 py-2 text-sm border border-[#1F4E79]/20 rounded-lg bg-white"
                        />
                      </div>
                      <div className="sm:col-span-1 flex justify-end">
                        <button
                          type="button"
                          onClick={() => handleRemoveGlossary(idx)}
                          className="p-2 text-[#4A5B6C] hover:text-red-700"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </>
          ) : (
            /* Tab 2: Langkah 3 Diskusi, 4 Amati, 5 Cek Paham, 6 Refleksi */
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-bold text-[#172230] mb-1.5">
                  Langkah 3 Modul: Prompt Diskusi Kelas
                </label>
                <textarea
                  rows={2}
                  value={discussionPrompt}
                  onChange={(e) => setDiscussionPrompt(e.target.value)}
                  className="w-full px-4 py-2.5 text-base border border-[#1F4E79]/25 rounded-xl"
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-[#172230] mb-1.5">
                  Langkah 4 Modul: Instruksi Tugas Amati / Observasi (Bobot 40%)
                </label>
                <textarea
                  rows={3}
                  maxLength={2000}
                  value={assignmentPrompt}
                  onChange={(e) => setAssignmentPrompt(e.target.value)}
                  className="w-full px-4 py-2.5 text-base border border-[#1F4E79]/25 rounded-xl"
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-[#172230] mb-1.5">
                  Langkah 6 Modul: Pertanyaan Refleksi Diri (Bobot 15%)
                </label>
                <textarea
                  rows={2}
                  value={reflectionPrompt}
                  onChange={(e) => setReflectionPrompt(e.target.value)}
                  className="w-full px-4 py-2.5 text-base border border-[#1F4E79]/25 rounded-xl"
                />
              </div>

              {/* Langkah 5: Soal Cek Paham */}
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <h3 className="text-base font-bold text-[#172230]">
                      Langkah 5 Modul: Soal Cek Paham ({quizQuestions.length} Soal)
                    </h3>
                    <p className="text-sm text-[#4A5B6C]">
                      Semua soal dibundel dalam 1 dokumen modul agar super hemat kuota Read.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleAddQuestion}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-bold text-[#1F4E79] bg-[#FAF8F3] border border-[#1F4E79]/20 rounded-xl"
                  >
                    <Plus className="w-4 h-4" />
                    Tambah Soal
                  </button>
                </div>

                {quizQuestions.map((q, qIdx) => (
                  <div
                    key={q.id}
                    className="p-4 rounded-2xl bg-[#FAF8F3] border border-[#1F4E79]/15 space-y-3"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-mono font-bold text-[#1F4E79]">
                        Soal #{qIdx + 1}
                      </span>
                      {quizQuestions.length > 1 && (
                        <button
                          type="button"
                          onClick={() => handleRemoveQuestion(qIdx)}
                          className="text-sm font-semibold text-red-700 hover:underline inline-flex items-center gap-1"
                        >
                          <Trash2 className="w-4 h-4" />
                          Hapus
                        </button>
                      )}
                    </div>

                    <textarea
                      rows={2}
                      required
                      placeholder="Tuliskan pertanyaan cek paham..."
                      value={q.question}
                      onChange={(e) =>
                        setQuizQuestions((prev) =>
                          prev.map((item, i) =>
                            i === qIdx
                              ? { ...item, question: e.target.value }
                              : item
                          )
                        )
                      }
                      className="w-full px-3.5 py-2 text-base border border-[#1F4E79]/25 rounded-xl bg-white"
                    />

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {q.options.map((opt, optIdx) => (
                        <div
                          key={optIdx}
                          className={`flex items-center gap-2 p-2.5 rounded-xl border ${
                            q.correctIndex === optIdx
                              ? 'bg-[#FFF8EE] border-[#E8871E]'
                              : 'bg-white border-[#1F4E79]/15'
                          }`}
                        >
                          <input
                            type="radio"
                            name={`correct-${q.id}`}
                            checked={q.correctIndex === optIdx}
                            onChange={() =>
                              setQuizQuestions((prev) =>
                                prev.map((item, i) =>
                                  i === qIdx
                                    ? { ...item, correctIndex: optIdx }
                                    : item
                                )
                              )
                            }
                            title="Pilih sebagai kunci jawaban benar"
                          />
                          <span className="text-sm font-mono font-bold text-[#1F4E79]">
                            {String.fromCharCode(65 + optIdx)}.
                          </span>
                          <input
                            type="text"
                            value={opt}
                            onChange={(e) =>
                              setQuizQuestions((prev) =>
                                prev.map((item, i) =>
                                  i === qIdx
                                    ? {
                                        ...item,
                                        options: item.options.map((o, oi) =>
                                          oi === optIdx ? e.target.value : o
                                        ),
                                      }
                                    : item
                                )
                              )
                            }
                            className="w-full text-sm bg-transparent focus:outline-none"
                          />
                        </div>
                      ))}
                    </div>

                    <input
                      type="text"
                      placeholder="Penjelasan kunci jawaban (muncul setelah siswa selesai mengerjakan)..."
                      value={q.explanation}
                      onChange={(e) =>
                        setQuizQuestions((prev) =>
                          prev.map((item, i) =>
                            i === qIdx
                              ? { ...item, explanation: e.target.value }
                              : item
                          )
                        )
                      }
                      className="w-full px-3.5 py-2 text-sm border border-[#1F4E79]/20 rounded-xl bg-white"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Modal Footer */}
          <div className="pt-4 border-t border-[#1F4E79]/15 flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs text-[#4A5B6C] font-mono">
              Disimpan via 1 WriteBatch (hemat kuota Spark Plan)
            </span>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2.5 text-base font-semibold text-[#172230] bg-[#FAF8F3] border border-[#1F4E79]/20 rounded-xl"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={isSaving}
                className="inline-flex items-center gap-2 px-6 py-2.5 text-base font-bold text-[#172230] bg-[#E8871E] hover:bg-[#D47714] rounded-xl transition-colors"
              >
                <Save className="w-5 h-5" />
                {isSaving ? 'Menyimpan...' : 'Simpan Modul'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
