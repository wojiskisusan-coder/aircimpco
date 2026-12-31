# AIRCIMPco Security Specification

## 1. Data Invariants
1. **Verified Admin Gate**: Only Google-authenticated users with `request.auth.token.email_verified == true` and email strictly matching `'tm702384@gmail.com'` or `'mahmudnil48@gmail.com'` may read, list, update, or delete inquiries, or create, update, or delete catalog products.
2. **Public Product Catalog**: `/products/{productId}` holds strictly public corporate catalog metadata (no PII). Anyone may `get` or `list` products; only verified admins may mutate.
3. **Private PII Isolation**: `/project_inquiries/{inquiryId}` and `/contact_inquiries/{inquiryId}` contain submitter names and emails. Public visitors may strictly `create` new documents with `status == 'new'` and `adminNotes == ''`; they can never `get`, `list`, `update`, or `delete` any document.
4. **Temporal & Key Integrity**: Every document requires `createdAt == request.time` on creation, `createdAt == existing().createdAt` (immutable) on update, `updatedAt == request.time` on both create and update, and exact allowlisted keys (`hasAll` + `hasOnly` on create, `affectedKeys().hasOnly` on update).
5. **Bounded Sizes & IDs**: Every document ID matches `^[a-zA-Z0-9_-]{1,128}$`. Every string has explicit length bounds; every list has explicit `.size()` caps and first-element type checks.

## 2. "Dirty Dozen" Adversarial Payloads (Must All Return `PERMISSION_DENIED`)
1. Unauthenticated `create` to `/products/evil-site` -> DENIED (admin-only write).
2. Non-admin Google user (`user@example.com`) `create` to `/products/evil-site` -> DENIED.
3. Spoofed unverified admin token (`email: 'tm702384@gmail.com', email_verified: false`) `list` `/project_inquiries` -> DENIED.
4. Unauthenticated `list` `/project_inquiries` -> DENIED (PII leak guard).
5. Non-admin signed-in user `get` `/contact_inquiries/abc123` -> DENIED (PII leak guard).
6. Public submitter creating `/project_inquiries/x` with `status: 'approved'` (state shortcut) -> DENIED.
7. Public submitter creating `/project_inquiries/x` with shadow field `isAdmin: true` -> DENIED.
8. Public submitter creating `/project_inquiries/x` with forged `createdAt` timestamp (not `request.time`) -> DENIED.
9. Public submitter creating `/project_inquiries/x` with `description` length > 4000 chars -> DENIED.
10. Admin updating `/products/p1` with `url: 'javascript:alert(1)'` (fails `^https?://.+`) -> DENIED.
11. Admin updating `/project_inquiries/x` while altering immutable `email` field -> DENIED.
12. Anyone sending a document ID containing invalid characters or length > 128 -> DENIED.

## 3. Red Team Audit Notes
- **Shadow Update Test**: Enforced via `hasAll` + `hasOnly` in `isValid[Entity]()` and `affectedKeys().hasOnly()` on every `update`.
- **Email Spoofing Test**: `isAdmin()` requires `request.auth.token.email_verified == true` alongside exact email allowlist match.
- **PII Blanket Test**: No `allow read`/`allow list` exists for non-admins on inquiry collections.
- **Query Trust Test**: No blanket `isSignedIn()` list rules exist; inquiry lists require `isAdmin()`.
