import { describe, expect, test } from 'bun:test';
import { canEnterWorkspace } from '../lib/approval';
describe('Administrator approval', () => {
  test('pending students cannot enter', () => expect(canEnterWorkspace(false, 'pending')).toBe(false));
  test('suspended students cannot enter', () => expect(canEnterWorkspace(false, 'suspended')).toBe(false));
  test('missing profiles fail closed', () => expect(canEnterWorkspace(false, undefined)).toBe(false));
  test('approved students can enter', () => expect(canEnterWorkspace(false, 'active')).toBe(true));
  test('administrators retain access', () => expect(canEnterWorkspace(true, 'pending')).toBe(true));
});
