import React, { useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  Award,
  BookMarked,
  BookOpen,
  CalendarClock,
  CheckCircle2,
  Compass,
  Database,
  Edit3,
  Eye,
  FlaskConical,
  Home,
  Lock,
  LogOut,
  Megaphone,
  Menu,
  MessageSquareText,
  Plus,
  RefreshCw,
  Save,
  Trash2,
  Unlock,
  Users,
  X,
} from 'lucide-react';
import { signOut } from 'firebase/auth';
import { auth } from './lib/firebase';
import {
  AssignmentSubmission,
  CaseResponseData,
  CaseStudyData,
  ChapterBundleData,
  DictionaryExampleData,
  GRADE_LEVEL_LIST,
  GradeLevelType,
  INITIAL_CASE_RESPONSES,
  INITIAL_CASE_STUDIES,
  INITIAL_CHAPTERS,
  INITIAL_DICTIONARY_EXAMPLES,
  INITIAL_RESEARCH_PROJECTS,
  INITIAL_STUDENTS_PROGRESS,
  INITIAL_WEEKLY_HIGHLIGHT,
  PeerReply,
  ResearchProjectData,
  RubricGrade,
  SUBJECT_LIST,
  StudentProgressData,
  SubjectType,
  WeeklyHighlightData,
} from './data/initialSociologyData';
import {
  QuotaStats,
  getQuotaStats,
  loadLmsStore,
  persistCaseResponsesLocal,
  persistChaptersLocal,
  persistDictionaryExamplesLocal,
  persistResearchProjectsLocal,
  persistWeeklyHighlightLocal,
  saveCaseStudyBatch,
  saveChapterBundleBatch,
  saveStudentProgressBatch,
  submitCaseResponseBatch,
} from './lib/lmsRepository';
import {
  ActiveLmsUser,
  UnifiedLoginView,
} from './components/UnifiedLoginView';
import { InteractiveMaterialReader } from './components/InteractiveMaterialReader';
import { ResearchLabView } from './components/ResearchLabView';
import { CaseStudyBoard } from './components/CaseStudyBoard';
import { DictionaryView } from './components/DictionaryView';
import { GradesAndProgressView } from './components/GradesAndProgressView';
import { ArchitectureBlueprintView } from './components/ArchitectureBlueprintView';
import { TeacherChapterEditorModal } from './components/TeacherChapterEditorModal';

type ActiveTab =
  | 'beranda'
  | 'materi'
  | 'lab-riset'
  | 'forum-kasus'
  | 'kamus'
  | 'nilai'
  | 'arsitektur';

const USER_SESSION_KEY = 'ruang_amati_active_user_v4';

