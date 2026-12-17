import React, { useState } from 'react';
import {
  Award,
  CheckCircle2,
  Compass,
  Download,
  ExternalLink,
  Eye,
  FlaskConical,
  MessageSquare,
  Save,
  Search,
  Sparkles,
} from 'lucide-react';
import {
  ChapterBundleData,
  ResearchProjectData,
  RubricGrade,
  StudentProgressData,
  computeWeightedRubricTotal,
} from '../data/initialSociologyData';

interface GradesAndProgressViewProps {
  chapters: ChapterBundleData[];
  studentsProgress: StudentProgressData[];
  researchProjects: ResearchProjectData[];
  currentUser: {
    uid: string;
    displayName: string;
    kelas: string;
    role: 'guru' | 'siswa';
  };
  onSaveRubricGrade: (
    studentUserId: string,
    rubric: RubricGrade
  ) => Promise<void>;
  onSaveCommunityAction: (
    studentUserId: string,
    actionLog: string
  ) => Promise<void>;
  onNavigateToChapter: (chapterId: string) => void;
}

const RUBRIC_CRITERIA = [
  {
    key: 'observationScore' as const,
    title: 'Laporan Observasi',
    weight: '40%',
    desc: 'Data jelas, dianalisis dengan konsep sosiologi, dan etika informan dijaga.',
  },
  {
    key: 'forumScore' as const,
    title: 'Diskusi Forum',
    weight: '25%',
    desc: 'Memakai satu teori dan menanggapi minimal dua teman dengan santun.',
  },
  {
    key: 'quizScore' as const,
    title: 'Kuis Cek Paham',
    weight: '20%',
    desc: 'Nilai penuh jika semua jawaban soal cek paham benar.',
  },
  {
    key: 'reflectionScore' as const,
    title: 'Refleksi Diri',
    weight: '15%',
    desc: 'Mengaitkan materi modul dengan pengalaman sehari-hari kamu sendiri.',
  },
];

