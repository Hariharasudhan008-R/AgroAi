# Security Policy — AgriProfit AI (AGRO AI)

## Supported Versions

| Version | Supported          |
| ------- | ------------------ |
| 1.1.x   | :white_check_mark: |
| 1.0.x   | :white_check_mark: |
| < 1.0   | :x:                |

## Reporting a Vulnerability

If you discover a security vulnerability in **AgriProfit AI (AGRO AI)**, please **do not** open a public issue with exploit details.

Instead, report it privately via:
- **GitHub Security Advisories**: Use the **Security → Advisories → Report a vulnerability** tab on the [AgroAi repository](https://github.com/Hariharasudhan008-R/AgroAi/security/advisories).

Please include:
1. A clear description of the vulnerability and its potential impact.
2. Steps to reproduce or a proof-of-concept payload.
3. Affected version(s), file(s), or Firestore rule paths.

We aim to acknowledge reports within **48 hours** and provide a fix or mitigation plan as quickly as possible.

## Security Architecture & Data Invariants

AgriProfit AI enforces defense-in-depth across Firestore, Authentication, and HTTP headers. See [`security_spec.md`](./security_spec.md) for the full technical specification and Dirty Dozen adversarial test cases.

### Key Controls
- **Strict User Isolation**: All user data lives under `/users/{userId}` where `userId == request.auth.uid`. Cross-user reads/writes and PII collection listing are denied (`allow list: if false;`).
- **Verified Identity Required**: Write operations require a verified Google account (`email_verified == true`) or verified Phone OTP (`phone_number != null`).
- **Immutable Fields & Tiers**: `uid`, `ownerId`, `createdAt`, and `planTier` cannot be forged or self-upgraded after creation.
- **Server Timestamps**: `createdAt` and `updatedAt` must equal `request.time`.
- **Append-Only Logs & Terminal Locks**: `activity_logs` are append-only; completed/harvested plans reject further mutations.
- **Vault PIN Hashing**: Farm Vault PINs are stored as 64-character SHA-256 hex digests, never plaintext.
- **Schema Validation**: All documents enforce `hasAll()` / `hasOnly()` on create, `affectedKeys().hasOnly()` on update, string size bounds, and regex checks in `firestore.rules`.
- **HTTP Security Headers**: Configured in `netlify.toml` (`X-Frame-Options: SAMEORIGIN`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`).
- **Server-Side AI Keys**: `GEMINI_API_KEY` is kept server-side in `server.ts` (`/api/ask-ai`) and never exposed in client bundles.

## Security Testing
Firestore rules tests are maintained in [`firestore.rules.test.ts`](./firestore.rules.test.ts). Run static checks with:
```bash
npm run lint
```
