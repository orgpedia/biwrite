import { buildPrompt } from "../translation/prompt-builder.js";
import { translateWithGemini } from "../translation/gemini-client.js";
import { extractMarkdownFromGeminiResponse } from "../translation/response-validator.js";
import { getCachedTranslation, setCachedTranslation } from "./translation-memory.js";
import { hasConflict } from "./conflict-detector.js";

export class SyncController {
  constructor({ documentController, settingsProvider, confirmConflict }) {
    this.documentController = documentController;
    this.settingsProvider = settingsProvider;
    this.confirmConflict = confirmConflict;
  }

  async syncBlock(blockId, editedSideOverride = null) {
    const block = this.documentController.getBlockById(blockId);
    if (!block) {
      throw new Error("Block not found");
    }

    if (hasConflict(block)) {
      const approved = await this.confirmConflict(block);
      if (!approved) {
        this.documentController.markConflict(block.id);
        return { skipped: true, reason: "conflict" };
      }
    }

    const settings = await this.settingsProvider();
    const editedSide = editedSideOverride || block.lastEditedSide || "source";
    const sourceLanguage = editedSide === "source" ? settings.sourceLanguage : settings.targetLanguage;
    const targetLanguage = editedSide === "source" ? settings.targetLanguage : settings.sourceLanguage;
    const markdown = editedSide === "source" ? block.sourceMarkdown : block.targetMarkdown;
    const hash = editedSide === "source" ? block.sourceHash : block.targetHash;
    const cacheArgs = {
      hash,
      sourceLanguage,
      targetLanguage,
      model: settings.model,
      policyVersion: "policy_v1",
      glossaryVersion: "glossary_v1"
    };
    const cached = await getCachedTranslation(cacheArgs);
    if (cached) {
      await this.documentController.applyTranslation(block.id, editedSide, cached);
      return { cached: true };
    }

    const prompt = buildPrompt({
      markdown,
      sourceLanguage,
      targetLanguage,
      policy: settings.translationPolicy,
      glossaries: settings.glossaries
    });
    const response = await translateWithGemini({
      apiKey: settings.apiKey,
      model: settings.model,
      prompt
    });
    const translated = extractMarkdownFromGeminiResponse(response);
    await this.documentController.applyTranslation(block.id, editedSide, translated);
    await setCachedTranslation(cacheArgs, translated);
    return { cached: false };
  }

  async syncDirtyBlocks() {
    const blocks = this.documentController.getProject().blocks.filter((block) => block.syncStatus === "dirty" || hasConflict(block));
    const results = [];

    for (const block of blocks) {
      try {
        results.push({ blockId: block.id, ...(await this.syncBlock(block.id)) });
      } catch (error) {
        this.documentController.markError(block.id, error.message);
        results.push({ blockId: block.id, error: error.message });
      }
    }

    return results;
  }
}
