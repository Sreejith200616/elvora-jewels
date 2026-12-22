# ELVORA JEWELS — Firestore Security Specification

## 1. Data Invariants
1. **Default Deny**: No collection path is accessible unless explicitly matched below.
2. **Verified Admin RBAC**: Admin access requires `request.auth != null` AND either a verified Google email matching the client owner (`kmanikandan231977@gmail.com`) with `email_verified == true`, OR an explicit `/admins/{uid}` document.
3. **PII Isolation**: `/enquiries` and `/appointments` store customer phone numbers and emails; only `isAdmin()` can `get`, `list`, `update`, or `delete` them. Public visitors may only `create` with initial workflow status (`New` / `Pending`) and strict server timestamps.
4. **Honest Review Moderation**: Public visitors may only `create` reviews with `status == 'pending'`. Public `get` and `list` only expose documents where `resource.data.status == 'approved'`.
5. **Privacy-Safe Order Tracking**: `/orderTracks/{refId}` contains zero PII (no phone/email/address). Public visitors may only `get` a single document by exact reference ID; `list` is strictly `isAdmin()` only.
6. **Catalogue Visibility**: Public `get` and `list` on `/products` only return items with status in `['In Stock', 'Low Stock', 'Made to Order']`; `Hidden` drafts are restricted to `isAdmin()`.
7. **Immutable Timestamps & Keys**: `createdAt` equals `request.time` on create and remains immutable on update. `updatedAt` equals `request.time` on both create and update. All create/update operations use `hasAll`/`hasOnly` or `affectedKeys().hasOnly(...)` to block shadow fields.
8. **ID Poisoning & Size Guards**: Every single-document target path validates `isValidId(id)` (`<= 128` chars matching `^[a-zA-Z0-9_\-]+$`), every string enforces `.size()`, and every array enforces `.size() <= 12`.

## 2. The Dirty Dozen Payloads (Expected: PERMISSION_DENIED)
1. **Shadow field on enquiry create**: `{ customerName: "Ravi", phone: "9876543210", email: "", productId: "", productName: "", selectedVariant: "", message: "Hello world", status: "New", isAdmin: true, createdAt: serverTimestamp(), updatedAt: serverTimestamp() }`
2. **Spoofed pre-approved review**: `{ customerName: "Anu", ornamentType: "Ring", rating: 5, comment: "Amazing gold finish!", status: "approved", createdAt: serverTimestamp(), updatedAt: serverTimestamp() }`
3. **Unauthenticated read of private enquiries**: `getDocs(collection(db, 'enquiries'))`
4. **Unauthenticated list of all order tracks**: `getDocs(collection(db, 'orderTracks'))`
5. **Unverified admin email spoof attempt**: token `{ email: "kmanikandan231977@gmail.com", email_verified: false }` trying to write `/products/sample-1`
6. **Non-admin product update**: signed-in random user modifying `/products/p1` stock or name
7. **Poisoned document ID**: `setDoc(doc(db, 'enquiries', 'x'.repeat(300)), ...)`
8. **Oversized enquiry message**: `message: 'a'.repeat(5000)`
9. **Invalid review rating**: `rating: 10` or `rating: 0`
10. **Client-forged timestamp**: `createdAt: new Date('2020-01-01')`
11. **Public read of hidden product**: `getDoc(doc(db, 'products', 'hidden-sku'))` where `status == 'Hidden'`
12. **Self-assigned admin document**: random user calling `setDoc(doc(db, 'admins', uid), { email: 'x@y.com', role: 'owner', createdAt: serverTimestamp() })`
