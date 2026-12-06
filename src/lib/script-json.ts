/** JSON that is safe inside a <script> element: every "<" is escaped, so no "</script>" can occur. */
export function scriptJson(value: unknown): string {
  return JSON.stringify(value).replaceAll("<", "\\u003c");
}
