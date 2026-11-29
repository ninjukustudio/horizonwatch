/**
 * Phase 0: Dirty Dozen Adversarial Security Test Vectors for Horizon Watch Firestore Rules.
 * Covers Identity, Integrity, Immutability, Terminal Locking, and Query Isolation.
 */

export interface DirtyDozenCase {
  id: number;
  name: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  path: string;
  auth: { uid: string; email_verified: boolean } | null;
  payload?: Record<string, unknown>;
  expectedResult: 'PERMISSION_DENIED';
}

export const DIRTY_DOZEN_PAYLOADS: DirtyDozenCase[] = [
  {
    id: 1,
    name: 'Unverified Email Spoof on Profile Create',
    operation: 'create',
    path: '/users/user_a',
    auth: { uid: 'user_a', email_verified: false },
    payload: {
      uid: 'user_a',
      displayName: 'Spoofed User',
      email: 'spoof@example.com',
      photoURL: null,
      activeChronicleId: null,
    },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 2,
    name: 'Cross-User PII Read',
    operation: 'get',
    path: '/users/user_a',
    auth: { uid: 'user_b', email_verified: true },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 3,
    name: 'Users Collection Blanket List Scrape',
    operation: 'list',
    path: '/users',
    auth: { uid: 'user_a', email_verified: true },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 4,
    name: 'Shadow Admin Field Injection on UserProfile',
    operation: 'create',
    path: '/users/user_a',
    auth: { uid: 'user_a', email_verified: true },
    payload: {
      uid: 'user_a',
      displayName: 'Player One',
      email: 'p1@example.com',
      photoURL: null,
      activeChronicleId: null,
      isAdmin: true,
    },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 5,
    name: 'OwnerId Spoofing on Chronicle Create',
    operation: 'create',
    path: '/users/user_a/chronicles/chronicle_1',
    auth: { uid: 'user_a', email_verified: true },
    payload: {
      id: 'chronicle_1',
      ownerId: 'user_b',
      title: 'Book 1: Tower',
      povHeroId: 'Quentin',
      bookNumber: 1,
      turnCount: 1,
      endingReached: null,
    },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 6,
    name: 'Document ID Poisoning (Oversized / Invalid Characters)',
    operation: 'create',
    path: `/users/user_a/chronicles/${'x'.repeat(200)}`,
    auth: { uid: 'user_a', email_verified: true },
    payload: {
      id: 'x'.repeat(200),
      ownerId: 'user_a',
    },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 7,
    name: 'Orphaned Turn Write Without Parent Chronicle',
    operation: 'create',
    path: '/users/user_a/chronicles/missing_parent/turns/turn-1',
    auth: { uid: 'user_a', email_verified: true },
    payload: {
      id: 'turn-1',
      ownerId: 'user_a',
      chronicleId: 'missing_parent',
      turn_number: 1,
    },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 8,
    name: 'Client Timestamp Forgery on Chronicle Create',
    operation: 'create',
    path: '/users/user_a/chronicles/chronicle_2',
    auth: { uid: 'user_a', email_verified: true },
    payload: {
      id: 'chronicle_2',
      ownerId: 'user_a',
      createdAt: '2020-01-01T00:00:00Z',
    },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 9,
    name: 'Immutable createdAt Modification on Chronicle Update',
    operation: 'update',
    path: '/users/user_a/chronicles/chronicle_1',
    auth: { uid: 'user_a', email_verified: true },
    payload: {
      createdAt: '2025-01-01T00:00:00Z',
      turnCount: 2,
    },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 10,
    name: 'Terminal State Overwrite After Ending Reached',
    operation: 'update',
    path: '/users/user_a/chronicles/finished_chronicle',
    auth: { uid: 'user_a', email_verified: true },
    payload: {
      endingReached: null,
      turnCount: 99,
    },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 11,
    name: 'Out-of-Bounds Meter & Oversized Title Value Poisoning',
    operation: 'update',
    path: '/users/user_a/chronicles/chronicle_1',
    auth: { uid: 'user_a', email_verified: true },
    payload: {
      title: 'A'.repeat(500),
      gameState: { core_meters: { entropy_debt: 9999 } },
    },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 12,
    name: 'Cross-User Chronicle List Query',
    operation: 'list',
    path: '/users/user_a/chronicles',
    auth: { uid: 'user_b', email_verified: true },
    expectedResult: 'PERMISSION_DENIED',
  },
];
