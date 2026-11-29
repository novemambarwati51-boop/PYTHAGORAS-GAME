# Security Specification: Pythagora Competitive Multiplayer

## 1. Data Invariants
1. A room document `/rooms/{roomCode}` can only be created by an authenticated user with a verified email, and `hostUid` must equal `request.auth.uid`.
2. `roomCode` must match `^[A-Z0-9]{4,10}$` and match `data.code`.
3. `memberUids` is strictly bounded to `1 <= size <= 4`, and `players` map size is strictly bounded to `<= 4`.
4. `createdAt` and `hostUid` and `code` are immutable after creation.
5. `createdAt` (on create) and `updatedAt` (on create/update) must equal `request.time`.
6. Once `status == 'finished'`, no further mutations to the room are permitted (terminal state lock).
7. Non-host members may only join (`lobby` only, while `memberUids.size() < 4`) or update `players` / `updatedAt` during `playing` (cannot alter `hostUid`, `questionIds`, `difficulty`, or `status`).
8. No `allow list` without `resource.data.hostUid == request.auth.uid` (no blanket reads).

## 2. Dirty Dozen Attack Payloads (All Must Fail with PERMISSION_DENIED)
1. Unauthenticated `get` or `create` on `/rooms/PYT123`.
2. Unverified email user creating `/rooms/PYT123`.
3. Identity spoofing: `hostUid: "other_uid"` != `request.auth.uid`.
4. Invalid ID poisoning: `/rooms/invalid..id$$` or 1KB document ID.
5. Shadow ghost field on create: adding `isAdmin: true`.
6. Client-forged `createdAt` timestamp not equal to `request.time`.
7. Exceeding 4 players (`memberUids.size() == 5`).
8. Non-member attempting to update scores in `/rooms/PYT123`.
9. Non-host attempting to change `questionIds` or `status` to `'finished'`.
10. Mutating an immutable field (`hostUid` or `createdAt`) on update.
11. Mutating a room after `status` is `'finished'`.
12. Blanket `list` query on `/rooms` by a user who is not the `hostUid`.
