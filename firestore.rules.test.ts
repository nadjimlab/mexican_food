/**
 * Security Rules Specification Verification Suite for MEXICAN FOOD 39 QR Menu
 * Documents expected DENY invariants for all Dirty Dozen attack vectors.
 */

export interface DirtyDozenCase {
  id: string;
  targetPath: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  expected: 'PERMISSION_DENIED';
  reason: string;
}

export const DIRTY_DOZEN_MATRIX: DirtyDozenCase[] = [
  {
    id: 'DD-01',
    targetPath: 'admins/attacker_uid',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    reason: 'Non-admin cannot create an admin record (public registration disabled).',
  },
  {
    id: 'DD-02',
    targetPath: 'products/prod_1',
    operation: 'update',
    expected: 'PERMISSION_DENIED',
    reason: 'Unverified email cannot satisfy isAdmin().',
  },
  {
    id: 'DD-03',
    targetPath: 'categories/cat_hack',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    reason: 'Only authenticated isAdmin() can create categories.',
  },
  {
    id: 'DD-04',
    targetPath: 'products/prod_classic_burger',
    operation: 'update',
    expected: 'PERMISSION_DENIED',
    reason: 'Public customers cannot modify product pricing or availability.',
  },
  {
    id: 'DD-05',
    targetPath: 'tables/table_t01',
    operation: 'update',
    expected: 'PERMISSION_DENIED',
    reason: 'Only isAdmin() can create, edit, activate, or deactivate dining tables.',
  },
  {
    id: 'DD-06',
    targetPath: 'orders/ord_1',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    reason: 'Online order creation is completely disabled (allow create: if false).',
  },
  {
    id: 'DD-07',
    targetPath: 'order_status/ord_1',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    reason: 'Order status creation is completely disabled (allow create: if false).',
  },
  {
    id: 'DD-08',
    targetPath: 'orders',
    operation: 'list',
    expected: 'PERMISSION_DENIED',
    reason: 'Legacy customer orders collection is strictly restricted to isAdmin().',
  },
  {
    id: 'DD-09',
    targetPath: 'products/prod_2',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    reason: 'Shadow field (isAdminOverride) rejected by keys().hasOnly() whitelist.',
  },
  {
    id: 'DD-10',
    targetPath: 'activity_logs/log_spoof',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    reason: 'Audit log actorUid must strictly equal request.auth.uid.',
  },
  {
    id: 'DD-11',
    targetPath: 'tables/' + 'x'.repeat(200),
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    reason: 'isValidId() blocks oversized document IDs (>128 chars).',
  },
  {
    id: 'DD-12',
    targetPath: 'activity_logs/log_1',
    operation: 'delete',
    expected: 'PERMISSION_DENIED',
    reason: 'Activity logs are strictly append-only and immutable.',
  },
];
