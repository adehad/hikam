import { z } from "zod";

/** Sheet sizes in inches. The slides match PowerPoint's 4:3 and 16:9 sizes. */
export const SHEET_SIZES = {
  "4:3": { label: "Slide 4:3", width: 10, height: 7.5, slide: true },
  "16:9": { label: "Slide 16:9", width: 13.333, height: 7.5, slide: true },
  a4: { label: "A4 page", width: 210 / 25.4, height: 297 / 25.4, slide: false },
} as const;

export const SheetSizeSchema = z.enum(["4:3", "16:9", "a4"]);
export type SheetSize = z.infer<typeof SheetSizeSchema>;

export const PrintThemeSchema = z.enum(["light", "dark"]);
export type PrintTheme = z.infer<typeof PrintThemeSchema>;

export type PrintOptions = {
  /** The selection as typed, such as `1-12`, `3, 6, 21` or `all`. */
  set: string;
  size: SheetSize;
  theme: PrintTheme;
  /** Commentaries: highlights in the text and their notes. */
  annotations: boolean;
  /** The translator's notes on the English. */
  notes: boolean;
};

export const DEFAULT_OPTIONS: Omit<PrintOptions, "set"> = {
  size: "4:3",
  theme: "light",
  annotations: false,
  notes: false,
};

/** Query string of the print view, read by the browser page and written by the export form and the CLI. */
export function toSearchParams(options: PrintOptions): URLSearchParams {
  const params = new URLSearchParams({
    set: options.set,
    size: options.size,
    theme: options.theme,
  });
  if (options.annotations) params.set("annotations", "1");
  if (options.notes) params.set("notes", "1");
  return params;
}

export function fromSearchParams(params: URLSearchParams): PrintOptions {
  const size = SheetSizeSchema.safeParse(params.get("size"));
  const theme = PrintThemeSchema.safeParse(params.get("theme"));
  return {
    set: params.get("set") ?? "",
    size: size.success ? size.data : DEFAULT_OPTIONS.size,
    theme: theme.success ? theme.data : DEFAULT_OPTIONS.theme,
    annotations: params.get("annotations") === "1",
    notes: params.get("notes") === "1",
  };
}
