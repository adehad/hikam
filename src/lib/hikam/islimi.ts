/**
 * One repeat of the islīmī scroll that grounds the headpiece and the ʿunwān:
 * a running stem whose tendrils curl into each bay, with split palmettes at
 * the crests. In user units; the stem enters and leaves at mid-height, so
 * repeats join edge to edge.
 */
export const ISLIMI = {
  width: 64,
  height: 58,
  stems: [
    "M0 29C10.7 15 21.3 15 32 29S53.3 43 64 29",
    "M22 21.5C26 32 22 44 15 44 10 44 9 38 13 36.5 15.5 35.7 17 38 15.5 39.5",
    "M42 36.5C38 26 42 14 49 14 54 14 55 20 51 21.5 48.5 22.3 47 20 48.5 18.5",
  ],
  leaves: [
    "M10 20.5C5 18 3.5 12 6 7.5 7.5 11 9.5 12.5 11.5 12.8 11 10 12 7.5 14.5 6 15 10 14 15 10 20.5Z",
    "M54 37.5C59 40 60.5 46 58 50.5 56.5 47 54.5 45.5 52.5 45.2 53 48 52 50.5 49.5 52 49 48 50 43 54 37.5Z",
    "M26 25C29 22 33 21.5 36 23 33 23.4 30.5 24.6 28.6 27 27.8 26 27 25.4 26 25Z",
  ],
  buds: [
    [15.5, 39.5],
    [48.5, 18.5],
  ],
} as const;