export const GradesAndProgressView: React.FC<GradesAndProgressViewProps> = ({
  chapters,
  studentsProgress,
  researchProjects,
  currentUser,
  onSaveRubricGrade,
  onSaveCommunityAction,
  onNavigateToChapter,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [kelasFilter, setKelasFilter] = useState('ALL');
  const [editingStudentId, setEditingStudentId] = useState<string | null>(null);
  const [rubricDraft, setRubricDraft] = useState<RubricGrade>({
    observationScore: 85,
    forumScore: 85,
    quizScore: 80,
    reflectionScore: 85,
    teacherComment: '',
    updatedAtStr: '',
  });
  const [savingRubric, setSavingRubric] = useState(false);

  // Student Community Action Log state (for Lencana Penggerak)
  const myProgress =
    studentsProgress.find((p) => p.userId === currentUser.uid) ||
    studentsProgress[0];
  const [actionDraft, setActionDraft] = useState(
    myProgress?.communityActionLog || ''
  );
  const [actionSavedMsg, setActionSavedMsg] = useState(false);

  // Helper to compute 3 Ruang Amati badges for any student
  const computeBadges = (student: StudentProgressData) => {
    const studentResearch = researchProjects.find(
      (r) => r.userId === student.userId
    );
    const hasPengamat =
      Object.keys(student.assignments || {}).length > 0 ||
      Boolean(studentResearch?.fieldNotes?.trim());
    const hasPeneliti = Boolean(studentResearch?.reportSubmitted);
    const hasPenggerak = Boolean(
      student.communityActionLog && student.communityActionLog.trim().length >= 15
    );
    return { hasPengamat, hasPeneliti, hasPenggerak, studentResearch };
  };

  // Export CSV Handler for Teacher (Weighted Rubric + Badges)
  const handleExportCSV = () => {
    const headers = [
      'ID Siswa',
      'Nama Siswa',
      'Kelas',
      'Observasi (40%)',
      'Forum (25%)',
      'Kuis (20%)',
      'Refleksi (15%)',
      'Nilai Akhir Berbobot',
      'Lencana Diraih',
      'Komentar Guru',
    ];

    const rows = studentsProgress.map((sp) => {
      const rub = sp.rubricGrade;
      const obs = rub?.observationScore ?? 0;
      const frm = rub?.forumScore ?? 0;
      const qz = rub?.quizScore ?? sp.averageQuizScore ?? 0;
      const ref = rub?.reflectionScore ?? 0;
      const total = computeWeightedRubricTotal(rub, sp.averageQuizScore);
      const { hasPengamat, hasPeneliti, hasPenggerak } = computeBadges(sp);
      const badgeNames = [
        hasPengamat ? 'Pengamat' : '',
        hasPeneliti ? 'Peneliti' : '',
        hasPenggerak ? 'Penggerak' : '',
      ]
        .filter(Boolean)
        .join(' | ');

      return [
        sp.userId,
        `"${sp.studentName.replace(/"/g, '""')}"`,
        `"${sp.studentKelas}"`,
        String(obs),
        String(frm),
        String(qz),
        String(ref),
        String(total),
        `"${badgeNames || '-'}"`,
        `"${(rub?.teacherComment || '-').replace(/"/g, '""')}"`,
      ].join(',');
    });

    const csvContent = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Rekap_Rubrik_RuangAmati_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // ============================================================================
  // STUDENT VIEW: NILAI RUBRIK, KOMENTAR GURU, 3 LENCANA (TANPA LEADERBOARD), PORTOFOLIO
  // ============================================================================
  if (currentUser.role === 'siswa') {
    const { hasPengamat, hasPeneliti, hasPenggerak, studentResearch } =
      computeBadges(myProgress);
    const rub = myProgress.rubricGrade || {
      observationScore: 0,
      forumScore: 0,
      quizScore: myProgress.averageQuizScore || 0,
      reflectionScore: Object.keys(myProgress.reflections || {}).length > 0 ? 85 : 0,
      teacherComment:
        'Terus lengkapi catatan observasi, diskusi forum, dan refleksimu agar nilai akhir modulmu semakin mantap!',
      updatedAtStr: 'Otomatis',
    };
    const finalWeighted = computeWeightedRubricTotal(
      myProgress.rubricGrade,
      myProgress.averageQuizScore
    );

    const handleSaveAction = async (e: React.FormEvent) => {
      e.preventDefault();
      if (actionDraft.trim().length < 15) return;
      await onSaveCommunityAction(myProgress.userId, actionDraft.trim());
      setActionSavedMsg(true);
      setTimeout(() => setActionSavedMsg(false), 3000);
    };

    const badgesList = [
      {
        name: 'Pengamat',
        icon: Eye,
        unlocked: hasPengamat,
        requirement: 'Mengumpulkan catatan observasi pertama di Modul atau Lab Riset.',
      },
      {
        name: 'Peneliti',
        icon: FlaskConical,
        unlocked: hasPeneliti,
        requirement: 'Menyelesaikan dan mengunggah laporan penelitian di Lab Riset.',
      },
      {
        name: 'Penggerak',
        icon: Compass,
        unlocked: hasPenggerak,
        requirement: 'Menjalankan usulan aksi nyata di sekolah atau lingkungan sekitarmu.',
      },
    ];

    return (
      <div className="space-y-6">
        {/* Header & Weighted Total */}
        <div className="bg-white border border-[#1F4E79]/15 rounded-2xl p-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <div className="text-sm font-semibold text-[#1F4E79] mb-1">
                Nilai & Portofolio Kamu · Tanpa Papan Peringkat
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold text-[#172230]">
                Perkembangan Belajar {myProgress.studentName}
              </h1>
              <p className="text-base text-[#3D4C5C] mt-1">
                Kelas <strong className="text-[#172230]">{myProgress.studentKelas}</strong> · Nilai di Ruang Amati bertumpu pada pengamatan dan analisismu, bukan sekadar kuis.
              </p>
            </div>
            <div className="bg-[#1F4E79] text-white rounded-2xl px-6 py-4 text-right">
              <div className="text-sm text-[#F8C483] font-semibold">
                Nilai Akhir Berbobot
              </div>
              <div className="text-3xl font-bold font-mono tabular-nums">
                {finalWeighted} / 100
              </div>
            </div>
          </div>

          {/* 4 Weighted Rubric Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-6">
            {RUBRIC_CRITERIA.map((item) => {
              const scoreVal = rub[item.key];
              return (
                <div
                  key={item.key}
                  className="p-4 rounded-2xl bg-[#FAF8F3] border border-[#1F4E79]/15 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 text-sm font-bold text-[#1F4E79] mb-1">
                      <span>{item.title}</span>
                      <span className="font-mono">{item.weight}</span>
                    </div>
                    <p className="text-sm text-[#4A5B6C] leading-snug">
                      {item.desc}
                    </p>
                  </div>
                  <div className="mt-4 pt-3 border-t border-[#1F4E79]/10 text-2xl font-bold text-[#172230] font-mono tabular-nums">
                    {scoreVal} <span className="text-sm font-normal text-[#4A5B6C]">/ 100</span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Komentar Guru */}
          <div className="mt-5 p-5 rounded-2xl bg-[#FFF8EE] border border-[#E8871E]/50">
            <div className="flex items-center gap-2 text-sm font-bold text-[#9A5106] mb-1.5">
              <MessageSquare className="w-4 h-4 text-[#E8871E]" />
              <span>Catatan & Umpan Balik Guru</span>
              {rub.updatedAtStr && (
                <span className="font-normal text-[#4A5B6C]">
                  · Diperbarui {rub.updatedAtStr}
                </span>
              )}
            </div>
            <p className="text-base text-[#172230] leading-relaxed">
              &ldquo;{rub.teacherComment}&rdquo;
            </p>
          </div>
        </div>

        {/* 3 Lencana Ruang Amati (No Leaderboard) */}
        <div className="bg-white border border-[#1F4E79]/15 rounded-2xl p-6 space-y-5">
          <div>
            <div className="text-sm font-semibold text-[#1F4E79] mb-1">
              Apresiasi Proses Belajar · Fokus pada Pertumbuhanmu Sendiri
            </div>
            <h2 className="text-xl font-bold text-[#172230]">
              Lencana Ruang Amati
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {badgesList.map((badge) => {
              const Icon = badge.icon;
              return (
                <div
                  key={badge.name}
                  className={`p-5 rounded-2xl border ${
                    badge.unlocked
                      ? 'bg-[#FFF8EE] border-[#E8871E]'
                      : 'bg-[#FAF8F3] border-[#1F4E79]/15 opacity-80'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <div
                      className={`w-11 h-11 rounded-xl flex items-center justify-center ${
                        badge.unlocked
                          ? 'bg-[#E8871E] text-[#172230]'
                          : 'bg-[#1F4E79]/10 text-[#1F4E79]'
                      }`}
                    >
                      <Icon className="w-6 h-6" />
                    </div>
                    <span
                      className={`text-sm font-bold ${
                        badge.unlocked ? 'text-[#1F6B4B]' : 'text-[#4A5B6C]'
                      }`}
                    >
                      {badge.unlocked ? 'Sudah Diraih' : 'Belum Diraih'}
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-[#172230] mb-1">
                    Lencana {badge.name}
                  </h3>
                  <p className="text-sm text-[#3D4C5C] leading-relaxed">
                    {badge.requirement}
                  </p>
                </div>
              );
            })}
          </div>

          {/* Form Aksi Nyata untuk Lencana Penggerak */}
          <form
            onSubmit={handleSaveAction}
            className="p-5 rounded-2xl bg-[#FAF8F3] border border-[#1F4E79]/15 space-y-3"
          >
            <div className="flex items-center gap-2 text-base font-bold text-[#172230]">
              <Sparkles className="w-5 h-5 text-[#E8871E]" />
              <span>Catat Usulan Aksi Nyatamu (Syarat Lencana Penggerak)</span>
            </div>
            <p className="text-sm text-[#4A5B6C]">
              Ceritakan aksi kecil yang sudah kamu lakukan di sekolah atau lingkungan rumah untuk meredam konflik atau memperkuat kebersamaan.
            </p>
            <textarea
              rows={3}
              minLength={15}
              value={actionDraft}
              onChange={(e) => setActionDraft(e.target.value)}
              placeholder="Contoh: Mengusulkan jadwal bergiliran pemakaian aula bersama pengurus OSIS agar ekstrakurikuler tidak bentrok..."
              className="w-full px-4 py-3 text-base border border-[#1F4E79]/25 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-[#1F4E79]"
            />
            <div className="flex flex-wrap items-center justify-between gap-3">
              {actionSavedMsg ? (
                <span className="text-sm font-bold text-[#1F6B4B] inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4" />
                  Catatan aksi berhasil disimpan! Lencana Penggerak terbuka.
                </span>
              ) : (
                <span className="text-sm text-[#4A5B6C]">
                  Minimal 15 karakter untuk menyimpan catatan aksi.
                </span>
              )}
              <button
                type="submit"
                disabled={actionDraft.trim().length < 15}
                className="px-5 py-2.5 text-base font-bold text-[#172230] bg-[#E8871E] hover:bg-[#D47714] disabled:opacity-50 rounded-xl transition-colors"
              >
                Simpan Aksi Nyata
              </button>
            </div>
          </form>
        </div>

        {/* Portofolio Karya Kamu */}
        <div className="bg-white border border-[#1F4E79]/15 rounded-2xl p-6 space-y-5">
          <div>
            <h2 className="text-xl font-bold text-[#172230]">
              Portofolio Karya & Refleksi Kamu
            </h2>
            <p className="text-base text-[#4A5B6C] mt-1">
              Kumpulan catatan observasi, laporan Lab Riset, dan refleksi modul yang sudah kamu kerjakan.
            </p>
          </div>

          {/* Laporan Lab Riset */}
          {studentResearch && (
            <div className="p-5 rounded-2xl bg-[#FAF8F3] border border-[#1F4E79]/15 space-y-2">
              <div className="text-sm font-bold text-[#1F4E79]">
                Proyek Lab Riset · Status: {studentResearch.planStatus}
              </div>
              <div className="text-lg font-bold text-[#172230]">
                {studentResearch.title}
              </div>
              {studentResearch.reportSummary && (
                <p className="text-base text-[#3D4C5C] leading-relaxed">
                  {studentResearch.reportSummary}
                </p>
              )}
              {studentResearch.reportLinkUrl && (
                <a
                  href={studentResearch.reportLinkUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-sm font-bold text-[#1F4E79] hover:underline"
                >
                  Buka Laporan Penelitian
                  <ExternalLink className="w-4 h-4" />
                </a>
              )}
            </div>
          )}

          {/* Ringkasan Modul yang Pernah Dikerjakan */}
          <div className="space-y-3">
            {chapters.map((ch) => {
              const quizScore = myProgress.quizScores[ch.id];
              const task = myProgress.assignments[ch.id];
              const reflection = myProgress.reflections?.[ch.id];
              const isDone = myProgress.completedChapterIds.includes(ch.id);

              if (!isDone && typeof quizScore !== 'number' && !task && !reflection) {
                return null;
              }

              return (
                <div
                  key={ch.id}
                  className="p-5 rounded-2xl border border-[#1F4E79]/15 bg-white space-y-2"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <div className="text-sm font-bold text-[#1F4E79]">
                        {ch.subject} · {ch.gradeLevel}
                      </div>
                      <h3 className="text-lg font-bold text-[#172230]">
                        {ch.title}
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => onNavigateToChapter(ch.id)}
                      className="px-4 py-2 text-sm font-bold text-[#1F4E79] bg-[#FAF8F3] border border-[#1F4E79]/20 hover:bg-[#F0ECE1] rounded-xl"
                    >
                      Buka Modul
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center gap-4 text-sm text-[#4A5B6C]">
                    <span>
                      Status:{' '}
                      <strong className="text-[#172230]">
                        {isDone ? 'Selesai' : 'Sedang dipelajari'}
                      </strong>
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>
                      Kuis Cek Paham:{' '}
                      <strong className="font-mono text-[#172230]">
                        {typeof quizScore === 'number' ? `${quizScore}/100` : 'Belum'}
                      </strong>
                    </span>
                  </div>

                  {task && (
                    <div className="pt-2 text-sm text-[#3D4C5C]">
                      <strong className="text-[#172230]">Catatan Observasi:</strong>{' '}
                      {task.essayText}
                    </div>
                  )}

                  {reflection && (
                    <div className="pt-1 text-sm text-[#3D4C5C]">
                      <strong className="text-[#172230]">Refleksi Kamu:</strong>{' '}
                      &ldquo;{reflection}&rdquo;
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  // ============================================================================
  // TEACHER VIEW: PENILAIAN RUBRIK BERBOBOT (40/25/20/15) + KOMENTAR + EXPORT CSV
  // ============================================================================
  const uniqueClasses = Array.from(
    new Set(studentsProgress.map((s) => s.studentKelas))
  );

  const filteredStudents = studentsProgress.filter((s) => {
    const matchName =
      s.studentName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.studentKelas.toLowerCase().includes(searchQuery.toLowerCase());
    const matchKelas = kelasFilter === 'ALL' || s.studentKelas === kelasFilter;
    return matchName && matchKelas;
  });

  const openRubricEditor = (student: StudentProgressData) => {
    setEditingStudentId(student.userId);
    setRubricDraft({
      observationScore: student.rubricGrade?.observationScore ?? 85,
      forumScore: student.rubricGrade?.forumScore ?? 85,
      quizScore: student.rubricGrade?.quizScore ?? student.averageQuizScore ?? 0,
      reflectionScore: student.rubricGrade?.reflectionScore ?? 85,
      teacherComment: student.rubricGrade?.teacherComment || '',
      updatedAtStr: new Date().toLocaleDateString('id-ID', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }),
    });
  };

  const handleSaveTeacherRubric = async (studentUserId: string) => {
    setSavingRubric(true);
    try {
      await onSaveRubricGrade(studentUserId, {
        ...rubricDraft,
        updatedAtStr: new Date().toLocaleDateString('id-ID', {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
        }),
      });
      setEditingStudentId(null);
    } finally {
      setSavingRubric(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header + Unduh Rekap CSV */}
      <div className="bg-white border border-[#1F4E79]/15 rounded-2xl p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="max-w-2xl">
          <div className="text-sm font-semibold text-[#1F4E79] mb-1">
            Penilaian Rubrik Guru · Observasi 40% · Forum 25% · Kuis 20% · Refleksi 15%
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#172230]">
            Nilai Rubrik & Portofolio Siswa
          </h1>
          <p className="text-base text-[#3D4C5C] mt-1">
            Nilai proses observasi, diskusi forum, kuis, dan refleksi siswa menggunakan rubrik berbobot, lalu unduh rekap CSV.
          </p>
        </div>

        <button
          type="button"
          onClick={handleExportCSV}
          className="inline-flex items-center gap-2 px-5 py-3 text-base font-bold text-[#172230] bg-[#E8871E] hover:bg-[#D47714] rounded-xl transition-colors whitespace-nowrap shrink-0"
        >
          <Download className="w-5 h-5" />
          Unduh Rekap CSV
        </button>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-white border border-[#1F4E79]/15 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-4">
        <div className="relative flex-1 min-w-[240px]">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari nama siswa atau kelas..."
            className="w-full pl-10 pr-4 py-2.5 text-base border border-[#1F4E79]/25 rounded-xl bg-[#FAF8F3]/50 focus:outline-none focus:ring-2 focus:ring-[#1F4E79]"
          />
          <Search className="w-5 h-5 text-[#4A5B6C] absolute left-3 top-3" />
        </div>

        <div className="flex flex-wrap items-center gap-1 p-1 bg-[#FAF8F3] border border-[#1F4E79]/15 rounded-xl">
          <button
            type="button"
            onClick={() => setKelasFilter('ALL')}
            className={`px-3.5 py-2 text-sm font-bold rounded-lg transition-colors ${
              kelasFilter === 'ALL'
                ? 'bg-[#1F4E79] text-white'
                : 'text-[#3D4C5C] hover:text-[#172230]'
            }`}
          >
            Semua Kelas ({studentsProgress.length})
          </button>
          {uniqueClasses.map((kls) => (
            <button
              key={kls}
              type="button"
              onClick={() => setKelasFilter(kls)}
              className={`px-3.5 py-2 text-sm font-bold rounded-lg transition-colors ${
                kelasFilter === kls
                  ? 'bg-[#1F4E79] text-white'
                  : 'text-[#3D4C5C] hover:text-[#172230]'
              }`}
            >
              {kls}
            </button>
          ))}
        </div>
      </div>

      {/* Student Rubric Cards (Single column mobile, readable on desktop) */}
      <div className="space-y-4">
        {filteredStudents.map((student) => {
          const total = computeWeightedRubricTotal(
            student.rubricGrade,
            student.averageQuizScore
          );
          const { hasPengamat, hasPeneliti, hasPenggerak } =
            computeBadges(student);
          const isEditing = editingStudentId === student.userId;

          return (
            <div
              key={student.userId}
              className="bg-white border border-[#1F4E79]/15 rounded-2xl p-6 space-y-4"
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-xl font-bold text-[#172230]">
                      {student.studentName}
                    </h3>
                    <span className="text-sm font-semibold text-[#1F4E79]">
                      · {student.studentKelas}
                    </span>
                  </div>
                  <div className="text-sm text-[#4A5B6C] mt-1 flex flex-wrap items-center gap-2">
                    <span>
                      Modul selesai:{' '}
                      <strong className="text-[#172230]">
                        {student.completedChapterIds.length}/{chapters.length}
                      </strong>
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>
                      Lencana:{' '}
                      <strong className="text-[#172230]">
                        {[
                          hasPengamat ? 'Pengamat' : '',
                          hasPeneliti ? 'Peneliti' : '',
                          hasPenggerak ? 'Penggerak' : '',
                        ]
                          .filter(Boolean)
                          .join(', ') || 'Belum ada'}
                      </strong>
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <div className="text-xs font-semibold text-[#4A5B6C]">
                      Nilai Akhir
                    </div>
                    <div className="text-2xl font-bold font-mono tabular-nums text-[#1F4E79]">
                      {total}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      isEditing
                        ? setEditingStudentId(null)
                        : openRubricEditor(student)
                    }
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-bold text-[#172230] bg-[#E8871E] hover:bg-[#D47714] rounded-xl transition-colors whitespace-nowrap"
                  >
                    <Award className="w-4 h-4" />
                    {isEditing ? 'Tutup Rubrik' : 'Nilai dengan Rubrik'}
                  </button>
                </div>
              </div>

              {/* Quick Score Summary */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-sm">
                <div className="p-3 rounded-xl bg-[#FAF8F3] border border-[#1F4E79]/10">
                  <div className="text-[#4A5B6C]">Observasi (40%)</div>
                  <div className="text-lg font-bold font-mono text-[#172230]">
                    {student.rubricGrade?.observationScore ?? '—'}
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-[#FAF8F3] border border-[#1F4E79]/10">
                  <div className="text-[#4A5B6C]">Forum (25%)</div>
                  <div className="text-lg font-bold font-mono text-[#172230]">
                    {student.rubricGrade?.forumScore ?? '—'}
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-[#FAF8F3] border border-[#1F4E79]/10">
                  <div className="text-[#4A5B6C]">Kuis (20%)</div>
                  <div className="text-lg font-bold font-mono text-[#172230]">
                    {student.rubricGrade?.quizScore ?? student.averageQuizScore}
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-[#FAF8F3] border border-[#1F4E79]/10">
                  <div className="text-[#4A5B6C]">Refleksi (15%)</div>
                  <div className="text-lg font-bold font-mono text-[#172230]">
                    {student.rubricGrade?.reflectionScore ?? '—'}
                  </div>
                </div>
              </div>

              {/* Submitted Student Works Preview */}
              {Object.keys(student.assignments || {}).length > 0 && (
                <div className="text-sm text-[#3D4C5C] bg-[#FAF8F3]/70 rounded-xl p-3.5 border border-[#1F4E79]/10 space-y-1.5">
                  <div className="font-bold text-[#172230]">
                    Catatan Observasi Terkumpul:
                  </div>
                  {Object.entries(student.assignments).map(([chId, sub]) => (
                    <div key={chId} className="space-y-1">
                      <p>{sub.essayText}</p>
                      {sub.linkUrl && (
                        <a
                          href={sub.linkUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 font-bold text-[#1F4E79] hover:underline"
                        >
                          Buka Tautan Karya
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {student.rubricGrade?.teacherComment && !isEditing && (
                <div className="text-sm text-[#3D4C5C]">
                  <strong className="text-[#172230]">Komentar Guru:</strong>{' '}
                  {student.rubricGrade.teacherComment}
                </div>
              )}

              {/* Inline Rubric Editor */}
              {isEditing && (
                <div className="p-5 rounded-2xl bg-[#FFF8EE] border border-[#E8871E] space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h4 className="text-base font-bold text-[#172230]">
                      Form Penilaian Rubrik — {student.studentName}
                    </h4>
                    <span className="text-base font-bold font-mono text-[#1F4E79]">
                      Pratinjau Nilai Akhir:{' '}
                      {computeWeightedRubricTotal(rubricDraft)} / 100
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                    {RUBRIC_CRITERIA.map((crit) => (
                      <div key={crit.key}>
                        <label className="block text-sm font-bold text-[#172230] mb-1">
                          {crit.title} ({crit.weight})
                        </label>
                        <input
                          type="number"
                          min={0}
                          max={100}
                          value={rubricDraft[crit.key]}
                          onChange={(e) =>
                            setRubricDraft((prev) => ({
                              ...prev,
                              [crit.key]: Math.max(
                                0,
                                Math.min(100, Number(e.target.value) || 0)
                              ),
                            }))
                          }
                          className="w-full px-3.5 py-2 text-base font-mono font-bold border border-[#1F4E79]/25 rounded-xl bg-white"
                        />
                      </div>
                    ))}
                  </div>

                  <div>
                    <label className="block text-sm font-bold text-[#172230] mb-1">
                      Komentar & Apresiasi untuk Siswa
                    </label>
                    <textarea
                      rows={3}
                      value={rubricDraft.teacherComment}
                      onChange={(e) =>
                        setRubricDraft((prev) => ({
                          ...prev,
                          teacherComment: e.target.value,
                        }))
                      }
                      placeholder="Tuliskan umpan balik ramah dan konstruktif untuk siswa..."
                      className="w-full px-4 py-2.5 text-base border border-[#1F4E79]/25 rounded-xl bg-white"
                    />
                  </div>

                  <div className="flex justify-end gap-3">
                    <button
                      type="button"
                      onClick={() => setEditingStudentId(null)}
                      className="px-4 py-2 text-base font-semibold text-[#172230] bg-white border border-[#1F4E79]/20 rounded-xl"
                    >
                      Batal
                    </button>
                    <button
                      type="button"
                      disabled={savingRubric}
                      onClick={() => handleSaveTeacherRubric(student.userId)}
                      className="inline-flex items-center gap-2 px-5 py-2 text-base font-bold text-[#172230] bg-[#E8871E] hover:bg-[#D47714] rounded-xl"
                    >
                      <Save className="w-4 h-4" />
                      {savingRubric ? 'Menyimpan...' : 'Simpan Nilai Rubrik'}
                    </button>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
