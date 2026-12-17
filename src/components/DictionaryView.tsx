import React, { useState } from 'react';
import {
  BookMarked,
  CheckCircle2,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import {
  ChapterBundleData,
  DictionaryExampleData,
  SubjectType,
} from '../data/initialSociologyData';

interface DictionaryViewProps {
  chapters: ChapterBundleData[];
  examples: DictionaryExampleData[];
  currentUser: {
    uid: string;
    displayName: string;
    kelas: string;
    role: 'guru' | 'siswa';
  };
  onAddExample: (example: DictionaryExampleData) => void;
  onApproveExample: (exampleId: string) => void;
  onDeleteExample: (exampleId: string) => void;
}

export const DictionaryView: React.FC<DictionaryViewProps> = ({
  chapters,
  examples,
  currentUser,
  onAddExample,
  onApproveExample,
  onDeleteExample,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [subjectFilter, setSubjectFilter] = useState<'ALL' | SubjectType>('ALL');
  const [activeTermKey, setActiveTermKey] = useState<string | null>(null);
  const [localExampleText, setLocalExampleText] = useState('');

  // Deduplicate all glossary terms across Sosiologi & PKN chapters
  const termMap = new Map<
    string,
    { term: string; definition: string; subject: SubjectType; gradeLevel: string }
  >();
  chapters.forEach((ch) => {
    ch.glossary.forEach((g) => {
      const key = g.term.toLowerCase();
      if (!termMap.has(key)) {
        termMap.set(key, {
          term: g.term,
          definition: g.definition,
          subject: ch.subject,
          gradeLevel: ch.gradeLevel,
        });
      }
    });
  });

  const allTerms = Array.from(termMap.values()).filter((item) => {
    const matchSubj =
      subjectFilter === 'ALL' || item.subject === subjectFilter;
    const q = searchQuery.toLowerCase().trim();
    const matchQuery =
      !q ||
      item.term.toLowerCase().includes(q) ||
      item.definition.toLowerCase().includes(q);
    return matchSubj && matchQuery;
  });

  const handleSubmitExample = (
    e: React.FormEvent,
    termItem: { term: string; definition: string; subject: SubjectType }
  ) => {
    e.preventDefault();
    if (localExampleText.trim().length < 10) return;

    const newExample: DictionaryExampleData = {
      id: `ex-${Date.now()}`,
      term: termItem.term,
      subject: termItem.subject,
      definition: termItem.definition,
      authorId: currentUser.uid,
      authorName: currentUser.displayName,
      authorKelas: currentUser.kelas,
      localExample: localExampleText.trim(),
      status: currentUser.role === 'guru' ? 'Disetujui Guru' : 'Menunggu Diperiksa',
      createdAtMs: Date.now(),
    };
    onAddExample(newExample);
    setLocalExampleText('');
    setActiveTermKey(null);
  };

  const pendingExamples = examples.filter(
    (ex) => ex.status === 'Menunggu Diperiksa'
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-5">
        <div>
          <div className="text-sm font-mono font-bold text-[#1F4E79] mb-1">
            Kamus Hidup Ruang Amati · Sosiologi & PKN
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1F4E79]">
            Kamus Istilah & Contoh dari Lingkunganmu
          </h1>
          <p className="text-base text-slate-700 mt-1 max-w-[70ch]">
            {currentUser.role === 'guru'
              ? 'Periksa dan setujui contoh nyata dari lingkungan yang dikirim siswa agar memperkaya kamus kelas.'
              : 'Cari istilah Sosiologi atau PKN, lalu tambahkan contoh nyata yang kamu temui di sekolah atau lingkungan rumahmu!'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[240px]">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari istilah (misalnya: Mediasi, Coser, Kompromi, Checks and Balances)..."
              className="w-full pl-10 pr-4 py-2.5 text-base border border-slate-300 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-[#1F4E79]"
            />
            <Search className="w-5 h-5 text-slate-400 absolute left-3.5 top-3" />
          </div>

          <div className="flex items-center gap-1 p-1 bg-[#FAF8F3] border border-slate-200 rounded-xl">
            {(['ALL', 'Sosiologi', 'PKN'] as const).map((subj) => (
              <button
                key={subj}
                type="button"
                onClick={() => setSubjectFilter(subj)}
                className={`px-4 py-2 text-sm font-bold rounded-lg transition-colors whitespace-nowrap ${
                  subjectFilter === subj
                    ? 'bg-[#1F4E79] text-white'
                    : 'text-slate-700 hover:text-slate-900'
                }`}
              >
                {subj === 'ALL' ? 'Semua' : subj}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Teacher Moderation Queue */}
      {currentUser.role === 'guru' && pendingExamples.length > 0 && (
        <div className="bg-amber-50 border border-[#E8871E]/70 rounded-2xl p-6 space-y-4">
          <h2 className="text-lg font-bold text-[#172230]">
            Contoh Siswa Menunggu Pemeriksaan Guru ({pendingExamples.length})
          </h2>
          <div className="space-y-3">
            {pendingExamples.map((ex) => (
              <div
                key={ex.id}
                className="p-4 rounded-xl bg-white border border-slate-200 flex flex-wrap items-start justify-between gap-4"
              >
                <div className="space-y-1 max-w-2xl">
                  <div className="text-sm font-bold text-[#1F4E79]">
                    Istilah: {ex.term} · {ex.authorName} ({ex.authorKelas})
                  </div>
                  <p className="text-base text-[#172230]">&ldquo;{ex.localExample}&rdquo;</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => onApproveExample(ex.id)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-bold text-[#172230] bg-[#E8871E] hover:bg-[#d67a16] rounded-xl transition-colors"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    Setujui Contoh
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteExample(ex.id)}
                    className="p-2 text-slate-500 hover:text-red-700 rounded-lg"
                    title="Hapus contoh"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Terms Grid (1-column on mobile, 2-column on desktop) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {allTerms.map((item) => {
          const termKey = item.term.toLowerCase();
          const termExamples = examples.filter(
            (ex) =>
              ex.term.toLowerCase() === termKey &&
              (currentUser.role === 'guru' ||
                ex.status === 'Disetujui Guru' ||
                ex.authorId === currentUser.uid)
          );
          const isAdding = activeTermKey === termKey;

          return (
            <div
              key={termKey}
              className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col justify-between space-y-4"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2 text-xs font-mono text-slate-500">
                  <span className="font-bold text-[#1F4E79]">
                    {item.subject} · {item.gradeLevel}
                  </span>
                  <span>{termExamples.length} Contoh Nyata</span>
                </div>

                <h3 className="text-xl font-bold text-[#1F4E79] flex items-center gap-2">
                  <BookMarked className="w-5 h-5 text-[#E8871E] shrink-0" />
                  <span>{item.term}</span>
                </h3>
                <p className="text-base text-[#172230] leading-relaxed">
                  {item.definition}
                </p>
              </div>

              {/* Student Local Examples */}
              <div className="space-y-3 pt-4 border-t border-slate-200">
                {termExamples.length > 0 ? (
                  <div className="space-y-2.5">
                    <div className="text-xs font-bold text-slate-600">
                      Contoh Nyata dari Lingkungan Siswa:
                    </div>
                    {termExamples.map((ex) => (
                      <div
                        key={ex.id}
                        className="p-3.5 rounded-xl bg-[#FAF8F3] border border-slate-200 space-y-1.5"
                      >
                        <p className="text-sm text-[#172230] leading-relaxed">
                          &ldquo;{ex.localExample}&rdquo;
                        </p>
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
                          <span>
                            <strong>{ex.authorName}</strong> · {ex.authorKelas}
                          </span>
                          <span
                            className={`font-bold ${
                              ex.status === 'Disetujui Guru'
                                ? 'text-teal-700'
                                : 'text-[#E8871E]'
                            }`}
                          >
                            {ex.status}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-slate-500">
                    Belum ada contoh dari lingkungan. Jadilah yang pertama menambahkannya!
                  </p>
                )}

                {isAdding ? (
                  <form
                    onSubmit={(e) => handleSubmitExample(e, item)}
                    className="space-y-2.5 pt-2"
                  >
                    <textarea
                      rows={3}
                      required
                      minLength={10}
                      value={localExampleText}
                      onChange={(e) => setLocalExampleText(e.target.value)}
                      placeholder={`Tulis contoh nyata "${item.term}" yang pernah kamu amati di sekolah atau rumahmu...`}
                      className="w-full px-3.5 py-2.5 text-base border border-slate-300 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-[#1F4E79]"
                    />
                    <div className="flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setActiveTermKey(null);
                          setLocalExampleText('');
                        }}
                        className="px-3.5 py-2 text-sm font-semibold text-slate-600 hover:text-slate-900"
                      >
                        Batal
                      </button>
                      <button
                        type="submit"
                        className="px-4 py-2 text-sm font-bold text-[#172230] bg-[#E8871E] hover:bg-[#d67a16] rounded-xl transition-colors"
                      >
                        Kirim Contoh
                      </button>
                    </div>
                  </form>
                ) : (
                  <button
                    type="button"
                    onClick={() => setActiveTermKey(termKey)}
                    className="inline-flex items-center gap-1.5 text-sm font-bold text-[#1F4E79] hover:underline"
                  >
                    <Plus className="w-4 h-4" />
                    Tambah contoh dari lingkunganmu
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
