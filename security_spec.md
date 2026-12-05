# Security Specification — Akshaya Jana Sahaya & CRM

## 1. Data Invariants
1. **Account & Role Integrity**: Users can register `/users/{userId}` with `uid == request.auth.uid` and `accountType in ['citizen', 'provider']`. Users cannot grant themselves admin status.
2. **PII Isolation**: Private contact details (`email`, `phone`, `whatsapp`, `crmWebhookUrl`) live exclusively under `/users/{userId}/private/{docId}` or `/enquiries/{enquiryId}/contact/{docId}` and are readable/writable only by the owner, assigned CRM participant, or verified admin.
3. **Provider Registry Sync**: `/providers/{userId}` can only be written by `userId == request.auth.uid` (or admin), proving provider identity for CRM pool queries.
4. **CRM Ticket Ownership & Terminal Locking**:
   - Enquiries must set `requesterUid == request.auth.uid` on create (or `providerUid == request.auth.uid` when `direction == 'provider_to_requester'`).
   - Once an enquiry reaches `status == 'closed'`, non-admin writes are locked.
   - Only `requesterUid`, assigned `providerUid`, a verified provider claiming an open `provider_pool` ticket, or an admin can update an enquiry using strict `affectedKeys().hasOnly(...)` action branches.
5. **Master Gate on Subcollections**: `/enquiries/{enquiryId}/messages/{messageId}` and `/enquiries/{enquiryId}/contact/{docId}` check `exists()` / `get()` on parent `/enquiries/{enquiryId}` to verify the caller is a valid participant or verified provider on an open pool ticket.
6. **Temporal Integrity & Path Hardening**: All document IDs match `^[a-zA-Z0-9_\-]+$` (<= 128 chars), and `createdAt`/`updatedAt` strictly equal `request.time` on writes.

## 2. The Dirty Dozen Adversarial Payloads
1. **Shadow Field Injection on User Profile**: `{ uid, displayName, accountType: "citizen", isAdmin: true, ... }` -> Rejected (`hasOnly` on keys).
2. **Identity Spoofing on Enquiry**: Citizen A creates `/enquiries/e1` with `requesterUid: "victim_uid"` -> Rejected (`requesterUid == request.auth.uid`).
3. **Unverified Email Spoof**: Request with `email_verified: false` claiming admin email -> Rejected (`email_verified == true` check).
4. **Oversized Payload (Denial of Wallet)**: Enquiry `description` with 50,000 chars -> Rejected (`size() <= 2000`).
5. **Path ID Poisoning**: Creating `/enquiries/invalid$id*with!junk` -> Rejected (`isValidId(enquiryId)`).
6. **PII Snooping on User Private Info**: User B reads `/users/userA/private/contact` -> Rejected (`isOwner(userId) || isAdmin()`).
7. **Unauthorized Enquiry Scraping**: Citizen B lists `/enquiries` without matching `requesterUid == uid` -> Rejected (`allow list` checks `resource.data`).
8. **Post-Closure Mutation**: Non-admin updates an enquiry whose `status == 'closed'` -> Rejected (terminal state lock).
9. **Immutable Timestamp Tampering**: Client sends `createdAt: "2020-01-01T00:00:00Z"` instead of `serverTimestamp()` -> Rejected (`createdAt == request.time`).
10. **Non-Provider Claiming Pool Ticket**: Regular citizen tries to claim another citizen's open `provider_pool` enquiry -> Rejected (`isProvider()` check).
11. **Orphaned Subcollection Message**: Writing to `/enquiries/nonexistent/messages/m1` -> Rejected (`exists(...)` parent check).
12. **Cross-Owner Blood/Help Post Deletion**: User B tries to delete User A's `/blood_posts/b1` -> Rejected (`existing().authorUid == request.auth.uid || isAdmin()`).
