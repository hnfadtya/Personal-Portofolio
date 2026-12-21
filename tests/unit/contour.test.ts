import { describe, expect, it } from 'vitest';
import { contourPaths } from '../../src/lib/contour';

describe('contourPaths', () => {
  const opts = { width: 400, height: 200, cols: 40, levels: [-0.5, 0, 0.3] };
  it('returns one path per level', () => {
    const paths = contourPaths(opts);
    expect(paths).toHaveLength(3);
    for (const d of paths) expect(d).toMatch(/^M[\d.]+ [\d.]+L/);
  });
  it('is deterministic', () => {
    expect(contourPaths(opts)).toEqual(contourPaths(opts));
  });
});
