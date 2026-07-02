import { createProject } from "./project-model.js";
import { createBlock } from "./block-model.js";
import { isoNow } from "../util/time.js";
import { sha256 } from "../util/hashes.js";

export class DocumentController extends EventTarget {
  constructor(project = createProject()) {
    super();
    this.project = project;
  }

  getProject() {
    return structuredClone(this.project);
  }

  setProject(project) {
    this.project = structuredClone(project);
    this.touchProject();
    this.emitChange();
  }

  touchProject() {
    this.project.updatedAt = isoNow();
  }

  ensureBlocks() {
    if (!Array.isArray(this.project.blocks) || this.project.blocks.length === 0) {
      this.project.blocks = [createBlock()];
    }
  }

  async replaceBlocks(nextBlocks) {
    this.project.blocks = nextBlocks.map((block) => structuredClone(block));
    await this.rehashAll();
    this.touchProject();
    this.emitChange();
  }

  getBlockIndexById(blockId) {
    return this.project.blocks.findIndex((block) => block.id === blockId);
  }

  getBlockById(blockId) {
    return this.project.blocks[this.getBlockIndexById(blockId)] || null;
  }

  async updateSideFromBlocks(side, blocks) {
    const sideKey = side === "source" ? "sourceMarkdown" : "targetMarkdown";
    const hashKey = side === "source" ? "sourceHash" : "targetHash";
    const editedAtKey = side === "source" ? "sourceEditedAt" : "targetEditedAt";
    const current = this.project.blocks;
    const byId = new Map(current.map((block) => [block.id, block]));
    const next = [];

    for (const incoming of blocks) {
      const existing = incoming.id ? byId.get(incoming.id) : null;
      const block = structuredClone(existing || createBlock());
      block.id = incoming.id || block.id;
      block.type = incoming.type || block.type;
      block[sideKey] = incoming.markdown || "";
      block.lastEditedSide = side;
      block[editedAtKey] = isoNow();
      block.syncStatus = "dirty";
      block.conflict = block.conflict || false;
      block.error = null;
      block[hashKey] = await sha256(block[sideKey]);
      next.push(block);
    }

    this.project.blocks = next.length ? next : [createBlock()];
    this.touchProject();
    this.emitChange();
  }

  async applyTranslation(blockId, editedSide, translatedMarkdown) {
    const index = this.getBlockIndexById(blockId);
    if (index < 0) {
      return null;
    }

    const targetSide = editedSide === "source" ? "target" : "source";
    const block = this.project.blocks[index];
    const markdownKey = targetSide === "source" ? "sourceMarkdown" : "targetMarkdown";
    const hashKey = targetSide === "source" ? "sourceHash" : "targetHash";
    block[markdownKey] = translatedMarkdown;
    block[hashKey] = await sha256(translatedMarkdown);
    block.lastSyncedAt = isoNow();
    block.syncStatus = "synced";
    block.conflict = false;
    block.error = null;
    this.touchProject();
    this.emitChange();
    return structuredClone(block);
  }

  markConflict(blockId, message = "Conflict detected") {
    const block = this.getBlockById(blockId);
    if (!block) {
      return null;
    }

    block.syncStatus = "conflict";
    block.conflict = true;
    block.error = message;
    this.touchProject();
    this.emitChange();
    return structuredClone(block);
  }

  markError(blockId, message) {
    const block = this.getBlockById(blockId);
    if (!block) {
      return null;
    }

    block.syncStatus = "error";
    block.error = message;
    this.touchProject();
    this.emitChange();
    return structuredClone(block);
  }

  async rehashAll() {
    for (const block of this.project.blocks) {
      block.sourceHash = await sha256(block.sourceMarkdown || "");
      block.targetHash = await sha256(block.targetMarkdown || "");
    }
  }

  emitChange() {
    this.dispatchEvent(new CustomEvent("change", { detail: this.getProject() }));
  }
}
