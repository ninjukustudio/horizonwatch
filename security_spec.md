# Horizon Watch — Firestore Security Specification (Phase 0)

## 1. Data Invariants
1. **User Isolation & PII Protection:** `/users/{userId}` documents contain user email and display names. Only the verified owner (`request.auth.uid == userId && request.auth.token.email_verified == true`) may `get`, `create`, or `update` their own profile; `list` and `delete` on `/users` are denied.
2. **Parent Gate for Chronicles:** Every `/users/{userId}/chronicles/{chronicleId}` document must have `ownerId == request.auth.uid == userId`, a matching `id == chronicleId`, and an existing parent `/users/{userId}` document.
3. **Subcollection Turn Integrity:** Every `/users/{userId}/chronicles/{chronicleId}/turns/{turnId}` document must have `ownerId == request.auth.uid == userId`, `chronicleId == chronicleId`, `id == turnId`, and a valid parent chronicle (`exists(...)` or atomic `existsAfter(...)` during batch creation).
4. **Terminal State Locking:** Once a Chronicle's `endingReached` becomes non-null (one of the four canonical heptalogy endings is reached), `AdvanceChronicle` updates are blocked so the canonical outcome cannot be silently overwritten.
5. **Strict Key Whitelisting & Bounds:** Every entity validates `hasAll` + `hasOnly` on create, `affectedKeys().hasOnly(...)` on named update actions, `request.time` server timestamps (`createdAt` immutable), and explicit string/list/number bounds matching `firebase-blueprint.json`.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Unverified Email Spoof:** Authenticated token with `email_verified: false` attempting to create `/users/{uid}` -> `PERMISSION_DENIED`.
2. **Cross-User Profile Read (PII Leak):** User B attempting `get` on `/users/{userA}` -> `PERMISSION_DENIED`.
3. **User Collection Scrape (`list`):** Any authenticated user attempting `list` on `/users` -> `PERMISSION_DENIED`.
4. **Shadow Field Injection on Profile:** Create `/users/{uid}` with extra field `isAdmin: true` -> `PERMISSION_DENIED` (`keys().hasOnly(...)`).
5. **Identity Spoofing on Chronicle:** User A creating `/users/{userA}/chronicles/c1` with `ownerId: "userB"` -> `PERMISSION_DENIED`.
6. **ID Poisoning (Denial of Wallet):** Creating a chronicle with a 300-character or `$bad/id` document ID -> `PERMISSION_DENIED` (`isValidId`).
7. **Orphaned Turn Write:** Creating `/users/{uid}/chronicles/nonexistent/turns/turn-1` outside a batch creating the parent chronicle -> `PERMISSION_DENIED` (`exists` / `existsAfter`).
8. **Client Timestamp Forgery:** Creating a chronicle with `createdAt` set to a past client timestamp instead of `request.time` -> `PERMISSION_DENIED`.
9. **Immutable `createdAt` Tampering:** Updating a chronicle while changing `createdAt` or `ownerId` -> `PERMISSION_DENIED`.
10. **Terminal Outcome Overwrite:** Updating `bookNumber` or `endingReached` on a chronicle where `existing.endingReached != null` -> `PERMISSION_DENIED`.
11. **Value Poisoning in `gameState`:** Updating `core_meters.entropy_debt` to `9999` or setting `title` to a 500-character string -> `PERMISSION_DENIED`.
12. **Unfiltered Subcollection `list` Scraping:** User B attempting `list` on `/users/{userA}/chronicles` or `turns` -> `PERMISSION_DENIED`.
