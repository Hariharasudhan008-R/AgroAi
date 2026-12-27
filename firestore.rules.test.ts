/**
 * Security Rules Specification Test Matrix — AgriProfit AI v1.0.0
 * Documents expected PERMISSION_DENIED outcomes for the Dirty Dozen payloads
 * defined in security_spec.md when evaluated against firestore.rules.
 */
export const SECURITY_TEST_CASES = [
  { id: 1, name: 'Unauthenticated read of farm_plans', path: '/users/alice/farm_plans/p1', expect: 'PERMISSION_DENIED' },
  { id: 2, name: 'Cross-user get of another farmer plan', path: '/users/bob/farm_plans/p1', actor: 'alice', expect: 'PERMISSION_DENIED' },
  { id: 3, name: 'PII scraping list on /users', path: '/users', actor: 'alice', expect: 'PERMISSION_DENIED' },
  { id: 4, name: 'Shadow field injection (isAdmin: true)', path: '/users/alice', payload: { isAdmin: true }, expect: 'PERMISSION_DENIED' },
  { id: 5, name: 'Self-assigned FPO Enterprise tier', path: '/users/alice', payload: { planTier: 'FPO Enterprise' }, expect: 'PERMISSION_DENIED' },
  { id: 6, name: 'Spoofed ownerId on farm_plans create', path: '/users/alice/farm_plans/p1', payload: { ownerId: 'bob' }, expect: 'PERMISSION_DENIED' },
  { id: 7, name: 'Client-forged createdAt timestamp', path: '/users/alice/farm_plans/p1', payload: { createdAt: '2020-01-01T00:00:00Z' }, expect: 'PERMISSION_DENIED' },
  { id: 8, name: 'Oversized document ID poisoning', path: `/users/alice/farm_plans/${'a'.repeat(200)}`, expect: 'PERMISSION_DENIED' },
  { id: 9, name: 'Plaintext vaultPinHash', path: '/users/alice', payload: { vaultPinHash: '1234' }, expect: 'PERMISSION_DENIED' },
  { id: 10, name: 'Mutate terminal Harvested farm plan', path: '/users/alice/farm_plans/p_done', existingStatus: 'Harvested', expect: 'PERMISSION_DENIED' },
  { id: 11, name: 'Update immutable activity_logs entry', path: '/users/alice/activity_logs/l1', op: 'update', expect: 'PERMISSION_DENIED' },
  { id: 12, name: 'Value poisoning on netProfit/budget', path: '/users/alice/farm_plans/p1', payload: { netProfit: 'lots', budget: 9999999999 }, expect: 'PERMISSION_DENIED' },
] as const;
