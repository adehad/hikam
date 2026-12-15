import { describe, expect, test } from "bun:test";
import { clauseLines, firstClause, leadPunctuation } from "./clauses.ts";

describe("clauseLines", () => {
  test("breaks after each clause mark, keeping the text's length", () => {
    const text = "Give yourself rest from planning: what Another has done, do not do yourself.";
    const lines = clauseLines(text);
    expect(lines).toBe(
      "Give yourself rest from planning:\nwhat Another has done,\ndo not do yourself.",
    );
    expect(lines).toHaveLength(text.length);
  });

  test("keeps closing quotes and brackets on the clause they close", () => {
    expect(clauseLines("He said, “Wait.” Then (they left.) and went")).toBe(
      "He said,\n“Wait.”\nThen (they left.)\nand went",
    );
  });

  test("leaves the translator's own line breaks alone", () => {
    const text = "When He opens a way,\nfollow it, and do not count your deeds.";
    expect(clauseLines(text)).toBe(text);
  });

  test("does not break inside a word or at the end", () => {
    expect(clauseLines("Allah's will, 3.5 times; done.")).toBe("Allah's will,\n3.5 times;\ndone.");
  });
});

describe("firstClause", () => {
  test("cuts after the first line, keeping its break", () => {
    expect(firstClause("Give yourself rest:\nwhat Another has done,\ndo not do.")).toEqual([
      "Give yourself rest:\n",
      "what Another has done,\ndo not do.",
    ]);
  });

  test("gives a single line whole", () => {
    expect(firstClause("Rest.")).toEqual(["Rest.", ""]);
  });
});

describe("leadPunctuation", () => {
  test("parts the opening quotes from the first letter", () => {
    expect(leadPunctuation("'Let the one")).toEqual(["'", "Let the one"]);
    expect(leadPunctuation("“(Rest")).toEqual(["“(", "Rest"]);
  });

  test("gives a text that starts with a letter no lead", () => {
    expect(leadPunctuation("Rest.")).toEqual(["", "Rest."]);
  });
});
