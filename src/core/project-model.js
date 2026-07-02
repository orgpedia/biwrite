import { DEFAULT_SETTINGS } from "../app/config.js";
import { createId } from "../util/ids.js";
import { isoNow } from "../util/time.js";
import { createBlock } from "./block-model.js";

export function createProject(overrides = {}) {
  const now = isoNow();

  return {
    version: 1,
    projectId: createId("proj"),
    title: "Untitled Document",
    sourceLanguage: DEFAULT_SETTINGS.sourceLanguage,
    targetLanguage: DEFAULT_SETTINGS.targetLanguage,
    createdAt: now,
    updatedAt: now,
    settings: {
      viewMode: DEFAULT_SETTINGS.viewMode,
      markdownMode: {
        source: false,
        target: false
      },
      inputMode: structuredClone(DEFAULT_SETTINGS.inputMode)
    },
    translationConfig: {
      provider: "gemini",
      model: DEFAULT_SETTINGS.model,
      policyVersion: "policy_v1",
      glossaryVersion: "glossary_v1"
    },
    blocks: [createBlock()],
    ...structuredClone(overrides)
  };
}
