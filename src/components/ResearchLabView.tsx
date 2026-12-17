import React, { useState } from 'react';
import {
  CheckCircle2,
  ClipboardList,
  ExternalLink,
  FileCheck2,
  FlaskConical,
  Link2,
  Send,
  ShieldAlert,
  AlertCircle,
} from 'lucide-react';
import { ResearchProjectData } from '../data/initialSociologyData';

interface ResearchLabViewProps {
  projects: ResearchProjectData[];
  currentUser: {
    uid: string;
    displayName: string;
    kelas: string;
    role: 'guru' | 'siswa';
  };
  onSaveStudentProject: (project: ResearchProjectData) => void;
  onTeacherReviewPlan: (
    projectId: string,
    status: 'Disetujui Guru' | 'Perlu Revisi',
    feedback: string
  ) => void;
}

export const ResearchLabView: React.FC<ResearchLabViewProps> = ({
  projects,
  currentUser,
  onSaveStudentProject,
  onTeacherReviewPlan,
}) => {
  const existingMine = projects.find((p) => p.userId === currentUser.uid);

  const [title, setTitle] = useState(
    existingMine?.title ||
      'Penyelesaian Damai Perselisihan Ruang Bersama di Lingkunganku'
  );
  const [researchQuestion, setResearchQuestion] = useState(
    existingMine?.researchQuestion || ''
  );
  const [method, setMethod] = useState(
    existingMine?.method || 'Wawancara santai 1 informan (15 menit) & catatan lapangan'
  );
  const [informantPlan, setInformantPlan] = useState(
    existingMine?.informantPlan || ''
  );
  const [ethicsConsent, setEthicsConsent] = useState(
    existingMine?.ethicsConsentChecked ?? false
  );
  const [ethicsAnonymize, setEthicsAnonymize] = useState(
    existingMine?.ethicsAnonymizeChecked ?? false
  );
  const [ethicsNoHarm, setEthicsNoHarm] = useState(
    existingMine?.ethicsNoHarmChecked ?? false
  );

  const [fieldNotes, setFieldNotes] = useState(existingMine?.fieldNotes || '');
  const [reportLinkUrl, setReportLinkUrl] = useState(
    existingMine?.reportLinkUrl || ''
  );
  const [reportSummary, setReportSummary] = useState(
    existingMine?.reportSummary || ''
  );

  // Teacher feedback state keyed by projectId
  const [feedbackDrafts, setFeedbackDrafts] = useState<Record<string, string>>(
    () => {
      const map: Record<string, string> = {};
      projects.forEach((p) => {
        map[p.id] = p.teacherFeedback || '';
      });
      return map;
    }
  );

  const allEthicsChecked = ethicsConsent && ethicsAnonymize && ethicsNoHarm;

  const handleSavePlan = (e: React.FormEvent) => {
    e.preventDefault();
    if (!allEthicsChecked || !title.trim() || !researchQuestion.trim()) return;

    const updated: ResearchProjectData = {
      id: existingMine?.id || `riset-${currentUser.uid}-${Date.now()}`,
      userId: currentUser.uid,
      studentName: currentUser.displayName,
      studentKelas: currentUser.kelas,
      title: title.trim(),
      researchQuestion: researchQuestion.trim(),
      method: method.trim(),
      informantPlan: informantPlan.trim(),
      ethicsConsentChecked: ethicsConsent,
      ethicsAnonymizeChecked: ethicsAnonymize,
      ethicsNoHarmChecked: ethicsNoHarm,
      planStatus:
        existingMine?.planStatus === 'Disetujui Guru'
          ? 'Disetujui Guru'
          : 'Menunggu Persetujuan',
      teacherFeedback: existingMine?.teacherFeedback || '',
      fieldNotes,
      reportLinkUrl,
      reportSummary,
      reportSubmitted: existingMine?.reportSubmitted || false,
      updatedAtMs: Date.now(),
    };
    onSaveStudentProject(updated);
  };

  const handleSubmitFieldAndReport = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fieldNotes.trim()) return;
    const updated: ResearchProjectData = {
      id: existingMine?.id || `riset-${currentUser.uid}-${Date.now()}`,
      userId: currentUser.uid,
      studentName: currentUser.displayName,
      studentKelas: currentUser.kelas,
      title: title.trim() || 'Penelitian Sosial Lapangan',
      researchQuestion: researchQuestion.trim() || 'Bagaimana perselisihan diselesaikan secara damai?',
      method: method.trim(),
      informantPlan: informantPlan.trim(),
      ethicsConsentChecked: true,
      ethicsAnonymizeChecked: true,
      ethicsNoHarmChecked: true,
      planStatus: existingMine?.planStatus || 'Disetujui Guru',
      teacherFeedback: existingMine?.teacherFeedback || '',
      fieldNotes: fieldNotes.trim(),
      reportLinkUrl: reportLinkUrl.trim(),
      reportSummary: reportSummary.trim(),
      reportSubmitted: Boolean(reportSummary.trim() || reportLinkUrl.trim()),
      updatedAtMs: Date.now(),
    };
    onSaveStudentProject(updated);
  };

  // TEACHER VIEW: Approve Student Research Plans before fieldwork
  if (currentUser.role === 'guru') {
    return (
      <div className="space-y-6">
        <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8">
          <div className="text-sm font-mono font-bold text-[#1F4E79] mb-1">
            Panel Guru · Persetujuan Rencana Lapangan & Laporan Penelitian
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1F4E79]">
            Lab Riset Siswa
          </h1>
          <p className="text-base text-slate-700 mt-1 max-w-[70ch]">
            Periksa rencana observasi dan kelengkapan etika penelitian (izin informan & penyamaran nama) sebelum menyetujui siswa turun ke lapangan.
          </p>
        </div>

        <div className="space-y-5">
          {projects.map((proj) => (
            <div
              key={proj.id}
              className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5"
            >
              <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-slate-200">
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-sm text-slate-600 mb-1">
                    <span className="font-bold text-[#172230]">{proj.studentName}</span>
                    <span aria-hidden="true">·</span>
                    <span>{proj.studentKelas}</span>
                    <span aria-hidden="true">·</span>
                    <span
                      className={`font-bold ${
                        proj.planStatus === 'Disetujui Guru'
                          ? 'text-teal-700'
                          : proj.planStatus === 'Perlu Revisi'
                          ? 'text-red-700'
                          : 'text-[#1F4E79]'
                      }`}
                    >
                      {proj.planStatus}
                    </span>
                  </div>
                  <h2 className="text-xl font-bold text-[#1F4E79]">{proj.title}</h2>
                </div>

                {proj.reportSubmitted && (
                  <span className="inline-flex items-center gap-1.5 text-sm font-bold text-teal-800 bg-teal-50 border border-teal-200 px-3.5 py-1.5 rounded-xl">
                    <FileCheck2 className="w-4 h-4" />
                    Laporan Sudah Diunggah
                  </span>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-base">
                <div className="p-4 rounded-xl bg-[#FAF8F3] border border-slate-200 space-y-2">
                  <div className="text-sm font-bold text-[#1F4E79]">Rencana Penelitian</div>
                  <p className="text-sm text-[#172230]">
                    <strong>Rumusan Masalah:</strong> {proj.researchQuestion}
                  </p>
                  <p className="text-sm text-[#172230]">
                    <strong>Metode:</strong> {proj.method}
                  </p>
                  <p className="text-sm text-[#172230]">
                    <strong>Rencana Informan:</strong> {proj.informantPlan}
                  </p>
                  <div className="pt-2 border-t border-slate-200 text-xs font-semibold text-teal-800">
                    Etika: {proj.ethicsConsentChecked ? 'Izin Informan ✓' : 'Belum Izin'} ·{' '}
                    {proj.ethicsAnonymizeChecked ? 'Samarkan Nama ✓' : 'Belum Samarkan Nama'}
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-[#FAF8F3] border border-slate-200 space-y-2">
                  <div className="text-sm font-bold text-[#1F4E79]">
                    Catatan Lapangan & Laporan
                  </div>
                  {proj.fieldNotes ? (
                    <p className="text-sm text-[#172230] leading-relaxed">
                      {proj.fieldNotes}
                    </p>
                  ) : (
                    <p className="text-sm text-slate-500">
                      Siswa belum mengisi catatan lapangan (menunggu persetujuan rencana).
                    </p>
                  )}
                  {proj.reportSummary && (
                    <p className="text-sm text-[#172230] pt-2 border-t border-slate-200">
                      <strong>Ringkasan Laporan:</strong> {proj.reportSummary}
                    </p>
                  )}
                  {proj.reportLinkUrl && (
                    <a
                      href={proj.reportLinkUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-sm font-bold text-[#1F4E79] hover:underline pt-1"
                    >
                      Buka Tautan Laporan Siswa
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  )}
                </div>
              </div>

              {/* Teacher Approval Controls */}
              <div className="pt-3 border-t border-slate-200 space-y-3">
                <label className="block text-sm font-bold text-[#172230]">
                  Catatan / Arahan Guru untuk {proj.studentName}
                </label>
                <input
                  type="text"
                  value={feedbackDrafts[proj.id] ?? proj.teacherFeedback}
                  onChange={(e) =>
                    setFeedbackDrafts((prev) => ({
                      ...prev,
                      [proj.id]: e.target.value,
                    }))
                  }
                  placeholder="Contoh: Rencana sudah aman dan beretika. Silakan mulai wawancara dengan menyamarkan nama informan."
                  className="w-full px-4 py-2.5 text-base border border-slate-300 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-[#1F4E79]"
                />
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() =>
                      onTeacherReviewPlan(
                        proj.id,
                        'Disetujui Guru',
                        feedbackDrafts[proj.id] ||
                          'Rencana penelitian disetujui. Silakan turun ke lapangan dengan menjaga etika wawancara.'
                      )
                    }
                    className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-bold text-[#172230] bg-[#E8871E] hover:bg-[#d67a16] rounded-xl transition-colors"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    Setujui Rencana (Izinkan Turun Lapangan)
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onTeacherReviewPlan(
                        proj.id,
                        'Perlu Revisi',
                        feedbackDrafts[proj.id] ||
                          'Mohon perjelas pertanyaan wawancara dan pastikan nama informan disamarkan.'
                      )
                    }
                    className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-bold text-[#1F4E79] bg-[#FAF8F3] border border-slate-300 hover:bg-slate-200/70 rounded-xl transition-colors"
                  >
                    <AlertCircle className="w-4 h-4" />
                    Minta Revisi Rencana
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // STUDENT VIEW: Formulir Rencana, Pengingat Etika, Catatan Lapangan & Unggah Laporan
  const planStatus = existingMine?.planStatus || 'Belum Diajukan';

  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="text-sm font-mono font-bold text-[#1F4E79] mb-1">
            Lab Riset Ruang Amati · Observasi Sosial Beretika (Bobot Laporan 40%)
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1F4E79]">
            Lab Riset: Rencana, Catatan Lapangan, & Laporanmu
          </h1>
          <p className="text-base text-slate-700 mt-1 max-w-[68ch]">
            Susun rencana penelitianmu di sini. Setelah disetujui guru, kamu bisa turun ke lapangan mencatat temuan dan mengirim laporan untuk meraih <strong>Lencana Peneliti</strong>.
          </p>
        </div>

        <div className="px-4 py-3 rounded-xl bg-[#FAF8F3] border border-slate-200 text-sm">
          <div className="text-xs font-semibold text-slate-500">Status Rencana Risetmu</div>
          <div
            className={`text-base font-extrabold ${
              planStatus === 'Disetujui Guru'
                ? 'text-teal-700'
                : planStatus === 'Perlu Revisi'
                ? 'text-red-700'
                : 'text-[#1F4E79]'
            }`}
          >
            {planStatus}
          </div>
        </div>
      </div>

      {/* Pengingat Etika Wajib */}
      <div className="bg-amber-50 border border-[#E8871E]/70 rounded-2xl p-6 space-y-3">
        <div className="flex items-center gap-2.5 text-lg font-bold text-[#172230]">
          <ShieldAlert className="w-6 h-6 text-[#E8871E] shrink-0" />
          <span>Pengingat Etika Penelitian Sosial (Wajib Kamu Patuhi)</span>
        </div>
        <p className="text-base text-[#172230] leading-relaxed">
          Peneliti sosiologi yang baik selalu melindungi martabat warga yang diwawancarai. Sebelum turun ke lapangan, pastikan kamu menyetujui 3 komitmen etika berikut:
        </p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-1">
          <label className="flex items-start gap-2.5 p-3.5 rounded-xl bg-white border border-slate-200 cursor-pointer text-sm font-semibold text-[#172230]">
            <input
              type="checkbox"
              checked={ethicsConsent}
              onChange={(e) => setEthicsConsent(e.target.checked)}
              className="w-4 h-4 mt-0.5 accent-[#1F4E79] shrink-0"
            />
            <span>1. Minta izin informan secara jujur dan jelaskan tujuan tugas sekolah.</span>
          </label>
          <label className="flex items-start gap-2.5 p-3.5 rounded-xl bg-white border border-slate-200 cursor-pointer text-sm font-semibold text-[#172230]">
            <input
              type="checkbox"
              checked={ethicsAnonymize}
              onChange={(e) => setEthicsAnonymize(e.target.checked)}
              className="w-4 h-4 mt-0.5 accent-[#1F4E79] shrink-0"
            />
            <span>2. Samarkan nama asli, alamat lengkap, dan foto wajah informan.</span>
          </label>
          <label className="flex items-start gap-2.5 p-3.5 rounded-xl bg-white border border-slate-200 cursor-pointer text-sm font-semibold text-[#172230]">
            <input
              type="checkbox"
              checked={ethicsNoHarm}
              onChange={(e) => setEthicsNoHarm(e.target.checked)}
              className="w-4 h-4 mt-0.5 accent-[#1F4E79] shrink-0"
            />
            <span>3. Tanpa paksaan — informan bebas menolak pertanyaan yang sensitif.</span>
          </label>
        </div>
      </div>

      {existingMine?.teacherFeedback && (
        <div className="bg-white border border-teal-300 rounded-2xl p-5 flex items-start gap-3">
          <CheckCircle2 className="w-5 h-5 text-teal-700 mt-0.5 shrink-0" />
          <div>
            <div className="text-sm font-bold text-teal-900">Komentar & Arahan Guru:</div>
            <p className="text-base text-[#172230]">{existingMine.teacherFeedback}</p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Form 1: Rencana Penelitian */}
        <form
          onSubmit={handleSavePlan}
          className="lg:col-span-6 bg-white border border-slate-200 rounded-2xl p-6 space-y-4"
        >
          <div className="flex items-center gap-2 pb-3 border-b border-slate-200">
            <FlaskConical className="w-5 h-5 text-[#1F4E79]" />
            <h2 className="text-xl font-bold text-[#1F4E79]">
              1. Formulir Rencana Penelitian
            </h2>
          </div>

          <div>
            <label className="block text-sm font-bold text-[#172230] mb-1.5">
              Judul Pengamatan / Riset Mini
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Contoh: Penyelesaian Damai Perselisihan Jadwal Lapangan Warga"
              className="w-full px-4 py-2.5 text-base border border-slate-300 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-[#1F4E79]"
            />
          </div>

          <div>
            <label className="block text-sm font-bold text-[#172230] mb-1.5">
              Pertanyaan Penelitian
            </label>
            <textarea
              rows={3}
              required
              value={researchQuestion}
              onChange={(e) => setResearchQuestion(e.target.value)}
              placeholder="Apa yang ingin kamu cari tahu dari peristiwa sosial tersebut?"
              className="w-full px-4 py-2.5 text-base border border-slate-300 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-[#1F4E79]"
            />
          </div>

          <div>
            <label className="block text-sm font-bold text-[#172230] mb-1.5">
              Teknik Pengumpulan Data
            </label>
            <input
              type="text"
              required
              value={method}
              onChange={(e) => setMethod(e.target.value)}
              className="w-full px-4 py-2.5 text-base border border-slate-300 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-[#1F4E79]"
            />
          </div>

          <div>
            <label className="block text-sm font-bold text-[#172230] mb-1.5">
              Rencana Informan (Gunakan Nama Samaran)
            </label>
            <input
              type="text"
              required
              value={informantPlan}
              onChange={(e) => setInformantPlan(e.target.value)}
              placeholder="Contoh: 1 pengurus karang taruna (disamarkan sebagai Informan A)"
              className="w-full px-4 py-2.5 text-base border border-slate-300 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-[#1F4E79]"
            />
          </div>

          <button
            type="submit"
            disabled={!allEthicsChecked}
            className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 text-base font-bold text-[#172230] bg-[#E8871E] hover:bg-[#d67a16] disabled:opacity-50 rounded-xl transition-colors"
          >
            <Send className="w-4 h-4" />
            {existingMine ? 'Perbarui Rencana Penelitian' : 'Ajukan Rencana ke Guru'}
          </button>
          {!allEthicsChecked && (
            <p className="text-xs text-slate-600 text-center">
              Centang ketiga kotak Pengingat Etika di atas agar tombol pengajuan aktif.
            </p>
          )}
        </form>

        {/* Form 2: Catatan Lapangan & Unggah Laporan */}
        <form
          onSubmit={handleSubmitFieldAndReport}
          className="lg:col-span-6 bg-white border border-slate-200 rounded-2xl p-6 space-y-4"
        >
          <div className="flex items-center gap-2 pb-3 border-b border-slate-200">
            <ClipboardList className="w-5 h-5 text-[#1F4E79]" />
            <h2 className="text-xl font-bold text-[#1F4E79]">
              2. Catatan Lapangan & Laporan Akhir
            </h2>
          </div>

          <div>
            <label className="block text-sm font-bold text-[#172230] mb-1.5">
              Catatan Lapangan (Hasil Wawancara & Pengamatanmu)
            </label>
            <textarea
              rows={5}
              required
              value={fieldNotes}
              onChange={(e) => setFieldNotes(e.target.value)}
              placeholder="Tuliskan tanggal pengamatan, kronologi perselisihan, pihak penengah, dan kutipan penting informan (dengan nama samaran)..."
              className="w-full px-4 py-2.5 text-base border border-slate-300 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-[#1F4E79]"
            />
          </div>

          <div>
            <label className="block text-sm font-bold text-[#172230] mb-1.5">
              Ringkasan Analisis Konsep & Laporan Akhir
            </label>
            <textarea
              rows={3}
              value={reportSummary}
              onChange={(e) => setReportSummary(e.target.value)}
              placeholder="Hubungkan temuan lapanganmu dengan konsep (misalnya mediasi, kompromi, teori Coser/Dahrendorf)..."
              className="w-full px-4 py-2.5 text-base border border-slate-300 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-[#1F4E79]"
            />
          </div>

          <div>
            <label className="block text-sm font-bold text-[#172230] mb-1.5">
              Tautan Laporan Google Docs / Slide Canva (0% Firebase Storage)
            </label>
            <div className="relative">
              <input
                type="url"
                value={reportLinkUrl}
                onChange={(e) => setReportLinkUrl(e.target.value)}
                placeholder="https://docs.google.com/document/d/..."
                className="w-full pl-10 pr-4 py-2.5 text-base border border-slate-300 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-[#1F4E79]"
              />
              <Link2 className="w-4 h-4 text-slate-500 absolute left-3.5 top-3.5" />
            </div>
          </div>

          <button
            type="submit"
            disabled={!fieldNotes.trim()}
            className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 text-base font-bold text-white bg-[#1F4E79] hover:bg-[#173c5d] disabled:opacity-50 rounded-xl transition-colors"
          >
            <FileCheck2 className="w-4 h-4" />
            Simpan Catatan & Kirim Laporan Penelitian
          </button>
        </form>
      </div>
    </div>
  );
};
