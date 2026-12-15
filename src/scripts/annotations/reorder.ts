import { z } from "zod";
import { ApiError, api } from "../../lib/api-client.ts";
import type { CommentarySegment } from "../../schema/commentary.ts";
import { iconButton } from "./icons.ts";
import { el, type AphorismPage } from "./page.ts";

type Step = -1 | 1;

const MOVES = [
  { step: -1, icon: "up", label: "Move up" },
  { step: 1, icon: "down", label: "Move down" },
] as const;

/** A work's order as last saved, and the generation of the moves still queued against it. */
type Saved = { ids: string[]; generation: number; inFlight: number };

/**
 * The move up and move down buttons on a work's segments in the panel. A move
 * shows at once and is saved behind it, one save at a time; when a save fails
 * the work's last saved order comes back, with the reason beside the segment.
 */
export function segmentMoves(page: AphorismPage): (segment: CommentarySegment) => HTMLElement[] {
  const status = el("p", "move-status");
  status.setAttribute("role", "status");
  let statusOn: string | null = null;
  const saved = new Map<string, Saved>();
  let queue: Promise<void> = Promise.resolve();

  const order = (workId: string) => page.segments(workId).map((s) => s.id);

  const arrange = (workId: string, ids: readonly string[]): void => {
    const work = page.works.find((w) => w.workId === workId);
    if (!work) return;
    const byId = new Map(work.segments.map((s) => [s.id, s]));
    work.segments = ids.flatMap((id, position) => {
      const segment = byId.get(id);
      return segment ? [{ ...segment, position }] : [];
    });
    page.renderWorks();
  };

  const say = (text: string, error: boolean): void => {
    status.classList.toggle("visually-hidden", !error);
    status.classList.toggle("move-error", error);
    status.textContent = text;
  };

  const move = (segment: CommentarySegment, step: Step): void => {
    const { workId, id } = segment;
    const ids = order(workId);
    const from = ids.indexOf(id);
    const to = from + step;
    if (from < 0 || to < 0 || to >= ids.length) return;
    const next = ids.toSpliced(from, 1).toSpliced(to, 0, id);
    const state = saved.get(workId) ?? { ids, generation: 0, inFlight: 0 };
    saved.set(workId, state);
    state.inFlight++;
    const generation = state.generation;

    statusOn = id;
    arrange(workId, next);
    refocus(id, step);
    say(`Moved to ${to + 1} of ${next.length}.`, false);

    const save = async (): Promise<void> => {
      try {
        if (generation !== state.generation) return;
        await api(
          `/hikam/${page.hikmahId}/commentaries/${encodeURIComponent(workId)}/order`,
          z.null(),
          { method: "PUT", json: { ids: next } },
        );
        state.ids = next;
      } catch (error) {
        state.generation++;
        statusOn = id;
        arrange(workId, state.ids);
        refocus(id, step);
        say(notMoved(error), true);
      } finally {
        if (--state.inFlight === 0) saved.delete(workId);
      }
    };
    queue = queue.then(save);
  };

  return (segment) => {
    const ids = order(segment.workId);
    if (ids.length < 2) return [];
    const at = ids.indexOf(segment.id);
    const buttons: HTMLElement[] = MOVES.map(({ step, icon, label }) => {
      const button = iconButton(icon, label, () => move(segment, step), "master-only segment-move");
      button.dataset["move"] = String(step);
      button.disabled = at + step < 0 || at + step >= ids.length;
      return button;
    });
    if (statusOn === segment.id) buttons.unshift(status);
    return buttons;
  };
}

/** Keeps focus on the moved segment's button, or its other move once it reaches an end. */
function refocus(id: string, step: Step): void {
  const active = document.activeElement;
  if (active !== document.body && !active?.closest("[data-work]")) return;
  const block = document.getElementById(`segment-${id}`);
  const button = (s: Step) => block?.querySelector<HTMLButtonElement>(`[data-move="${s}"]`);
  const wanted = button(step);
  (wanted && !wanted.disabled ? wanted : button(-step as Step))?.focus();
}

function notMoved(error: unknown): string {
  if (!(error instanceof ApiError)) return "Not moved.";
  if (error.status === 409)
    return "Not moved: the work's segments changed elsewhere. Reload the page.";
  return `Not moved: ${error.message}`;
}
