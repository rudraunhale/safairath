# Safai Rath Security Specification

## 1. Data Invariants
1. **User Profile Isolation (`users/{userId}`)**: A user profile contains PII (`email`, `displayName`). Only the authenticated owner (`request.auth.uid == userId`) or a verified Ward Admin may read or manage it. Users may only set `role` to `'citizen'` or `'driver'`, never `'admin'`.
2. **Dumping Reports (`reports/{reportId}`)**:
   - Every report must bind `reporterUid == request.auth.uid` on creation.
   - Initial `status` must always be `'pending'` and `adminNote` must be `''`.
   - Citizens cannot modify `status` or `adminNote` after creation; only a verified Ward Admin can transition `status` (`'pending' -> 'in_progress' -> 'resolved'`) and update `adminNote`.
   - `createdAt` and `reporterUid` are immutable after creation; timestamps must equal `request.time`.
3. **Public Bins (`bins/{binId}`) & Initiatives (`initiatives/{langId}`)**:
   - Publicly readable civic directory/cache with zero PII.
   - Writable only by verified Ward Admins so arbitrary clients cannot corrupt municipal bin coordinates or cached government links.

## 2. Dirty Dozen Adversarial Payloads (Expected: PERMISSION_DENIED)
1. **Identity Spoofing on User Create**: Write `/users/victim_uid` with `uid: "victim_uid"` while signed in as `attacker_uid`.
2. **Privilege Escalation on User Profile**: Write `/users/{uid}` with `role: "admin"` or extra shadow field `isAdmin: true`.
3. **PII Leak via List Query**: Call `list` on `/users` as a regular citizen.
4. **PII Leak via Get**: Read `/users/other_uid` as a regular non-admin citizen.
5. **Unverified Email Write**: Attempt to create `/reports/{id}` with `email_verified: false`.
6. **Impersonated Report**: Create `/reports/{id}` with `reporterUid: "other_uid"`.
7. **State Shortcutting on Report Create**: Create `/reports/{id}` with `status: "resolved"`.
8. **Unauthorized Status Update**: Citizen updates their own report's `status` from `'pending'` to `'resolved'`.
9. **Shadow Field Injection on Report**: Create `/reports/{id}` with extra field `priorityOverride: 999`.
10. **Cross-User Report Scraping**: Call `list` on `/reports` without `where('reporterUid', '==', uid)` as a non-admin.
11. **Resource Poisoning via Long ID**: Create `/reports/` with a 500-character document ID or 50KB `description`.
12. **Timestamp Tampering**: Create `/reports/{id}` with backdated `createdAt` not equal to `request.time`, or mutate `createdAt` on update.
