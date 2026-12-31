# LoreBox Firestore Security Specification (Phase 0 TDD)

## 1. Data Invariants
1. **Master Gate Invariant**: No subcollection document under `/users/{userId}/campaigns`, `/users/{userId}/customWorlds`, or `/users/{userId}/settings` may be created, updated, or read unless the authenticated user matches `userId` and the parent `/users/{userId}` document exists with `ownerId == request.auth.uid`.
2. **Zero PII Exposure**: User documents store only `ownerId`, `displayName`, and optional `photoURL`. No email addresses, phone numbers, or sensitive tokens are persisted in Firestore, and all reads are strictly owner-only (`isOwner(userId)`).
3. **Strict Identity & Verification**: All writes require `request.auth != null`, `request.auth.token.email_verified == true`, and `incoming().ownerId == request.auth.uid == userId`.
4. **Immutable Ownership & Timestamps**: `ownerId`, `id`, and `createdAt` can never be mutated after creation; `createdAt == request.time` on create and `updatedAt == request.time` on both create and update.
5. **Terminal State Locking**: Once a `CampaignDoc` transitions `status` from `'active'` to `'completed'`, further gameplay mutations are rejected.
6. **Path & Size Hardening**: Every single-document operation (`get`, `create`, `update`, `delete`) validates document IDs via `isValidId()` (`^[a-zA-Z0-9_\-]+$`, `<= 128` chars), and every string and map payload field enforces strict type and `.size()` bounds.
7. **Secure List Queries**: `allow list` never delegates filtering to the client; it explicitly validates `isSignedIn() && isOwner(userId) && resource.data.ownerId == request.auth.uid`.

## 2. The "Dirty Dozen" Adversarial Payloads (Must Return PERMISSION_DENIED)
1. **Cross-Tenant Read**: User B attempts `get` on `/users/userA/campaigns/cmp_1`.
2. **Cross-Tenant List Scraping**: User B attempts `list` on `/users/userA/campaigns`.
3. **Identity Spoofing on Create**: User A attempts to create `/users/userA/campaigns/cmp_2` with `{ ownerId: "userB", ... }`.
4. **Orphaned Subcollection Write (Master Gate Bypass)**: User A attempts to create `/users/userA/campaigns/cmp_3` before `/users/userA` parent profile exists.
5. **Shadow / Ghost Field Injection**: User A attempts to create or update a campaign with an undeclared field `{ isAdmin: true }` or `{ isVerified: true }`.
6. **Unverified Email Write**: Authenticated user with `email_verified: false` attempts to write `/users/userA`.
7. **Client Timestamp Forgery**: User A attempts to create a campaign with `createdAt: Timestamp(2020-01-01)` instead of `request.time`.
8. **Immortal Field Tampering**: User A attempts to update `ownerId` or `createdAt` on an existing campaign.
9. **Path ID Poisoning**: User A attempts to create `/users/userA/campaigns/../../../etc` or a 200-char ID.
10. **String Overflow / Denial of Wallet**: User A attempts to write a campaign with `title` exceeding 160 characters or `description` exceeding 2000 characters.
11. **Terminal State Violation**: User A attempts to update `turnCount` or `payload` on a campaign whose existing `status == 'completed'`.
12. **Value Poisoning on Allowlisted Key**: User A updates `title` on an active campaign with a boolean (`title: true`) or `universeId: 'unknown_anime'`.
