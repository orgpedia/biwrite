import { createId } from "../util/ids.js";
import { isoNow } from "../util/time.js";

export function createBlock(overrides = {}) {
  const now = isoNow();

  return {
    id: createId("b"),
    type: "paragraph",
    sourceMarkdown: "",
    targetMarkdown: "",
    sourceHash: "",
    targetHash: "",
    lastEditedSide: "source",
    sourceEditedAt: now,
    targetEditedAt: now,
    lastSyncedAt: now,
    syncStatus: "synced",
    conflict: false,
    error: null,
    ...structuredClone(overrides)
  };
}
