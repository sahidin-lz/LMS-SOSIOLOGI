import {
  doc,
  getDoc,
  getDocs,
  collection,
  query,
  orderBy,
  limit,
  writeBatch,
  serverTimestamp,
  Timestamp,
} from 'firebase/firestore';
import { db, auth, OperationType, handleFirestoreError } from './firebase';
import { clampText, extractYouTubeId, parseSmartEmbed, sanitizeId } from './smartEmbed';
import {
  ChapterBundleData,
  ChapterSummaryItem,
  CaseStudyData,
  CaseResponseData,
  StudentProgressData,
  ResearchProjectData,
  DictionaryExampleData,
  WeeklyHighlightData,
  INITIAL_CHAPTERS,
  INITIAL_CASE_STUDIES,
  INITIAL_CASE_RESPONSES,
  INITIAL_STUDENTS_PROGRESS,
  INITIAL_RESEARCH_PROJECTS,
  INITIAL_DICTIONARY_EXAMPLES,
  INITIAL_WEEKLY_HIGHLIGHT,
} from '../data/initialSociologyData';

const STORAGE_KEYS = {
  CACHE_META: 'ruang_amati_cache_meta_v4',
  CHAPTERS: 'ruang_amati_chapters_v4',
  CASES: 'ruang_amati_cases_v4',
  RESPONSES: 'ruang_amati_responses_v4',
  PROGRESS: 'ruang_amati_progress_v4',
  RESEARCH: 'ruang_amati_research_v4',
  DICTIONARY: 'ruang_amati_dictionary_v4',
  HIGHLIGHT: 'ruang_amati_highlight_v4',
  QUOTA_STATS: 'ruang_amati_quota_stats_v4',
};

export interface QuotaStats {
  firestoreReads: number;
  firestoreWrites: number;
  cacheHits: number;
  estimatedNaiveReadsAvoided: number;
  lastSyncedAtStr: string;
}

export function getQuotaStats(): QuotaStats {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.QUOTA_STATS);
    if (raw) return JSON.parse(raw);
  } catch {
    // ignore storage errors
  }
  return {
    firestoreReads: 0,
    firestoreWrites: 0,
    cacheHits: 0,
    estimatedNaiveReadsAvoided: 0,
    lastSyncedAtStr: 'Cache Lokal Aktif',
  };
}

export function recordQuotaEvent(
  deltaReads: number,
  deltaWrites: number,
  deltaCacheHits: number,
  naiveAvoided = 0
): QuotaStats {
  const current = getQuotaStats();
  const updated: QuotaStats = {
    firestoreReads: current.firestoreReads + deltaReads,
    firestoreWrites: current.firestoreWrites + deltaWrites,
    cacheHits: current.cacheHits + deltaCacheHits,
    estimatedNaiveReadsAvoided: current.estimatedNaiveReadsAvoided + naiveAvoided,
    lastSyncedAtStr:
      deltaReads > 0 || deltaWrites > 0
        ? new Date().toLocaleTimeString('id-ID', {
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
          })
        : current.lastSyncedAtStr,
  };
  try {
    localStorage.setItem(STORAGE_KEYS.QUOTA_STATS, JSON.stringify(updated));
  } catch {
    // ignore
  }
  return updated;
}

export function buildChapterSummary(ch: ChapterBundleData): ChapterSummaryItem {
  const embed = parseSmartEmbed(ch.externalUrl);
  return {
    id: ch.id,
    subject: ch.subject || 'Sosiologi',
    gradeLevel: ch.gradeLevel || 'Kelas 11',
    number: ch.number,
    title: ch.title,
    subtitle: ch.subtitle,
    youtubeId: extractYouTubeId(ch.youtubeUrl) || '',
    externalType: embed.provider,
    quizCount: ch.quizQuestions.length,
    hasAssignment: Boolean(ch.assignmentPrompt && ch.assignmentPrompt.trim()),
  };
}

