# Security Specification — Little Stars ABC Analytics Dashboard

## 1. Data Invariants
1. No visitor PII (`email`, `phone`, `name`, `address`) is stored in `/sessions` or `/feedback`.
2. Only the verified owner admin (`request.auth.token.email == 'mohamedhjj818@gmail.com' && request.auth.token.email_verified == true` or `/admins/{uid}`) may read (`get`, `list`) or delete `/sessions` and `/feedback`.
3. Public visitors opening the book on any device may create a strictly validated `/sessions/{sessionId}` document and submit a strictly validated immutable `/feedback/{feedbackId}` document.
4. Session updates may only touch `durationSec`, `viewsVisited`, `calmModeUsed`, and `updatedAt`, and `durationSec` must be monotonically non-decreasing (`>= existing().durationSec`) and capped at `86400` seconds.
5. All `createdAt` and `updatedAt` fields must strictly equal `request.time`.
6. Document IDs must match `^[a-zA-Z0-9_\-]+$` and be at most 80 characters.

## 2. The "Dirty Dozen" Attack Payloads (All Must Fail with PERMISSION_DENIED)
1. Unauthenticated `list` on `/sessions` (reading visitor counts/durations).
2. Signed-in non-admin user `list` on `/feedback` (scraping user comments).
3. Email spoofing: `email == 'mohamedhjj818@gmail.com'` with `email_verified == false`.
4. Shadow field injection on `/sessions` create (`{ ..., isAdmin: true }`).
5. Invalid ID poisoning on `/sessions/{2KB junk id}`.
6. Out-of-range duration (`durationSec: 99999999` or negative `-5`).
7. Decreasing `durationSec` on session update (tampering historical time spent).
8. Forged client timestamp (`createdAt: '2020-01-01'` instead of `request.time`).
9. Mutating immutable session field (`visitorId` or `deviceType` or `mode`) on update.
10. Invalid feedback rating (`rating: 6` or `rating: 0` or `rating: "five"`).
11. Oversized feedback comment (`comment.size() > 400`).
12. Attempting to `create` or `update` `/admins/{uid}` from the client SDK.
