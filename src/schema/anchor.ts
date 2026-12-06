import { z } from "zod";

export const LanguageSchema = z.enum(["ar", "en"]);
export type Language = z.infer<typeof LanguageSchema>;

/**
 * Where a commentary attaches to a base text, modelled on the W3C Web Annotation
 * TextQuoteSelector and TextPositionSelector. The quote is authoritative; the
 * position is a hint that is checked first and survives only while the text is
 * unchanged around it.
 */
export const AnchorSchema = z
  .object({
    lang: LanguageSchema,
    quote: z.object({
      exact: z.string().min(1),
      prefix: z.string(),
      suffix: z.string(),
    }),
    position: z.object({
      start: z.int().nonnegative(),
      end: z.int().positive(),
    }),
  })
  .refine((a) => a.position.end > a.position.start, {
    message: "position.end must be after position.start",
    path: ["position", "end"],
  });
export type Anchor = z.infer<typeof AnchorSchema>;

/** One anchor, or a synced Arabic and English pair. */
export const AnchorSetSchema = z
  .array(AnchorSchema)
  .min(1)
  .max(2)
  .refine((anchors) => new Set(anchors.map((a) => a.lang)).size === anchors.length, {
    message: "a synced pair needs one Arabic and one English anchor",
  });
export type AnchorSet = z.infer<typeof AnchorSetSchema>;
