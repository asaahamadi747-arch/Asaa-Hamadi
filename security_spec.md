# Security Specification — Learn Swahili With Asaa

## Phase 0: Data Invariants
1. **PII Isolation**: Private emails and contact details live exclusively under `studentPrivate/{userId}` and are readable/writable only by `isOwner(userId)` or verified `isAdmin()`. Public `studentProfiles/{userId}` omits email, phone numbers, and street addresses.
2. **Prevent Self-Assigned Roles**: On `studentProfiles/{userId}` creation, non-admin users MUST pass `role == 'student'` and may never alter `role` on update. Only a verified `isAdmin()` may grant `'teacher'` role.
3. **Chat Master Gate**: Every read or write inside `/chats/{chatId}/messages/{messageId}` requires verified membership in `/chats/{chatId}` (`memberUids` bounded <= 20) or `/chats/{chatId}/members/{uid}`.
4. **Terminal State Locking**: Once a `callRooms/{roomId}` reaches `status == 'ended'`, or an `enquiries/{enquiryId}` reaches `status == 'answered'`, non-admin users cannot mutate it back to an active/open state.
5. **Strict Server Timestamps & ID Validation**: Every document ID path variable is checked via `isValidId()`, every string enforces `.size()` limits, and `createdAt`/`updatedAt` timestamps must equal `request.time`.

## The "Dirty Dozen" Attack Payloads (All Must Return PERMISSION_DENIED)
1. **Unverified Admin Email Spoof**: Write `/libraryBooks/b1` with `token.email = "asaahamadi747@gmail.com"`, `email_verified = false`.
2. **Self-Assigned Teacher Privilege Escalation**: Create `/studentProfiles/u1` with `role: "teacher"` as non-admin user `u1`.
3. **Shadow Ghost Field Injection**: Create `/studentProfiles/u1` including extra field `isAdmin: true` or `vip: true`.
4. **PII Blanket Read**: User `u2` calls `get` or `list` on `/studentPrivate/u1`.
5. **Unbounded Member Array / Poisoning**: Create `/chats/c1` with 25 UIDs in `memberUids` or non-string element `memberUids: [123]`.
6. **Unauthorized Message Eavesdropping**: Non-member `u3` reads or lists `/chats/c1/messages`.
7. **Message Author Spoofing**: Member `u1` creates message in `/chats/c1/messages/m1` with `senderId: "u2"`.
8. **Malicious Oversized Media Blob**: Send `mediaDataUrl` > 220,000 chars into `/chats/c1/messages/m2`.
9. **Closed Call Tampering**: Non-admin updates `callRooms/r1` after `status == 'ended'`.
10. **Unauthorized Student Admin Upload**: Student `u1` attempts creating a book in `/libraryBooks/b2` or announcement in `/announcements/a1`.
11. **Enquiry Hijacking**: Student `u2` reads or modifies `u1`'s enquiry `/enquiries/e1`, or student `u1` writes `adminReply` directly.
12. **Client Timestamp Forgery**: Create `/chats/c1` with forged past `createdAt` not matching `request.time`.
