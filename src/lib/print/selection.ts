export type Selection = { ok: true; numbers: number[] } | { ok: false; error: string };

/**
 * Parse a selection of aphorism numbers: `all`, a number, a range such as
 * `1-12`, or a list of either separated by commas or spaces. Numbers keep the
 * order given, so a subset can be arranged for a talk; repeats are dropped.
 */
export function parseSelection(input: string, available: readonly number[]): Selection {
  const text = input.trim();
  if (text === "") return { ok: false, error: "Choose at least one aphorism." };
  if (/^all$/i.test(text)) return { ok: true, numbers: [...available] };

  const known = new Set(available);
  const numbers: number[] = [];
  const seen = new Set<number>();
  const add = (n: number) => {
    if (!seen.has(n)) {
      seen.add(n);
      numbers.push(n);
    }
  };

  for (const token of text.split(/[\s,]+/).filter(Boolean)) {
    const range = /^(\d+)\s*[-–]\s*(\d+)$/.exec(token);
    const single = /^\d+$/.exec(token);
    if (range) {
      const from = Number(range[1]);
      const to = Number(range[2]);
      if (from > to) return { ok: false, error: `The range ${token} runs backwards.` };
      for (let n = from; n <= to; n++) {
        if (!known.has(n)) return { ok: false, error: unknown(n, available) };
        add(n);
      }
    } else if (single) {
      const n = Number(token);
      if (!known.has(n)) return { ok: false, error: unknown(n, available) };
      add(n);
    } else {
      return { ok: false, error: `“${token}” is not a number or a range such as 1-12.` };
    }
  }
  return { ok: true, numbers };
}

function unknown(n: number, available: readonly number[]): string {
  return `There is no aphorism ${n}; they run from ${available[0]} to ${available.at(-1)}.`;
}

/** Shortest description of a selection, collapsing ascending runs into ranges: `1-3, 7`. */
export function describeSelection(numbers: readonly number[]): string {
  const parts: string[] = [];
  let start = 0;
  for (let i = 1; i <= numbers.length; i++) {
    if (i < numbers.length && numbers[i] === (numbers[i - 1] ?? 0) + 1) continue;
    const from = numbers[start];
    const to = numbers[i - 1];
    if (from !== undefined && to !== undefined) {
      parts.push(from === to ? `${from}` : `${from}-${to}`);
    }
    start = i;
  }
  return parts.join(", ");
}
