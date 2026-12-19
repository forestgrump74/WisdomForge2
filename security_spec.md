# Wisdom Forge — Security Specification

## Data Invariants
1. Public catalog reads (`/products`, `/settings/store`) never expose customer PII.
2. Only verified admins (`request.auth.token.email_verified == true` matching `forestgrump74@gmail.com` or an existing `/admins/{uid}` record) may write products, store settings, read all orders/requests/inquiries, or change order statuses.
3. Unverified emails cannot claim admin privileges.
4. No document ID may exceed 128 chars or contain invalid characters (`^[a-zA-Z0-9_\\-]+$`).
5. Orders and custom requests enforce `status == 'Confirmed'` / `'New'` on creation, `createdAt == request.time`, strict `hasAll` + `hasOnly` key allowlists (no shadow fields or raw card data), and bounded array lengths.
6. Self-assigned admin roles (`/admins/{uid}`) are strictly forbidden on client writes.
7. Blanket `list` reads on PII collections (`/orders`, `/customRequests`, `/inquiries`) are denied; non-admins can only read/list records where `userId == request.auth.uid`.

## Dirty Dozen Adversarial Payloads
1. **Shadow Field Injection (Order)**: Include `"cardNumber": "4532..."` or `"isAdmin": true` -> DENIED (`hasOnly`).
2. **Identity Spoofing (Order)**: Signed-in user A submits `"userId": "user-B"` -> DENIED (`userId == request.auth.uid`).
3. **Status Shortcutting (Order)**: Guest submits `"status": "Shipped"` on create -> DENIED (`status == 'Confirmed'`).
4. **Timestamp Forgery (Order)**: Client sends past ISO/custom `createdAt` instead of `request.time` -> DENIED (`createdAt == request.time`).
5. **Admin Email Spoof**: Unverified user token with `email == 'forestgrump74@gmail.com'` and `email_verified == false` attempts product write -> DENIED (`email_verified == true`).
6. **Self-Assigned Admin**: Authenticated user writes `/admins/{theirUid}` with `{role: 'admin'}` -> DENIED (`allow write: if false`).
7. **ID Poisoning**: Create product or order with 200-char ID or slashes -> DENIED (`isValidId`).
8. **Array Bomb (Product)**: Create product with 100 variants -> DENIED (`variants.size() <= 8`).
9. **Value Poisoning (Order Update)**: Admin attempts to update `status` to `"Hacked"` or `price` to `-50` -> DENIED (`isValidOrder` + `affectedKeys().hasOnly(['status'])`).
10. **PII Leak (Order List)**: Authenticated non-admin attempts unfiltered `list` on `/orders` -> DENIED (`resource.data.userId == request.auth.uid`).
11. **PII Leak (Inquiry Get)**: Non-admin attempts `get` on `/inquiries/INQ-1001` -> DENIED (`isAdmin()`).
12. **Blob Storage Exhaustion (Custom Request)**: Submit 20 `referenceImageNames` or oversized 10 KB `notes` -> DENIED (`.size()` limits).
