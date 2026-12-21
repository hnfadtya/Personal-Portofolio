import { describe, expect, it } from 'vitest';
import { markErrors } from '../../src/lib/asr';

describe('markErrors', () => {
  it('flags a differing word', () => {
    expect(markErrors('aku arep lunga', 'aku arek lunga')).toEqual([
      { word: 'aku', error: false },
      { word: 'arek', error: true },
      { word: 'lunga', error: false },
    ]);
  });
  it('flags extra words', () => {
    expect(markErrors('a b', 'a b c')[2]).toEqual({ word: 'c', error: true });
  });
  it('ignores missing words in output but keeps hypothesis words only', () => {
    expect(markErrors('a b c', 'a b')).toHaveLength(2);
  });
});