export default function App() {
  const [currentUser, setCurrentUser] = useState<ActiveLmsUser | null>(() => {
    try {
      const saved = localStorage.getItem(USER_SESSION_KEY);
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore storage errors
    }
    return null;
  });

  const [activeTab, setActiveTab] = useState<ActiveTab>('beranda');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Core LMS state (cached locally + synced via Spark-plan writeBatch)
  const [chapters, setChapters] = useState<ChapterBundleData[]>(INITIAL_CHAPTERS);
  const [selectedSubject, setSelectedSubject] = useState<SubjectType>('Sosiologi');
  const [selectedGradeLevel, setSelectedGradeLevel] =
    useState<GradeLevelType>('Kelas 11');
  const [selectedChapterId, setSelectedChapterId] = useState<string>(
    'sosiologi-kls11-konflik-sosial'
  );
  const [caseStudies, setCaseStudies] =
    useState<CaseStudyData[]>(INITIAL_CASE_STUDIES);
  const [responsesByCase, setResponsesByCase] = useState<
    Record<string, CaseResponseData[]>
  >(INITIAL_CASE_RESPONSES);
  const [studentsProgress, setStudentsProgress] = useState<
    StudentProgressData[]
  >(INITIAL_STUDENTS_PROGRESS);
  const [researchProjects, setResearchProjects] = useState<
    ResearchProjectData[]
  >(INITIAL_RESEARCH_PROJECTS);
  const [dictionaryExamples, setDictionaryExamples] = useState<
    DictionaryExampleData[]
  >(INITIAL_DICTIONARY_EXAMPLES);
  const [weeklyHighlight, setWeeklyHighlight] = useState<WeeklyHighlightData>(
    INITIAL_WEEKLY_HIGHLIGHT
  );
  const [quota, setQuota] = useState<QuotaStats>(getQuotaStats());

  // Teacher Modals & Inline Editors
  const [editorModalOpen, setEditorModalOpen] = useState(false);
  const [editingChapter, setEditingChapter] =
    useState<ChapterBundleData | null>(null);
  const [isEditingHighlight, setIsEditingHighlight] = useState(false);
  const [highlightDraft, setHighlightDraft] = useState<WeeklyHighlightData>(
    INITIAL_WEEKLY_HIGHLIGHT
  );
  const [newClassName, setNewClassName] = useState('');

  // Load cached data once on mount (zero onSnapshot)
  useEffect(() => {
    let mounted = true;
    loadLmsStore(false).then((store) => {
      if (!mounted) return;
      setChapters(store.chapters);
      setCaseStudies(store.caseStudies);
      setResponsesByCase(store.responsesByCase);
      setStudentsProgress(store.studentsProgress);
      setResearchProjects(store.researchProjects);
      setDictionaryExamples(store.dictionaryExamples);
      setWeeklyHighlight(store.weeklyHighlight);
      setHighlightDraft(store.weeklyHighlight);
      setQuota(store.quota);
      if (store.chapters.length > 0) {
        const featured =
          store.chapters.find((c) => c.id === 'sosiologi-kls11-konflik-sosial') ||
          store.chapters[0];
        setSelectedSubject(featured.subject);
        setSelectedGradeLevel(featured.gradeLevel);
        setSelectedChapterId(featured.id);
      }
    });
    return () => {
      mounted = false;
    };
  }, []);

  // Ensure logged-in student always has a progress entry
  const getActiveStudentProgress = (): StudentProgressData => {
    if (!currentUser) return studentsProgress[0];
    const existing = studentsProgress.find((p) => p.userId === currentUser.uid);
    if (existing) return existing;
    return {
      userId: currentUser.uid,
      studentName: currentUser.displayName,
      studentKelas: currentUser.kelas,
      completedChapterIds: [],
      moduleStepProgress: {},
      reflections: {},
      communityActionLog: '',
      quizScores: {},
      assignments: {},
      averageQuizScore: 0,
      completedCount: 0,
      updatedAtMs: Date.now(),
    };
  };

  // Filtered chapters for active Subject + GradeLevel
  const filteredChapters = chapters.filter(
    (c) => c.subject === selectedSubject && c.gradeLevel === selectedGradeLevel
  );

  const activeChapter =
    chapters.find((c) => c.id === selectedChapterId) ||
    filteredChapters[0] ||
    chapters[0];

  const handleSelectSubjectAndGrade = (
    subj: SubjectType,
    lvl: GradeLevelType,
    goToModuleTab = true
  ) => {
    setSelectedSubject(subj);
    setSelectedGradeLevel(lvl);
    const matching = chapters.filter(
      (c) => c.subject === subj && c.gradeLevel === lvl
    );
    if (matching.length > 0) {
      setSelectedChapterId(matching[0].id);
    }
    if (goToModuleTab) {
      setActiveTab('materi');
      setMobileMenuOpen(false);
    }
  };

  const handleOpenChapterDirectly = (chapterId: string) => {
    const found = chapters.find((c) => c.id === chapterId);
    if (!found) return;
    if (found.isLocked && currentUser?.role === 'siswa') return;
    setSelectedSubject(found.subject);
    setSelectedGradeLevel(found.gradeLevel);
    setSelectedChapterId(found.id);
    setActiveTab('materi');
    setMobileMenuOpen(false);
  };

  const handleLoginSuccess = (user: ActiveLmsUser) => {
    setCurrentUser(user);
    setActiveTab('beranda');
    try {
      localStorage.setItem(USER_SESSION_KEY, JSON.stringify(user));
    } catch {
      // ignore
    }
  };

  const handleLogout = async () => {
    try {
      if (auth.currentUser) await signOut(auth);
    } catch {
      // ignore
    }
    localStorage.removeItem(USER_SESSION_KEY);
    setCurrentUser(null);
  };

  const handleSwitchDemoRole = () => {
    if (!currentUser) return;
    if (currentUser.role === 'guru') {
      handleLoginSuccess({
        uid: 'demo-siswa-01',
        email: 'alya.nabila@siswa.sch.id',
        displayName: 'Alya Nabila Putri',
        kelas: 'XI IPS 1',
        role: 'siswa',
        isDemo: true,
      });
    } else {
      handleLoginSuccess({
        uid: 'demo-guru-01',
        email: 'guru.sosiologi@sekolah.sch.id',
        displayName: 'Ibu Ratna Sari, M.Sos.',
        kelas: 'Pengampu Sosiologi & PKN',
        role: 'guru',
        isDemo: true,
      });
    }
  };

  // ============================================================================
  // HANDLERS: MODUL 6 LANGKAH, LAB RISET, FORUM KASUS, KAMUS, NILAI RUBRIK, BERANDA
  // ============================================================================
  const handleForceSync = async () => {
    const store = await loadLmsStore(true);
    setChapters(store.chapters);
    setCaseStudies(store.caseStudies);
    setResponsesByCase(store.responsesByCase);
    setStudentsProgress(store.studentsProgress);
    setResearchProjects(store.researchProjects);
    setDictionaryExamples(store.dictionaryExamples);
    setWeeklyHighlight(store.weeklyHighlight);
    setQuota(store.quota);
  };

  const handleSaveChapterBundle = async (bundle: ChapterBundleData) => {
    const res = await saveChapterBundleBatch(bundle, chapters);
    setChapters(res.updatedChapters);
    setQuota(res.quota);
    setSelectedSubject(bundle.subject);
    setSelectedGradeLevel(bundle.gradeLevel);
    setSelectedChapterId(bundle.id);
  };

  const handleToggleLockChapter = (chapterId: string) => {
    const updated = chapters.map((ch) =>
      ch.id === chapterId ? { ...ch, isLocked: !ch.isLocked } : ch
    );
    setChapters(updated);
    setQuota(persistChaptersLocal(updated));
  };

  const handleReorderChapter = (chapterId: string, direction: 'up' | 'down') => {
    const idx = chapters.findIndex((c) => c.id === chapterId);
    if (idx < 0) return;
    const targetIdx = direction === 'up' ? idx - 1 : idx + 1;
    if (targetIdx < 0 || targetIdx >= chapters.length) return;
    const copy = [...chapters];
    const [moved] = copy.splice(idx, 1);
    copy.splice(targetIdx, 0, moved);
    setChapters(copy);
    setQuota(persistChaptersLocal(copy));
  };

  const handleStepChange = async (chapterId: string, stepIndex: number) => {
    const current = getActiveStudentProgress();
    const prevStep = current.moduleStepProgress?.[chapterId] ?? 0;
    const updated: StudentProgressData = {
      ...current,
      moduleStepProgress: {
        ...(current.moduleStepProgress || {}),
        [chapterId]: Math.max(prevStep, stepIndex),
      },
    };
    const res = await saveStudentProgressBatch(updated, studentsProgress);
    setStudentsProgress(res.updatedProgressList);
    setQuota(res.quota);
  };

  const handleMarkChapterCompleted = async (chapterId: string) => {
    const current = getActiveStudentProgress();
    const updated: StudentProgressData = {
      ...current,
      completedChapterIds: Array.from(
        new Set([...current.completedChapterIds, chapterId])
      ),
      moduleStepProgress: {
        ...(current.moduleStepProgress || {}),
        [chapterId]: 5,
      },
    };
    const res = await saveStudentProgressBatch(updated, studentsProgress);
    setStudentsProgress(res.updatedProgressList);
    setQuota(res.quota);
  };

  const handleSaveQuizScore = async (chapterId: string, score: number) => {
    const current = getActiveStudentProgress();
    const updated: StudentProgressData = {
      ...current,
      quizScores: { ...current.quizScores, [chapterId]: score },
      rubricGrade: current.rubricGrade
        ? { ...current.rubricGrade, quizScore: score }
        : {
            observationScore: 0,
            forumScore: 0,
            quizScore: score,
            reflectionScore: 0,
            teacherComment:
              'Nilai kuis cek paham sudah tercatat. Lanjutkan observasi & refleksimu!',
            updatedAtStr: 'Otomatis',
          },
    };
    const res = await saveStudentProgressBatch(updated, studentsProgress);
    setStudentsProgress(res.updatedProgressList);
    setQuota(res.quota);
  };

  const handleSaveAssignment = async (
    chapterId: string,
    submission: AssignmentSubmission
  ) => {
    const current = getActiveStudentProgress();
    const updated: StudentProgressData = {
      ...current,
      assignments: { ...current.assignments, [chapterId]: submission },
    };
    const res = await saveStudentProgressBatch(updated, studentsProgress);
    setStudentsProgress(res.updatedProgressList);
    setQuota(res.quota);
  };

  const handleSaveReflection = async (
    chapterId: string,
    reflectionText: string
  ) => {
    const current = getActiveStudentProgress();
    const updated: StudentProgressData = {
      ...current,
      reflections: {
        ...(current.reflections || {}),
        [chapterId]: reflectionText,
      },
    };
    const res = await saveStudentProgressBatch(updated, studentsProgress);
    setStudentsProgress(res.updatedProgressList);
    setQuota(res.quota);
  };

  // Lab Riset Handlers
  const handleSaveStudentResearch = (project: ResearchProjectData) => {
    const exists = researchProjects.some((p) => p.id === project.id);
    const updated = exists
      ? researchProjects.map((p) => (p.id === project.id ? project : p))
      : [project, ...researchProjects];
    setResearchProjects(updated);
    setQuota(persistResearchProjectsLocal(updated));
  };

  const handleTeacherReviewResearch = (
    projectId: string,
    status: 'Disetujui Guru' | 'Perlu Revisi',
    feedback: string
  ) => {
    const updated = researchProjects.map((p) =>
      p.id === projectId
        ? { ...p, planStatus: status, teacherFeedback: feedback, updatedAtMs: Date.now() }
        : p
    );
    setResearchProjects(updated);
    setQuota(persistResearchProjectsLocal(updated));
  };

  // Forum Kasus Handlers
  const handleAddCaseStudy = async (
    newCase: Omit<CaseStudyData, 'id' | 'updatedAtMs' | 'responsesCount'>
  ) => {
    const res = await saveCaseStudyBatch(newCase, caseStudies);
    setCaseStudies(res.updatedCases);
    setQuota(res.quota);
  };

  const handleSubmitCaseResponse = async (
    caseId: string,
    input: Omit<CaseResponseData, 'id' | 'caseId' | 'createdAtMs'>
  ) => {
    const res = await submitCaseResponseBatch(
      caseId,
      input,
      caseStudies,
      responsesByCase
    );
    setCaseStudies(res.updatedCases);
    setResponsesByCase(res.updatedResponsesByCase);
    setQuota(res.quota);
  };

  const handleAddPeerReply = (
    caseId: string,
    responseId: string,
    reply: Omit<PeerReply, 'id' | 'createdAtMs'>
  ) => {
    const list = responsesByCase[caseId] || [];
    const newReply: PeerReply = {
      ...reply,
      id: `rep-${Date.now()}`,
      createdAtMs: Date.now(),
    };
    const updatedMap = {
      ...responsesByCase,
      [caseId]: list.map((r) =>
        r.id === responseId
          ? { ...r, replies: [...(r.replies || []), newReply] }
          : r
      ),
    };
    setResponsesByCase(updatedMap);
    setQuota(persistCaseResponsesLocal(updatedMap));
  };

  const handleToggleBestResponse = (caseId: string, responseId: string) => {
    const list = responsesByCase[caseId] || [];
    const updatedMap = {
      ...responsesByCase,
      [caseId]: list.map((r) =>
        r.id === responseId ? { ...r, isBestResponse: !r.isBestResponse } : r
      ),
    };
    setResponsesByCase(updatedMap);
    setQuota(persistCaseResponsesLocal(updatedMap));
  };

  const handleDeleteResponse = (caseId: string, responseId: string) => {
    const list = responsesByCase[caseId] || [];
    const updatedMap = {
      ...responsesByCase,
      [caseId]: list.filter((r) => r.id !== responseId),
    };
    setResponsesByCase(updatedMap);
    setQuota(persistCaseResponsesLocal(updatedMap));
  };

  // Kamus Handlers
  const handleAddDictionaryExample = (ex: DictionaryExampleData) => {
    const updated = [ex, ...dictionaryExamples];
    setDictionaryExamples(updated);
    setQuota(persistDictionaryExamplesLocal(updated));
  };

  const handleApproveDictionaryExample = (exampleId: string) => {
    const updated = dictionaryExamples.map((e) =>
      e.id === exampleId ? { ...e, status: 'Disetujui Guru' as const } : e
    );
    setDictionaryExamples(updated);
    setQuota(persistDictionaryExamplesLocal(updated));
  };

  const handleDeleteDictionaryExample = (exampleId: string) => {
    const updated = dictionaryExamples.filter((e) => e.id !== exampleId);
    setDictionaryExamples(updated);
    setQuota(persistDictionaryExamplesLocal(updated));
  };

  // Nilai & Portofolio Handlers
  const handleSaveRubricGrade = async (
    studentUserId: string,
    rubric: RubricGrade
  ) => {
    const target = studentsProgress.find((s) => s.userId === studentUserId);
    if (!target) return;
    const updated: StudentProgressData = {
      ...target,
      rubricGrade: rubric,
    };
    const res = await saveStudentProgressBatch(updated, studentsProgress);
    setStudentsProgress(res.updatedProgressList);
    setQuota(res.quota);
  };

  const handleSaveCommunityAction = async (
    studentUserId: string,
    actionLog: string
  ) => {
    const target =
      studentsProgress.find((s) => s.userId === studentUserId) ||
      getActiveStudentProgress();
    const updated: StudentProgressData = {
      ...target,
      communityActionLog: actionLog,
    };
    const res = await saveStudentProgressBatch(updated, studentsProgress);
    setStudentsProgress(res.updatedProgressList);
    setQuota(res.quota);
  };

  // Beranda Teacher Handlers (Fenomena, Pengumuman, Daftar Kelas)
  const handleSaveWeeklyHighlight = (e: React.FormEvent) => {
    e.preventDefault();
    setWeeklyHighlight(highlightDraft);
    setQuota(persistWeeklyHighlightLocal(highlightDraft));
    setIsEditingHighlight(false);
  };

  const handleAddClass = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newClassName.trim();
    if (!trimmed || weeklyHighlight.classList.includes(trimmed)) return;
    const updated = {
      ...weeklyHighlight,
      classList: [...weeklyHighlight.classList, trimmed],
    };
    setWeeklyHighlight(updated);
    setHighlightDraft(updated);
    setQuota(persistWeeklyHighlightLocal(updated));
    setNewClassName('');
  };

  const handleRemoveClass = (cls: string) => {
    const updated = {
      ...weeklyHighlight,
      classList: weeklyHighlight.classList.filter((c) => c !== cls),
    };
    setWeeklyHighlight(updated);
    setHighlightDraft(updated);
    setQuota(persistWeeklyHighlightLocal(updated));
  };

  // Show Login View if unauthenticated
  if (!currentUser) {
    return <UnifiedLoginView onLoginSuccess={handleLoginSuccess} />;
  }

  const activeProgress = getActiveStudentProgress();

  // Pick recommended "Lanjutkan belajar" module for student
  const continueChapter =
    chapters.find(
      (c) =>
        !c.isLocked &&
        !activeProgress.completedChapterIds.includes(c.id) &&
        (activeProgress.moduleStepProgress?.[c.id] ?? 0) > 0
    ) ||
    chapters.find((c) => c.id === 'sosiologi-kls11-konflik-sosial') ||
    chapters[0];

  const continueStepIdx =
    activeProgress.moduleStepProgress?.[continueChapter?.id || ''] ?? 0;
  const continueProgressPct = activeProgress.completedChapterIds.includes(
    continueChapter?.id || ''
  )
    ? 100
    : Math.round(((continueStepIdx + 1) / 6) * 100);

  const navItems: { id: ActiveTab; label: string; shortLabel: string; icon: React.ElementType }[] = [
    { id: 'beranda', label: 'Beranda', shortLabel: 'Beranda', icon: Home },
    { id: 'materi', label: 'Modul Belajar', shortLabel: 'Modul', icon: BookOpen },
    { id: 'lab-riset', label: 'Lab Riset', shortLabel: 'Riset', icon: FlaskConical },
    { id: 'forum-kasus', label: 'Forum Kasus', shortLabel: 'Forum', icon: MessageSquareText },
    { id: 'kamus', label: 'Kamus Istilah', shortLabel: 'Kamus', icon: BookMarked },
    { id: 'nilai', label: 'Nilai & Portofolio', shortLabel: 'Nilai', icon: Award },
  ];

  return (
    <div className="min-h-screen bg-[#FAF8F3] text-[#172230] flex flex-col lg:flex-row pb-20 lg:pb-0">
      {/* Desktop Sidebar (#1F4E79 Deep Blue) */}
      <aside className="hidden lg:flex lg:flex-col lg:w-72 lg:shrink-0 bg-[#1F4E79] text-white border-r border-[#163A5B] sticky top-0 h-screen">
        {/* Brand */}
        <div className="p-6 border-b border-white/15">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center shrink-0">
              <Compass className="w-6 h-6 text-[#E8871E]" />
            </div>
            <div>
              <div className="text-xl font-extrabold tracking-tight leading-none text-white">
                Ruang Amati
              </div>
              <div className="text-xs text-white/80 mt-1">
                Amati masyarakat, pahami, bergerak
              </div>
            </div>
          </div>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 p-4 space-y-1.5 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-base font-bold transition-colors text-left ${
                  active
                    ? 'bg-[#E8871E] text-[#172230]'
                    : 'text-white/90 hover:bg-white/10'
                }`}
              >
                <Icon className="w-5 h-5 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}

          {/* Quick Curriculum Menu inside Sidebar: Sosiologi & PKN (10, 11, 12, TKA) */}
          <div className="pt-5 mt-4 border-t border-white/15 space-y-4">
            {SUBJECT_LIST.map((subj) => (
              <div key={subj} className="space-y-1.5 px-1">
                <div className="text-xs font-bold uppercase tracking-wider text-[#F8C483]">
                  Materi {subj}
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  {GRADE_LEVEL_LIST.map((lvl) => {
                    const isCurrent =
                      activeTab === 'materi' &&
                      selectedSubject === subj &&
                      selectedGradeLevel === lvl;
                    return (
                      <button
                        key={`${subj}-${lvl}`}
                        type="button"
                        onClick={() =>
                          handleSelectSubjectAndGrade(subj, lvl, true)
                        }
                        className={`px-2.5 py-1.5 text-sm font-semibold rounded-lg text-left transition-colors ${
                          isCurrent
                            ? 'bg-white text-[#1F4E79] font-bold'
                            : 'bg-white/10 text-white/90 hover:bg-white/20'
                        }`}
                      >
                        {lvl}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          <div className="pt-4 mt-4 border-t border-white/15">
            <button
              type="button"
              onClick={() => setActiveTab('arsitektur')}
              className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-semibold transition-colors text-left ${
                activeTab === 'arsitektur'
                  ? 'bg-white text-[#1F4E79] font-bold'
                  : 'text-white/75 hover:bg-white/10'
              }`}
            >
              <Database className="w-4 h-4 shrink-0" />
              <span>Arsitektur Hemat Kuota</span>
            </button>
          </div>
        </nav>

        {/* User Profile & Role Switcher */}
        <div className="p-4 border-t border-white/15 bg-[#194064] space-y-3">
          <div>
            <div className="text-xs font-bold text-[#F8C483]">
              {currentUser.role === 'guru' ? 'PERAN GURU' : 'PERAN SISWA'}
            </div>
            <div className="text-sm font-bold text-white truncate">
              {currentUser.displayName}
            </div>
            <div className="text-xs text-white/75 truncate">
              {currentUser.kelas}
            </div>
          </div>

          <div className="flex items-center gap-2">
            {currentUser.isDemo && (
              <button
                type="button"
                onClick={handleSwitchDemoRole}
                className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-bold text-[#172230] bg-[#E8871E] hover:bg-[#D47714] rounded-lg transition-colors"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                {currentUser.role === 'guru' ? 'Uji Siswa' : 'Uji Guru'}
              </button>
            )}
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-bold text-white bg-white/10 hover:bg-white/20 rounded-lg transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              Keluar
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile Top Header */}
      <header className="lg:hidden sticky top-0 z-30 bg-[#1F4E79] text-white px-4 py-3.5 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <Compass className="w-6 h-6 text-[#E8871E]" />
          <div>
            <div className="text-base font-extrabold leading-none">
              Ruang Amati
            </div>
            <div className="text-xs text-white/80">
              {currentUser.role === 'guru' ? 'Panel Guru' : currentUser.kelas}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {currentUser.isDemo && (
            <button
              type="button"
              onClick={handleSwitchDemoRole}
              className="px-3 py-1.5 text-xs font-bold text-[#172230] bg-[#E8871E] rounded-lg"
            >
              {currentUser.role === 'guru' ? 'Mode Siswa' : 'Mode Guru'}
            </button>
          )}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="p-2 rounded-lg bg-white/10"
            aria-label="Buka menu materi"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </header>

      {/* Mobile Drawer for Subject/Grade Menu & Logout */}
      {mobileMenuOpen && (
        <div className="lg:hidden fixed inset-x-0 top-[60px] bottom-16 z-40 bg-[#1F4E79] text-white p-5 overflow-y-auto space-y-5">
          <div className="pb-3 border-b border-white/15">
            <div className="text-sm font-bold text-[#F8C483]">
              {currentUser.displayName}
            </div>
            <div className="text-xs text-white/80">{currentUser.kelas}</div>
          </div>

          {SUBJECT_LIST.map((subj) => (
            <div key={subj} className="space-y-2">
              <div className="text-sm font-bold text-[#F8C483]">
                Materi {subj}
              </div>
              <div className="grid grid-cols-2 gap-2">
                {GRADE_LEVEL_LIST.map((lvl) => (
                  <button
                    key={`${subj}-${lvl}`}
                    type="button"
                    onClick={() => handleSelectSubjectAndGrade(subj, lvl, true)}
                    className="px-3 py-2.5 text-sm font-bold rounded-xl bg-white/10 text-white text-left"
                  >
                    {subj} · {lvl}
                  </button>
                ))}
              </div>
            </div>
          ))}

          <div className="pt-3 border-t border-white/15 flex flex-col gap-2">
            <button
              type="button"
              onClick={() => {
                setActiveTab('arsitektur');
                setMobileMenuOpen(false);
              }}
              className="w-full px-4 py-3 text-sm font-bold text-white bg-white/10 rounded-xl text-left"
            >
              Arsitektur Hemat Kuota Firebase
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="w-full px-4 py-3 text-sm font-bold text-[#172230] bg-[#E8871E] rounded-xl text-center"
            >
              Keluar dari Akun
            </button>
          </div>
        </div>
      )}

      {/* Main Content Workspace */}
      <main className="flex-1 min-w-0 px-4 sm:px-6 lg:px-8 py-6 max-w-6xl w-full mx-auto">
        {/* ================================================================ */}
        {/* TAB 1: BERANDA (SISWA & GURU)                                    */}
        {/* ================================================================ */}
        {activeTab === 'beranda' && (
          <div className="space-y-6">
            {/* Greeting Banner */}
            <div className="bg-[#1F4E79] text-white rounded-2xl p-6 sm:p-8 flex flex-wrap items-center justify-between gap-6">
              <div className="max-w-2xl space-y-2">
                <div className="text-sm font-semibold text-[#F8C483]">
                  Ruang Amati · Amati masyarakat, pahami, bergerak
                </div>
                <h1 className="text-2xl sm:text-3xl font-extrabold leading-tight">
                  {currentUser.role === 'guru'
                    ? `Selamat datang, ${currentUser.displayName}`
                    : `Halo, ${currentUser.displayName.split(' ')[0]}! Siap mengamati hari ini?`}
                </h1>
                <p className="text-base text-white/90 leading-relaxed">
                  {currentUser.role === 'guru'
                    ? 'Kelola fenomena pekan ini, daftar kelas, urutan modul Sosiologi & PKN, persetujuan Lab Riset, serta penilaian rubrik siswa.'
                    : 'Lanjutkan langkah belajar modulmu, cek tenggat minggu ini, dan eksplorasi materi Sosiologi & PKN kelas 10, 11, 12, serta TKA.'}
                </p>
              </div>

              {currentUser.role === 'guru' ? (
                <button
                  type="button"
                  onClick={() => {
                    setEditingChapter(null);
                    setEditorModalOpen(true);
                  }}
                  className="inline-flex items-center gap-2 px-5 py-3 text-base font-bold text-[#172230] bg-[#E8871E] hover:bg-[#D47714] rounded-xl transition-colors whitespace-nowrap shrink-0"
                >
                  <Plus className="w-5 h-5" />
                  Buat Modul Baru
                </button>
              ) : (
                continueChapter && (
                  <button
                    type="button"
                    onClick={() => handleOpenChapterDirectly(continueChapter.id)}
                    className="inline-flex items-center gap-2 px-5 py-3 text-base font-bold text-[#172230] bg-[#E8871E] hover:bg-[#D47714] rounded-xl transition-colors whitespace-nowrap shrink-0"
                  >
                    Lanjutkan Belajar
                    <ArrowRight className="w-5 h-5" />
                  </button>
                )
              )}
            </div>

            {/* STUDENT: Lanjutkan Belajar + Tugas Minggu Ini */}
            {currentUser.role === 'siswa' && continueChapter && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Kartu Lanjutkan Belajar */}
                <div className="lg:col-span-7 bg-white border border-[#1F4E79]/15 rounded-2xl p-6 flex flex-col justify-between space-y-5">
                  <div className="space-y-3">
                    <div className="text-sm font-bold text-[#1F4E79]">
                      Lanjutkan Belajar · {continueChapter.subject} {continueChapter.gradeLevel}
                    </div>
                    <h2 className="text-2xl font-bold text-[#172230] leading-snug">
                      {continueChapter.title}
                    </h2>
                    <p className="text-base text-[#3D4C5C] leading-relaxed">
                      {continueChapter.subtitle}
                    </p>
                  </div>

                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-sm font-bold">
                      <span className="text-[#4A5B6C]">
                        Progres 6 Langkah Modul
                      </span>
                      <span className="font-mono text-[#1F4E79]">
                        {continueProgressPct}%
                      </span>
                    </div>
                    <div className="w-full h-3 rounded-full bg-[#FAF8F3] border border-[#1F4E79]/15 overflow-hidden">
                      <div
                        className="h-full bg-[#E8871E] rounded-full transition-all"
                        style={{ width: `${continueProgressPct}%` }}
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => handleOpenChapterDirectly(continueChapter.id)}
                      className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 text-base font-bold text-[#172230] bg-[#E8871E] hover:bg-[#D47714] rounded-xl transition-colors"
                    >
                      Buka Langkah Berikutnya
                      <ArrowRight className="w-5 h-5" />
                    </button>
                  </div>
                </div>

                {/* Tugas Minggu Ini dengan Tenggat */}
                <div className="lg:col-span-5 bg-white border border-[#1F4E79]/15 rounded-2xl p-6 space-y-4">
                  <div className="flex items-center gap-2 text-lg font-bold text-[#172230]">
                    <CalendarClock className="w-5 h-5 text-[#E8871E]" />
                    <span>Tugas Minggu Ini</span>
                  </div>

                  <div className="space-y-3">
                    {weeklyHighlight.weeklyTasks.map((task) => (
                      <button
                        key={task.id}
                        type="button"
                        onClick={() => {
                          if (task.chapterId) {
                            handleOpenChapterDirectly(task.chapterId);
                          } else {
                            setActiveTab(task.targetTab);
                          }
                        }}
                        className="w-full text-left p-4 rounded-xl bg-[#FAF8F3] hover:bg-[#F0ECE1] border border-[#1F4E79]/15 transition-colors space-y-1"
                      >
                        <div className="text-base font-bold text-[#172230] leading-snug">
                          {task.title}
                        </div>
                        <div className="text-sm font-semibold text-[#9A5106]">
                          Tenggat: {task.dueDate}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Fenomena Pekan Ini & Pengumuman Guru (With Teacher Edit Toggle) */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-7 bg-white border border-[#1F4E79]/15 rounded-2xl p-6 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-sm font-bold text-[#1F4E79]">
                    <Eye className="w-5 h-5 text-[#E8871E]" />
                    <span>Fenomena Pekan Ini</span>
                  </div>
                  {currentUser.role === 'guru' && (
                    <button
                      type="button"
                      onClick={() => {
                        setHighlightDraft(weeklyHighlight);
                        setIsEditingHighlight((prev) => !prev);
                      }}
                      className="inline-flex items-center gap-1.5 text-sm font-bold text-[#1F4E79] hover:underline"
                    >
                      <Edit3 className="w-4 h-4" />
                      {isEditingHighlight ? 'Tutup Editor' : 'Ganti Fenomena & Pengumuman'}
                    </button>
                  )}
                </div>
                <h2 className="text-xl font-bold text-[#172230]">
                  {weeklyHighlight.phenomenonTitle}
                </h2>
                <p className="text-base text-[#3D4C5C] leading-relaxed">
                  {weeklyHighlight.phenomenonSummary}
                </p>
                <div className="p-4 rounded-xl bg-[#FFF8EE] border border-[#E8871E]/50 text-base font-semibold text-[#172230]">
                  Pertanyaan pemantik: {weeklyHighlight.phenomenonQuestion}
                </div>
              </div>

              <div className="lg:col-span-5 bg-white border border-[#1F4E79]/15 rounded-2xl p-6 space-y-3">
                <div className="flex items-center gap-2 text-sm font-bold text-[#1F4E79]">
                  <Megaphone className="w-5 h-5 text-[#E8871E]" />
                  <span>Pengumuman Guru</span>
                </div>
                <h3 className="text-xl font-bold text-[#172230]">
                  {weeklyHighlight.announcementTitle}
                </h3>
                <p className="text-base text-[#3D4C5C] leading-relaxed">
                  {weeklyHighlight.announcementBody}
                </p>
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() => setActiveTab('lab-riset')}
                    className="inline-flex items-center gap-1.5 text-base font-bold text-[#1F4E79] hover:underline"
                  >
                    Buka Lab Riset Sekarang
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>

            {/* Teacher Inline Editor for Fenomena Pekan Ini, Pengumuman, & Daftar Kelas */}
            {currentUser.role === 'guru' && isEditingHighlight && (
              <form
                onSubmit={handleSaveWeeklyHighlight}
                className="bg-white border border-[#E8871E] rounded-2xl p-6 space-y-4"
              >
                <h3 className="text-xl font-bold text-[#172230]">
                  Perbarui Fenomena Pekan Ini & Pengumuman Beranda
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-3">
                    <div>
                      <label className="block text-sm font-bold text-[#172230] mb-1">
                        Judul Fenomena Pekan Ini
                      </label>
                      <input
                        type="text"
                        required
                        value={highlightDraft.phenomenonTitle}
                        onChange={(e) =>
                          setHighlightDraft({
                            ...highlightDraft,
                            phenomenonTitle: e.target.value,
                          })
                        }
                        className="w-full px-4 py-2.5 text-base border border-[#1F4E79]/25 rounded-xl"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-[#172230] mb-1">
                        Cerita Singkat Fenomena
                      </label>
                      <textarea
                        rows={3}
                        required
                        value={highlightDraft.phenomenonSummary}
                        onChange={(e) =>
                          setHighlightDraft({
                            ...highlightDraft,
                            phenomenonSummary: e.target.value,
                          })
                        }
                        className="w-full px-4 py-2.5 text-base border border-[#1F4E79]/25 rounded-xl"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-[#172230] mb-1">
                        Pertanyaan Pemantik
                      </label>
                      <input
                        type="text"
                        required
                        value={highlightDraft.phenomenonQuestion}
                        onChange={(e) =>
                          setHighlightDraft({
                            ...highlightDraft,
                            phenomenonQuestion: e.target.value,
                          })
                        }
                        className="w-full px-4 py-2.5 text-base border border-[#1F4E79]/25 rounded-xl"
                      />
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div>
                      <label className="block text-sm font-bold text-[#172230] mb-1">
                        Judul Pengumuman Guru
                      </label>
                      <input
                        type="text"
                        required
                        value={highlightDraft.announcementTitle}
                        onChange={(e) =>
                          setHighlightDraft({
                            ...highlightDraft,
                            announcementTitle: e.target.value,
                          })
                        }
                        className="w-full px-4 py-2.5 text-base border border-[#1F4E79]/25 rounded-xl"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-[#172230] mb-1">
                        Isi Pengumuman
                      </label>
                      <textarea
                        rows={4}
                        required
                        value={highlightDraft.announcementBody}
                        onChange={(e) =>
                          setHighlightDraft({
                            ...highlightDraft,
                            announcementBody: e.target.value,
                          })
                        }
                        className="w-full px-4 py-2.5 text-base border border-[#1F4E79]/25 rounded-xl"
                      />
                    </div>
                  </div>
                </div>

                <div className="flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setIsEditingHighlight(false)}
                    className="px-5 py-2.5 text-base font-semibold text-[#172230] bg-[#FAF8F3] border border-[#1F4E79]/20 rounded-xl"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 px-6 py-2.5 text-base font-bold text-[#172230] bg-[#E8871E] hover:bg-[#D47714] rounded-xl"
                  >
                    <Save className="w-5 h-5" />
                    Simpan Perubahan Beranda
                  </button>
                </div>
              </form>
            )}

            {/* Teacher Class List Manager */}
            {currentUser.role === 'guru' && (
              <div className="bg-white border border-[#1F4E79]/15 rounded-2xl p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 text-sm font-bold text-[#1F4E79]">
                      <Users className="w-5 h-5" />
                      <span>Pengaturan Daftar Kelas</span>
                    </div>
                    <h2 className="text-xl font-bold text-[#172230]">
                      Daftar Kelas Aktif ({weeklyHighlight.classList.length} Kelas)
                    </h2>
                  </div>

                  <form onSubmit={handleAddClass} className="flex items-center gap-2">
                    <input
                      type="text"
                      value={newClassName}
                      onChange={(e) => setNewClassName(e.target.value)}
                      placeholder="Tambah kelas (mis: XI IPS 3)"
                      className="px-3.5 py-2 text-base border border-[#1F4E79]/25 rounded-xl bg-[#FAF8F3]/60"
                    />
                    <button
                      type="submit"
                      className="px-4 py-2 text-base font-bold text-[#172230] bg-[#E8871E] hover:bg-[#D47714] rounded-xl whitespace-nowrap"
                    >
                      + Tambah
                    </button>
                  </form>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2.5">
                  {weeklyHighlight.classList.map((cls) => (
                    <div
                      key={cls}
                      className="flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-[#FAF8F3] border border-[#1F4E79]/15 text-base font-bold text-[#172230]"
                    >
                      <span className="truncate">{cls}</span>
                      <button
                        type="button"
                        onClick={() => handleRemoveClass(cls)}
                        className="text-[#4A5B6C] hover:text-red-700"
                        title={`Hapus ${cls}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Neat Subject & Grade Matrix: Materi Sosiologi & PKN (Kelas 10, 11, 12, TKA) */}
            <div className="bg-white border border-[#1F4E79]/15 rounded-2xl p-6 space-y-5">
              <div>
                <div className="text-sm font-bold text-[#1F4E79] mb-1">
                  Kurikulum Lengkap · Terstruktur per Mata Pelajaran & Jenjang
                </div>
                <h2 className="text-xl font-bold text-[#172230]">
                  Jelajahi Materi Sosiologi & PKN (Kelas 10, 11, 12, & TKA)
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {SUBJECT_LIST.map((subj) => (
                  <div
                    key={subj}
                    className="p-5 rounded-2xl bg-[#FAF8F3] border border-[#1F4E79]/15 space-y-4"
                  >
                    <div className="flex items-center justify-between">
                      <h3 className="text-lg font-extrabold text-[#1F4E79]">
                        Materi {subj}
                      </h3>
                      <span className="text-sm font-semibold text-[#4A5B6C]">
                        {chapters.filter((c) => c.subject === subj).length} Modul
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2.5">
                      {GRADE_LEVEL_LIST.map((lvl) => {
                        const count = chapters.filter(
                          (c) => c.subject === subj && c.gradeLevel === lvl
                        ).length;
                        return (
                          <button
                            key={`${subj}-${lvl}`}
                            type="button"
                            onClick={() =>
                              handleSelectSubjectAndGrade(subj, lvl, true)
                            }
                            className="text-left p-3.5 rounded-xl bg-white border border-[#1F4E79]/15 hover:border-[#1F4E79] transition-colors"
                          >
                            <div className="text-base font-bold text-[#172230]">
                              {lvl}
                            </div>
                            <div className="text-sm text-[#4A5B6C]">
                              {count} modul tersedia
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Daftar Topik & Status (Selesai, Sedang Dipelajari, Belum Dibuka) + Teacher Reorder/Lock */}
            <div className="bg-white border border-[#1F4E79]/15 rounded-2xl p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-xl font-bold text-[#172230]">
                    Daftar Topik Modul ({chapters.length} Modul)
                  </h2>
                  <p className="text-base text-[#4A5B6C]">
                    {currentUser.role === 'guru'
                      ? 'Urutkan modul ke atas/bawah, buka atau kunci akses siswa, dan edit isi modul.'
                      : 'Lihat status setiap topik belajar kamu di Ruang Amati.'}
                  </p>
                </div>
              </div>

              <div className="space-y-3">
                {chapters.map((ch, idx) => {
                  const isCompleted = activeProgress.completedChapterIds.includes(
                    ch.id
                  );
                  const stepIdx = activeProgress.moduleStepProgress?.[ch.id];
                  let statusLabel = 'Belum dibuka';
                  let statusColor = 'text-[#4A5B6C]';
                  if (ch.isLocked) {
                    statusLabel = 'Terkunci oleh Guru';
                    statusColor = 'text-[#9A5106]';
                  } else if (isCompleted) {
                    statusLabel = 'Selesai';
                    statusColor = 'text-[#1F6B4B]';
                  } else if (typeof stepIdx === 'number' && stepIdx >= 0) {
                    statusLabel = `Sedang dipelajari (Langkah ${stepIdx + 1}/6)`;
                    statusColor = 'text-[#1F4E79]';
                  }

                  return (
                    <div
                      key={ch.id}
                      className="p-4 rounded-2xl border border-[#1F4E79]/15 bg-[#FAF8F3]/60 flex flex-wrap items-center justify-between gap-4"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2 text-sm text-[#4A5B6C] mb-1">
                          <span className="font-bold text-[#1F4E79]">
                            {ch.subject} · {ch.gradeLevel}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className={`font-bold ${statusColor}`}>
                            {statusLabel}
                          </span>
                        </div>
                        <div className="text-lg font-bold text-[#172230] leading-snug">
                          {ch.title}
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        {currentUser.role === 'guru' && (
                          <>
                            <button
                              type="button"
                              disabled={idx === 0}
                              onClick={() => handleReorderChapter(ch.id, 'up')}
                              className="p-2 rounded-xl bg-white border border-[#1F4E79]/20 text-[#1F4E79] disabled:opacity-40"
                              title="Geser ke atas"
                            >
                              <ArrowUp className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              disabled={idx === chapters.length - 1}
                              onClick={() => handleReorderChapter(ch.id, 'down')}
                              className="p-2 rounded-xl bg-white border border-[#1F4E79]/20 text-[#1F4E79] disabled:opacity-40"
                              title="Geser ke bawah"
                            >
                              <ArrowDown className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleToggleLockChapter(ch.id)}
                              className={`inline-flex items-center gap-1.5 px-3 py-2 text-sm font-bold rounded-xl border ${
                                ch.isLocked
                                  ? 'bg-[#FFF8EE] border-[#E8871E] text-[#9A5106]'
                                  : 'bg-white border-[#1F4E79]/20 text-[#1F4E79]'
                              }`}
                            >
                              {ch.isLocked ? (
                                <>
                                  <Lock className="w-4 h-4" />
                                  Buka
                                </>
                              ) : (
                                <>
                                  <Unlock className="w-4 h-4" />
                                  Kunci
                                </>
                              )}
                            </button>
                          </>
                        )}

                        <button
                          type="button"
                          disabled={ch.isLocked && currentUser.role === 'siswa'}
                          onClick={() => handleOpenChapterDirectly(ch.id)}
                          className="px-4 py-2 text-sm font-bold text-[#172230] bg-[#E8871E] hover:bg-[#D47714] disabled:opacity-40 rounded-xl transition-colors"
                        >
                          {ch.isLocked && currentUser.role === 'siswa'
                            ? 'Belum Dibuka'
                            : 'Buka Modul'}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* ================================================================ */}
        {/* TAB 2: MODUL 6 LANGKAH (SOSIOLOGI & PKN KELAS 10, 11, 12, TKA)   */}
        {/* ================================================================ */}
        {activeTab === 'materi' && (
          <div className="space-y-6">
            {/* Neat Subject + Grade Filter Bar */}
            <div className="bg-white border border-[#1F4E79]/15 rounded-2xl p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex flex-wrap items-center gap-2">
                  {SUBJECT_LIST.map((subj) => (
                    <button
                      key={subj}
                      type="button"
                      onClick={() =>
                        handleSelectSubjectAndGrade(subj, selectedGradeLevel, false)
                      }
                      className={`px-4 py-2 text-base font-bold rounded-xl transition-colors ${
                        selectedSubject === subj
                          ? 'bg-[#1F4E79] text-white'
                          : 'bg-[#FAF8F3] text-[#3D4C5C] border border-[#1F4E79]/15'
                      }`}
                    >
                      Materi {subj}
                    </button>
                  ))}
                </div>

                {currentUser.role === 'guru' && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingChapter(null);
                      setEditorModalOpen(true);
                    }}
                    className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-bold text-[#172230] bg-[#E8871E] hover:bg-[#D47714] rounded-xl"
                  >
                    <Plus className="w-4 h-4" />
                    Tambah Modul {selectedSubject} {selectedGradeLevel}
                  </button>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {GRADE_LEVEL_LIST.map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() =>
                      handleSelectSubjectAndGrade(selectedSubject, lvl, false)
                    }
                    className={`px-4 py-2 text-sm font-bold rounded-xl border transition-colors ${
                      selectedGradeLevel === lvl
                        ? 'bg-[#E8871E] text-[#172230] border-[#E8871E]'
                        : 'bg-[#FAF8F3] text-[#172230] border-[#1F4E79]/15 hover:border-[#1F4E79]'
                    }`}
                  >
                    {lvl}
                  </button>
                ))}
              </div>

              {/* Chapter selector buttons if multiple chapters exist in the selected subject+grade */}
              {filteredChapters.length > 1 && (
                <div className="pt-3 border-t border-[#1F4E79]/10 flex flex-wrap gap-2">
                  {filteredChapters.map((ch) => (
                    <button
                      key={ch.id}
                      type="button"
                      disabled={ch.isLocked && currentUser.role === 'siswa'}
                      onClick={() => setSelectedChapterId(ch.id)}
                      className={`px-3.5 py-2 text-sm font-bold rounded-xl border transition-colors ${
                        activeChapter?.id === ch.id
                          ? 'bg-[#1F4E79] text-white border-[#1F4E79]'
                          : 'bg-white text-[#172230] border-[#1F4E79]/20'
                      }`}
                    >
                      {ch.title}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {activeChapter ? (
              <InteractiveMaterialReader
                key={activeChapter.id}
                chapter={activeChapter}
                isCompleted={activeProgress.completedChapterIds.includes(
                  activeChapter.id
                )}
                initialStep={
                  activeProgress.moduleStepProgress?.[activeChapter.id] ?? 0
                }
                quizScore={activeProgress.quizScores[activeChapter.id]}
                existingAssignment={activeProgress.assignments[activeChapter.id]}
                existingReflection={
                  activeProgress.reflections?.[activeChapter.id] || ''
                }
                onStepChange={handleStepChange}
                onMarkCompleted={handleMarkChapterCompleted}
                onSaveQuizScore={handleSaveQuizScore}
                onSaveAssignment={handleSaveAssignment}
                onSaveReflection={handleSaveReflection}
                onOpenForumKasus={() => setActiveTab('forum-kasus')}
                onOpenLabRiset={() => setActiveTab('lab-riset')}
                isTeacher={currentUser.role === 'guru'}
                onEditChapter={(ch) => {
                  setEditingChapter(ch);
                  setEditorModalOpen(true);
                }}
              />
            ) : (
              <div className="bg-white border border-[#1F4E79]/15 rounded-2xl p-8 text-center text-base text-[#4A5B6C]">
                Belum ada modul pada jenjang ini.
              </div>
            )}
          </div>
        )}

        {/* ================================================================ */}
        {/* TAB 3: LAB RISET                                                 */}
        {/* ================================================================ */}
        {activeTab === 'lab-riset' && (
          <ResearchLabView
            projects={researchProjects}
            currentUser={currentUser}
            onSaveStudentProject={handleSaveStudentResearch}
            onTeacherReviewPlan={handleTeacherReviewResearch}
          />
        )}

        {/* ================================================================ */}
        {/* TAB 4: FORUM KASUS                                               */}
        {/* ================================================================ */}
        {activeTab === 'forum-kasus' && (
          <CaseStudyBoard
            caseStudies={caseStudies}
            responsesByCase={responsesByCase}
            currentUser={currentUser}
            onAddCaseStudy={handleAddCaseStudy}
            onSubmitResponse={handleSubmitCaseResponse}
            onAddPeerReply={handleAddPeerReply}
            onToggleBestResponse={handleToggleBestResponse}
            onDeleteResponse={handleDeleteResponse}
          />
        )}

        {/* ================================================================ */}
        {/* TAB 5: KAMUS INTERAKTIF                                          */}
        {/* ================================================================ */}
        {activeTab === 'kamus' && (
          <DictionaryView
            chapters={chapters}
            examples={dictionaryExamples}
            currentUser={currentUser}
            onAddExample={handleAddDictionaryExample}
            onApproveExample={handleApproveDictionaryExample}
            onDeleteExample={handleDeleteDictionaryExample}
          />
        )}

        {/* ================================================================ */}
        {/* TAB 6: NILAI & PORTOFOLIO                                        */}
        {/* ================================================================ */}
        {activeTab === 'nilai' && (
          <GradesAndProgressView
            chapters={chapters}
            studentsProgress={studentsProgress}
            researchProjects={researchProjects}
            currentUser={currentUser}
            onSaveRubricGrade={handleSaveRubricGrade}
            onSaveCommunityAction={handleSaveCommunityAction}
            onNavigateToChapter={handleOpenChapterDirectly}
          />
        )}

        {/* ================================================================ */}
        {/* TAB 7: ARSITEKTUR & KUOTA SPARK PLAN                             */}
        {/* ================================================================ */}
        {activeTab === 'arsitektur' && (
          <ArchitectureBlueprintView quota={quota} onForceSync={handleForceSync} />
        )}
      </main>

      {/* Mobile Bottom Navigation Bar */}
      <nav className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-white border-t border-[#1F4E79]/15 px-1 py-1.5 grid grid-cols-6 gap-0.5">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setActiveTab(item.id);
                setMobileMenuOpen(false);
              }}
              className={`flex flex-col items-center justify-center py-1.5 rounded-xl transition-colors ${
                active ? 'bg-[#1F4E79] text-white' : 'text-[#4A5B6C]'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="text-[11px] font-bold mt-0.5 truncate max-w-full">
                {item.shortLabel}
              </span>
            </button>
          );
        })}
      </nav>

      {/* Teacher Chapter Editor Modal */}
      {editorModalOpen && currentUser.role === 'guru' && (
        <TeacherChapterEditorModal
          initialChapter={editingChapter}
          defaultSubject={selectedSubject}
          defaultGradeLevel={selectedGradeLevel}
          nextChapterNumber={filteredChapters.length + 1}
          currentUserId={currentUser.uid}
          onClose={() => {
            setEditorModalOpen(false);
            setEditingChapter(null);
          }}
          onSaveChapterBundle={handleSaveChapterBundle}
        />
      )}
    </div>
  );
}
