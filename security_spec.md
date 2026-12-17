# Security Specification: SosioLearn LMS (Phase 0 TDD)

## 1. Data Invariants
1. **Global Default Deny**: Any path not explicitly matched is denied for read and write.
2. **Verified Authentication & Role Integrity**: All writes require `isSignedIn()` and `isVerified()`. Teacher/Admin privileges (`isAdmin()`) require either a document in `/admins/$(request.auth.uid)` or the bootstrapped verified teacher email. Users cannot self-assign `role: 'guru'` in `/users/{userId}` unless `isAdmin()`.
3. **PII & Profile Isolation**: `/users/{userId}` can only be read (`get`) by `isOwner(userId)` or `isAdmin()`. Blanket `list` on `/users` is forbidden for regular students.
4. **Curriculum & Chapter Write Lock**: Only `isAdmin()` (Guru) can create, update, or delete `/metadata/{docId}`, `/chapters/{chapterId}`, and `/caseStudies/{caseId}`.
5. **Relational Master Gate on Case Responses**: A response in `/caseStudies/{caseId}/responses/{responseId}` can only be created if the parent `/caseStudies/{caseId}` document exists (`exists()`), `authorId == request.auth.uid`, and `perspective` is strictly one of `['Fungsionalisme', 'Konflik', 'Interaksionisme Simbolik']`.
6. **Student Progress Ownership & Admin Grading**: `/studentProgress/{userId}` can only be created/updated by the student owner (`userId == request.auth.uid`) or `isAdmin()`, and `list` queries on `/studentProgress` are strictly restricted to `isAdmin()` or `resource.data.userId == request.auth.uid`.
7. **Temporal & Immutable Field Integrity**: `createdAt` must equal `request.time` on `create` and remain immutable on `update`; `updatedAt` must equal `request.time` on `create` and `update`.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Payload 1 (Privilege Escalation)**: Student attempts to create `/users/{uid}` with `role: "guru"`. -> `PERMISSION_DENIED`
2. **Payload 2 (Unverified Email Spoof)**: Attacker with `email: "sahidin.lyf@gmail.com"` but `email_verified: false` attempts to write to `/chapters/bab-1`. -> `PERMISSION_DENIED`
3. **Payload 3 (Shadow Field Injection)**: Student updates `/studentProgress/{uid}` with extra field `isAdmin: true`. -> `PERMISSION_DENIED`
4. **Payload 4 (Unauthorized Material Edit)**: Student attempts to update `/chapters/bab-1` quiz answer keys. -> `PERMISSION_DENIED`
5. **Payload 5 (ID Poisoning / DoW)**: Attacker creates `/caseStudies/{caseId}/responses/{longId}` with a 500-char ID or 50,000-char `analysisText`. -> `PERMISSION_DENIED`
6. **Payload 6 (Orphaned Subcollection Write)**: Student creates a response under non-existent `/caseStudies/ghost-case/responses/resp-1`. -> `PERMISSION_DENIED`
7. **Payload 7 (Identity Spoofing in Discussion)**: Student `uid_A` posts a case study response with `authorId: "uid_B"`. -> `PERMISSION_DENIED`
8. **Payload 8 (Invalid Sociological Perspective Enum)**: Student posts a case study response with `perspective: "RandomTheory"`. -> `PERMISSION_DENIED`
9. **Payload 9 (Timestamp Forgery)**: Student submits `/studentProgress/{uid}` with a forged past/future `updatedAt` timestamp instead of `request.time`. -> `PERMISSION_DENIED`
10. **Payload 10 (Immutable Field Mutation)**: Student updates `/studentProgress/{uid}` and attempts to mutate `createdAt` or `userId`. -> `PERMISSION_DENIED`
11. **Payload 11 (Cross-Student Progress Snooping)**: Student `uid_A` attempts `get` or `list` on `/studentProgress/uid_B`. -> `PERMISSION_DENIED`
12. **Payload 12 (PII Blanket Read on Users)**: Student `uid_A` attempts `get` on `/users/uid_B`. -> `PERMISSION_DENIED`
