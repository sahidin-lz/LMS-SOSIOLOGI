import React, { useState } from 'react';
import {
  Award,
  CheckCircle2,
  CornerDownRight,
  ExternalLink,
  MessageSquarePlus,
  Newspaper,
  Plus,
  Send,
  Trash2,
  Users,
} from 'lucide-react';
import {
  CaseResponseData,
  CaseStudyData,
  PeerReply,
  SociologicalPerspective,
} from '../data/initialSociologyData';

interface CaseStudyBoardProps {
  caseStudies: CaseStudyData[];
  responsesByCase: Record<string, CaseResponseData[]>;
  currentUser: {
    uid: string;
    displayName: string;
    kelas: string;
    role: 'guru' | 'siswa';
  };
  onAddCaseStudy: (
    newCase: Omit<CaseStudyData, 'id' | 'updatedAtMs' | 'responsesCount'>
  ) => Promise<void>;
  onSubmitResponse: (
    caseId: string,
    input: Omit<CaseResponseData, 'id' | 'caseId' | 'createdAtMs'>
  ) => Promise<void>;
  onAddPeerReply: (
    caseId: string,
    responseId: string,
    reply: Omit<PeerReply, 'id' | 'createdAtMs'>
  ) => void;
  onToggleBestResponse: (caseId: string, responseId: string) => void;
  onDeleteResponse: (caseId: string, responseId: string) => void;
}

const PERSPECTIVES: {
  id: SociologicalPerspective;
  desc: string;
  theorists: string;
}[] = [
  {
    id: 'Konflik',
    desc: 'Membedah perebutan sumber daya, ketimpangan wewenang, dan peran konflik dalam mendorong perubahan.',
    theorists: 'Karl Marx, Lewis Coser, Ralf Dahrendorf',
  },
  {
    id: 'Fungsionalisme',
    desc: 'Menilai keteraturan sosial, solidaritas kelompok, fungsi norma, dan keseimbangan masyarakat.',
    theorists: 'Émile Durkheim, Talcott Parsons, Robert K. Merton',
  },
  {
    id: 'Interaksionisme Simbolik',
    desc: 'Mengkaji pemaknaan simbol, komunikasi antarpihak, identitas, dan negosiasi makna di lapangan.',
    theorists: 'Max Weber, George H. Mead, Erving Goffman',
  },
];

const PRESET_IMAGES = [
  {
    label: 'Gentrifikasi & Ruang Kota',
    url: '/src/assets/images/case_urban_gentrification_1795503394256.jpg',
  },
  {
    label: 'Subkultur Digital & Pemuda',
    url: '/src/assets/images/case_digital_subculture_1795503394064.jpg',
  },
  {
    label: 'Transisi Agraria & Infrastruktur',
    url: '/src/assets/images/case_agrarian_change_1795503394584.jpg',
  },
];

