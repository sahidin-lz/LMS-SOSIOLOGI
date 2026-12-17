import React, { useState } from 'react';
import { Check, Copy, Database, ShieldCheck, Zap } from 'lucide-react';
import { QuotaStats } from '../lib/lmsRepository';

interface ArchitectureBlueprintViewProps {
  quota: QuotaStats;
  onForceSync: () => void;
}

const FIRESTORE_RULES_SNIPPET = `rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} { allow read, write: if false; }

    function isSignedIn() { return request.auth != null; }
    function isVerified() { return isSignedIn() && request.auth.token.email_verified == true; }
    function isValidId(id) { return id is string && id.size() >= 1 && id.size() <= 128 && id.matches('^[a-zA-Z0-9_\\\\-]+$'); }
    function isOwner(userId) { return isSignedIn() && request.auth.uid == userId; }
    function isAdmin() {
      return isVerified() && (
        request.auth.token.email == 'sahidin.lyf@gmail.com' ||
        exists(/databases/$(database)/documents/admins/$(request.auth.uid))
      );
    }

    // 1. Bundled Curriculum Summary (1 Read untuk seluruh daftar modul)
    match /metadata/{docId} {
      allow get: if isSignedIn() && isValidId(docId);
      allow create, update, delete: if isAdmin() && isValidId(docId);
    }

    // 2. Bundled Chapter (Materi + Glosarium + Array Soal Kuis + Tugas dalam 1 Dokumen)
    match /chapters/{chapterId} {
      allow get: if isSignedIn() && isValidId(chapterId);
      allow list: if isSignedIn() && resource.data.number >= 1;
      allow create, update, delete: if isAdmin() && isValidId(chapterId);
    }

    // 3. Pojok Studi Kasus & Subkoleksi Tanggapan (Paginated limit 10)
    match /caseStudies/{caseId} {
      allow get: if isSignedIn() && isValidId(caseId);
      allow list: if isSignedIn() && resource.data.responsesCount >= 0;
      allow create, delete: if isAdmin() && isValidId(caseId);
      allow update: if isVerified() && isValidId(caseId);

      match /responses/{responseId} {
        allow get, list: if isSignedIn();
        allow create: if isVerified() && request.resource.data.authorId == request.auth.uid &&
          (request.resource.data.perspective in ['Fungsionalisme', 'Konflik', 'Interaksionisme Simbolik']);
      }
    }

    // 4. Bundled Student Progress (Nilai Kuis + Tugas + Bab Selesai dalam 1 Dokumen per Siswa)
    match /studentProgress/{userId} {
      allow get: if isValidId(userId) && (isOwner(userId) || isAdmin());
      allow list: if isSignedIn() && (resource.data.userId == request.auth.uid || isAdmin());
      allow create, update: if isVerified() && (isOwner(userId) || isAdmin());
    }
  }
}`;

