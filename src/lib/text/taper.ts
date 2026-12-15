/** A stretch of text sharing one style, such as a name in bold or a title in italic. */
export type Run = { text: string; kind?: "name" | "title" };

/** A word, possibly made of several runs, as in a styled name followed by a full stop. */
export type Word = Run[];

/**
 * Break text into the lines of a colophon: each line no longer than the one
 * above, close to a straight taper from about `widest` characters down to
 * `apex`. Lengths are counted in characters, a proxy for width that holds
 * well enough in one face, so when no strict taper exists a line may outrun
 * the one above by up to `MAX_SLACK` characters, too little to see. Throws
 * when the words cannot be set even then.
 */
const MAX_SLACK = 2;

export function taperLines(runs: Run[], widest: number, apex = 4): Word[][] {
  const words = splitWords(runs);
  const n = words.length;
  const starts = [0];
  for (const word of words) starts.push(starts.at(-1)! + wordLength(word));
  const length = (i: number, j: number): number => starts[j]! - starts[i]! + (j - i - 1);
  const guess = Math.max(1, Math.round((2 * length(0, n)) / (widest + apex)));

  let best: { score: number; lines: Word[][] } | null = null;
  for (let slack = 0; slack <= MAX_SLACK && best === null; slack += 1) {
    for (let count = 1; count <= guess + 3; count += 1) {
      const breaks = solve(n, count, widest, apex, slack, length);
      if (breaks === null) continue;
      const score = breaks.cost / count;
      if (best === null || score < best.score) {
        best = { score, lines: breaks.bounds.map(([i, j]) => words.slice(i, j)) };
      }
    }
  }
  if (best === null) throw new Error(`cannot taper: ${runs.map((r) => r.text).join("")}`);
  return best.lines;
}

/**
 * The cheapest way to set n words in `count` lines, none longer than the one
 * above by more than `slack`, where a line costs the square of its distance from the straight taper.
 */
function solve(
  n: number,
  count: number,
  widest: number,
  apex: number,
  slack: number,
  length: (i: number, j: number) => number,
): { cost: number; bounds: [number, number][] } | null {
  const side = n + 1;
  const target = (k: number): number =>
    count === 1 ? widest : widest - ((widest - apex) * k) / (count - 1);
  // cost[k][i * side + j]: the first k + 1 lines, the last holding words i to j.
  const cost = Array.from({ length: count }, () => new Float64Array(side * side).fill(Infinity));
  const back = Array.from({ length: count }, () => new Int32Array(side * side).fill(-1));

  for (let j = 1; j <= n && length(0, j) <= widest; j += 1) {
    cost[0]![j] = (length(0, j) - target(0)) ** 2;
  }
  for (let k = 1; k < count; k += 1) {
    for (let i = 1; i < n; i += 1) {
      for (let j = i + 1; j <= n; j += 1) {
        const line = length(i, j);
        if (line > widest) break;
        for (let h = 0; h < i; h += 1) {
          const before = cost[k - 1]![h * side + i]!;
          if (before === Infinity || length(h, i) + slack < line) continue;
          const total = before + (line - target(k)) ** 2;
          if (total < cost[k]![i * side + j]!) {
            cost[k]![i * side + j] = total;
            back[k]![i * side + j] = h;
          }
        }
      }
    }
  }

  let end = -1;
  for (let i = 0; i < n; i += 1) {
    if (end === -1 || cost[count - 1]![i * side + n]! < cost[count - 1]![end * side + n]!) end = i;
  }
  const final = cost[count - 1]![end * side + n]!;
  if (final === Infinity) return null;
  const bounds: [number, number][] = [];
  let [i, j] = [end, n];
  for (let k = count - 1; k >= 0; k -= 1) {
    bounds.unshift([i, j]);
    [i, j] = [back[k]![i * side + j]!, i];
  }
  return { cost: final, bounds };
}

function splitWords(runs: Run[]): Word[] {
  const words: Word[] = [[]];
  for (const run of runs) {
    run.text.split(" ").forEach((chunk, i) => {
      if (i > 0) words.push([]);
      if (chunk) words.at(-1)!.push({ ...run, text: chunk });
    });
  }
  return words.filter((word) => word.length > 0);
}

function wordLength(word: Word): number {
  return word.reduce((sum, run) => sum + run.text.length, 0);
}
