/**
 * The link-preview card, laid out inside a page of the built site so it takes
 * its fonts, theme tokens and the headpiece's scoped styles from the real
 * build. `layoutCard` runs in the browser and must stay self-contained.
 */
export type CardData = {
  /** The book's title and author, as in src/lib/site.ts. */
  site: { title: string; subtitle: string; author: string };
} & (
  | { kind: "hikmah"; number: number; total: number; arabic: string; english: string | undefined }
  | { kind: "site" }
);

export const CARD_CSS = `
  html, body { margin: 0; width: 1200px; height: 630px; overflow: hidden; }
  body { background: var(--surround); }
  .card {
    position: relative; box-sizing: border-box; width: 1200px; height: 630px;
    padding: 46px 78px 40px; display: flex; flex-direction: column; align-items: center;
    background: radial-gradient(ellipse at 50% 38%, var(--paper) 40%, var(--surround) 130%);
    color: var(--ink);
  }
  .card::before, .card::after { content: ""; position: absolute; pointer-events: none; }
  .card::before { inset: 16px; border: 2px solid var(--frame-outer); }
  .card::after { inset: 24px; border: 1px solid var(--gold); }
  .card .headpiece, .card .unwan-frame { width: 700px; margin: 0; flex: none; }
  .card .body {
    flex: 1; min-height: 0; width: 100%; display: flex; flex-direction: column;
    align-items: center; justify-content: center; text-align: center;
  }
  .card .ar { flex: none; margin: 0; font-family: var(--font-arabic); line-height: 1.85; color: var(--ink); }
  .card .rule { display: flex; align-items: center; gap: 16px; width: 560px; margin: 4px 0 8px; color: var(--gold); flex: none; }
  .card .rule svg { flex: none; width: 84px; }
  .card .rule::before, .card .rule::after { content: ""; flex: 1; height: 1px; background: linear-gradient(90deg, transparent, var(--gold), transparent); }
  .card .en {
    flex: none; margin: 0; font-family: var(--font-display); font-style: italic; font-weight: 500;
    line-height: 1.28; color: var(--ink-soft); display: -webkit-box; -webkit-box-orient: vertical; overflow: hidden;
  }
  .card .foot {
    flex: none; margin-top: 8px; display: flex; justify-content: space-between; width: 100%;
    font-family: var(--font-display); font-weight: 600; font-size: 21px; letter-spacing: .14em;
    text-transform: uppercase; color: var(--gold-ink);
  }
  .card.site .body { gap: 6px; }
  .card.site .title-en { font-family: var(--font-display); font-weight: 600; font-size: 64px; margin: 0; letter-spacing: .02em; }
  .card.site .sub { font-family: var(--font-display); font-style: italic; font-size: 30px; color: var(--ink-soft); margin: 4px 0 0; }
`;

export async function layoutCard({ data, css }: { data: CardData; css: string }): Promise<void> {
  const root = document.documentElement;
  root.dataset["theme"] = "light";
  // The site card opens with the home page's ʿunwān, an aphorism's with its headpiece.
  const headpiece = document.querySelector(data.kind === "site" ? ".unwan-frame" : ".headpiece");
  if (!headpiece) throw new Error("page has no headpiece");
  const ornament = document.querySelector(".divider svg")?.cloneNode(true);
  const style = document.createElement("style");
  style.textContent = css;
  document.head.append(style);

  // Helpers stay inside: Playwright serialises only this one function into the page.
  // oxlint-disable-next-line unicorn/consistent-function-scoping
  const el = (tag: string, className: string, text?: string): HTMLElement => {
    const node = document.createElement(tag);
    node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  };

  const card = el("div", data.kind === "site" ? "card site" : "card");
  const head = headpiece.cloneNode(true) as HTMLElement;
  card.append(head);
  const body = el("div", "body");
  card.append(body);
  document.body.replaceChildren(card);

  const fit = (): boolean => body.scrollHeight <= body.clientHeight + 1;
  // oxlint-disable-next-line unicorn/consistent-function-scoping
  const loadFonts = async (specs: string[], text: string): Promise<void> => {
    await Promise.all(specs.map((spec) => document.fonts.load(spec, text)));
    await document.fonts.ready;
  };

  if (data.kind === "site") {
    head.style.width = "940px";
    body.append(
      el("p", "title-en", data.site.title),
      el("p", "sub", `${data.site.subtitle} · ${data.site.author}`),
    );
    await loadFonts(
      ["38px 'Aref Ruqaa'", "64px 'Cormorant Garamond'", "italic 30px 'Cormorant Garamond'"],
      `الحِكَم العَطائِيّة ${data.site.title} ${data.site.subtitle} ${data.site.author}`,
    );
    return;
  }

  const arabic = el("p", "ar", data.arabic);
  arabic.lang = "ar";
  arabic.dir = "rtl";
  body.append(arabic);
  const english = data.english === undefined ? null : el("p", "en", data.english);
  if (english) {
    const rule = el("div", "rule");
    if (ornament) rule.append(ornament);
    body.append(rule, english);
  }
  const label = el("span", "", data.site.author);
  const count = el("span", "", `${data.number} of ${data.total}`);
  const foot = el("div", "foot");
  foot.append(label, count);
  card.append(foot);

  await loadFonts(
    ["60px Amiri", "30px 'Cormorant Garamond'", "21px 'Cormorant Garamond'"],
    `${data.arabic} ${data.english ?? ""}`,
  );

  // Shrink both texts together; English then loses trailing lines before Arabic ever shrinks past its floor.
  const AR_BASE = 54;
  const AR_MAX = 84;
  const AR_MIN = 24;
  const EN_BASE = 34;
  const EN_MAX = 40;
  const EN_MIN = 21;
  let t = 1.6;
  const apply = (): void => {
    arabic.style.fontSize = `${Math.min(AR_MAX, Math.max(AR_MIN, AR_BASE * t))}px`;
    if (english) english.style.fontSize = `${Math.min(EN_MAX, Math.max(EN_MIN, EN_BASE * t))}px`;
  };
  apply();
  while (!fit() && t > 0.3) {
    t -= 0.02;
    apply();
  }
  if (english) {
    english.style.setProperty("-webkit-line-clamp", "99");
    let lines = 99;
    while (!fit() && lines > 1) {
      lines = Math.max(
        1,
        Math.floor(english.clientHeight / parseFloat(getComputedStyle(english).lineHeight)) - 1,
      );
      english.style.setProperty("-webkit-line-clamp", String(lines));
      if (lines === 1) break;
    }
  }
  if (!fit()) throw new Error(`aphorism ${data.number} does not fit its card`);
}