export const CaseStudyBoard: React.FC<CaseStudyBoardProps> = ({
  caseStudies,
  responsesByCase,
  currentUser,
  onAddCaseStudy,
  onSubmitResponse,
  onAddPeerReply,
  onToggleBestResponse,
  onDeleteResponse,
}) => {
  const [selectedCaseId, setSelectedCaseId] = useState<string>(
    caseStudies[0]?.id || ''
  );
  const [perspective, setPerspective] =
    useState<SociologicalPerspective>('Konflik');
  const [analysisText, setAnalysisText] = useState('');
  const [filterPerspective, setFilterPerspective] = useState<
    'ALL' | SociologicalPerspective
  >('ALL');
  const [visibleCount, setVisibleCount] = useState(10);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});
  const [openReplyFor, setOpenReplyFor] = useState<string | null>(null);

  // Teacher Create Form
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState('Konflik Sosial & Resolusi Damai');
  const [newDescription, setNewDescription] = useState('');
  const [newImageUrl, setNewImageUrl] = useState(PRESET_IMAGES[0].url);
  const [newNewsUrl, setNewNewsUrl] = useState('');
  const [newNewsSource, setNewNewsSource] = useState('');

  const activeCase =
    caseStudies.find((c) => c.id === selectedCaseId) || caseStudies[0];

  const allCaseResponses = activeCase
    ? responsesByCase[activeCase.id] || []
    : [];

  // Sort best response first while keeping chronological recency
  const sortedResponses = [...allCaseResponses].sort((a, b) => {
    if (a.isBestResponse && !b.isBestResponse) return -1;
    if (!a.isBestResponse && b.isBestResponse) return 1;
    return b.createdAtMs - a.createdAtMs;
  });

  const filteredResponses =
    filterPerspective === 'ALL'
      ? sortedResponses
      : sortedResponses.filter((r) => r.perspective === filterPerspective);

  const paginatedResponses = filteredResponses.slice(0, visibleCount);

  // Count words in current student draft
  const wordCount = analysisText
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;

  // Count how many distinct peers current student has replied to on this case
  const peersRepliedCount = new Set(
    allCaseResponses
      .filter((resp) => resp.authorId !== currentUser.uid)
      .filter((resp) =>
        (resp.replies || []).some((rep) => rep.authorId === currentUser.uid)
      )
      .map((resp) => resp.authorId)
  ).size;

  const hasPostedOwnOpinion = allCaseResponses.some(
    (resp) => resp.authorId === currentUser.uid
  );

  const handleResponseSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeCase || analysisText.trim().length < 20) return;
    setIsSubmitting(true);
    try {
      await onSubmitResponse(activeCase.id, {
        authorId: currentUser.uid,
        authorName: currentUser.displayName,
        authorKelas: currentUser.kelas,
        perspective,
        analysisText: analysisText.trim(),
      });
      setAnalysisText('');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handlePeerReplySubmit = (e: React.FormEvent, responseId: string) => {
    e.preventDefault();
    if (!activeCase) return;
    const text = (replyDrafts[responseId] || '').trim();
    if (text.length < 5) return;
    onAddPeerReply(activeCase.id, responseId, {
      authorId: currentUser.uid,
      authorName: currentUser.displayName,
      authorKelas: currentUser.kelas,
      replyText: text,
    });
    setReplyDrafts((prev) => ({ ...prev, [responseId]: '' }));
    setOpenReplyFor(null);
  };

  const handleCreateCase = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newDescription.trim()) return;
    setIsSubmitting(true);
    try {
      await onAddCaseStudy({
        title: newTitle.trim(),
        category: newCategory.trim() || 'Fenomena Sosiologi',
        description: newDescription.trim(),
        imageUrl: newImageUrl.trim() || PRESET_IMAGES[0].url,
        newsUrl: newNewsUrl.trim(),
        newsSource: newNewsSource.trim() || 'Observasi Ruang Amati',
        authorId: currentUser.uid,
      });
      setNewTitle('');
      setNewDescription('');
      setNewNewsUrl('');
      setNewNewsSource('');
      setShowCreateForm(false);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Forum Kasus */}
      <div className="bg-white border border-[#1F4E79]/15 rounded-2xl p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="max-w-2xl">
          <div className="text-sm font-semibold text-[#1F4E79] mb-1">
            Forum Kasus · Diskusi Berbasis Teori & Saling Menanggapi (Bobot 25%)
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#172230]">
            Forum Analisis Kasus Masyarakat
          </h1>
          <p className="text-base text-[#3D4C5C] mt-1.5 leading-relaxed">
            {currentUser.role === 'guru'
              ? 'Publikasikan kasus lokal, moderasi diskusi kelas, dan tandai tanggapan terbaik siswa sebagai teladan analisis.'
              : 'Tulis pendapatmu minimal 100 kata menggunakan satu teori sosiologi (Marx, Coser, atau Dahrendorf), lalu tanggapi pendapat dua temanmu secara santun.'}
          </p>
        </div>

        {currentUser.role === 'guru' && (
          <button
            type="button"
            onClick={() => setShowCreateForm((prev) => !prev)}
            className="inline-flex items-center gap-2 px-5 py-3 text-base font-bold text-[#172230] bg-[#E8871E] hover:bg-[#D47714] rounded-xl transition-colors whitespace-nowrap shrink-0"
          >
            <Plus className="w-5 h-5" />
            {showCreateForm ? 'Tutup Form Kasus' : '+ Buat Kasus Diskusi'}
          </button>
        )}
      </div>

      {/* Student Checklist Tracker for Forum Weight (25%) */}
      {currentUser.role === 'siswa' && activeCase && (
        <div className="bg-[#1F4E79] text-white rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="text-sm font-semibold text-[#F8C483]">
              Target Diskusi Kasus Ini (Bobot Nilai Forum 25%)
            </div>
            <div className="text-base font-semibold text-white">
              {hasPostedOwnOpinion && peersRepliedCount >= 2
                ? 'Hebat! Kamu sudah menulis pendapat dan menanggapi minimal 2 teman.'
                : 'Lengkapi dua syarat forum agar nilai diskusimu penuh:'}
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-5 text-base font-semibold">
            <span className="inline-flex items-center gap-2">
              <CheckCircle2
                className={`w-5 h-5 ${
                  hasPostedOwnOpinion ? 'text-[#E8871E]' : 'text-white/40'
                }`}
              />
              <span>
                Pendapat Pribadi: {hasPostedOwnOpinion ? 'Terkirim' : 'Belum'}
              </span>
            </span>
            <span aria-hidden="true" className="text-white/40">
              ·
            </span>
            <span className="inline-flex items-center gap-2 font-mono tabular-nums">
              <CheckCircle2
                className={`w-5 h-5 ${
                  peersRepliedCount >= 2 ? 'text-[#E8871E]' : 'text-white/40'
                }`}
              />
              <span>Tanggapi Teman: {Math.min(peersRepliedCount, 2)} / 2</span>
            </span>
          </div>
        </div>
      )}

      {/* Teacher Form: + Buat Studi Kasus */}
      {currentUser.role === 'guru' && showCreateForm && (
        <form
          onSubmit={handleCreateCase}
          className="bg-white border border-[#1F4E79]/25 rounded-2xl p-6 space-y-5"
        >
          <div className="border-b border-[#1F4E79]/10 pb-4">
            <h2 className="text-xl font-bold text-[#172230]">
              Publikasikan Kasus Diskusi Baru
            </h2>
            <p className="text-sm text-[#4A5B6C] mt-1">
              Disimpan dalam satu transaksi hemat kuota ke koleksi kasus kelas.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-bold text-[#172230] mb-1.5">
                Judul Fenomena / Pertanyaan Diskusi
              </label>
              <input
                type="text"
                required
                maxLength={160}
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="Contoh: Perselisihan Akses Jalan Gang Antarwarga RT"
                className="w-full px-4 py-2.5 text-base border border-[#1F4E79]/25 rounded-xl bg-[#FAF8F3]/50 focus:outline-none focus:ring-2 focus:ring-[#1F4E79]"
              />
            </div>

            <div>
              <label className="block text-sm font-bold text-[#172230] mb-1.5">
                Topik / Tema Pembelajaran
              </label>
              <input
                type="text"
                required
                maxLength={80}
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value)}
                placeholder="Contoh: Konflik Sosial · Kelas XI"
                className="w-full px-4 py-2.5 text-base border border-[#1F4E79]/25 rounded-xl bg-[#FAF8F3]/50 focus:outline-none focus:ring-2 focus:ring-[#1F4E79]"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-bold text-[#172230] mb-1.5">
              Deskripsi Kasus & Pertanyaan Pemantik untuk Siswa
            </label>
            <textarea
              required
              rows={4}
              maxLength={5000}
              value={newDescription}
              onChange={(e) => setNewDescription(e.target.value)}
              placeholder="Ceritakan fakta kasus dan tuliskan pertanyaan pemantik yang perlu dijawab siswa..."
              className="w-full px-4 py-3 text-base border border-[#1F4E79]/25 rounded-xl bg-[#FAF8F3]/50 focus:outline-none focus:ring-2 focus:ring-[#1F4E79]"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-bold text-[#172230] mb-1.5">
                Gambar Ilustrasi Kasus
              </label>
              <input
                type="text"
                maxLength={500}
                value={newImageUrl}
                onChange={(e) => setNewImageUrl(e.target.value)}
                className="w-full px-3.5 py-2 text-sm border border-[#1F4E79]/25 rounded-xl bg-white mb-2"
              />
              <div className="flex flex-wrap gap-1.5">
                {PRESET_IMAGES.map((preset, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setNewImageUrl(preset.url)}
                    className={`px-2.5 py-1 text-xs font-semibold rounded-lg border transition-colors ${
                      newImageUrl === preset.url
                        ? 'bg-[#1F4E79] text-white border-[#1F4E79]'
                        : 'bg-[#FAF8F3] text-[#172230] border-[#1F4E79]/20'
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-bold text-[#172230] mb-1.5">
                Tautan Berita / Referensi (Opsional)
              </label>
              <input
                type="url"
                maxLength={500}
                value={newNewsUrl}
                onChange={(e) => setNewNewsUrl(e.target.value)}
                placeholder="https://..."
                className="w-full px-3.5 py-2.5 text-base border border-[#1F4E79]/25 rounded-xl bg-white"
              />
            </div>

            <div>
              <label className="block text-sm font-bold text-[#172230] mb-1.5">
                Sumber Berita / Catatan
              </label>
              <input
                type="text"
                maxLength={120}
                value={newNewsSource}
                onChange={(e) => setNewNewsSource(e.target.value)}
                placeholder="Contoh: Berita Lokal / Observasi Kelas"
                className="w-full px-3.5 py-2.5 text-base border border-[#1F4E79]/25 rounded-xl bg-white"
              />
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setShowCreateForm(false)}
              className="px-5 py-2.5 text-base font-semibold text-[#172230] bg-[#FAF8F3] border border-[#1F4E79]/20 rounded-xl hover:bg-[#F0ECE1]"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-6 py-2.5 text-base font-bold text-[#172230] bg-[#E8871E] hover:bg-[#D47714] rounded-xl transition-colors"
            >
              {isSubmitting ? 'Menyimpan...' : 'Terbitkan Kasus'}
            </button>
          </div>
        </form>
      )}

      {/* Main Grid: Single column on mobile, 4/8 on desktop */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Case List */}
        <div className="lg:col-span-4 space-y-3">
          <div className="text-sm font-bold text-[#4A5B6C] px-1">
            Daftar Kasus Diskusi ({caseStudies.length} Topik)
          </div>
          {caseStudies.map((cs, index) => {
            const isSelected = activeCase?.id === cs.id;
            const count = (responsesByCase[cs.id] || []).length;
            return (
              <button
                key={cs.id}
                type="button"
                onClick={() => {
                  setSelectedCaseId(cs.id);
                  setVisibleCount(10);
                }}
                className={`w-full text-left p-4 rounded-2xl border transition-colors ${
                  isSelected
                    ? 'bg-white border-[#1F4E79] ring-2 ring-[#1F4E79]/20'
                    : 'bg-white border-[#1F4E79]/15 hover:border-[#1F4E79]/40'
                }`}
              >
                <div className="flex items-center gap-2 text-sm text-[#4A5B6C] mb-1">
                  <span className="font-mono font-bold text-[#1F4E79]">
                    Kasus 0{index + 1}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="truncate">{cs.category}</span>
                </div>
                <h3 className="text-base font-bold text-[#172230] mb-2 leading-snug">
                  {cs.title}
                </h3>
                <div className="flex items-center gap-2 text-sm text-[#4A5B6C]">
                  <Users className="w-4 h-4 text-[#1F4E79]" />
                  <span className="tabular-nums font-semibold text-[#172230]">
                    {count} Pendapat Siswa
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Active Case Detail + Response Form + Threaded Discussion */}
        {activeCase && (
          <div className="lg:col-span-8 space-y-6">
            {/* Active Case Card */}
            <div className="bg-white border border-[#1F4E79]/15 rounded-2xl overflow-hidden">
              <div className="aspect-[16/9] sm:aspect-[21/9] w-full bg-[#1F4E79] relative overflow-hidden">
                {!brokenImages[activeCase.id] && activeCase.imageUrl ? (
                  <img
                    src={activeCase.imageUrl}
                    alt={activeCase.title}
                    referrerPolicy="no-referrer"
                    onError={() =>
                      setBrokenImages((prev) => ({
                        ...prev,
                        [activeCase.id]: true,
                      }))
                    }
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full bg-[#1F4E79] flex items-center justify-center p-6 text-center">
                    <div>
                      <Newspaper className="w-10 h-10 text-[#E8871E] mx-auto mb-2" />
                      <div className="text-base font-bold text-white">
                        {activeCase.title}
                      </div>
                    </div>
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-[#172230]/85 via-[#172230]/35 to-transparent flex items-end p-6">
                  <div>
                    <div className="text-sm font-semibold text-[#F8C483] mb-1">
                      {activeCase.category}
                    </div>
                    <h2 className="text-xl sm:text-2xl font-bold text-white leading-tight">
                      {activeCase.title}
                    </h2>
                  </div>
                </div>
              </div>

              <div className="p-6">
                <p className="text-base text-[#172230] leading-relaxed mb-4">
                  {activeCase.description}
                </p>

                {activeCase.newsUrl && (
                  <div className="pt-4 border-t border-[#1F4E79]/10 flex flex-wrap items-center justify-between gap-3 text-sm">
                    <span className="text-[#4A5B6C]">
                      Sumber:{' '}
                      <strong className="text-[#172230]">
                        {activeCase.newsSource || 'Referensi Ruang Amati'}
                      </strong>
                    </span>
                    <a
                      href={activeCase.newsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 font-bold text-[#1F4E79] hover:underline"
                    >
                      Buka Berita Lengkap
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  </div>
                )}
              </div>
            </div>

            {/* Form Tulis Pendapat */}
            <form
              onSubmit={handleResponseSubmit}
              className="bg-white border border-[#1F4E79]/15 rounded-2xl p-6 space-y-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <MessageSquarePlus className="w-5 h-5 text-[#1F4E79]" />
                  <h3 className="text-lg font-bold text-[#172230]">
                    Tulis Pendapatmu dengan Satu Teori
                  </h3>
                </div>
                <span className="text-sm text-[#4A5B6C]">
                  {currentUser.displayName} · {currentUser.kelas}
                </span>
              </div>

              {/* Perspektif / Teori Selector */}
              <div>
                <label className="block text-sm font-bold text-[#172230] mb-2">
                  Pilih Perspektif Teori yang Kamu Gunakan:
                </label>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {PERSPECTIVES.map((p) => {
                    const active = perspective === p.id;
                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => setPerspective(p.id)}
                        className={`text-left p-4 rounded-xl border transition-colors ${
                          active
                            ? 'bg-[#1F4E79] text-white border-[#1F4E79]'
                            : 'bg-[#FAF8F3] text-[#172230] border-[#1F4E79]/15 hover:border-[#1F4E79]/40'
                        }`}
                      >
                        <div className="text-base font-bold mb-1">
                          {p.id}
                        </div>
                        <p
                          className={`text-sm leading-snug mb-1.5 ${
                            active ? 'text-white/90' : 'text-[#4A5B6C]'
                          }`}
                        >
                          {p.desc}
                        </p>
                        <div
                          className={`text-xs font-semibold ${
                            active ? 'text-[#F8C483]' : 'text-[#1F4E79]'
                          }`}
                        >
                          Tokoh: {p.theorists}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-sm font-bold text-[#172230] mb-1.5">
                  Pendapat & Analisis Kamu (Target minimal 100 kata)
                </label>
                <textarea
                  required
                  rows={5}
                  minLength={20}
                  maxLength={2500}
                  value={analysisText}
                  onChange={(e) => setAnalysisText(e.target.value)}
                  placeholder={`Tuliskan pendapatmu tentang "${activeCase.title}" dengan mengaitkan teori ${perspective} (misalnya Marx, Coser, atau Dahrendorf) serta contoh di lingkunganmu...`}
                  className="w-full px-4 py-3 text-base border border-[#1F4E79]/25 rounded-xl bg-[#FAF8F3]/50 focus:outline-none focus:ring-2 focus:ring-[#1F4E79]"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="text-sm font-semibold tabular-nums">
                  <span
                    className={
                      wordCount >= 100 ? 'text-[#1F6B4B]' : 'text-[#4A5B6C]'
                    }
                  >
                    {wordCount} kata
                  </span>
                  <span className="text-[#4A5B6C]">
                    {' '}
                    · {wordCount >= 100 ? 'Sudah memenuhi target 100 kata!' : 'Target anjuran: 100 kata'}
                  </span>
                </div>
                <button
                  type="submit"
                  disabled={isSubmitting || analysisText.trim().length < 20}
                  className="inline-flex items-center gap-2 px-6 py-3 text-base font-bold text-[#172230] bg-[#E8871E] hover:bg-[#D47714] disabled:opacity-50 rounded-xl transition-colors whitespace-nowrap shrink-0"
                >
                  <Send className="w-4 h-4" />
                  {isSubmitting ? 'Mengirim...' : 'Kirim Pendapat'}
                </button>
              </div>
            </form>

            {/* Daftar Pendapat & Tanggapan Teman */}
            <div className="bg-white border border-[#1F4E79]/15 rounded-2xl p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#1F4E79]/10">
                <div>
                  <h3 className="text-lg font-bold text-[#172230]">
                    Diskusi Kelas ({filteredResponses.length} Pendapat)
                  </h3>
                  <p className="text-sm text-[#4A5B6C]">
                    {currentUser.role === 'guru'
                      ? 'Tandai pendapat yang kuat secara teori sebagai Tanggapan Terbaik Guru.'
                      : 'Klik "Tanggapi Teman" di bawah pendapat temanmu untuk saling berdiskusi dengan santun.'}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-1 p-1 bg-[#FAF8F3] border border-[#1F4E79]/15 rounded-xl">
                  {(
                    [
                      'ALL',
                      'Konflik',
                      'Fungsionalisme',
                      'Interaksionisme Simbolik',
                    ] as const
                  ).map((tab) => (
                    <button
                      key={tab}
                      type="button"
                      onClick={() => setFilterPerspective(tab)}
                      className={`px-3 py-1.5 text-sm font-semibold rounded-lg transition-colors whitespace-nowrap ${
                        filterPerspective === tab
                          ? 'bg-[#1F4E79] text-white'
                          : 'text-[#3D4C5C] hover:text-[#172230]'
                      }`}
                    >
                      {tab === 'ALL' ? 'Semua' : tab}
                    </button>
                  ))}
                </div>
              </div>

              {paginatedResponses.length === 0 ? (
                <div className="p-8 text-center text-base text-[#4A5B6C]">
                  Belum ada pendapat untuk filter ini. Yuk mulai diskusi pertama!
                </div>
              ) : (
                <div className="space-y-5">
                  {paginatedResponses.map((resp) => {
                    const replies = resp.replies || [];
                    const isMine = resp.authorId === currentUser.uid;
                    const isReplyOpen = openReplyFor === resp.id;

                    return (
                      <div
                        key={resp.id}
                        className={`p-5 rounded-2xl border ${
                          resp.isBestResponse
                            ? 'bg-[#FFF8EE] border-[#E8871E]'
                            : 'bg-[#FAF8F3]/60 border-[#1F4E79]/15'
                        }`}
                      >
                        {/* Meta Row */}
                        <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5 text-sm">
                          <div className="flex flex-wrap items-center gap-2 text-[#4A5B6C]">
                            <span className="font-bold text-[#172230]">
                              {resp.authorName}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span>{resp.authorKelas}</span>
                            <span aria-hidden="true">·</span>
                            <span className="font-bold text-[#1F4E79]">
                              {resp.perspective}
                            </span>
                            {resp.isBestResponse && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="inline-flex items-center gap-1 font-bold text-[#9A5106]">
                                  <Award className="w-4 h-4 text-[#E8871E]" />
                                  Tanggapan Terbaik Guru
                                </span>
                              </>
                            )}
                          </div>
                          <span className="text-xs font-mono text-[#4A5B6C] tabular-nums">
                            {new Date(resp.createdAtMs).toLocaleDateString(
                              'id-ID',
                              {
                                day: '2-digit',
                                month: 'short',
                                year: 'numeric',
                              }
                            )}
                          </span>
                        </div>

                        {/* Opinion Body */}
                        <p className="text-base text-[#172230] leading-relaxed mb-4">
                          {resp.analysisText}
                        </p>

                        {/* Action Bar */}
                        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#1F4E79]/10">
                          <div className="flex flex-wrap items-center gap-3">
                            <button
                              type="button"
                              onClick={() =>
                                setOpenReplyFor(isReplyOpen ? null : resp.id)
                              }
                              className="inline-flex items-center gap-1.5 text-sm font-bold text-[#1F4E79] hover:underline"
                            >
                              <CornerDownRight className="w-4 h-4" />
                              {isReplyOpen
                                ? 'Tutup Balasan'
                                : isMine
                                ? `Balas Diskusi (${replies.length})`
                                : `Tanggapi Teman (${replies.length})`}
                            </button>
                          </div>

                          {/* Teacher Moderation Controls */}
                          {currentUser.role === 'guru' && (
                            <div className="flex flex-wrap items-center gap-2">
                              <button
                                type="button"
                                onClick={() =>
                                  onToggleBestResponse(activeCase.id, resp.id)
                                }
                                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-bold rounded-xl transition-colors ${
                                  resp.isBestResponse
                                    ? 'bg-[#E8871E] text-[#172230]'
                                    : 'bg-white border border-[#1F4E79]/20 text-[#1F4E79] hover:bg-[#FAF8F3]'
                                }`}
                              >
                                <Award className="w-4 h-4" />
                                {resp.isBestResponse
                                  ? 'Batal Tanggapan Terbaik'
                                  : 'Tandai Terbaik'}
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  onDeleteResponse(activeCase.id, resp.id)
                                }
                                className="inline-flex items-center gap-1 px-3 py-1.5 text-sm font-semibold text-red-700 bg-white border border-red-200 hover:bg-red-50 rounded-xl transition-colors"
                              >
                                <Trash2 className="w-4 h-4" />
                                Hapus
                              </button>
                            </div>
                          )}
                        </div>

                        {/* Existing Peer Replies */}
                        {replies.length > 0 && (
                          <div className="mt-4 pl-4 border-l-2 border-[#1F4E79]/25 space-y-3">
                            {replies.map((rep) => (
                              <div
                                key={rep.id}
                                className="bg-white rounded-xl p-3.5 border border-[#1F4E79]/10"
                              >
                                <div className="text-sm text-[#4A5B6C] mb-1">
                                  <strong className="text-[#172230]">
                                    {rep.authorName}
                                  </strong>{' '}
                                  · {rep.authorKelas}
                                </div>
                                <p className="text-base text-[#172230] leading-relaxed">
                                  {rep.replyText}
                                </p>
                              </div>
                            ))}
                          </div>
                        )}

                        {/* Inline Peer Reply Form */}
                        {isReplyOpen && (
                          <form
                            onSubmit={(e) => handlePeerReplySubmit(e, resp.id)}
                            className="mt-4 pt-3 border-t border-[#1F4E79]/10 flex flex-col sm:flex-row gap-2.5"
                          >
                            <input
                              type="text"
                              required
                              minLength={5}
                              maxLength={600}
                              value={replyDrafts[resp.id] || ''}
                              onChange={(e) =>
                                setReplyDrafts((prev) => ({
                                  ...prev,
                                  [resp.id]: e.target.value,
                                }))
                              }
                              placeholder={`Tulis tanggapan santun untuk pendapat ${resp.authorName}...`}
                              className="flex-1 px-4 py-2.5 text-base border border-[#1F4E79]/25 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-[#1F4E79]"
                            />
                            <button
                              type="submit"
                              className="px-5 py-2.5 text-base font-bold text-[#172230] bg-[#E8871E] hover:bg-[#D47714] rounded-xl transition-colors whitespace-nowrap shrink-0"
                            >
                              Kirim Tanggapan
                            </button>
                          </form>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}

              {filteredResponses.length > visibleCount && (
                <div className="pt-4 border-t border-[#1F4E79]/10 text-center">
                  <button
                    type="button"
                    onClick={() => setVisibleCount((prev) => prev + 10)}
                    className="px-5 py-2.5 text-base font-bold text-[#1F4E79] bg-[#FAF8F3] border border-[#1F4E79]/20 hover:bg-[#F0ECE1] rounded-xl transition-colors"
                  >
                    Muat 10 Pendapat Berikutnya (
                    {filteredResponses.length - visibleCount} tersisa)
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
