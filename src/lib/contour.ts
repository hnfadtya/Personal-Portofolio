// Loss-landscape style field: Gaussian wells plus a slight tilt, traced with marching squares.
const WELLS = [
  [0.72, 0.3, -1.0, 0.16],
  [0.88, 0.62, -0.6, 0.12],
  [0.55, 0.7, 0.5, 0.14],
  [0.95, 0.12, 0.4, 0.1],
  [0.4, 0.25, 0.35, 0.18],
];

export const DEFAULT_LEVELS = Array.from({ length: 24 }, (_, i) => Math.round((-1 + i * 0.07) * 100) / 100);

const r = (n: number) => Math.round(n * 10) / 10;

export function contourPaths(opts: { width: number; height: number; cols: number; levels: number[] }): string[] {
  const { width: W, height: H, cols: N, levels } = opts;
  const M = Math.max(1, Math.round((N * H) / W));
  const dx = W / N;
  const dy = H / M;
  const f = (x: number, y: number) =>
    WELLS.reduce((s, [cx, cy, a, rad]) => s + a * Math.exp(-((x - cx) ** 2 + ((y - cy) * H / W) ** 2) / (rad * rad)), 0) +
    0.15 * x;
  const g: number[][] = [];
  for (let j = 0; j <= M; j++) {
    g[j] = [];
    for (let i = 0; i <= N; i++) g[j][i] = f(i / N, j / M);
  }
  return levels.map((L) => {
    let d = '';
    const seg = (p: number[], q: number[]) => {
      d += `M${r(p[0])} ${r(p[1])}L${r(q[0])} ${r(q[1])}`;
    };
    for (let j = 0; j < M; j++) {
      for (let i = 0; i < N; i++) {
        const a = g[j][i], b = g[j][i + 1], c = g[j + 1][i + 1], dd = g[j + 1][i];
        const x = i * dx, y = j * dy;
        const pts: number[][] = [];
        if (a < L !== b < L) pts.push([x + (dx * (L - a)) / (b - a), y]);
        if (b < L !== c < L) pts.push([x + dx, y + (dy * (L - b)) / (c - b)]);
        if (dd < L !== c < L) pts.push([x + (dx * (L - dd)) / (c - dd), y + dy]);
        if (a < L !== dd < L) pts.push([x, y + (dy * (L - a)) / (dd - a)]);
        if (pts.length >= 2) seg(pts[0], pts[1]);
        if (pts.length === 4) seg(pts[2], pts[3]);
      }
    }
    return d;
  });
}