export async function loadLmsStore(forceFirestoreSync = false): Promise<{
  chapters: ChapterBundleData[];
  caseStudies: CaseStudyData[];
  responsesByCase: Record<string, CaseResponseData[]>;
  studentsProgress: StudentProgressData[];
  researchProjects: ResearchProjectData[];
  dictionaryExamples: DictionaryExampleData[];
  weeklyHighlight: WeeklyHighlightData;
  quota: QuotaStats;
}> {
  let chapters: ChapterBundleData[] = INITIAL_CHAPTERS;
  let caseStudies: CaseStudyData[] = INITIAL_CASE_STUDIES;
  let responsesByCase: Record<string, CaseResponseData[]> = INITIAL_CASE_RESPONSES;
  let studentsProgress: StudentProgressData[] = INITIAL_STUDENTS_PROGRESS;
  let researchProjects: ResearchProjectData[] = INITIAL_RESEARCH_PROJECTS;
  let dictionaryExamples: DictionaryExampleData[] = INITIAL_DICTIONARY_EXAMPLES;
  let weeklyHighlight: WeeklyHighlightData = INITIAL_WEEKLY_HIGHLIGHT;

  try {
    const cachedChapters = localStorage.getItem(STORAGE_KEYS.CHAPTERS);
    const cachedCases = localStorage.getItem(STORAGE_KEYS.CASES);
    const cachedResponses = localStorage.getItem(STORAGE_KEYS.RESPONSES);
    const cachedProgress = localStorage.getItem(STORAGE_KEYS.PROGRESS);
    const cachedResearch = localStorage.getItem(STORAGE_KEYS.RESEARCH);
    const cachedDict = localStorage.getItem(STORAGE_KEYS.DICTIONARY);
    const cachedHighlight = localStorage.getItem(STORAGE_KEYS.HIGHLIGHT);

    if (cachedChapters) chapters = JSON.parse(cachedChapters);
    else localStorage.setItem(STORAGE_KEYS.CHAPTERS, JSON.stringify(chapters));

    if (cachedCases) caseStudies = JSON.parse(cachedCases);
    else localStorage.setItem(STORAGE_KEYS.CASES, JSON.stringify(caseStudies));

    if (cachedResponses) responsesByCase = JSON.parse(cachedResponses);
    else localStorage.setItem(STORAGE_KEYS.RESPONSES, JSON.stringify(responsesByCase));

    if (cachedProgress) studentsProgress = JSON.parse(cachedProgress);
    else localStorage.setItem(STORAGE_KEYS.PROGRESS, JSON.stringify(studentsProgress));

    if (cachedResearch) researchProjects = JSON.parse(cachedResearch);
    else localStorage.setItem(STORAGE_KEYS.RESEARCH, JSON.stringify(researchProjects));

    if (cachedDict) dictionaryExamples = JSON.parse(cachedDict);
    else localStorage.setItem(STORAGE_KEYS.DICTIONARY, JSON.stringify(dictionaryExamples));

    if (cachedHighlight) weeklyHighlight = JSON.parse(cachedHighlight);
    else localStorage.setItem(STORAGE_KEYS.HIGHLIGHT, JSON.stringify(weeklyHighlight));

    if (!forceFirestoreSync && cachedChapters) {
      const quota = recordQuotaEvent(0, 0, 1, 18);
      return {
        chapters,
        caseStudies,
        responsesByCase,
        studentsProgress,
        researchProjects,
        dictionaryExamples,
        weeklyHighlight,
        quota,
      };
    }
  } catch {
    // fallback to defaults
  }

  if (auth.currentUser && forceFirestoreSync) {
    let readsCount = 0;
    try {
      const metaSnap = await getDoc(doc(db, 'metadata', 'curriculum'));
      readsCount += 1;

      if (metaSnap.exists()) {
        const chapSnap = await getDocs(
          query(collection(db, 'chapters'), orderBy('number', 'asc'), limit(20))
        );
        readsCount += Math.max(1, chapSnap.size);
        if (!chapSnap.empty) {
          chapters = chapSnap.docs.map((d) => {
            const data = d.data();
            const existingDefault = INITIAL_CHAPTERS.find((c) => c.id === data.id);
            return {
              ...existingDefault,
              id: data.id,
              subject: data.subject === 'PKN' ? 'PKN' : 'Sosiologi',
              gradeLevel:
                data.gradeLevel === 'Kelas 10' ||
                data.gradeLevel === 'Kelas 11' ||
                data.gradeLevel === 'Kelas 12' ||
                data.gradeLevel === 'TKA'
                  ? data.gradeLevel
                  : 'Kelas 11',
              number: data.number,
              title: data.title,
              subtitle: data.subtitle,
              contentMarkdown: data.contentMarkdown,
              youtubeUrl: data.youtubeUrl || '',
              externalUrl: data.externalUrl || '',
              externalLabel: data.externalLabel || '',
              glossary: Array.isArray(data.glossary) ? data.glossary : [],
              quizQuestions: Array.isArray(data.quizQuestions) ? data.quizQuestions : [],
              assignmentPrompt: data.assignmentPrompt || '',
              authorId: data.authorId || 'guru',
              updatedAtMs:
                data.updatedAt instanceof Timestamp ? data.updatedAt.toMillis() : Date.now(),
            };
          });
          localStorage.setItem(STORAGE_KEYS.CHAPTERS, JSON.stringify(chapters));
        }
      }

      const casesSnap = await getDocs(
        query(collection(db, 'caseStudies'), orderBy('responsesCount', 'desc'), limit(15))
      );
      readsCount += Math.max(1, casesSnap.size);
      if (!casesSnap.empty) {
        caseStudies = casesSnap.docs.map((d) => {
          const data = d.data();
          return {
            id: data.id,
            title: data.title,
            category: data.category,
            description: data.description,
            imageUrl: data.imageUrl || '',
            newsUrl: data.newsUrl || '',
            newsSource: data.newsSource || '',
            authorId: data.authorId || 'guru',
            responsesCount: Number(data.responsesCount || 0),
            updatedAtMs:
              data.updatedAt instanceof Timestamp ? data.updatedAt.toMillis() : Date.now(),
          };
        });
        localStorage.setItem(STORAGE_KEYS.CASES, JSON.stringify(caseStudies));
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, 'metadata/curriculum');
    }

    const quota = recordQuotaEvent(readsCount, 0, 0, 14);
    return {
      chapters,
      caseStudies,
      responsesByCase,
      studentsProgress,
      researchProjects,
      dictionaryExamples,
      weeklyHighlight,
      quota,
    };
  }

  const quota = recordQuotaEvent(0, 0, 1, 18);
  return {
    chapters,
    caseStudies,
    responsesByCase,
    studentsProgress,
    researchProjects,
    dictionaryExamples,
    weeklyHighlight,
    quota,
  };
}

