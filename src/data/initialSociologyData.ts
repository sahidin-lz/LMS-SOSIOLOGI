export type SubjectType = 'Sosiologi' | 'PKN';
export type GradeLevelType = 'Kelas 10' | 'Kelas 11' | 'Kelas 12' | 'TKA';

export const SUBJECT_LIST: SubjectType[] = ['Sosiologi', 'PKN'];
export const GRADE_LEVEL_LIST: GradeLevelType[] = [
  'Kelas 10',
  'Kelas 11',
  'Kelas 12',
  'TKA',
];

export interface GlossaryTerm {
  term: string;
  definition: string;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface ChapterSummaryItem {
  id: string;
  subject: SubjectType;
  gradeLevel: GradeLevelType;
  number: number;
  title: string;
  subtitle: string;
  youtubeId: string;
  externalType: string;
  quizCount: number;
  hasAssignment: boolean;
}

export interface ChapterBundleData {
  id: string;
  subject: SubjectType;
  gradeLevel: GradeLevelType;
  number: number;
  title: string;
  subtitle: string;
  /** Ruang Amati 6-step module fields */
  learningGoal?: string;
  meetingInfo?: string;
  phenomenonTitle?: string;
  phenomenonStory?: string;
  phenomenonQuestion?: string;
  discussionPrompt?: string;
  observationPrompt?: string;
  reflectionPrompt?: string;
  isLocked?: boolean;
  /** Core reading, embeds, glossary & quiz array */
  contentMarkdown: string;
  youtubeUrl: string;
  externalUrl: string;
  externalLabel: string;
  glossary: GlossaryTerm[];
  quizQuestions: QuizQuestion[];
  assignmentPrompt: string;
  authorId: string;
  updatedAtMs: number;
}

export interface CaseStudyData {
  id: string;
  title: string;
  category: string;
  description: string;
  imageUrl: string;
  newsUrl: string;
  newsSource: string;
  authorId: string;
  responsesCount: number;
  updatedAtMs: number;
}

export type SociologicalPerspective =
  | 'Fungsionalisme'
  | 'Konflik'
  | 'Interaksionisme Simbolik';

export interface PeerReply {
  id: string;
  authorId: string;
  authorName: string;
  authorKelas: string;
  replyText: string;
  createdAtMs: number;
}

export interface CaseResponseData {
  id: string;
  caseId: string;
  authorId: string;
  authorName: string;
  authorKelas: string;
  perspective: SociologicalPerspective;
  analysisText: string;
  createdAtMs: number;
  isBestResponse?: boolean;
  replies?: PeerReply[];
}

export interface AssignmentSubmission {
  linkUrl: string;
  essayText: string;
  submittedAtStr: string;
  status: 'Terkumpul' | 'Dinilai';
  teacherScore?: number;
}

export interface RubricGrade {
  observationScore: number; // 40%
  forumScore: number;       // 25%
  quizScore: number;        // 20%
  reflectionScore: number;  // 15%
  teacherComment: string;
  updatedAtStr: string;
}

export interface StudentProgressData {
  userId: string;
  studentName: string;
  studentKelas: string;
  completedChapterIds: string[];
  /** Per-module current step index (0..5) for Ruang Amati 6-step runner */
  moduleStepProgress?: Record<string, number>;
  /** Per-module reflections (Step 6 - 15% weight) */
  reflections?: Record<string, string>;
  /** Action log for earning Lencana Penggerak */
  communityActionLog?: string;
  quizScores: Record<string, number>;
  assignments: Record<string, AssignmentSubmission>;
  rubricGrade?: RubricGrade;
  averageQuizScore: number;
  completedCount: number;
  updatedAtMs: number;
}

export interface ResearchProjectData {
  id: string;
  userId: string;
  studentName: string;
  studentKelas: string;
  title: string;
  researchQuestion: string;
  method: string;
  informantPlan: string;
  ethicsConsentChecked: boolean;
  ethicsAnonymizeChecked: boolean;
  ethicsNoHarmChecked: boolean;
  planStatus: 'Menunggu Persetujuan' | 'Disetujui Guru' | 'Perlu Revisi';
  teacherFeedback: string;
  fieldNotes: string;
  reportLinkUrl: string;
  reportSummary: string;
  reportSubmitted: boolean;
  updatedAtMs: number;
}

export interface DictionaryExampleData {
  id: string;
  term: string;
  subject: SubjectType;
  definition: string;
  authorId: string;
  authorName: string;
  authorKelas: string;
  localExample: string;
  status: 'Menunggu Diperiksa' | 'Disetujui Guru';
  createdAtMs: number;
}

export interface WeeklyHighlightData {
  phenomenonTitle: string;
  phenomenonSummary: string;
  phenomenonQuestion: string;
  announcementTitle: string;
  announcementBody: string;
  weeklyTasks: {
    id: string;
    title: string;
    subject: SubjectType;
    dueDate: string;
    targetTab: 'materi' | 'lab-riset' | 'forum-kasus';
    chapterId?: string;
  }[];
  classList: string[];
}

export const INITIAL_WEEKLY_HIGHLIGHT: WeeklyHighlightData = {
  phenomenonTitle: 'Perselisihan Lahan Parkir & Trotoar di Sekitar Pasar Pagi',
  phenomenonSummary:
    'Pedagang kaki lima, juru parkir warga setempat, dan pengemudi ojek daring bersitegang memperebutkan bahu jalan dekat pasar pagi. Warga mengeluhkan kemacetan, sementara pedagang merasa tidak memiliki lapak alternatif yang terjangkau.',
  phenomenonQuestion:
    'Menurut kamu, kepentingan apa saja yang sebenarnya sedang diperebutkan, dan bagaimana penyelesaian damai yang adil bagi semua pihak?',
  announcementTitle: 'Persiapan Turun Lapangan Observasi Konflik Sosial (Kelas XI)',
  announcementBody:
    'Sebelum mewawancarai narasumber di lingkunganmu, pastikan rencana penelitianmu di menu Lab Riset sudah disetujui guru dan selalu samarkan nama asli informan ya!',
  weeklyTasks: [
    {
      id: 'task-w1',
      title: 'Selesaikan 6 Langkah Modul Konflik Sosial & 5 Soal Cek Paham',
      subject: 'Sosiologi',
      dueDate: 'Jumat, 18 Des · 21:00 WIB',
      targetTab: 'materi',
      chapterId: 'sosiologi-kls11-konflik-sosial',
    },
    {
      id: 'task-w2',
      title: 'Kirim Rencana Wawancara Damai (Samarkan Nama) di Lab Riset',
      subject: 'Sosiologi',
      dueDate: 'Sabtu, 19 Des · 20:00 WIB',
      targetTab: 'lab-riset',
    },
    {
      id: 'task-w3',
      title: 'Tulis Pendapat (100 Kata + Teori) & Tanggapi 2 Teman di Forum Kasus',
      subject: 'Sosiologi',
      dueDate: 'Minggu, 20 Des · 21:00 WIB',
      targetTab: 'forum-kasus',
    },
  ],
  classList: ['X IPS 1', 'X IPS 2', 'XI IPS 1', 'XI IPS 2', 'XII IPS 1', 'XII IPS 2'],
};

export const INITIAL_CHAPTERS: ChapterBundleData[] = [
  // ============================================================================
  // MODUL UNGGULAN RUANG AMATI (KELAS 11): KONFLIK SOSIAL (6 LANGKAH & 5 SOAL)
  // ============================================================================
  {
    id: 'sosiologi-kls11-konflik-sosial',
    subject: 'Sosiologi',
    gradeLevel: 'Kelas 11',
    number: 1,
    title: 'Konflik Sosial: Penyebab, Kekerasan, & Resolusi Damai',
    subtitle: 'Membedakan konflik dari kekerasan, mengkaji pandangan Marx, Coser, dan Dahrendorf, serta merancang mediasi & kompromi.',
    learningGoal:
      'Kamu mampu menjelaskan penyebab konflik sosial, membedakannya secara tegas dari kekerasan, menganalisis dengan teori Marx, Coser, dan Dahrendorf, serta mengusulkan penyelesaian damai.',
    meetingInfo: '2 Pertemuan + 1 Tugas Observasi Lapangan',
    phenomenonTitle: 'Berita Lokal: Perselisihan Warga Soal Penutupan Akses Jalan Gang',
    phenomenonStory:
      'Di sebuah kelurahan padat penduduk, warga RT 03 memasang portal permanen di jalan tembus karena merasa bising dan khawatir keselamatan anak-anak akibat motor yang melintas kencang. Namun, warga RT 05 dan para pedagang keliling memprotes keras karena portal tersebut memutar jarak tempuh mereka ke pasar sejauh 2 kilometer. Adu argumen sempat memanas di balai warga sebelum ketua RW mengundang tokoh masyarakat sebagai penengah.',
    phenomenonQuestion: 'Apa yang sebenarnya diperebutkan oleh kedua kelompok warga dalam peristiwa tersebut?',
    discussionPrompt:
      '"Apakah konflik selalu buruk?" Tulis pendapatmu minimal 100 kata dengan memakai satu teori sosiologi (Marx, Coser, atau Dahrendorf), lalu tanggapi pendapat dua temanmu secara santun.',
    observationPrompt:
      'Wawancarai satu orang di lingkunganmu (orang tua, tetangga, pengurus RT, atau teman) tentang perselisihan yang pernah diselesaikan secara damai. Wajib meminta izin terlebih dahulu dan samarkan nama asli informan dalam catatanmu.',
    reflectionPrompt:
      'Apa caramu menghadapi perbedaan pendapat di kelas, keluarga, atau lingkungan rumah setelah mempelajari modul Konflik Sosial ini?',
    isLocked: false,
    contentMarkdown: `### 1. Penyebab Konflik Sosial & Bedanya dengan Kekerasan
Dalam kehidupan bermasyarakat, **Konflik Sosial** adalah proses sosial ketika dua pihak atau lebih saling berhadapan karena adanya perbedaan kepentingan, perbedaan nilai dan kebudayaan, perbedaan pendirian antarindividu, atau perubahan sosial yang terlalu cepat.

Penting bagi kamu untuk membedakan **Konflik** dengan **Kekerasan**. Konflik adalah ketegangan atau pertentangan yang masih dapat disalurkan melalui dialog, debat rapat, atau musyawarah. Sebaliknya, **Kekerasan** terjadi ketika konflik gagal dikelola sehingga berubah menjadi tindakan merusak secara fisik, psikis, maupun struktural—seperti pemukulan saat berselisih atau perusakan fasilitas umum.

### 2. Pandangan Tiga Tokoh: Marx, Coser, dan Dahrendorf
- **Karl Marx** memandang konflik berakar pada ketimpangan ekonomi antara pemilik alat produksi (*borjuis*) dan pekerja (*proletar*). Konflik kelas menjadi motor perubahan sejarah menuju keadilan struktural.
- **Lewis A. Coser** menunjukkan bahwa konflik tidak selalu bersifat destruktif. Menurut Coser, konflik dengan kelompok luar justru dapat memperkuat ikatan solidaritas di dalam kelompok (*in-group solidarity*) asalkan masyarakat menyediakan **Katup Penyelamat** (*safety-valve*) untuk menyalurkan ketegangan secara damai.
- **Ralf Dahrendorf** melihat konflik lahir dari pembagian wewenang (*otoritas*) di dalam organisasi sosial—selalu ada pihak yang berkuasa memberi perintah dan pihak yang tunduk pada aturan.

### 3. Jalan Penyelesaian Damai: Mediasi, Arbitrasi, Konsiliasi, & Kompromi
Ketika perselisihan muncul, masyarakat dapat menempuh empat cara penyelesaian damai:
- **Mediasi**: Pihak ketiga yang netral membantu kedua pihak berunding dan mencari titik temu tanpa berwenang memaksakan keputusan.
- **Arbitrasi**: Pihak ketiga (arbiter) yang dipilih bersama atau ditunjuk hukum memberikan keputusan yang mengikat dan harus diikuti kedua pihak.
- **Konsiliasi**: Upaya mempertemukan keinginan pihak-pihak yang berselisih melalui lembaga perwakilan atau forum perundingan bersama untuk mencapai kesepakatan.
- **Kompromi**: Kedua pihak yang berselisih saling mengurangi tuntutan masing-masing agar tercapai jalan tengah yang dapat diterima bersama.`,
    youtubeUrl: 'https://www.youtube.com/watch?v=aqz-KE-bpKQ',
    externalUrl: 'https://drive.google.com/file/d/1RuangAmatiKonflikSosialXI/view',
    externalLabel: 'Modul Ringkas & Peta Konsep: Konflik Sosial Kelas XI (Marx, Coser, Dahrendorf)',
    glossary: [
      {
        term: 'Konflik Sosial',
        definition: 'Proses sosial ketika individu atau kelompok berhadapan karena perbedaan kepentingan, nilai, atau perebutan sumber daya yang terbatas.',
      },
      {
        term: 'Kekerasan',
        definition: 'Tindakan menyakiti secara fisik, psikis, atau merusak milik pihak lain ketika konflik gagal diselesaikan secara damai.',
      },
      {
        term: 'Katup Penyelamat',
        definition: 'Konsep Lewis A. Coser (safety-valve) tentang saluran khusus untuk melepas ketegangan sosial secara damai agar struktur masyarakat tidak hancur.',
      },
      {
        term: 'Mediasi',
        definition: 'Penyelesaian konflik dengan bantuan pihak ketiga netral yang membantu berunding tanpa memutuskan secara memaksa.',
      },
      {
        term: 'Arbitrasi',
        definition: 'Penyelesaian konflik melalui pihak ketiga (arbiter) yang berwenang memberi keputusan mengikat dan wajib diikuti kedua pihak.',
      },
      {
        term: 'Konsiliasi',
        definition: 'Usaha mempertemukan keinginan pihak-pihak yang berselisih melalui forum atau lembaga perundingan demi tercapainya kesepakatan bersama.',
      },
      {
        term: 'Kompromi',
        definition: 'Bentuk akomodasi ketika pihak-pihak yang bertikai saling mengurangi tuntutan masing-masing agar tercapai jalan tengah.',
      },
    ],
    quizQuestions: [
      {
        id: 'q1-konflik-xi',
        question: 'Dua kelompok nelayan berebut wilayah tangkap. Penyebab utamanya?',
        options: [
          'Perbedaan kepentingan',
          'Perbedaan usia',
          'Mobilitas vertikal',
        ],
        correctIndex: 0,
        explanation:
          'Perebutan wilayah tangkap ikan mencerminkan perbedaan kepentingan ekonomi atas sumber daya laut yang terbatas.',
      },
      {
        id: 'q2-konflik-xi',
        question: 'Pihak ketiga membantu berunding tanpa memutuskan. Ini disebut?',
        options: ['Arbitrasi', 'Mediasi', 'Koersi'],
        correctIndex: 1,
        explanation:
          'Dalam mediasi, mediator bersikap netral dan hanya memfasilitasi perundingan tanpa berwenang memaksakan putusan.',
      },
      {
        id: 'q3-konflik-xi',
        question: 'Pihak ketiga memberi keputusan yang harus diikuti. Ini disebut?',
        options: ['Toleransi', 'Mediasi', 'Arbitrasi'],
        correctIndex: 2,
        explanation:
          'Dalam arbitrasi, kedua pihak menyerahkan sengketa kepada arbiter yang keputusannya bersifat mengikat dan wajib dipatuhi.',
      },
      {
        id: 'q4-konflik-xi',
        question: 'Menurut Coser, konflik dengan kelompok luar dapat?',
        options: [
          'Memperkuat ikatan dalam kelompok',
          'Menghapus norma',
          'Meniadakan perbedaan',
        ],
        correctIndex: 0,
        explanation:
          'Lewis A. Coser menjelaskan bahwa konflik menghadapi pihak luar (out-group) sering kali mempererat solidaritas internal (in-group solidarity).',
      },
      {
        id: 'q5-konflik-xi',
        question: 'Manakah yang sudah termasuk kekerasan?',
        options: [
          'Debat di rapat',
          'Perbedaan pendapat',
          'Pemukulan saat berselisih',
        ],
        correctIndex: 2,
        explanation:
          'Debat dan perbedaan pendapat masih merupakan dinamika konflik yang wajar, sedangkan pemukulan fisik sudah masuk kategori kekerasan.',
      },
    ],
    assignmentPrompt:
      'Wawancarai satu orang di lingkunganmu tentang perselisihan yang pernah diselesaikan secara damai. Jelaskan penyebabnya, pihak penengahnya, dan bentuk resolusinya (mediasi/kompromi/konsiliasi). Jangan lupa samarkan nama asli informan!',
    authorId: 'demo-guru-01',
    updatedAtMs: 1732400000000,
  },

  // ============================================================================
  // MATERI SOSIOLOGI: KELAS 10, KELAS 12, & TKA
  // ============================================================================
  {
    id: 'sosiologi-kls10-interaksi-sosial',
    subject: 'Sosiologi',
    gradeLevel: 'Kelas 10',
    number: 2,
    title: 'Fungsi Sosiologi, Interaksi Sosial, & Pembentukan Identitas Diri',
    subtitle: 'Memahami fakta sosial Durkheim, tindakan sosial Max Weber, serta tahapan sosialisasi dan pembentukan kepribadian.',
    learningGoal:
      'Kamu mampu mengamati fakta sosial dan tipe tindakan sosial di lingkungan sekolah serta memahami tahapan pembentukan identitas diri.',
    meetingInfo: '2 Pertemuan + 1 Observasi Sekolah',
    phenomenonTitle: 'Mengapa Semua Siswa Kompak Memakai Seragam & Antre di Kantin?',
    phenomenonStory:
      'Setiap pagi sebelum bel berbunyi, ratusan siswa datang mengenakan seragam yang sama, menyapa guru di gerbang, dan mengantre di kantin. Meski tidak selalu ada guru yang mengawasi, sebagian besar siswa tetap mengikuti aturan tersebut.',
    phenomenonQuestion: 'Apa yang membuat aturan tak tertulis di sekolah bisa mengarahkan perilaku kamu dan teman-temanmu setiap hari?',
    discussionPrompt:
      'Menurut kamu, apakah aturan sosial di sekolah lebih banyak membatasi kebebasanmu atau justru membantumu berinteraksi? Jelaskan menggunakan konsep Fakta Sosial Durkheim atau Tindakan Sosial Weber.',
    observationPrompt:
      'Amati 3 interaksi sosial berbeda di lingkungan sekolah atau rumahmu, lalu kelompokkan menurut tipe Tindakan Sosial Max Weber. Samarkan nama orang yang kamu amati.',
    reflectionPrompt:
      'Peran sosial apa yang paling membentuk cara pandang dan identitas dirimu saat ini?',
    isLocked: false,
    contentMarkdown: `### 1. Sosiologi sebagai Ilmu Pengetahuan tentang Masyarakat
Sosiologi lahir untuk memahami perubahan tatanan masyarakat secara ilmiah. Émile Durkheim menegaskan bahwa objek kajian utama sosiologi adalah **Fakta Sosial**—yakni cara bertindak, berpikir, dan berperasaan yang berada di luar individu serta memiliki daya paksa (*coercive power*) untuk mengendalikan perilaku warga masyarakat, seperti hukum, adat istiadat, dan norma moral.

Sebaliknya, Max Weber meletakkan dasar pemahaman makna melalui konsep **Tindakan Sosial** (*social action*). Suatu tindakan manusia disebut tindakan sosial apabila dilakukan dengan mempertimbangkan perilaku orang lain dan memiliki makna subjektif bagi pelakunya.

### 2. Syarat Interaksi Sosial & Sosialisasi
**Interaksi Sosial** merupakan hubungan timbal balik yang dinamis antara individu maupun kelompok dengan dua syarat mutlak: kontak sosial dan komunikasi. Melalui **Sosialisasi**, konsep diri (*Self*) berkembang menurut George Herbert Mead dari tahap *Play Stage*, *Game Stage*, hingga **Generalized Other** saat kamu mampu memahami norma masyarakat luas secara utuh.`,
    youtubeUrl: 'https://www.youtube.com/watch?v=M7lc1UVf-VE',
    externalUrl: 'https://www.canva.com/design/DAGcSosiologiKls10/view',
    externalLabel: 'Slide Canva Sosiologi Kelas 10: Fakta Sosial & Tahap Sosialisasi G.H. Mead',
    glossary: [
      {
        term: 'Fakta Sosial',
        definition: 'Konsep Émile Durkheim mengenai struktur, norma, dan aturan kultural yang bersifat eksternal terhadap individu serta memiliki daya paksa.',
      },
      {
        term: 'Tindakan Sosial',
        definition: 'Konsep Max Weber mengenai tindakan individu yang memiliki makna subjektif dan memperhitungkan respons orang lain.',
      },
      {
        term: 'Interaksi Sosial',
        definition: 'Hubungan sosial dinamis antarindividu atau kelompok yang memenuhi syarat kontak sosial dan komunikasi.',
      },
      {
        term: 'Sosialisasi',
        definition: 'Proses belajar anggota masyarakat untuk mengenal dan menghayati nilai, norma, serta peran sosial.',
      },
      {
        term: 'Generalized Other',
        definition: 'Tahap pendewasaan diri menurut G.H. Mead ketika individu mampu memahami norma umum masyarakat luas.',
      },
    ],
    quizQuestions: [
      {
        id: 'q1-sos-10',
        question: 'Tata tertib sekolah yang mengatur seragam dan jam masuk berlaku bagi seluruh siswa serta memiliki sanksi bagi pelanggar. Dalam pandangan Émile Durkheim, hal ini disebut...',
        options: [
          'Fakta Sosial yang bersifat eksternal dan memaksa',
          'Tindakan Afektif spontan',
          'Imitasi pasif tanpa norma',
          'Mobilitas vertikal',
        ],
        correctIndex: 0,
        explanation: 'Fakta Sosial berada di luar individu dan memiliki daya paksa melalui norma maupun sanksi.',
      },
      {
        id: 'q2-sos-10',
        question: 'Seorang siswa memilih jurusan kuliah dengan mempertimbangkan minat, biaya, dan peluang kerja masa depan. Menurut Max Weber, ini termasuk...',
        options: [
          'Tindakan Tradisional',
          'Tindakan Afektif',
          'Tindakan Rasionalitas Instrumental',
          'Tindakan Impulsif',
        ],
        correctIndex: 2,
        explanation: 'Tindakan Rasionalitas Instrumental menimbang kesesuaian antara cara dan tujuan praktis yang hendak dicapai.',
      },
      {
        id: 'q3-sos-10',
        question: 'Ketika seorang remaja sudah memahami hak dan kewajibannya sebagai warga masyarakat luas di luar keluarga, ia mencapai tahap...',
        options: ['Preparatory Stage', 'Play Stage', 'Game Stage awal', 'Generalized Other'],
        correctIndex: 3,
        explanation: 'Generalized Other adalah tahap ketika individu menginternalisasi harapan dan norma masyarakat luas.',
      },
    ],
    assignmentPrompt:
      'Catat 4 contoh nyata Tindakan Sosial Max Weber yang kamu amati di sekitar sekolah atau rumahmu, lalu jelaskan maknanya secara ringkas.',
    authorId: 'demo-guru-01',
    updatedAtMs: 1732400000000,
  },
  {
    id: 'sosiologi-kls12-perubahan-sosial',
    subject: 'Sosiologi',
    gradeLevel: 'Kelas 12',
    number: 3,
    title: 'Perubahan Sosial, Modernisasi, Globalisasi, & Masyarakat Digital',
    subtitle: 'Transformasi struktur masyarakat di era algoritma, Cultural Lag, Anomie, dan ketahanan komunitas lokal (Glokalisasi).',
    learningGoal:
      'Kamu mampu menganalisis dampak modernisasi dan globalisasi digital serta merumuskan strategi glokalisasi untuk menjaga solidaritas lokal.',
    meetingInfo: '2 Pertemuan + 1 Observasi Digital',
    phenomenonTitle: 'Warung Tradisional vs Aplikasi Pesan Antar & Pembayaran QRIS',
    phenomenonStory:
      'Di banyak kota, pedagang kaki lima dan pasar tradisional mulai mengadopsi pembayaran digital, namun sebagian pedagang lansia kesulitan mengikuti perubahan aplikasi sementara kasus penipuan digital meningkat.',
    phenomenonQuestion: 'Mengapa kemajuan teknologi sering lebih cepat daripada kesiapan kebiasaan dan etika masyarakat kita?',
    discussionPrompt:
      'Apakah arus globalisasi digital lebih banyak menggerus budaya lokal atau justru membuka peluang pelestariannya? Gunakan konsep Cultural Lag atau Glokalisasi.',
    observationPrompt:
      'Amati satu bentuk Cultural Lag atau Glokalisasi pada UMKM/komunitas di daerahmu dan tuliskan hasil pengamatannya dengan menjaga privasi narasumber.',
    reflectionPrompt:
      'Kebiasaan digital apa yang ingin kamu ubah agar teknologi tetap memperkuat hubungan sosial nyata di sekitarmu?',
    isLocked: false,
    contentMarkdown: `### 1. Dinamika Perubahan Sosial & Cultural Lag
**Perubahan Sosial** mencakup transformasi pada lembaga kemasyarakatan yang memengaruhi sistem nilai, sikap, dan pola perilaku. William F. Ogburn merumuskan **Cultural Lag** (ketertinggalan budaya) untuk menjelaskan ketimpangan kecepatan antara kemajuan budaya material (teknologi gawai, AI, pembayaran digital) dengan kesiapan budaya non-material (etika publik, literasi, dan hukum).

### 2. Anomie dan Glokalisasi
Perubahan yang terlalu mendadak dapat memicu **Anomie** (kaburnya pegangan norma bersama). Namun, komunitas lokal yang adaptif dapat melakukan **Glokalisasi**—memadukan inovasi global dengan kearifan lokal untuk memperkuat **Solidaritas Organik**.`,
    youtubeUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    externalUrl: 'https://www.canva.com/design/DAGcSociology12/view',
    externalLabel: 'Slide Canva Sosiologi Kelas 12: Cultural Lag, Anomie & Glokalisasi',
    glossary: [
      {
        term: 'Perubahan Sosial',
        definition: 'Perubahan pada lembaga-lembaga kemasyarakatan yang memengaruhi sistem nilai, sikap, dan pola perilaku masyarakat.',
      },
      {
        term: 'Cultural Lag',
        definition: 'Konsep William F. Ogburn tentang ketimpangan kecepatan perubahan budaya material (teknologi) dibanding budaya non-material (nilai/hukum).',
      },
      {
        term: 'Anomie',
        definition: 'Kondisi kekaburan atau melemahnya pegangan norma moral akibat perubahan sosial atau krisis yang terlalu mendadak.',
      },
      {
        term: 'Glokalisasi',
        definition: 'Perpaduan kreatif antara inovasi/jaringan global dengan identitas dan kearifan budaya lokal.',
      },
    ],
    quizQuestions: [
      {
        id: 'q1-sos-12',
        question: 'Pesatnya penggunaan media sosial yang belum diimbangi literasi verifikasi berita sehingga hoaks mudah menyebar disebut...',
        options: [
          'Cultural Lag (Ketertinggalan Budaya)',
          'Solidaritas Mekanik',
          'Asimilasi Koersif',
          'Stratifikasi Tertutup',
        ],
        correctIndex: 0,
        explanation: 'Cultural Lag terjadi ketika teknologi berkembang lebih cepat daripada etika dan literasi penggunaannya.',
      },
      {
        id: 'q2-sos-12',
        question: 'Pengrajin tenun lokal memasarkan motif adat melalui platform digital internasional dengan standar ramah lingkungan. Strategi ini disebut...',
        options: ['Westernisasi', 'Glokalisasi', 'Alienasi', 'Segregasi'],
        correctIndex: 1,
        explanation: 'Glokalisasi memanfaatkan jejaring global untuk mengangkat produk dan identitas kearifan lokal.',
      },
      {
        id: 'q3-sos-12',
        question: 'Kohesi sosial masyarakat modern yang bertumpu pada spesialisasi pembagian kerja dan saling ketergantungan profesi disebut...',
        options: ['Solidaritas Mekanik', 'Solidaritas Organik', 'Primordialisme', 'Etnosentrisme'],
        correctIndex: 1,
        explanation: 'Menurut Durkheim, masyarakat modern dengan pembagian kerja kompleks diikat oleh Solidaritas Organik.',
      },
    ],
    assignmentPrompt:
      'Tuliskan analisis 2–3 paragraf tentang satu contoh Cultural Lag atau Glokalisasi di daerahmu, atau tautkan link poster Canva / Google Docs.',
    authorId: 'demo-guru-01',
    updatedAtMs: 1732400000000,
  },
  {
    id: 'sosiologi-tka-penalaran-hots',
    subject: 'Sosiologi',
    gradeLevel: 'TKA',
    number: 4,
    title: 'TKA Sosiologi (HOTS): Bedah Teori Klasik-Kontemporer & Metode Penelitian',
    subtitle: 'Persiapan intensif Tes Kemampuan Akademik (TKA / SNBT) Sosiologi: Dramaturgi, Strukturasi, Alienasi, & Fenomenologi.',
    learningGoal:
      'Kamu mampu menyelesaikan soal penalaran tingkat tinggi (HOTS) dengan menghubungkan kasus nyata pada teori Goffman, Giddens, Marx, dan metode penelitian sosial.',
    meetingInfo: 'Modul Intensif TKA / SNBT',
    phenomenonTitle: 'Panggung Depan Kurir & Pekerja Platform Digital di Era Rating',
    phenomenonStory:
      'Pekerja layanan digital selalu menampilkan senyum ramah dan bahasa baku saat bertemu pelanggan demi menjaga skor bintang lima di aplikasi, tetapi berbicara santai sambil mengeluhkan target saat beristirahat di pangkalan.',
    phenomenonQuestion: 'Bagaimana teori sosiologi mikro menjelaskan perbedaan perilaku manusia di dua ruang yang berbeda ini?',
    discussionPrompt:
      'Pilih satu fenomena sehari-hari di media sosial dan bedah dengan Dramaturgi Erving Goffman (Front Stage vs Back Stage).',
    observationPrompt:
      'Rancang satu pertanyaan penelitian kualitatif fenomenologis tentang pengalaman belajar atau kerja di sekitarmu (jaga kerahasiaan informan).',
    reflectionPrompt:
      'Strategi membaca kasus apa yang paling membantumu menjawab soal-soal penalaran HOTS TKA Sosiologi?',
    isLocked: false,
    contentMarkdown: `### 1. Teori Mikro-Interaksionis Kunci TKA
Erving Goffman merumuskan **Dramaturgi** yang membagi interaksi manusia menjadi *Front Stage* (panggung depan tempat kita mengelola kesan di hadapan audiens) dan *Back Stage* (panggung belakang tempat kita melepaskan tuntutan peran formal). Charles Horton Cooley menambahkan **Looking-Glass Self**—bagaimana konsep diri terbentuk dari bayangan kita tentang penilaian orang lain.

### 2. Strukturasi Giddens & Alienasi Marx
Anthony Giddens menawarkan teori **Strukturasi** (*duality of structure*): aturan sosial tidak sekadar mengekang, tetapi juga menjadi medium yang memungkinkan tindakan manusia. Sementara Karl Marx menyoroti **Alienasi** (keterasingan) pekerja dalam produksi kapitalistik modern.`,
    youtubeUrl: 'https://www.youtube.com/watch?v=M7lc1UVf-VE',
    externalUrl: 'https://docs.google.com/presentation/d/1TKASosiologiHOTS/edit',
    externalLabel: 'Google Slides TKA Sosiologi: Bank Soal HOTS & Matriks Tokoh',
    glossary: [
      {
        term: 'Dramaturgi',
        definition: 'Teori Erving Goffman yang menganalisis interaksi sosial seperti panggung teater dengan front stage dan back stage.',
      },
      {
        term: 'Looking-Glass Self',
        definition: 'Konsep Charles H. Cooley bahwa citra diri terbentuk melalui bayangan tentang bagaimana orang lain menilai kita.',
      },
      {
        term: 'Strukturasi',
        definition: 'Teori Anthony Giddens bahwa struktur sosial dan tindakan (agensi) manusia saling membentuk.',
      },
      {
        term: 'Alienasi',
        definition: 'Konsep Karl Marx tentang keterasingan pekerja dari hasil kerja, proses kerja, dan relasi sosialnya.',
      },
    ],
    quizQuestions: [
      {
        id: 'q1-sos-tka',
        question: '[TKA HOTS] Seorang kurir selalu tersenyum ramah saat menyerahkan paket demi menjaga rating aplikasi, namun mengeluhkan target saat istirahat bersama sesama kurir. Perilaku saat menyerahkan paket disebut Goffman sebagai...',
        options: [
          'Front Stage dengan strategi pengelolaan kesan',
          'Back Stage tanpa ekspektasi audiens',
          'Anomie Struktural',
          'Tindakan Tradisional',
        ],
        correctIndex: 0,
        explanation: 'Saat berhadapan dengan pelanggan (audiens), pekerja menjalankan peran pada Front Stage melalui impression management.',
      },
      {
        id: 'q2-sos-tka',
        question: '[TKA HOTS] Tata bahasa Indonesia baku membatasi cara bicara di forum ilmiah, tetapi sekaligus memungkinkan mahasiswa menyampaikan gagasan yang dipahami secara luas. Sifat struktur yang membatasi sekaligus memberdayakan ini disebut Giddens sebagai...',
        options: [
          'Dualitas Struktur dalam Teori Strukturasi',
          'Determinisme Ekonomi',
          'Hukum Tiga Tahap Comte',
          'Solidaritas Mekanik',
        ],
        correctIndex: 0,
        explanation: 'Dualitas struktur menegaskan bahwa aturan sosial menjadi batas sekaligus sarana tindakan agen.',
      },
      {
        id: 'q3-sos-tka',
        question: '[TKA HOTS] Untuk menggali pengalaman hidup dan makna subjektif pekerja lepas melalui wawancara mendalam, pendekatan penelitian yang paling tepat adalah...',
        options: [
          'Kualitatif Fenomenologis',
          'Eksperimen Laboratorium',
          'Sensus Kuantitatif',
          'Statistik Parametrik',
        ],
        correctIndex: 0,
        explanation: 'Pendekatan kualitatif fenomenologis berfokus memahami makna subjektif dari sudut pandang informan.',
      },
    ],
    assignmentPrompt:
      'Bandingkan bagaimana Dramaturgi Goffman dan Teori Alienasi Marx membaca fenomena kreator konten digital hari ini.',
    authorId: 'demo-guru-01',
    updatedAtMs: 1732400000000,
  },

  // ============================================================================
  // MATERI PKN: KELAS 10, KELAS 11, KELAS 12, & TKA
  // ============================================================================
  {
    id: 'pkn-kls10-pancasila-konstitusi',
    subject: 'PKN',
    gradeLevel: 'Kelas 10',
    number: 5,
    title: 'Pancasila Dasar Negara, Konstitusi UUD NRI 1945, & Kewarganegaraan',
    subtitle: 'Kedudukan Pancasila sebagai Staatsfundamentalnorm, hierarki peraturan perundang-undangan, serta asas Ius Sanguinis & Ius Soli.',
    learningGoal:
      'Kamu mampu menganalisis hierarki peraturan perundang-undangan berdasarkan UUD NRI 1945 dan menentukan status kewarganegaraan sesuai asas hukum.',
    meetingInfo: '2 Pertemuan + 1 Studi Aturan Lokal',
    phenomenonTitle: 'Mengapa Peraturan Daerah Tidak Boleh Bertentangan dengan Undang-Undang?',
    phenomenonStory:
      'Sebuah pemerintah daerah menerbitkan peraturan retribusi yang dinilai membebani warga kecil dan bertentangan dengan Undang-Undang di atasnya. Warga pun mempertanyakan ke mana mereka bisa mengajukan pengujian hukum.',
    phenomenonQuestion: 'Mengapa tata urutan peraturan perundang-undangan penting untuk melindungi hak kamu sebagai warga negara?',
    discussionPrompt:
      'Bagaimana cara kamu menerapkan nilai Bhinneka Tunggal Ika dalam menyikapi perbedaan pendapat di lingkungan sekolah?',
    observationPrompt:
      'Temukan satu contoh peraturan di sekolah atau daerahmu, lalu jelaskan nilai Pancasila yang menjadi dasarnya.',
    reflectionPrompt:
      'Hak dan kewajiban konstitusional apa yang paling sering kamu jumpai dalam kehidupan sehari-hari?',
    isLocked: false,
    contentMarkdown: `### 1. Pancasila sebagai Staatsfundamentalnorm & Hierarki Hukum
Pancasila berkedudukan sebagai **Staatsfundamentalnorm** (pokok kaidah fundamental negara). Berdasarkan Pasal 7 UU No. 12 Tahun 2011, **Hierarki Peraturan Perundang-undangan** tersusun dari: UUD NRI 1945 → Ketetapan MPR → UU / Perppu → PP → Perpres → Perda Provinsi → Perda Kabupaten/Kota. Peraturan yang lebih rendah tidak boleh bertentangan dengan peraturan yang lebih tinggi.

### 2. Asas Kewarganegaraan
Penentuan kewarganegaraan memadukan **Ius Sanguinis** (berdasarkan keturunan orang tua) dan **Ius Soli** (berdasarkan tempat kelahiran) agar mencegah status tanpa kewarganegaraan (*apatride*).`,
    youtubeUrl: 'https://www.youtube.com/watch?v=aqz-KE-bpKQ',
    externalUrl: 'https://www.canva.com/design/DAGcPKNKelas10/view',
    externalLabel: 'Slide Canva PKN Kelas 10: Hierarki Peraturan & Asas Kewarganegaraan',
    glossary: [
      {
        term: 'Staatsfundamentalnorm',
        definition: 'Pokok kaidah fundamental negara yang menjadi landasan tertinggi pembentukan konstitusi (Pembukaan UUD NRI 1945 & Pancasila).',
      },
      {
        term: 'Hierarki Peraturan Perundang-undangan',
        definition: 'Penjenjangan jenis peraturan perundang-undangan di mana peraturan lebih rendah tidak boleh bertentangan dengan peraturan lebih tinggi.',
      },
      {
        term: 'Ius Sanguinis',
        definition: 'Asas penentuan kewarganegaraan berdasarkan garis keturunan atau kewarganegaraan orang tua.',
      },
      {
        term: 'Ius Soli',
        definition: 'Asas penentuan kewarganegaraan berdasarkan negara tempat seseorang dilahirkan.',
      },
    ],
    quizQuestions: [
      {
        id: 'q1-pkn-10',
        question: 'Dalam Pasal 7 UU No. 12 Tahun 2011, Peraturan Pemerintah Pengganti Undang-Undang (Perppu) berkedudukan sejajar dengan...',
        options: ['Undang-Undang (UU)', 'Ketetapan MPR', 'Peraturan Pemerintah', 'Perda Provinsi'],
        correctIndex: 0,
        explanation: 'Urutan ketiga dalam hierarki peraturan perundang-undangan adalah Undang-Undang / Perppu.',
      },
      {
        id: 'q2-pkn-10',
        question: 'Anak yang lahir di negara berasas Ius Sanguinis dari orang tua warga negara berasas Ius Soli akan berstatus...',
        options: ['Apatride (Tanpa kewarganegaraan)', 'Bipatride', 'Warga negara otomatis', 'Multipatride'],
        correctIndex: 0,
        explanation: 'Kedua negara tidak mengakui kewarganegaraannya sehingga timbul status Apatride.',
      },
      {
        id: 'q3-pkn-10',
        question: 'Lembaga yudikatif yang berwenang menguji Peraturan Daerah (Perda) terhadap Undang-Undang adalah...',
        options: ['Mahkamah Agung (MA)', 'Mahkamah Konstitusi (MK)', 'Komisi Yudisial', 'DPD'],
        correctIndex: 0,
        explanation: 'Mahkamah Agung menguji peraturan perundang-undangan di bawah Undang-Undang terhadap Undang-Undang.',
      },
    ],
    assignmentPrompt:
      'Telaah satu peraturan di lingkungan sekolah atau daerahmu, lalu uraikan kesesuaiannya dengan nilai-nilai Pancasila.',
    authorId: 'demo-guru-01',
    updatedAtMs: 1732400000000,
  },
  {
    id: 'pkn-kls11-demokrasi-ham',
    subject: 'PKN',
    gradeLevel: 'Kelas 11',
    number: 6,
    title: 'Demokrasi Pancasila, Checks and Balances, HAM, & Politik Luar Negeri',
    subtitle: 'Mekanisme saling mengawasi antarlembaga negara, penegakan HAM (UU No. 26/2000), serta politik bebas aktif.',
    learningGoal:
      'Kamu mampu menjelaskan prinsip Checks and Balances pasca-amandemen UUD 1945, instrumen penegakan HAM, dan peran Indonesia dalam perdamaian dunia.',
    meetingInfo: '2 Pertemuan + 1 Analisis Kasus HAM',
    phenomenonTitle: 'Mengapa Kekuasaan Negara Tidak Boleh Terpusat di Satu Tangan?',
    phenomenonStory:
      'Dalam sistem demokrasi konstitusional, kebijakan publik dan rancangan undang-undang dibahas bersama oleh pemerintah dan wakil rakyat, serta dapat diuji oleh lembaga kehakiman bila melanggar hak warga.',
    phenomenonQuestion: 'Bagaimana mekanisme pengawasan antarlembaga menjaga agar hak warga negara tetap terlindungi?',
    discussionPrompt:
      'Mengapa keterlibatan warga muda dalam pengawasan kebijakan publik penting untuk menjaga kualitas Demokrasi Pancasila?',
    observationPrompt:
      'Cari satu contoh pelaksanaan demokrasi musyawarah di sekolah (OSIS/MPK) atau lingkungan RT, lalu analisis asas keterbukaannya.',
    reflectionPrompt:
      'Sikap demokratis dan penghormatan HAM apa yang bisa kamu praktikkan setiap hari bersama teman-temanmu?',
    isLocked: false,
    contentMarkdown: `### 1. Demokrasi Pancasila & Checks and Balances
Pasca-amandemen UUD NRI 1945, Indonesia menerapkan prinsip **Checks and Balances** antarlembaga negara yang sejajar dalam **Sistem Presidensial**. Presiden memberikan grasi/rehabilitasi dengan memperhatikan pertimbangan Mahkamah Agung, serta amnesti/abolisi dengan memperhatikan pertimbangan DPR.

### 2. Penegakan HAM & Politik Luar Negeri Bebas Aktif
**Hak Asasi Manusia** dijamin oleh konstitusi dan UU No. 39 Tahun 1999, sedangkan kejahatan genosida dan kejahatan terhadap kemanusiaan diadili melalui **Pengadilan HAM** (UU No. 26 Tahun 2000). Di kancah internasional, Indonesia menjalankan politik luar negeri **Bebas Aktif**.`,
    youtubeUrl: 'https://www.youtube.com/watch?v=M7lc1UVf-VE',
    externalUrl: 'https://drive.google.com/file/d/1PKNKelas11DemokrasiHAM/view',
    externalLabel: 'Modul PDF PKN Kelas 11: Checks and Balances & Instrumen HAM',
    glossary: [
      {
        term: 'Checks and Balances',
        definition: 'Prinsip saling mengawasi dan mengimbangi antarlembaga negara agar kekuasaan tidak sewenang-wenang.',
      },
      {
        term: 'Sistem Presidensial',
        definition: 'Sistem pemerintahan di mana Presiden adalah kepala negara sekaligus kepala pemerintahan yang dipilih langsung rakyat.',
      },
      {
        term: 'Pengadilan HAM',
        definition: 'Pengadilan khusus (UU No. 26/2000) yang mengadili pelanggaran HAM berat berupa genosida dan kejahatan terhadap kemanusiaan.',
      },
      {
        term: 'Bebas Aktif',
        definition: 'Politik luar negeri Indonesia yang tidak memihak pakta militer blok tertentu dan aktif menjaga perdamaian dunia.',
      },
    ],
    quizQuestions: [
      {
        id: 'q1-pkn-11',
        question: 'Bukti penerapan prinsip Checks and Balances menurut Pasal 14 UUD NRI 1945 adalah...',
        options: [
          'Presiden memperhatikan pertimbangan MA untuk grasi/rehabilitasi dan pertimbangan DPR untuk amnesti/abolisi',
          'Presiden dapat membubarkan DPR kapan saja',
          'MPR memilih langsung Presiden setiap lima tahun',
          'MK mengangkat menteri kabinet',
        ],
        correctIndex: 0,
        explanation: 'Pasal 14 ayat (1) dan (2) UUD 1945 mewajibkan pertimbangan MA dan DPR sebagai kontrol kekuasaan eksekutif.',
      },
      {
        id: 'q2-pkn-11',
        question: 'Dua jenis kejahatan yang termasuk Pelanggaran HAM Berat menurut UU No. 26 Tahun 2000 adalah...',
        options: [
          'Genosida dan Kejahatan terhadap Kemanusiaan',
          'Korupsi dan Pencucian Uang',
          'Pelanggaran Hak Cipta dan Pencemaran Nama Baik',
          'Penyelundupan dan Kejahatan Perbankan',
        ],
        correctIndex: 0,
        explanation: 'Pasal 7 UU No. 26 Tahun 2000 menetapkan genosida dan kejahatan terhadap kemanusiaan sebagai pelanggaran HAM berat.',
      },
      {
        id: 'q3-pkn-11',
        question: 'Perjanjian internasional yang berdampak luas dan mendasar bagi rakyat serta keuangan negara disahkan melalui...',
        options: [
          'Undang-Undang dengan persetujuan DPR',
          'Surat Edaran Menteri',
          'Perda Kabupaten',
          'Keputusan Duta Besar',
        ],
        correctIndex: 0,
        explanation: 'Sesuai Pasal 11 UUD 1945 dan UU No. 24/2000, pengesahan dilakukan dengan UU atas persetujuan DPR.',
      },
    ],
    assignmentPrompt:
      'Analisis satu kasus penegakan HAM atau peran diplomasi Indonesia di ASEAN/PBB dengan argumen konstitusional.',
    authorId: 'demo-guru-01',
    updatedAtMs: 1732400000000,
  },
  {
    id: 'pkn-kls12-hukum-iptek-nkri',
    subject: 'PKN',
    gradeLevel: 'Kelas 12',
    number: 7,
    title: 'Perlindungan & Penegakan Hukum, Etika IPTEK, & Otonomi Daerah NKRI',
    subtitle: 'Supremasi hukum (Rechtsstaat), persamaan di hadapan hukum, sikap selektif IPTEK, serta desentralisasi NKRI.',
    learningGoal:
      'Kamu mampu mengevaluasi prinsip negara hukum, membedakan urusan pusat vs daerah otonom, serta bersikap selektif menghadapi kemajuan IPTEK.',
    meetingInfo: '2 Pertemuan + 1 Studi Kasus Hukum',
    phenomenonTitle: 'Perlindungan Data Pribadi & Kesetaraan Hukum di Era Digital',
    phenomenonStory:
      'Kasus kebocoran data pribadi dan penipuan siber meningkat pesat. Warga mengharapkan aparat penegak hukum bertindak cepat dan setara tanpa memandang status sosial pelaku maupun korban.',
    phenomenonQuestion: 'Apa yang dibutuhkan agar supremasi hukum benar-benar dirasakan secara adil oleh semua warga negara?',
    discussionPrompt:
      'Bagaimana sikap selektif berlandaskan Pancasila membantumu memanfaatkan kecerdasan buatan (AI) secara bertanggung jawab?',
    observationPrompt:
      'Amati satu pelayanan publik di tingkat kelurahan atau kabupaten/kotamu yang merupakan wujud Otonomi Daerah, lalu catat manfaatnya bagi warga.',
    reflectionPrompt:
      'Tindakan sederhana apa yang bisa kamu lakukan hari ini untuk ikut membangun budaya sadar hukum?',
    isLocked: false,
    contentMarkdown: `### 1. Supremasi Hukum & Persamaan di Hadapan Hukum
Pasal 1 ayat (3) UUD NRI 1945 menegaskan Indonesia sebagai negara hukum. Prinsip **Supremasi Hukum** menjamin kesetaraan kedudukan setiap warga negara (*equality before the law*, Pasal 27 ayat 1 UUD 1945) dengan sinergi Kepolisian, Kejaksaan, Kehakiman, KPK, dan Advokat.

### 2. Etika IPTEK & Otonomi Daerah dalam NKRI
Pemanfaatan **IPTEK** harus menjunjung nilai agama dan persatuan bangsa. Dalam bingkai **NKRI**, **Desentralisasi** dan **Otonomi Daerah** memberi kewenangan daerah mengurus kepentingan lokal kecuali 6 urusan absolut Pemerintah Pusat (politik luar negeri, pertahanan, keamanan, yustisi, moneter & fiskal nasional, serta agama).`,
    youtubeUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    externalUrl: 'https://www.canva.com/design/DAGcPKNKelas12/view',
    externalLabel: 'Slide Canva PKN Kelas 12: Supremasi Hukum & Otonomi Daerah',
    glossary: [
      {
        term: 'Supremasi Hukum',
        definition: 'Penempatan hukum pada posisi tertinggi sehingga seluruh pejabat dan warga negara tunduk pada hukum yang adil.',
      },
      {
        term: 'Desentralisasi',
        definition: 'Penyerahan urusan pemerintahan oleh Pemerintah Pusat kepada daerah otonom dalam kerangka NKRI.',
      },
      {
        term: 'Otonomi Daerah',
        definition: 'Hak, wewenang, dan kewajiban daerah otonom mengatur dan mengurus kepentingan masyarakat setempat.',
      },
    ],
    quizQuestions: [
      {
        id: 'q1-pkn-12',
        question: 'Enam urusan pemerintahan absolut yang sepenuhnya menjadi kewenangan Pemerintah Pusat adalah...',
        options: [
          'Politik luar negeri, pertahanan, keamanan, yustisi, moneter & fiskal nasional, serta agama',
          'Pendidikan dasar, pariwisata, kebersihan, pasar, parkir, dan kesehatan',
          'Tata ruang kota, perhubungan darat, dan koperasi UMKM',
          'Pajak restoran dan retribusi daerah',
        ],
        correctIndex: 0,
        explanation: 'Keenam urusan tersebut bersifat strategis nasional sehingga tidak didesentralisasikan ke daerah.',
      },
      {
        id: 'q2-pkn-12',
        question: 'Prinsip Pasal 27 ayat (1) UUD NRI 1945 bahwa segala warga negara bersamaan kedudukannya di dalam hukum dan pemerintahan disebut...',
        options: ['Equality before the law', 'Presumption of guilt', 'Hak imunitas absolut', 'Ekstrateritorialitas'],
        correctIndex: 0,
        explanation: 'Equality before the law menjamin setiap warga negara diperlakukan setara di hadapan hukum.',
      },
      {
        id: 'q3-pkn-12',
        question: 'Lembaga penegak hukum yang mewakili negara melakukan penuntutan perkara pidana di pengadilan adalah...',
        options: ['Kejaksaan Republik Indonesia', 'Komisi Yudisial', 'Mahkamah Konstitusi', 'Ombudsman'],
        correctIndex: 0,
        explanation: 'Kejaksaan melaksanakan kekuasaan negara di bidang penuntutan perkara pidana.',
      },
    ],
    assignmentPrompt:
      'Kaji satu isu perlindungan data pribadi atau etika media sosial dari sudut pandang hak dan kewajiban warga negara menurut UUD NRI 1945.',
    authorId: 'demo-guru-01',
    updatedAtMs: 1732400000000,
  },
  {
    id: 'pkn-tka-penalaran-konstitusi',
    subject: 'PKN',
    gradeLevel: 'TKA',
    number: 8,
    title: 'TKA PKN (HOTS): Penalaran Konstitusional, Judicial Review MK vs MA, & ICJ',
    subtitle: 'Modul intensif TKA PKN: Uji materiil MK vs MA, mekanisme Impeachment Pasal 7B, serta hukum internasional ICJ vs ICC.',
    learningGoal:
      'Kamu mampu membedakan yurisdiksi konstitusional MK, MA, KY, serta peradilan internasional (ICJ vs ICC) pada soal kasus HOTS TKA PKN.',
    meetingInfo: 'Modul Intensif TKA PKN',
    phenomenonTitle: 'Uji Materiil Pasal Undang-Undang vs Peraturan Pemerintah',
    phenomenonStory:
      'Sekelompok masyarakat merasa hak konstitusionalnya dirugikan oleh satu pasal Undang-Undang dan satu pasal Peraturan Pemerintah turunannya. Mereka harus mengajukan gugatan ke dua lembaga peradilan yang berbeda.',
    phenomenonQuestion: 'Mengapa pengujian Undang-Undang dan pengujian Peraturan Pemerintah ditangani oleh dua mahkamah yang berbeda di Indonesia?',
    discussionPrompt:
      'Jelaskan mengapa putusan Mahkamah Konstitusi bersifat final dan mengikat (final and binding) pada tingkat pertama dan terakhir.',
    observationPrompt:
      'Cari satu contoh putusan uji materiil Mahkamah Konstitusi yang berdampak bagi masyarakat luas, lalu ringkas pokok pertimbangannya.',
    reflectionPrompt:
      'Bagian mana dari sistem ketatanegaraan UUD NRI 1945 yang kini jauh lebih kamu pahami?',
    isLocked: false,
    contentMarkdown: `### 1. Judicial Review: Mahkamah Konstitusi vs Mahkamah Agung
- **Mahkamah Konstitusi (Pasal 24C ayat 1)**: Menguji **Undang-Undang terhadap UUD NRI 1945**, memutus sengketa kewenangan lembaga negara yang diberikan oleh UUD, pembubaran partai politik, perselisihan hasil pemilu, serta wajib memutus pendapat DPR dalam proses **Impeachment** (Pasal 7B).
- **Mahkamah Agung (Pasal 24A ayat 1)**: Mengadili tingkat kasasi dan menguji **peraturan perundang-undangan di bawah Undang-Undang** (PP, Perpres, Perda) terhadap Undang-Undang.

### 2. Peradilan Internasional: ICJ vs ICC
**Mahkamah Internasional** (*ICJ* di Den Haag) memutus sengketa hukum antarnegara anggota PBB, sedangkan **Mahkamah Pidana Internasional** (*ICC*) mengadili individu pelaku kejahatan internasional paling serius.`,
    youtubeUrl: 'https://www.youtube.com/watch?v=aqz-KE-bpKQ',
    externalUrl: 'https://docs.google.com/presentation/d/1TKAPKNKonstitusiHOTS/edit',
    externalLabel: 'Google Slides TKA PKN: Matriks MK, MA, KY & Hukum Internasional',
    glossary: [
      {
        term: 'Judicial Review',
        definition: 'Hak uji materiil oleh lembaga yudikatif (MK untuk UU terhadap UUD; MA untuk peraturan di bawah UU terhadap UU).',
      },
      {
        term: 'Impeachment',
        definition: 'Proses pemberhentian Presiden/Wakil Presiden melalui usul DPR, putusan hukum MK, dan sidang paripurna MPR (Pasal 7B UUD 1945).',
      },
      {
        term: 'Mahkamah Internasional',
        definition: 'Organ hukum utama PBB (ICJ) di Den Haag untuk memutus sengketa hukum antarnegara.',
      },
      {
        term: 'Mahkamah Pidana Internasional',
        definition: 'Pengadilan pidana permanen (ICC) yang mengadili individu pelaku genosida, kejahatan kemanusiaan, dan kejahatan perang.',
      },
    ],
    quizQuestions: [
      {
        id: 'q1-pkn-tka',
        question: '[TKA HOTS] Warga ingin menguji satu pasal Undang-Undang dan satu pasal Peraturan Pemerintah sekaligus. Jalur hukum konstitusional yang tepat adalah...',
        options: [
          'Uji materiil UU ke Mahkamah Konstitusi (MK) dan uji materiil PP ke Mahkamah Agung (MA)',
          'Keduanya diajukan ke Mahkamah Konstitusi (MK)',
          'Keduanya diajukan ke Komisi Yudisial (KY)',
          'Meminta DPR membatalkan PP secara langsung',
        ],
        correctIndex: 0,
        explanation: 'MK menguji UU terhadap UUD (Pasal 24C), sedangkan MA menguji peraturan di bawah UU terhadap UU (Pasal 24A).',
      },
      {
        id: 'q2-pkn-tka',
        question: '[TKA HOTS] Menurut Pasal 7B UUD NRI 1945, sebelum MPR dapat bersidang memutus pemberhentian Presiden, pendapat DPR wajib diperiksa dan diputus secara hukum oleh...',
        options: ['Mahkamah Konstitusi (MK)', 'Mahkamah Agung (MA)', 'Komisi Yudisial (KY)', 'Badan Pemeriksa Keuangan (BPK)'],
        correctIndex: 0,
        explanation: 'Pasal 7B mewajibkan Mahkamah Konstitusi memutus secara hukum apakah pelanggaran benar terbukti sebelum diteruskan ke MPR.',
      },
      {
        id: 'q3-pkn-tka',
        question: '[TKA HOTS] Sengketa kedaulatan batas wilayah pulau antara dua negara anggota PBB diselesaikan melalui...',
        options: [
          'International Court of Justice (ICJ / Mahkamah Internasional)',
          'International Criminal Court (ICC)',
          'Dewan Perwalian PBB',
          'Amnesty International',
        ],
        correctIndex: 0,
        explanation: 'ICJ mengadili sengketa hukum antarnegara, sedangkan ICC mengadili pertanggungjawaban pidana individu.',
      },
    ],
    assignmentPrompt:
      'Buatlah tabel perbandingan kewenangan Mahkamah Agung (MA), Mahkamah Konstitusi (MK), dan Komisi Yudisial (KY) menurut Bab IX UUD NRI 1945.',
    authorId: 'demo-guru-01',
    updatedAtMs: 1732400000000,
  },
];

export const INITIAL_CASE_STUDIES: CaseStudyData[] = [
  {
    id: 'kasus-apakah-konflik-selalu-buruk',
    title: 'Apakah Konflik Selalu Buruk? Perselisihan Portal Jalan Gang & Ruang Publik',
    category: 'Modul Konflik Sosial Kelas XI · Forum Wajib (100 Kata + Tanggapi 2 Teman)',
    description:
      'Warga RT 03 menutup akses jalan tembus dengan portal demi keselamatan anak-anak yang bermain, sementara warga RT 05 dan pedagang keliling memprotes karena rute mereka ke pasar menjadi jauh. Apakah perselisihan ini selalu berdampak buruk, atau justru bisa mendorong lahirnya kesepakatan baru yang lebih adil? Tulis pendapatmu minimal 100 kata memakai satu teori (Marx, Coser, atau Dahrendorf), lalu tanggapi dua temanmu secara santun.',
    imageUrl: '/src/assets/images/case_urban_gentrification_1795503394256.jpg',
    newsUrl: 'https://scholar.google.co.id/scholar?q=konflik+sosial+lewis+coser+resolusi+damai',
    newsSource: 'Studi Kasus Lokal Ruang Amati — Sosiologi Kelas XI',
    authorId: 'demo-guru-01',
    responsesCount: 3,
    updatedAtMs: 1732400000000,
  },
  {
    id: 'kasus-algoritma-subkultur-remaja',
    title: 'Polarisasi Ruang Siber, Etika Demokrasi Digital, & Identitas Pemuda',
    category: 'Sosiologi Digital & Kewarganegaraan Digital (PKN)',
    description:
      'Algoritma rekomendasi video pendek membentuk gelembung ruang gema (echo chamber) di kalangan pelajar SMA. Remaja berlomba-lomba mengadopsi simbol status viral demi validasi angka likes sekaligus rentan terpapar polarisasi debat di kolom komentar.',
    imageUrl: '/src/assets/images/case_digital_subculture_1795503394064.jpg',
    newsUrl: 'https://scholar.google.co.id/scholar?q=interaksionisme+simbolik+media+sosial+remaja',
    newsSource: 'Observatorium Sosiologi Digital & PKN Indonesia',
    authorId: 'demo-guru-01',
    responsesCount: 2,
    updatedAtMs: 1732400000000,
  },
  {
    id: 'kasus-transisi-agraria-tol',
    title: 'Pembangunan Infrastruktur Jalan Tol, Keadilan Agraria, & Otonomi Desa',
    category: 'Perubahan Sosial & Kesejahteraan Konstitusional Pasal 33 UUD 1945',
    description:
      'Pembangunan jalan tol layang memangkas waktu tempuh logistik secara drastis, tetapi alih fungsi sawah mengubah mata pencaharian buruh tani. Sebagian pemuda beralih ke sektor UMKM rest area sementara petani lansia kesulitan beradaptasi.',
    imageUrl: '/src/assets/images/case_agrarian_change_1795503394584.jpg',
    newsUrl: 'https://scholar.google.co.id/scholar?q=perubahan+sosial+desa+agraris+infrastruktur',
    newsSource: 'Kajian Sosiologi Agraria & Pembangunan Wilayah',
    authorId: 'demo-guru-01',
    responsesCount: 1,
    updatedAtMs: 1732400000000,
  },
];

export const INITIAL_CASE_RESPONSES: Record<string, CaseResponseData[]> = {
  'kasus-apakah-konflik-selalu-buruk': [
    {
      id: 'resp-demo-1',
      caseId: 'kasus-apakah-konflik-selalu-buruk',
      authorId: 'demo-siswa-02',
      authorName: 'Bagas Pratama Wijaya',
      authorKelas: 'XI IPS 1',
      perspective: 'Fungsionalisme',
      analysisText:
        'Menurut saya, konflik tidak selalu buruk jika kita melihatnya melalui pandangan Lewis A. Coser. Dalam kasus penutupan portal jalan gang antara RT 03 dan RT 05, ketegangan yang muncul justru membuka mata pengurus RW bahwa selama ini belum ada aturan kecepatan motor yang aman di kawasan pemukiman. Konflik ini memiliki fungsi positif sebagai peringatan dini sekaligus mempererat solidaritas warga untuk mencari solusi bersama. Apabila tersedia katup penyelamat seperti musyawarah mediasi di balai warga, kedua RT bisa menyepakati kompromi berupa pemasangan polisi tidur dan jam buka portal, sehingga keamanan anak-anak terjaga tanpa memutus akses ekonomi pedagang keliling.',
      createdAtMs: 1732391000000,
      isBestResponse: true,
      replies: [
        {
          id: 'rep-1',
          authorId: 'demo-siswa-01',
          authorName: 'Alya Nabila Putri',
          authorKelas: 'XI IPS 1',
          replyText:
            'Setuju dengan analisis kamu, Bagas! Contoh pemasangan polisi tidur dan jam buka portal benar-benar menggambarkan kompromi yang menjaga keselamatan sekaligus akses warga.',
          createdAtMs: 1732392500000,
        },
      ],
    },
    {
      id: 'resp-demo-2',
      caseId: 'kasus-apakah-konflik-selalu-buruk',
      authorId: 'demo-siswa-03',
      authorName: 'Citra Maharani',
      authorKelas: 'XI IPS 2',
      perspective: 'Konflik',
      analysisText:
        'Jika dibedah menggunakan teori konflik Ralf Dahrendorf, perselisihan portal jalan ini terjadi karena ketimpangan wewenang dalam mengambil keputusan ruang publik. Pengurus RT 03 mengambil keputusan sepihak tanpa melibatkan warga RT 05 maupun para pedagang keliling yang terdampak langsung. Menurut saya, konflik di sini justru penting agar kelompok yang sebelumnya tidak diajak bicara dapat menyuarakan haknya. Selama perselisihan diselesaikan melalui konsiliasi atau mediasi dan tidak berubah menjadi kekerasan fisik, konflik tersebut mendorong tata kelola lingkungan yang lebih transparan dan adil bagi semua pengguna jalan.',
      createdAtMs: 1732394000000,
      isBestResponse: false,
      replies: [],
    },
    {
      id: 'resp-demo-3',
      caseId: 'kasus-apakah-konflik-selalu-buruk',
      authorId: 'demo-siswa-04',
      authorName: 'Dimas Aditya Saputra',
      authorKelas: 'XI IPS 2',
      perspective: 'Interaksionisme Simbolik',
      analysisText:
        'Dari sudut pandang Interaksionisme Simbolik, portal besi tersebut dimaknai secara berbeda oleh kedua pihak. Bagi warga RT 03, portal adalah simbol keamanan dan perlindungan bagi anak-anak mereka yang bermain di gang. Namun bagi warga RT 05 dan pedagang keliling, portal yang terkunci dimaknai sebagai simbol penolakan sosial dan pembatasan ruang gerak. Konflik dapat menjadi ruang belajar bersama asalkan kedua pihak mau duduk berdialog dalam mediasi untuk saling memahami makna dan kekhawatiran masing-masing, lalu merumuskan tanda peringatan kecepatan kendaraan yang disepakati bersama.',
      createdAtMs: 1732398000000,
      isBestResponse: false,
      replies: [],
    },
  ],
  'kasus-algoritma-subkultur-remaja': [
    {
      id: 'resp-demo-4',
      caseId: 'kasus-algoritma-subkultur-remaja',
      authorId: 'demo-siswa-01',
      authorName: 'Alya Nabila Putri',
      authorKelas: 'XI IPS 1',
      perspective: 'Interaksionisme Simbolik',
      analysisText:
        'Mengacu pada Dramaturgi Erving Goffman, akun media sosial remaja menjadi panggung depan (front stage) tempat mereka melakukan pengelolaan kesan. Angka likes dimaknai sebagai cermin diri (looking-glass self) yang memengaruhi rasa percaya diri mereka di sekolah.',
      createdAtMs: 1732395000000,
      isBestResponse: true,
      replies: [],
    },
    {
      id: 'resp-demo-5',
      caseId: 'kasus-algoritma-subkultur-remaja',
      authorId: 'demo-siswa-04',
      authorName: 'Dimas Aditya Saputra',
      authorKelas: 'XI IPS 2',
      perspective: 'Konflik',
      analysisText:
        'Dari perspektif Konflik Kritis, algoritma platform digital memanen perhatian pelajar sebagai komoditas iklan dan menciptakan kebutuhan konsumtif agar remaja terus mengejar tren viral.',
      createdAtMs: 1732397000000,
      isBestResponse: false,
      replies: [],
    },
  ],
  'kasus-transisi-agraria-tol': [
    {
      id: 'resp-demo-6',
      caseId: 'kasus-transisi-agraria-tol',
      authorId: 'demo-siswa-02',
      authorName: 'Bagas Pratama Wijaya',
      authorKelas: 'XI IPS 1',
      perspective: 'Fungsionalisme',
      analysisText:
        'Dalam perspektif Fungsionalisme, pembangunan tol memicu diferensiasi pekerjaan dari agraris ke jasa logistik. Koperasi desa perlu hadir sebagai jaring pengaman agar petani lansia tetap terhubung ke rantai pasok rest area.',
      createdAtMs: 1732399000000,
      isBestResponse: false,
      replies: [],
    },
  ],
};

export const INITIAL_RESEARCH_PROJECTS: ResearchProjectData[] = [
  {
    id: 'riset-alya-01',
    userId: 'demo-siswa-01',
    studentName: 'Alya Nabila Putri',
    studentKelas: 'XI IPS 1',
    title: 'Penyelesaian Damai Perselisihan Jadwal Penggunaan Lapangan Futsal Warga',
    researchQuestion:
      'Bagaimana pemuda dua RT menyelesaikan perselisihan jadwal pemakaian lapangan futsal secara damai melalui mediasi karang taruna?',
    method: 'Wawancara semi-terstruktur (15 menit) dan observasi jadwal lapangan',
    informantPlan:
      '1 pengurus karang taruna (disamarkan sebagai "Informan A") dengan persetujuan lisan & tertulis.',
    ethicsConsentChecked: true,
    ethicsAnonymizeChecked: true,
    ethicsNoHarmChecked: true,
    planStatus: 'Disetujui Guru',
    teacherFeedback:
      'Rencana wawancara sudah jelas dan etis! Pastikan nama RT dan nama asli informan tetap disamarkan saat menyusun catatan lapangan ya, Alya.',
    fieldNotes:
      'Catatan Lapangan (10 Des): Informan A menjelaskan bahwa awalnya kedua tim pemuda sering berselisih karena merasa lebih dulu memakai lapangan pada sore hari. Ketua karang taruna berperan sebagai mediator netral dan mengajak kedua pihak berunding hingga tercapai kompromi jadwal bergilir Senin-Rabu-Jumat dan Selasa-Kamis-Sabtu.',
    reportLinkUrl: 'https://docs.google.com/document/d/1AlyaLaporanKonflik/edit',
    reportSummary:
      'Perselisihan disebabkan perbedaan kepentingan atas fasilitas terbatas, dan berhasil diselesaikan tanpa kekerasan melalui mediasi dan kompromi jadwal.',
    reportSubmitted: true,
    updatedAtMs: 1732400000000,
  },
  {
    id: 'riset-citra-02',
    userId: 'demo-siswa-03',
    studentName: 'Citra Maharani',
    studentKelas: 'XI IPS 2',
    title: 'Mediasi Keluhan Pengelolaan Sampah antara Warga Gang dan Pedagang Kaki Lima',
    researchQuestion:
      'Faktor apa yang memicu ketegangan soal tempat sampah pasar sore dan bagaimana kesepakatan iuran kebersihan tercapai?',
    method: 'Wawancara santai 1 informan warga (disamarkan sebagai "Ibu S")',
    informantPlan:
      'Ibu S (pedagang makanan, usia 42 tahun) setelah mendapatkan izin wawancara.',
    ethicsConsentChecked: true,
    ethicsAnonymizeChecked: true,
    ethicsNoHarmChecked: true,
    planStatus: 'Menunggu Persetujuan',
    teacherFeedback: '',
    fieldNotes: '',
    reportLinkUrl: '',
    reportSummary: '',
    reportSubmitted: false,
    updatedAtMs: 1732398000000,
  },
];

export const INITIAL_DICTIONARY_EXAMPLES: DictionaryExampleData[] = [
  {
    id: 'ex-1',
    term: 'Mediasi',
    subject: 'Sosiologi',
    definition:
      'Penyelesaian konflik dengan bantuan pihak ketiga netral yang membantu berunding tanpa memutuskan secara memaksa.',
    authorId: 'demo-siswa-01',
    authorName: 'Alya Nabila Putri',
    authorKelas: 'XI IPS 1',
    localExample:
      'Saat dua kelompok ekstrakurikuler berebut ruang latihan aula sepulang sekolah, pembina OSIS membantu keduanya berdiskusi menyusun jadwal bergiliran tanpa memihak.',
    status: 'Disetujui Guru',
    createdAtMs: 1732391000000,
  },
  {
    id: 'ex-2',
    term: 'Kompromi',
    subject: 'Sosiologi',
    definition:
      'Bentuk akomodasi ketika pihak-pihak yang bertikai saling mengurangi tuntutan masing-masing agar tercapai jalan tengah.',
    authorId: 'demo-siswa-02',
    authorName: 'Bagas Pratama Wijaya',
    authorKelas: 'XI IPS 1',
    localExample:
      'Pengurus RT di rumahku dan pemilik kafe sepakat menurunkan volume musik live pukul 21.00 WIB agar usaha tetap berjalan sambil menjaga jam istirahat warga.',
    status: 'Disetujui Guru',
    createdAtMs: 1732394000000,
  },
  {
    id: 'ex-3',
    term: 'Checks and Balances',
    subject: 'PKN',
    definition:
      'Prinsip saling mengawasi dan mengimbangi antarlembaga negara agar kekuasaan tidak sewenang-wenang.',
    authorId: 'demo-siswa-03',
    authorName: 'Citra Maharani',
    authorKelas: 'XI IPS 2',
    localExample:
      'Di sekolah kami, program kerja OSIS dievaluasi oleh MPK (Majelis Perwakilan Kelas) agar anggaran kegiatan transparan dan sesuai kebutuhan seluruh siswa.',
    status: 'Menunggu Diperiksa',
    createdAtMs: 1732397000000,
  },
];

export const INITIAL_STUDENTS_PROGRESS: StudentProgressData[] = [
  {
    userId: 'demo-siswa-01',
    studentName: 'Alya Nabila Putri',
    studentKelas: 'XI IPS 1',
    completedChapterIds: [
      'sosiologi-kls11-konflik-sosial',
      'sosiologi-kls10-interaksi-sosial',
    ],
    moduleStepProgress: {
      'sosiologi-kls11-konflik-sosial': 5,
      'sosiologi-kls10-interaksi-sosial': 5,
      'pkn-kls11-demokrasi-ham': 2,
    },
    reflections: {
      'sosiologi-kls11-konflik-sosial':
        'Setelah mempelajari modul ini, aku belajar untuk tidak langsung emosi saat berbeda pendapat di kelompok belajar. Aku ingin mendengarkan kepentingan teman terlebih dahulu dan mencari jalan kompromi yang adil.',
    },
    communityActionLog:
      'Mengusulkan dan membuat papan jadwal pemakaian ruang latihan bersama OSIS agar tidak terjadi bentrok jadwal antarekstrakurikuler.',
    quizScores: {
      'sosiologi-kls11-konflik-sosial': 100,
      'sosiologi-kls10-interaksi-sosial': 100,
    },
    assignments: {
      'sosiologi-kls11-konflik-sosial': {
        linkUrl: 'https://docs.google.com/document/d/1AlyaLaporanKonflik/edit',
        essayText:
          'Hasil wawancara dengan Informan A (nama disamarkan) tentang penyelesaian damai sengketa jadwal lapangan futsal warga melalui mediasi karang taruna.',
        submittedAtStr: '10 Des 2026, 15:20',
        status: 'Dinilai',
        teacherScore: 92,
      },
    },
    rubricGrade: {
      observationScore: 92,
      forumScore: 88,
      quizScore: 100,
      reflectionScore: 90,
      teacherComment:
        'Catatan wawancaramu rapi, etika penyamaran nama dijaga dengan baik, dan analisis mediasi Coser sangat kuat. Pertahankan keaktifanmu menanggapi teman di forum ya, Alya!',
      updatedAtStr: '11 Des 2026',
    },
    averageQuizScore: 100,
    completedCount: 2,
    updatedAtMs: 1732400000000,
  },
  {
    userId: 'demo-siswa-02',
    studentName: 'Bagas Pratama Wijaya',
    studentKelas: 'XI IPS 1',
    completedChapterIds: [
      'sosiologi-kls11-konflik-sosial',
      'sosiologi-kls12-perubahan-sosial',
      'pkn-kls11-demokrasi-ham',
    ],
    moduleStepProgress: {
      'sosiologi-kls11-konflik-sosial': 5,
      'sosiologi-kls12-perubahan-sosial': 5,
      'pkn-kls11-demokrasi-ham': 5,
    },
    reflections: {
      'sosiologi-kls11-konflik-sosial':
        'Aku menyadari bahwa konflik bukan sesuatu yang harus dihindari dengan diam, melainkan perlu dikelola lewat dialog dan kompromi sebelum berkembang menjadi kekerasan.',
    },
    communityActionLog: '',
    quizScores: {
      'sosiologi-kls11-konflik-sosial': 100,
      'sosiologi-kls12-perubahan-sosial': 100,
      'pkn-kls11-demokrasi-ham': 100,
    },
    assignments: {
      'sosiologi-kls11-konflik-sosial': {
        linkUrl: 'https://www.canva.com/design/DAGcBagasKonflik/view',
        essayText:
          'Wawancara dengan Informan B mengenai penyelesaian damai batas pagar rumah melalui mediasi ketua RT.',
        submittedAtStr: '11 Des 2026, 10:15',
        status: 'Dinilai',
        teacherScore: 95,
      },
    },
    rubricGrade: {
      observationScore: 95,
      forumScore: 94,
      quizScore: 100,
      reflectionScore: 88,
      teacherComment:
        'Analisis teori Coser di forum sangat tajam dan menjadi tanggapan terbaik pekan ini. Tinggal lanjutkan usulan aksi nyata di kelas untuk meraih lencana Penggerak!',
      updatedAtStr: '11 Des 2026',
    },
    averageQuizScore: 100,
    completedCount: 3,
    updatedAtMs: 1732400000000,
  },
  {
    userId: 'demo-siswa-03',
    studentName: 'Citra Maharani',
    studentKelas: 'XI IPS 2',
    completedChapterIds: ['sosiologi-kls11-konflik-sosial'],
    moduleStepProgress: {
      'sosiologi-kls11-konflik-sosial': 4,
    },
    reflections: {},
    communityActionLog: '',
    quizScores: {
      'sosiologi-kls11-konflik-sosial': 80,
    },
    assignments: {},
    rubricGrade: {
      observationScore: 78,
      forumScore: 85,
      quizScore: 80,
      reflectionScore: 75,
      teacherComment:
        'Pendapatmu dengan teori Dahrendorf di forum sudah tepat. Segera lengkapi catatan lapangan setelah rencana risetmu disetujui ya, Citra.',
      updatedAtStr: '11 Des 2026',
    },
    averageQuizScore: 80,
    completedCount: 1,
    updatedAtMs: 1732400000000,
  },
  {
    userId: 'demo-siswa-04',
    studentName: 'Dimas Aditya Saputra',
    studentKelas: 'XI IPS 2',
    completedChapterIds: ['sosiologi-kls10-interaksi-sosial'],
    moduleStepProgress: {
      'sosiologi-kls11-konflik-sosial': 2,
    },
    reflections: {},
    communityActionLog: '',
    quizScores: {
      'sosiologi-kls10-interaksi-sosial': 100,
    },
    assignments: {},
    averageQuizScore: 100,
    completedCount: 1,
    updatedAtMs: 1732400000000,
  },
];

export function computeWeightedRubricTotal(rubric?: RubricGrade, fallbackQuiz = 0): number {
  if (!rubric) return Math.round(fallbackQuiz * 0.2);
  return Math.round(
    rubric.observationScore * 0.4 +
      rubric.forumScore * 0.25 +
      rubric.quizScore * 0.2 +
      rubric.reflectionScore * 0.15
  );
}
