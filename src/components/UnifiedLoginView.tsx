import React, { useState } from 'react';
import {
  Compass,
  GraduationCap,
  KeyRound,
  LogIn,
  ShieldCheck,
  UserCheck,
  Zap,
} from 'lucide-react';
import {
  auth,
  db,
  googleProvider,
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
} from '../lib/firebase';
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';

export interface ActiveLmsUser {
  uid: string;
  email: string;
  displayName: string;
  kelas: string;
  role: 'guru' | 'siswa';
  isDemo: boolean;
}

interface UnifiedLoginViewProps {
  onLoginSuccess: (user: ActiveLmsUser) => void;
}

export const UnifiedLoginView: React.FC<UnifiedLoginViewProps> = ({
  onLoginSuccess,
}) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isRegisterMode, setIsRegisterMode] = useState(false);
  const [displayName, setDisplayName] = useState('');
  const [kelas, setKelas] = useState('XI IPS 1');
  const [selectedRoleForGoogle, setSelectedRoleForGoogle] = useState<
    'guru' | 'siswa'
  >('guru');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [showConsoleWalkthrough, setShowConsoleWalkthrough] = useState(false);

  const detectRoleFromEmail = (userEmail: string): 'guru' | 'siswa' => {
    const lower = userEmail.toLowerCase();
    if (
      lower === 'sahidin.lyf@gmail.com' ||
      lower.includes('guru') ||
      lower.includes('teacher') ||
      lower.includes('admin')
    ) {
      return 'guru';
    }
    return 'siswa';
  };

  // 1. Instant Demo Login (1-Click Guru or Siswa)
  const handleDemoLogin = (role: 'guru' | 'siswa') => {
    if (role === 'guru') {
      onLoginSuccess({
        uid: 'demo-guru-01',
        email: 'guru.sosiologi@sekolah.sch.id',
        displayName: 'Ibu Ratna Sari, M.Sos.',
        kelas: 'Pengampu Sosiologi & PKN',
        role: 'guru',
        isDemo: true,
      });
    } else {
      onLoginSuccess({
        uid: 'demo-siswa-01',
        email: 'alya.nabila@siswa.sch.id',
        displayName: 'Alya Nabila Putri',
        kelas: 'XI IPS 1',
        role: 'siswa',
        isDemo: true,
      });
    }
  };

  // 2. Unified Email & Password Login / Register via Firebase Auth
  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setShowConsoleWalkthrough(false);
    setLoading(true);

    try {
      let cred;
      if (isRegisterMode) {
        cred = await createUserWithEmailAndPassword(
          auth,
          email.trim(),
          password
        );
      } else {
        cred = await signInWithEmailAndPassword(auth, email.trim(), password);
      }

      const fbUser = cred.user;
      const autoRole = detectRoleFromEmail(fbUser.email || email);
      let resolvedRole: 'guru' | 'siswa' = autoRole;
      let resolvedName =
        displayName.trim() ||
        fbUser.displayName ||
        (autoRole === 'guru' ? 'Guru Ruang Amati' : 'Siswa Ruang Amati');
      let resolvedKelas =
        autoRole === 'guru' ? 'Pengampu Sosiologi & PKN' : kelas;

      try {
        const userDocRef = doc(db, 'users', fbUser.uid);
        const snap = await getDoc(userDocRef);
        if (snap.exists()) {
          const data = snap.data();
          resolvedRole = data.role === 'guru' ? 'guru' : 'siswa';
          resolvedName = data.displayName || resolvedName;
          resolvedKelas = data.kelas || resolvedKelas;
        } else if (fbUser.emailVerified) {
          await setDoc(userDocRef, {
            uid: fbUser.uid,
            displayName: resolvedName.slice(0, 100),
            kelas: resolvedKelas.slice(0, 50),
            role: resolvedRole,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
      } catch {
        // Fallback to email-detected role if profile doc doesn't exist yet
      }

      onLoginSuccess({
        uid: fbUser.uid,
        email: fbUser.email || email.trim(),
        displayName: resolvedName,
        kelas: resolvedKelas,
        role: resolvedRole,
        isDemo: false,
      });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      if (
        msg.includes('auth/operation-not-allowed') ||
        msg.includes('configuration-not-found')
      ) {
        setShowConsoleWalkthrough(true);
        setErrorMsg(
          'Login Email/Password belum diaktifkan di Firebase Console proyek ini. Kamu bisa langsung masuk memakai tombol Akun Demo atau Login Google.'
        );
      } else {
        setErrorMsg(
          `Autentikasi gagal: ${msg}. Kamu juga bisa langsung mencoba Ruang Amati lewat tombol Akun Demo.`
        );
      }
    } finally {
      setLoading(false);
    }
  };

  // 3. Google Sign-In Popup
  const handleGoogleSignIn = async () => {
    setErrorMsg(null);
    setLoading(true);
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      const fbUser = cred.user;
      const role =
        fbUser.email === 'sahidin.lyf@gmail.com'
          ? selectedRoleForGoogle
          : detectRoleFromEmail(fbUser.email || '');

      onLoginSuccess({
        uid: fbUser.uid,
        email: fbUser.email || '',
        displayName:
          fbUser.displayName ||
          (role === 'guru' ? 'Guru Ruang Amati' : 'Siswa Ruang Amati'),
        kelas: role === 'guru' ? 'Pengampu Sosiologi & PKN' : 'XI IPS 1',
        role,
        isDemo: false,
      });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      setErrorMsg(`Login Google dibatalkan atau gagal: ${msg}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF8F3] text-[#172230] flex flex-col justify-between">
      {/* Top Minimal Header */}
      <header className="flex items-center justify-between gap-6 px-5 sm:px-8 py-4 bg-white border-b border-[#1F4E79]/15">
        <div className="flex items-center gap-3 whitespace-nowrap shrink-0">
          <div className="w-10 h-10 rounded-xl bg-[#1F4E79] text-[#FAF8F3] flex items-center justify-center">
            <Compass className="w-6 h-6 text-[#E8871E]" />
          </div>
          <div>
            <div className="text-lg font-extrabold tracking-tight text-[#1F4E79] leading-none">
              Ruang Amati
            </div>
            <div className="text-xs font-medium text-[#4A5B6C] mt-0.5">
              Amati masyarakat, pahami, bergerak
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => handleDemoLogin('siswa')}
          className="px-4 py-2.5 text-sm sm:text-base font-bold text-[#172230] bg-[#E8871E] hover:bg-[#D47714] rounded-xl transition-colors whitespace-nowrap shrink-0"
        >
          Masuk Cepat Siswa
        </button>
      </header>

      {/* Main Split Login Container */}
      <main className="max-w-6xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        {/* Left 7 Columns: Ruang Amati Identity & Instant Demo Cards */}
        <div className="lg:col-span-7 bg-[#1F4E79] text-white rounded-2xl p-6 sm:p-8 flex flex-col justify-between">
          <div className="space-y-5">
            <div className="text-sm font-semibold text-[#F8C483]">
              LMS Sosiologi & PKN · Kelas 10, 11, 12, & TKA
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold leading-tight text-white">
              Amati masyarakat, pahami dengan teori, lalu bergerak.
            </h1>
            <p className="text-base text-white/90 leading-relaxed max-w-[60ch]">
              Selamat datang di <strong>Ruang Amati</strong>! Di sini kamu belajar
              mengamati fenomena nyata di sekitarmu, meneliti dengan etika di Lab
              Riset, berdiskusi santun di Forum Kasus, dan menyusun portofolio
              karya tanpa papan peringkat.
            </p>

            {/* Instant Demo Account Section */}
            <div className="pt-3">
              <div className="text-sm font-bold text-[#F8C483] mb-3">
                COBA LANGSUNG DENGAN AKUN DEMO (1 KLIK)
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <button
                  type="button"
                  onClick={() => handleDemoLogin('siswa')}
                  className="text-left p-5 rounded-2xl bg-[#E8871E] hover:bg-[#D47714] text-[#172230] transition-colors"
                >
                  <div className="flex items-center justify-between mb-3">
                    <span className="p-2 rounded-xl bg-[#172230]/10 text-[#172230]">
                      <GraduationCap className="w-6 h-6" />
                    </span>
                    <span className="text-sm font-bold">Klik Masuk →</span>
                  </div>
                  <div className="text-lg font-extrabold text-[#172230] mb-1">
                    Masuk sebagai Siswa
                  </div>
                  <p className="text-sm text-[#172230]/90 leading-relaxed">
                    Tempuh 6 langkah modul Konflik Sosial, isi Lab Riset, diskusi
                    Forum Kasus, tambah Kamus, & lihat lencana kamu.
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => handleDemoLogin('guru')}
                  className="text-left p-5 rounded-2xl bg-white/10 hover:bg-white/15 border border-white/25 text-white transition-colors"
                >
                  <div className="flex items-center justify-between mb-3">
                    <span className="p-2 rounded-xl bg-white/15 text-[#F8C483]">
                      <UserCheck className="w-6 h-6" />
                    </span>
                    <span className="text-sm font-bold text-[#F8C483]">
                      Klik Masuk →
                    </span>
                  </div>
                  <div className="text-lg font-extrabold text-white mb-1">
                    Masuk sebagai Guru
                  </div>
                  <p className="text-sm text-white/85 leading-relaxed">
                    Susun & urutkan modul Sosiologi/PKN, setujui rencana riset,
                    moderasi forum, nilai dengan rubrik, & unduh CSV.
                  </p>
                </button>
              </div>
            </div>
          </div>

          <div className="mt-8 pt-5 border-t border-white/15 grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
            <div>
              <div className="font-bold text-[#F8C483]">6 Langkah Modul</div>
              <div className="text-white/80">
                Fenomena sampai Refleksi
              </div>
            </div>
            <div>
              <div className="font-bold text-[#F8C483]">Rubrik Berbobot</div>
              <div className="text-white/80">
                Observasi, Forum, Kuis, Refleksi
              </div>
            </div>
            <div>
              <div className="font-bold text-[#F8C483]">Hemat Kuota Spark</div>
              <div className="text-white/80">
                Cache Lokal & Smart Embed 0% Storage
              </div>
            </div>
          </div>
        </div>

        {/* Right 5 Columns: Unified School Account Login */}
        <div className="lg:col-span-5 bg-white border border-[#1F4E79]/15 rounded-2xl p-6 sm:p-8 flex flex-col justify-between">
          <div className="space-y-5">
            <div>
              <div className="text-sm font-semibold text-[#1F4E79] mb-1">
                Akun Sekolah · Firebase Authentication
              </div>
              <h2 className="text-2xl font-bold text-[#172230]">
                Masuk ke Ruang Amati
              </h2>
              <p className="text-sm text-[#4A5B6C] mt-1">
                Masuk dengan akun sekolahmu. Sistem otomatis mengenali peran guru
                dan siswa.
              </p>
            </div>

            {errorMsg && (
              <div className="p-4 rounded-xl bg-[#FFF8EE] border border-[#E8871E] text-sm text-[#172230] space-y-2">
                <div className="font-semibold">{errorMsg}</div>
                {showConsoleWalkthrough && (
                  <ol className="list-decimal list-inside space-y-1 text-sm text-[#3D4C5C] pt-1 border-t border-[#E8871E]/30">
                    <li>
                      Buka <strong>Firebase Console</strong> proyek ini.
                    </li>
                    <li>
                      Pilih <strong>Authentication &gt; Sign-in method</strong>.
                    </li>
                    <li>
                      Aktifkan <strong>Email/Password</strong> lalu simpan.
                    </li>
                  </ol>
                )}
              </div>
            )}

            <form onSubmit={handleEmailAuth} className="space-y-4">
              {isRegisterMode && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm font-bold text-[#172230] mb-1">
                      Nama Lengkap
                    </label>
                    <input
                      type="text"
                      required
                      value={displayName}
                      onChange={(e) => setDisplayName(e.target.value)}
                      placeholder="Nama kamu"
                      className="w-full px-3.5 py-2.5 text-base border border-[#1F4E79]/25 rounded-xl bg-[#FAF8F3]/50 focus:outline-none focus:ring-2 focus:ring-[#1F4E79]"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-[#172230] mb-1">
                      Kelas
                    </label>
                    <input
                      type="text"
                      required
                      value={kelas}
                      onChange={(e) => setKelas(e.target.value)}
                      placeholder="XI IPS 1"
                      className="w-full px-3.5 py-2.5 text-base border border-[#1F4E79]/25 rounded-xl bg-[#FAF8F3]/50 focus:outline-none focus:ring-2 focus:ring-[#1F4E79]"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="block text-sm font-bold text-[#172230] mb-1">
                  Email Sekolah
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nama@sekolah.sch.id"
                  className="w-full px-4 py-2.5 text-base border border-[#1F4E79]/25 rounded-xl bg-[#FAF8F3]/50 focus:outline-none focus:ring-2 focus:ring-[#1F4E79]"
                />
                <span className="block text-xs text-[#4A5B6C] mt-1">
                  Email yang mengandung kata <code className="font-mono">guru</code> otomatis masuk sebagai Guru.
                </span>
              </div>

              <div>
                <label className="block text-sm font-bold text-[#172230] mb-1">
                  Kata Sandi
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimal 6 karakter"
                  className="w-full px-4 py-2.5 text-base border border-[#1F4E79]/25 rounded-xl bg-[#FAF8F3]/50 focus:outline-none focus:ring-2 focus:ring-[#1F4E79]"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 text-base font-bold text-[#172230] bg-[#E8871E] hover:bg-[#D47714] disabled:opacity-50 rounded-xl transition-colors"
              >
                <LogIn className="w-5 h-5" />
                {loading
                  ? 'Memproses...'
                  : isRegisterMode
                  ? 'Daftar & Masuk'
                  : 'Masuk dengan Akun Sekolah'}
              </button>
            </form>

            <div className="text-sm">
              <button
                type="button"
                onClick={() => setIsRegisterMode((prev) => !prev)}
                className="text-[#1F4E79] hover:underline font-bold"
              >
                {isRegisterMode
                  ? 'Sudah punya akun? Masuk di sini'
                  : 'Belum punya akun sekolah? Daftar baru'}
              </button>
            </div>

            {/* Google Popup Login Option */}
            <div className="pt-4 border-t border-[#1F4E79]/15 space-y-3">
              <div className="flex items-center justify-between text-sm text-[#3D4C5C]">
                <span>Peran saat Login Google:</span>
                <div className="flex items-center gap-1 p-1 bg-[#FAF8F3] border border-[#1F4E79]/15 rounded-lg">
                  <button
                    type="button"
                    onClick={() => setSelectedRoleForGoogle('guru')}
                    className={`px-3 py-1 text-sm font-bold rounded-md ${
                      selectedRoleForGoogle === 'guru'
                        ? 'bg-[#1F4E79] text-white'
                        : 'text-[#4A5B6C]'
                    }`}
                  >
                    Guru
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedRoleForGoogle('siswa')}
                    className={`px-3 py-1 text-sm font-bold rounded-md ${
                      selectedRoleForGoogle === 'siswa'
                        ? 'bg-[#1F4E79] text-white'
                        : 'text-[#4A5B6C]'
                    }`}
                  >
                    Siswa
                  </button>
                </div>
              </div>

              <button
                type="button"
                onClick={handleGoogleSignIn}
                disabled={loading}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 text-base font-bold text-[#1F4E79] bg-[#FAF8F3] hover:bg-[#F0ECE1] border border-[#1F4E79]/20 rounded-xl transition-colors"
              >
                <KeyRound className="w-5 h-5 text-[#1F4E79]" />
                Masuk dengan Akun Google
              </button>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-[#1F4E79]/10 flex flex-wrap items-center justify-between gap-2 text-xs text-[#4A5B6C]">
            <span className="inline-flex items-center gap-1">
              <ShieldCheck className="w-4 h-4 text-[#1F4E79]" />
              Keamanan Firestore Aktif
            </span>
            <span className="inline-flex items-center gap-1 font-mono">
              <Zap className="w-4 h-4 text-[#E8871E]" />
              persistentLocalCache()
            </span>
          </div>
        </div>
      </main>

      <footer className="px-6 py-4 text-center text-sm text-[#4A5B6C] border-t border-[#1F4E79]/15 bg-white">
        Ruang Amati · Amati masyarakat, pahami, bergerak
      </footer>
    </div>
  );
};