export const ArchitectureBlueprintView: React.FC<ArchitectureBlueprintViewProps> = ({
  quota,
  onForceSync,
}) => {
  const [copied, setCopied] = useState(false);

  const handleCopyRules = () => {
    navigator.clipboard.writeText(FIRESTORE_RULES_SNIPPET);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-8">
      {/* Top Efficiency Summary Banner */}
      <div className="bg-white border border-slate-200 rounded-xl p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-5 mb-6 border-b border-slate-200">
          <div>
            <div className="text-xs font-mono text-indigo-700 font-semibold mb-1">
              Arsitektur Super Hemat Kuota Firebase (Spark Plan — 50.000 Read / 20.000 Write per Hari)
            </div>
            <h2 className="text-xl font-bold text-slate-900">
              Skema Database Firestore, Estimasi Read/Write, & Security Rules
            </h2>
          </div>
          <button
            type="button"
            onClick={onForceSync}
            className="px-4 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            Validasi & Sinkronisasi Firestore
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-4 rounded-lg bg-slate-50 border border-slate-200">
            <div className="text-xs text-slate-500 mb-1">Firestore Reads Sesi Ini</div>
            <div className="text-2xl font-bold text-slate-900 font-mono tabular-nums">
              {quota.firestoreReads} Read
            </div>
            <div className="text-xs text-teal-700 mt-1 font-medium">
              Zero onSnapshot (Hanya getDoc/getDocs)
            </div>
          </div>

          <div className="p-4 rounded-lg bg-slate-50 border border-slate-200">
            <div className="text-xs text-slate-500 mb-1">Firestore Writes Sesi Ini</div>
            <div className="text-2xl font-bold text-slate-900 font-mono tabular-nums">
              {quota.firestoreWrites} Write
            </div>
            <div className="text-xs text-indigo-700 mt-1 font-medium">
              Atomic writeBatch saat tombol Simpan ditekan
            </div>
          </div>

          <div className="p-4 rounded-lg bg-slate-50 border border-slate-200">
            <div className="text-xs text-slate-500 mb-1">Local Cache Hits (localStorage)</div>
            <div className="text-2xl font-bold text-teal-700 font-mono tabular-nums">
              {quota.cacheHits}x Hit
            </div>
            <div className="text-xs text-slate-600 mt-1">
              Refresh halaman = 0 Firestore Read
            </div>
          </div>

          <div className="p-4 rounded-lg bg-amber-50/70 border border-amber-200">
            <div className="text-xs text-amber-900 mb-1">Estimasi Read Dihemat</div>
            <div className="text-2xl font-bold text-amber-800 font-mono tabular-nums">
              ~{quota.estimatedNaiveReadsAvoided} Read
            </div>
            <div className="text-xs text-amber-900/80 mt-1">
              Berkat Document Bundling & Auto-Grading Klien
            </div>
          </div>
        </div>
      </div>

      {/* 1. Skema Struktur Database Firestore & Estimasi Kuota */}
      <div className="bg-white border border-slate-200 rounded-xl p-6">
        <div className="flex items-center gap-2.5 mb-4">
          <Database className="w-5 h-5 text-indigo-600" />
          <h3 className="text-lg font-bold text-slate-900">
            1. Skema Struktur Database Firestore (Document Bundling)
          </h3>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500 bg-slate-50">
                <th className="py-3 px-4 font-semibold">Path Koleksi / Dokumen</th>
                <th className="py-3 px-4 font-semibold">Teknik Denormalisasi / Bundling</th>
                <th className="py-3 px-4 font-semibold">Field Utama</th>
                <th className="py-3 px-4 font-semibold text-right">Konsumsi Kuota</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-slate-700">
              <tr>
                <td className="py-3.5 px-4 font-mono font-semibold text-indigo-700">
                  metadata/curriculum
                </td>
                <td className="py-3.5 px-4">
                  Menggabungkan seluruh ringkasan daftar bab & timestamp versi kurikulum ke dalam <strong>1 dokumen tunggal</strong>.
                </td>
                <td className="py-3.5 px-4 font-mono text-[11px]">
                  title, semester, chapterIds[], chapterSummaries[], version, updatedAt
                </td>
                <td className="py-3.5 px-4 text-right font-mono tabular-nums font-semibold text-teal-700">
                  1 Read / sinkronisasi (0 Read saat cache valid)
                </td>
              </tr>
              <tr>
                <td className="py-3.5 px-4 font-mono font-semibold text-indigo-700">
                  chapters/&#123;chapterId&#125;
                </td>
                <td className="py-3.5 px-4">
                  Membundel teks materi Markdown, array glosarium, link Smart Embed, <strong>seluruh array soal kuis</strong>, dan instruksi tugas dalam 1 dokumen per bab.
                </td>
                <td className="py-3.5 px-4 font-mono text-[11px]">
                  id, number, title, contentMarkdown, youtubeUrl, externalUrl, glossary[], quizQuestions[], assignmentPrompt
                </td>
                <td className="py-3.5 px-4 text-right font-mono tabular-nums font-semibold text-teal-700">
                  1 Read / bab dibuka (di-cache di localStorage)
                </td>
              </tr>
              <tr>
                <td className="py-3.5 px-4 font-mono font-semibold text-indigo-700">
                  caseStudies/&#123;caseId&#125;
                </td>
                <td className="py-3.5 px-4">
                  Menyimpan fenomena konflik/sosial beserta counter <code className="font-mono">responsesCount</code>.
                </td>
                <td className="py-3.5 px-4 font-mono text-[11px]">
                  id, title, category, description, imageUrl, newsUrl, responsesCount
                </td>
                <td className="py-3.5 px-4 text-right font-mono tabular-nums font-semibold text-teal-700">
                  1 getDocs sekali panggil
                </td>
              </tr>
              <tr>
                <td className="py-3.5 px-4 font-mono font-semibold text-indigo-700">
                  caseStudies/&#123;caseId&#125;/responses/&#123;respId&#125;
                </td>
                <td className="py-3.5 px-4">
                  Dimuat dengan sistem <strong>pagination batch (maksimal 10 tanggapan per load)</strong> tanpa real-time listener.
                </td>
                <td className="py-3.5 px-4 font-mono text-[11px]">
                  authorId, authorName, authorKelas, perspective, analysisText, createdAt
                </td>
                <td className="py-3.5 px-4 text-right font-mono tabular-nums font-semibold text-teal-700">
                  Maks 10 Read / klik &quot;Muat Tanggapan&quot;
                </td>
              </tr>
              <tr>
                <td className="py-3.5 px-4 font-mono font-semibold text-indigo-700">
                  studentProgress/&#123;userId&#125;
                </td>
                <td className="py-3.5 px-4">
                  Membundel seluruh progres bab selesai, map nilai kuis (auto-graded di klien), dan map pengumpulan tugas siswa dalam <strong>1 dokumen per siswa</strong>.
                </td>
                <td className="py-3.5 px-4 font-mono text-[11px]">
                  userId, studentName, studentKelas, completedChapterIds[], quizScores&#123;&#125;, assignments&#123;&#125;, averageQuizScore
                </td>
                <td className="py-3.5 px-4 text-right font-mono tabular-nums font-semibold text-teal-700">
                  1 Read / siswa · 1 WriteBatch / kumpul kuis & tugas
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* 2. Perbandingan Konsumsi Kuota Spark Plan */}
      <div className="bg-white border border-slate-200 rounded-xl p-6">
        <div className="flex items-center gap-2.5 mb-4">
          <Zap className="w-5 h-5 text-amber-600" />
          <h3 className="text-lg font-bold text-slate-900">
            2. Simulasi Efisiensi Kuota Harian (100 Siswa Aktif Belajar Bersamaan)
          </h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          <div className="p-4 rounded-lg bg-slate-50 border border-slate-200">
            <div className="font-bold text-slate-900 mb-1">
              Membuka Daftar Bab & 10 Soal Kuis
            </div>
            <p className="text-slate-600 mb-2">
              Desain LMS Biasa (1 dokumen/soal + onSnapshot): <strong>~1.800 Reads</strong> untuk 100 siswa.
            </p>
            <p className="text-teal-800 font-semibold">
              Desain SosioLearn (Bundled Chapter + Local Cache): <strong>100 Reads pertama, 0 Read saat refresh</strong> (Hemat 94%).
            </p>
          </div>
          <div className="p-4 rounded-lg bg-slate-50 border border-slate-200">
            <div className="font-bold text-slate-900 mb-1">
              Mengerjakan & Menilai 10 Soal Kuis Pilihan Ganda
            </div>
            <p className="text-slate-600 mb-2">
              Desain LMS Biasa (Simpan tiap klik jawaban ke server): <strong>1.000 Writes</strong> untuk 100 siswa.
            </p>
            <p className="text-teal-800 font-semibold">
              Desain SosioLearn (State Lokal + Client Auto-Grading + 1 WriteBatch): <strong>100 Writes</strong> (Hemat 90%).
            </p>
          </div>
          <div className="p-4 rounded-lg bg-slate-50 border border-slate-200">
            <div className="font-bold text-slate-900 mb-1">
              Streaming Video Materi & Modul PDF / Slide
            </div>
            <p className="text-slate-600 mb-2">
              Desain LMS Biasa (Upload ke Firebase Storage): Kuota 1 GB/hari habis dalam 25 pemutaran video.
            </p>
            <p className="text-teal-800 font-semibold">
              Desain SosioLearn (Smart Embed YouTube/Canva/Drive): <strong>0 MB Firebase Storage (0% Kuota)</strong>.
            </p>
          </div>
        </div>
      </div>

      {/* 3. Firestore Security Rules */}
      <div className="bg-white border border-slate-200 rounded-xl p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="w-5 h-5 text-teal-600" />
            <div>
              <h3 className="text-lg font-bold text-slate-900">
                3. Firestore Security Rules (Tervalidasi & Ter-deploy)
              </h3>
              <p className="text-xs text-slate-500">
                Memisahkan secara ketat hak akses baca/tulis antara Guru (Admin) dan Siswa serta menjaga integritas skema.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleCopyRules}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-teal-600" />
                Tersalin ke Clipboard
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                Salin firestore.rules
              </>
            )}
          </button>
        </div>

        <pre className="p-4 rounded-xl bg-slate-900 text-slate-100 font-mono text-xs overflow-x-auto leading-relaxed">
          {FIRESTORE_RULES_SNIPPET}
        </pre>
      </div>
    </div>
  );
};
