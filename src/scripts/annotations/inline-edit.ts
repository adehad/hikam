import { iconButton, toolbar, type IconName } from "./icons.ts";
import { el } from "./page.ts";

export type InlineEditOptions = {
  /** The element shown while not editing; hidden while the editor is open. */
  host: HTMLElement;
  /** Where the editor goes; defaults to right after the host. */
  place?: (editor: HTMLElement) => void;
  value: string;
  label: string;
  /** Enter saves (Shift+Enter breaks the line); otherwise Enter is a line break. */
  enterSaves?: boolean;
  placeholder?: string;
  /** Text styling to copy so the field looks like the text it replaces. */
  styleFrom?: HTMLElement;
  lang?: string;
  caret?: number;
  save: (value: string, editor: InlineEditor) => Promise<void>;
  /** Extra toolbar actions after save and cancel. */
  actions?: Array<{ icon: IconName; label: string; run: (editor: InlineEditor) => void }>;
  onClose?: () => void;
};

export type InlineEditor = {
  root: HTMLElement;
  field: HTMLTextAreaElement;
  /** A panel under the toolbar for extra fields; empty and hidden until used. */
  extra: HTMLElement;
  status: HTMLElement;
  close: () => void;
};

const TYPOGRAPHY = [
  "fontFamily",
  "fontSize",
  "fontWeight",
  "fontStyle",
  "lineHeight",
  "letterSpacing",
  "textAlign",
  "textAlignLast",
] as const;

const sizesToContent = CSS.supports("field-sizing", "content");
const MAC = /Mac|iPhone|iPad/.test(navigator.platform);

let open: InlineEditor | null = null;

/** Whether an inline editor is open anywhere on the page. */
export function isInlineEditing(): boolean {
  return open !== null;
}

/**
 * Turn `host` into a text field in place, with icon save and cancel.
 * Ctrl/Cmd+Enter saves; Escape cancels, asking a second press when there are
 * unsaved changes.
 */
export function inlineEdit(options: InlineEditOptions): InlineEditor | null {
  if (open) {
    open.field.focus();
    return null;
  }
  const { host } = options;
  const root = el("div", "inline-editor");
  const field = el("textarea", "inline-editor-field");
  field.value = options.value;
  field.setAttribute("aria-label", options.label);
  if (options.placeholder) field.placeholder = options.placeholder;
  if (options.lang) {
    field.lang = options.lang;
    field.dir = options.lang === "ar" ? "rtl" : "auto";
  }
  if (options.styleFrom) {
    const style = getComputedStyle(options.styleFrom);
    for (const property of TYPOGRAPHY) field.style[property] = style[property];
  }

  const status = el("p", "inline-editor-status");
  status.setAttribute("role", "status");
  const hint = el(
    "span",
    "inline-editor-hint",
    `${options.enterSaves ? "Enter" : MAC ? "⌘↵" : "Ctrl+Enter"} to save · Esc to cancel`,
  );
  const bar = toolbar(options.label, "inline-editor-bar");
  const extra = el("div", "inline-editor-extra");
  extra.hidden = true;

  let saving = false;
  let armedCancel = false;
  const editor: InlineEditor = { root, field, extra, status, close };
  const saveButton = iconButton("check", "Save", () => submit(), "primary");
  bar.append(
    saveButton,
    iconButton("close", "Cancel", () => cancel()),
  );
  for (const action of options.actions ?? []) {
    bar.append(iconButton(action.icon, action.label, () => action.run(editor)));
  }
  const foot = el("div", "inline-editor-foot");
  foot.append(bar, hint);
  root.append(field, foot, extra, status);

  async function submit(): Promise<void> {
    if (saving) return;
    saving = true;
    saveButton.setAttribute("aria-disabled", "true");
    status.textContent = "Saving…";
    try {
      await options.save(field.value, editor);
    } finally {
      saving = false;
      saveButton.removeAttribute("aria-disabled");
    }
  }

  function cancel(): void {
    const dirty = field.value !== options.value;
    if (dirty && !armedCancel) {
      armedCancel = true;
      status.textContent = "Unsaved changes. Press Esc again to discard them.";
      field.focus();
      return;
    }
    close();
  }

  function close(): void {
    if (open !== editor) return;
    open = null;
    root.remove();
    host.hidden = false;
    options.onClose?.();
  }

  root.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      cancel();
      return;
    }
    if (event.key !== "Enter" || event.target !== field) return;
    const modified = event.ctrlKey || event.metaKey;
    if (modified || (options.enterSaves && !event.shiftKey)) {
      event.preventDefault();
      // An IME confirms its candidate with Enter; that keypress is not a save.
      if (event.isComposing || event.keyCode === 229) return;
      void submit();
    }
  });
  field.addEventListener("input", () => {
    armedCancel = false;
    fitToContent(field);
  });

  host.hidden = true;
  if (options.place) options.place(root);
  else host.after(root);
  open = editor;
  fitToContent(field);
  field.focus({ preventScroll: true });
  // The root's scroll-padding keeps it clear of the top bar and the stuck headpiece.
  root.scrollIntoView({ block: "nearest" });
  const caret = Math.min(options.caret ?? field.value.length, field.value.length);
  field.setSelectionRange(caret, caret);
  return editor;
}

/** Grows the field to fit its text where the browser lacks CSS field-sizing. */
function fitToContent(field: HTMLTextAreaElement): void {
  if (sizesToContent) return;
  field.style.height = "auto";
  field.style.height = `${field.scrollHeight + field.offsetHeight - field.clientHeight}px`;
}
