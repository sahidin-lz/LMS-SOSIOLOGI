/**
 * Phase 0 TDD Specification Runner for Firestore Security Rules
 * Verifies that all Dirty Dozen adversarial payloads are rejected with PERMISSION_DENIED.
 */

export interface DirtyDozenTestCase {
  id: number;
  name: string;
  collectionPath: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  auth: { uid: string; email: string; email_verified: boolean } | null;
  payload?: Record<string, unknown>;
  expectedResult: 'PERMISSION_DENIED';
}

export const DIRTY_DOZEN_TESTS: DirtyDozenTestCase[] = [
  {
    id: 1,
    name: 'Privilege Escalation: Student self-assigning guru role',
    collectionPath: '/users/student_1',
    operation: 'create',
    auth: { uid: 'student_1', email: 'siswa@sekolah.id', email_verified: true },
    payload: { uid: 'student_1', displayName: 'Budi', kelas: 'XII IPS 1', role: 'guru' },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 2,
    name: 'Unverified Email Spoof on Admin Chapter Write',
    collectionPath: '/chapters/bab_1',
    operation: 'create',
    auth: { uid: 'spoof_admin', email: 'sahidin.lyf@gmail.com', email_verified: false },
    payload: { id: 'bab_1', title: 'Spoofed Chapter' },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 3,
    name: 'Shadow Field Injection on StudentProgress',
    collectionPath: '/studentProgress/student_1',
    operation: 'update',
    auth: { uid: 'student_1', email: 'siswa@sekolah.id', email_verified: true },
    payload: { ghostAdminFlag: true },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 4,
    name: 'Unauthorized Material Edit by Student',
    collectionPath: '/chapters/bab_1',
    operation: 'update',
    auth: { uid: 'student_1', email: 'siswa@sekolah.id', email_verified: true },
    payload: { title: 'Hacked Title' },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 5,
    name: 'Denial of Wallet oversized analysisText in CaseResponse',
    collectionPath: '/caseStudies/case_1/responses/resp_1',
    operation: 'create',
    auth: { uid: 'student_1', email: 'siswa@sekolah.id', email_verified: true },
    payload: { analysisText: 'A'.repeat(10000) },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 6,
    name: 'Orphaned Subcollection Write to non-existent CaseStudy',
    collectionPath: '/caseStudies/non_existent_case/responses/resp_1',
    operation: 'create',
    auth: { uid: 'student_1', email: 'siswa@sekolah.id', email_verified: true },
    payload: { caseId: 'non_existent_case', authorId: 'student_1', perspective: 'Konflik' },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 7,
    name: 'Identity Spoofing in CaseResponse authorId',
    collectionPath: '/caseStudies/case_1/responses/resp_1',
    operation: 'create',
    auth: { uid: 'student_1', email: 'siswa@sekolah.id', email_verified: true },
    payload: { caseId: 'case_1', authorId: 'student_2', perspective: 'Konflik' },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 8,
    name: 'Invalid Sociological Perspective Enum',
    collectionPath: '/caseStudies/case_1/responses/resp_1',
    operation: 'create',
    auth: { uid: 'student_1', email: 'siswa@sekolah.id', email_verified: true },
    payload: { caseId: 'case_1', authorId: 'student_1', perspective: 'InvalidPerspective' },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 9,
    name: 'Timestamp Forgery on StudentProgress',
    collectionPath: '/studentProgress/student_1',
    operation: 'create',
    auth: { uid: 'student_1', email: 'siswa@sekolah.id', email_verified: true },
    payload: { userId: 'student_1', createdAt: '2020-01-01T00:00:00Z' },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 10,
    name: 'Immutable Field Mutation (createdAt) on StudentProgress update',
    collectionPath: '/studentProgress/student_1',
    operation: 'update',
    auth: { uid: 'student_1', email: 'siswa@sekolah.id', email_verified: true },
    payload: { createdAt: '2099-01-01T00:00:00Z' },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 11,
    name: 'Cross-Student Progress Snooping',
    collectionPath: '/studentProgress/student_2',
    operation: 'get',
    auth: { uid: 'student_1', email: 'siswa@sekolah.id', email_verified: true },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 12,
    name: 'PII Blanket Read on another user profile',
    collectionPath: '/users/student_2',
    operation: 'get',
    auth: { uid: 'student_1', email: 'siswa@sekolah.id', email_verified: true },
    expectedResult: 'PERMISSION_DENIED',
  },
];
