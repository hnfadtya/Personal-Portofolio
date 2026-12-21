import { describe, expect, it } from 'vitest';
import { resolveFocus } from '../../src/lib/focus';

describe('resolveFocus', () => {
  it.each([
    ['?focus=software', 'software'],
    ['?focus=SOFTWARE', 'software'],
    ['?focus=software&x=1', 'software'],
    ['', 'ai'],
    ['?focus=', 'ai'],
    ['?focus=foo', 'ai'],
    ['?focus=ai', 'ai'],
  ])('%s -> %s', (search, expected) => {
    expect(resolveFocus(search)).toBe(expected);
  });
});
