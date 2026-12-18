# Tonia Luxe Prestige — Security Specification

## 1. Data Invariants
1. Every document under `/users/{userId}` and its subcollections (`/wishlist/{productId}`, `/cart/{cartItemId}`) belongs strictly to `userId` and contains private customer PII (`email`, `phone`, `defaultAddress`). Only the owner (`request.auth.uid == userId`) or a verified Admin may read or mutate it.
2. Every order document under `/orders/{orderId}` MUST have `userId == request.auth.uid` on create, start in `status == 'pending'`, include server timestamps (`request.time`), and contain a strictly bounded `items` array (`1..25`).
3. Customers may NEVER delete orders (audit trail integrity), and may ONLY transition their own `pending` order to `cancelled` via `affectedKeys().hasOnly(['status', 'updatedAt'])`.
4. Only the verified store Admin (`email_verified == true && email == 'afamefulachigoziesamuel@gmail.com'`) or an entry in `/admins/{uid}` may list all orders or transition orders through `confirmed`, `dispatched`, `delivered`, or `cancelled`.
5. No raw card numbers or CVVs are ever persisted in Firestore.
6. Every document ID path variable is hardened with `isValidId()` (`^[a-zA-Z0-9_\-]+$`, `size <= 128`).
7. Unmatched collections fall through to default-deny `allow read, write: if false;`.

## 2. The "Dirty Dozen" Attack Payloads (All Must Return PERMISSION_DENIED)
1. **Identity Spoofing on Order Create**: User A submits `/orders/ord_1` with `userId: "user_B"`.
2. **State Shortcutting on Order Create**: User A submits `/orders/ord_2` with `status: "delivered"` or `paymentStatus: "paid"`.
3. **Price / Total Tampering Shadow Field**: User A submits `/orders/ord_3` with extra ghost field `isAdminApproved: true`.
4. **Cross-User Order Read**: User A attempts `get` on `/orders/ord_belonging_to_user_B`.
5. **Blanket Order List Scraping**: User A attempts `list` on `/orders` without `where('userId', '==', auth.uid)`.
6. **Unverified Email Admin Spoof**: Attacker signs in with `email: "afamefulachigoziesamuel@gmail.com"` and `email_verified: false`.
7. **PII Cross-User Read**: User A attempts `get` on `/users/user_B`.
8. **Self-Role Escalation**: User A updates `/users/user_A` adding `{ role: "admin" }`.
9. **ID Poisoning Attack**: User A attempts `create` on `/orders/<1500-char-junk-id>`.
10. **Order Deletion Attempt**: User A attempts `delete` on their own `/orders/ord_1`.
11. **Terminal State Mutation**: User A attempts to change a `delivered` order back to `pending`.
12. **Client Timestamp Forgery**: User A creates `/orders/ord_4` with `createdAt: "2020-01-01T00:00:00Z"` instead of `request.time`.
