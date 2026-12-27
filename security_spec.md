# Security Specification — AgriProfit AI v1.0.0

## Data Invariants
1. Every document lives under `/users/{userId}` where `userId == request.auth.uid`.
2. Write operations require a verified identity: either Google Sign-In (`request.auth.token.email_verified == true`) or verified Phone Auth (`request.auth.token.phone_number != null`).
3. `uid` / `ownerId`, `createdAt`, and `planTier` are immutable after creation; users cannot self-upgrade to `Smart Farmer Pro` or `FPO Enterprise`.
4. All timestamps (`createdAt`, `updatedAt`) MUST equal `request.time`.
5. No PII listing: `allow list: if false;` on `/users/{userId}`.
6. Terminal states are locked: `farm_plans` with `status == 'Harvested'` and `inquiries` with `status == 'Completed'` reject further updates.
7. `activity_logs` are append-only (`allow update: if false;`).
8. Every string has strict `.size()` bounds and regex checks; every document uses `hasAll()` + `hasOnly()` on create and `affectedKeys().hasOnly()` on update.

## Dirty Dozen Adversarial Payloads
1. Unauthenticated read of `/users/alice/farm_plans/p1` → `PERMISSION_DENIED`
2. Cross-user get of `/users/bob/farm_plans/p1` as `alice` → `PERMISSION_DENIED`
3. Cross-user list of `/users` collection (PII scraping) → `PERMISSION_DENIED`
4. Shadow field injection on profile create (`{ ...valid, isAdmin: true }`) → `PERMISSION_DENIED`
5. Self-assigned subscription tier (`planTier: "FPO Enterprise"`) on create → `PERMISSION_DENIED`
6. Spoofed `ownerId` (`ownerId: "bob"`) inside `/users/alice/farm_plans/p1` → `PERMISSION_DENIED`
7. Client-forged timestamp (`createdAt: new Date("2020-01-01")`) → `PERMISSION_DENIED`
8. Resource exhaustion ID poisoning (`/users/alice/farm_plans/${"a".repeat(200)}`) → `PERMISSION_DENIED`
9. Invalid `vaultPinHash` (plaintext `"1234"` instead of 64-char SHA-256 hex) → `PERMISSION_DENIED`
10. Modifying a terminal `Harvested` farm plan → `PERMISSION_DENIED`
11. Mutating an immutable `activity_logs` document via `update` → `PERMISSION_DENIED`
12. Value poisoning (`netProfit: "lots of money"` or negative/overflow `budget: 9999999999`) → `PERMISSION_DENIED`