export function persistChaptersLocal(updatedChapters: ChapterBundleData[]): QuotaStats {
  localStorage.setItem(STORAGE_KEYS.CHAPTERS, JSON.stringify(updatedChapters));
  return recordQuotaEvent(0, 0, 1, 4);
}

export async function saveChapterBundleBatch(
  newChapter: ChapterBundleData,
  allChapters: ChapterBundleData[]
): Promise<{ updatedChapters: ChapterBundleData[]; quota: QuotaStats }> {
  const sanitizedId = sanitizeId(
    newChapter.id ||
      `${newChapter.subject}-${newChapter.gradeLevel}-${newChapter.number}-${newChapter.title}`
  );
  const sanitizedChapter: ChapterBundleData = {
    ...newChapter,
    id: sanitizedId,
    subject: newChapter.subject === 'PKN' ? 'PKN' : 'Sosiologi',
    gradeLevel:
      newChapter.gradeLevel === 'Kelas 10' ||
      newChapter.gradeLevel === 'Kelas 11' ||
      newChapter.gradeLevel === 'Kelas 12' ||
      newChapter.gradeLevel === 'TKA'
        ? newChapter.gradeLevel
        : 'Kelas 11',
    number: Math.max(1, Math.min(50, Number(newChapter.number) || 1)),
    title: clampText(newChapter.title, 150, 'Modul Baru'),
    subtitle: clampText(newChapter.subtitle, 250, 'Ringkasan kompetensi modul'),
    contentMarkdown: clampText(newChapter.contentMarkdown, 15000, 'Materi pembelajaran.'),
    youtubeUrl: clampText(newChapter.youtubeUrl, 300, ''),
    externalUrl: clampText(newChapter.externalUrl, 500, ''),
    externalLabel: clampText(newChapter.externalLabel, 120, ''),
    glossary: newChapter.glossary.slice(0, 30).map((g) => ({
      term: clampText(g.term, 80, 'Istilah'),
      definition: clampText(g.definition, 500, 'Definisi konsep.'),
    })),
    quizQuestions: newChapter.quizQuestions.slice(0, 25).map((q, idx) => ({
      id: sanitizeId(q.id || `q-${idx + 1}`),
      question: clampText(q.question, 600, 'Pertanyaan cek paham?'),
      options: q.options.slice(0, 5).map((opt) => clampText(opt, 250, 'Pilihan')),
      correctIndex: Math.max(0, Math.min(4, Number(q.correctIndex) || 0)),
      explanation: clampText(q.explanation, 500, 'Penjelasan jawaban.'),
    })),
    assignmentPrompt: clampText(newChapter.assignmentPrompt, 2000, ''),
    authorId: auth.currentUser?.uid || newChapter.authorId || 'demo-guru-01',
    updatedAtMs: Date.now(),
  };

  const existsIndex = allChapters.findIndex((c) => c.id === sanitizedChapter.id);
  const updatedChapters =
    existsIndex >= 0
      ? allChapters.map((c, i) => (i === existsIndex ? sanitizedChapter : c))
      : [...allChapters, sanitizedChapter].sort((a, b) => a.number - b.number);

  localStorage.setItem(STORAGE_KEYS.CHAPTERS, JSON.stringify(updatedChapters));

  if (auth.currentUser && auth.currentUser.emailVerified) {
    try {
      const batch = writeBatch(db);
      const chapterRef = doc(db, 'chapters', sanitizedChapter.id);
      const metaRef = doc(db, 'metadata', 'curriculum');

      batch.set(chapterRef, {
        id: sanitizedChapter.id,
        subject: sanitizedChapter.subject,
        gradeLevel: sanitizedChapter.gradeLevel,
        number: sanitizedChapter.number,
        title: sanitizedChapter.title,
        subtitle: sanitizedChapter.subtitle,
        contentMarkdown: sanitizedChapter.contentMarkdown,
        youtubeUrl: sanitizedChapter.youtubeUrl,
        externalUrl: sanitizedChapter.externalUrl,
        externalLabel: sanitizedChapter.externalLabel,
        glossary: sanitizedChapter.glossary,
        quizQuestions: sanitizedChapter.quizQuestions,
        assignmentPrompt: sanitizedChapter.assignmentPrompt,
        authorId: auth.currentUser.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      const summaries = updatedChapters.slice(0, 20).map(buildChapterSummary);
      batch.set(metaRef, {
        title: 'Kurikulum Ruang Amati — Sosiologi & PKN',
        semester: 'Semester Ganjil & Genap 2026/2027',
        chapterIds: summaries.map((s) => s.id),
        chapterSummaries: summaries,
        version: Date.now(),
        updatedBy: auth.currentUser.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      await batch.commit();
      const quota = recordQuotaEvent(0, 2, 0, updatedChapters.length * 4);
      return { updatedChapters, quota };
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `chapters/${sanitizedChapter.id}`);
    }
  }

  const quota = recordQuotaEvent(0, 0, 1, updatedChapters.length * 3);
  return { updatedChapters, quota };
}

export async function saveCaseStudyBatch(
  newCase: Omit<CaseStudyData, 'id' | 'updatedAtMs' | 'responsesCount'>,
  allCases: CaseStudyData[]
): Promise<{ updatedCases: CaseStudyData[]; quota: QuotaStats }> {
  const caseId = sanitizeId(`kasus-${newCase.title.slice(0, 35)}-${Date.now().toString().slice(-4)}`);
  const createdCase: CaseStudyData = {
    id: caseId,
    title: clampText(newCase.title, 160, 'Studi Kasus Ruang Amati'),
    category: clampText(newCase.category, 80, 'Konflik & Perubahan Sosial'),
    description: clampText(newCase.description, 5000, 'Deskripsi fenomena sosial.'),
    imageUrl: clampText(
      newCase.imageUrl,
      500,
      '/src/assets/images/case_urban_gentrification_1795503394256.jpg'
    ),
    newsUrl: clampText(newCase.newsUrl, 500, ''),
    newsSource: clampText(newCase.newsSource, 120, 'Observasi Lapangan Ruang Amati'),
    authorId: auth.currentUser?.uid || newCase.authorId || 'demo-guru-01',
    responsesCount: 0,
    updatedAtMs: Date.now(),
  };

  const updatedCases = [createdCase, ...allCases];
  localStorage.setItem(STORAGE_KEYS.CASES, JSON.stringify(updatedCases));

  if (auth.currentUser && auth.currentUser.emailVerified) {
    try {
      const batch = writeBatch(db);
      const caseRef = doc(db, 'caseStudies', createdCase.id);
      batch.set(caseRef, {
        id: createdCase.id,
        title: createdCase.title,
        category: createdCase.category,
        description: createdCase.description,
        imageUrl: createdCase.imageUrl,
        newsUrl: createdCase.newsUrl,
        newsSource: createdCase.newsSource,
        authorId: auth.currentUser.uid,
        responsesCount: 0,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      await batch.commit();
      const quota = recordQuotaEvent(0, 1, 0, 5);
      return { updatedCases, quota };
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `caseStudies/${createdCase.id}`);
    }
  }

  const quota = recordQuotaEvent(0, 0, 1, 5);
  return { updatedCases, quota };
}

export async function submitCaseResponseBatch(
  caseId: string,
  responseInput: Omit<CaseResponseData, 'id' | 'caseId' | 'createdAtMs'>,
  allCases: CaseStudyData[],
  responsesByCase: Record<string, CaseResponseData[]>
): Promise<{
  updatedCases: CaseStudyData[];
  updatedResponsesByCase: Record<string, CaseResponseData[]>;
  quota: QuotaStats;
}> {
  const responseId = sanitizeId(`resp-${Date.now()}`);
  const newResponse: CaseResponseData = {
    id: responseId,
    caseId,
    authorId: auth.currentUser?.uid || responseInput.authorId || 'demo-siswa-01',
    authorName: clampText(responseInput.authorName, 100, 'Siswa Ruang Amati'),
    authorKelas: clampText(responseInput.authorKelas, 50, 'XI IPS 1'),
    perspective: responseInput.perspective,
    analysisText: clampText(responseInput.analysisText, 2500, 'Analisis sosiologis.'),
    createdAtMs: Date.now(),
    isBestResponse: false,
    replies: [],
  };

  const existingList = responsesByCase[caseId] || [];
  const updatedResponsesByCase = {
    ...responsesByCase,
    [caseId]: [newResponse, ...existingList],
  };

  const updatedCases = allCases.map((c) =>
    c.id === caseId ? { ...c, responsesCount: c.responsesCount + 1 } : c
  );

  localStorage.setItem(STORAGE_KEYS.RESPONSES, JSON.stringify(updatedResponsesByCase));
  localStorage.setItem(STORAGE_KEYS.CASES, JSON.stringify(updatedCases));

  if (auth.currentUser && auth.currentUser.emailVerified) {
    try {
      const batch = writeBatch(db);
      const respRef = doc(db, 'caseStudies', caseId, 'responses', responseId);
      batch.set(respRef, {
        id: newResponse.id,
        caseId: newResponse.caseId,
        authorId: auth.currentUser.uid,
        authorName: newResponse.authorName,
        authorKelas: newResponse.authorKelas,
        perspective: newResponse.perspective,
        analysisText: newResponse.analysisText,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      await batch.commit();
      const quota = recordQuotaEvent(0, 1, 0, 4);
      return { updatedCases, updatedResponsesByCase, quota };
    } catch (error) {
      handleFirestoreError(
        error,
        OperationType.CREATE,
        `caseStudies/${caseId}/responses/${responseId}`
      );
    }
  }

  const quota = recordQuotaEvent(0, 0, 1, 4);
  return { updatedCases, updatedResponsesByCase, quota };
}

export function persistCaseResponsesLocal(
  updatedResponsesByCase: Record<string, CaseResponseData[]>
): QuotaStats {
  localStorage.setItem(STORAGE_KEYS.RESPONSES, JSON.stringify(updatedResponsesByCase));
  return recordQuotaEvent(0, 0, 1, 3);
}

export function persistResearchProjectsLocal(
  projects: ResearchProjectData[]
): QuotaStats {
  localStorage.setItem(STORAGE_KEYS.RESEARCH, JSON.stringify(projects));
  return recordQuotaEvent(0, 0, 1, 4);
}

export function persistDictionaryExamplesLocal(
  examples: DictionaryExampleData[]
): QuotaStats {
  localStorage.setItem(STORAGE_KEYS.DICTIONARY, JSON.stringify(examples));
  return recordQuotaEvent(0, 0, 1, 3);
}

export function persistWeeklyHighlightLocal(
  highlight: WeeklyHighlightData
): QuotaStats {
  localStorage.setItem(STORAGE_KEYS.HIGHLIGHT, JSON.stringify(highlight));
  return recordQuotaEvent(0, 0, 1, 2);
}

export async function saveStudentProgressBatch(
  updatedStudent: StudentProgressData,
  allProgress: StudentProgressData[]
): Promise<{ updatedProgressList: StudentProgressData[]; quota: QuotaStats }> {
  const scores = Object.values(updatedStudent.quizScores);
  const avgScore =
    scores.length > 0
      ? Math.round(scores.reduce((acc, val) => acc + val, 0) / scores.length)
      : 0;

  const normalized: StudentProgressData = {
    ...updatedStudent,
    userId: sanitizeId(updatedStudent.userId),
    studentName: clampText(updatedStudent.studentName, 100, 'Siswa Ruang Amati'),
    studentKelas: clampText(updatedStudent.studentKelas, 50, 'XI IPS 1'),
    completedChapterIds: Array.from(new Set(updatedStudent.completedChapterIds)).slice(0, 20),
    averageQuizScore: Math.max(0, Math.min(100, avgScore)),
    completedCount: Math.min(20, Array.from(new Set(updatedStudent.completedChapterIds)).length),
    updatedAtMs: Date.now(),
  };

  const idx = allProgress.findIndex((p) => p.userId === normalized.userId);
  const updatedProgressList =
    idx >= 0
      ? allProgress.map((p, i) => (i === idx ? normalized : p))
      : [normalized, ...allProgress];

  localStorage.setItem(STORAGE_KEYS.PROGRESS, JSON.stringify(updatedProgressList));

  if (
    auth.currentUser &&
    auth.currentUser.emailVerified &&
    auth.currentUser.uid === normalized.userId
  ) {
    try {
      const batch = writeBatch(db);
      const progRef = doc(db, 'studentProgress', normalized.userId);
      batch.set(progRef, {
        userId: normalized.userId,
        studentName: normalized.studentName,
        studentKelas: normalized.studentKelas,
        completedChapterIds: normalized.completedChapterIds,
        quizScores: normalized.quizScores,
        assignments: normalized.assignments,
        averageQuizScore: normalized.averageQuizScore,
        completedCount: normalized.completedCount,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      await batch.commit();
      const quota = recordQuotaEvent(0, 1, 0, 6);
      return { updatedProgressList, quota };
    } catch (error) {
      handleFirestoreError(
        error,
        OperationType.WRITE,
        `studentProgress/${normalized.userId}`
      );
    }
  }

  const quota = recordQuotaEvent(0, 0, 1, 6);
  return { updatedProgressList, quota };
}
