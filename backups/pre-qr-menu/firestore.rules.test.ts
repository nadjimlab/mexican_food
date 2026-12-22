/**
 * Security Rules Specification Verification Suite for MEXICAN FOOD 39
 * Documents expected ALLOW / DENY invariants for all Dirty Dozen attack vectors.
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
    reason: 'Non-admin cannot create an admin record.',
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
    targetPath: 'orders/ord_1',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    reason: 'Shadow field (isPaid) rejected by keys().hasOnly() whitelist.',
  },
  {
    id: 'DD-04',
    targetPath: 'orders/ord_2',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    reason: 'Order status on create must strictly equal pending.',
  },
  {
    id: 'DD-05',
    targetPath: 'orders/ord_3',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    reason: 'Negative or zero subtotal rejected by numeric bounds.',
  },
  {
    id: 'DD-06',
    targetPath: 'orders/ord_4',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    reason: 'Delivery fee must match restaurant_settings/default rules.',
  },
  {
    id: 'DD-07',
    targetPath: 'orders/ord_5',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    reason: 'Order total must equal subtotal + deliveryFee.',
  },
  {
    id: 'DD-08',
    targetPath: 'orders/ord_6',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    reason: 'Atomic order_status/{orderId} document required via existsAfter().',
  },
  {
    id: 'DD-09',
    targetPath: 'orders',
    operation: 'list',
    expected: 'PERMISSION_DENIED',
    reason: 'Customer PII orders collection cannot be listed publicly.',
  },
  {
    id: 'DD-10',
    targetPath: 'orders/ord_existing',
    operation: 'get',
    expected: 'PERMISSION_DENIED',
    reason: 'Single order PII read is restricted to admins.',
  },
  {
    id: 'DD-11',
    targetPath: 'orders/' + 'x'.repeat(200),
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    reason: 'isValidId() blocks oversized IDs (>128 chars).',
  },
  {
    id: 'DD-12',
    targetPath: 'activity_logs/log_1',
    operation: 'delete',
    expected: 'PERMISSION_DENIED',
    reason: 'Activity logs are strictly append-only and immutable.',
  },
];
