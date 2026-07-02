import { serializeEditorRoot, renderBlocksToHtml, renderDocumentMarkdown, parseMarkdownDocument } from "../markdown/markdown-service.js";

export class PaneController {
  constructor({ side, root, markdownInput, documentController }) {
    this.side = side;
    this.root = root;
    this.markdownInput = markdownInput;
    this.documentController = documentController;
    this.mode = "rich";
    this.skipNextRender = false;
    this.onInput = this.onInput.bind(this);
    this.onSelectionChange = this.onSelectionChange.bind(this);
  }

  attach() {
    this.root.addEventListener("input", this.onInput);
    document.addEventListener("selectionchange", this.onSelectionChange);
  }

  detach() {
    this.root.removeEventListener("input", this.onInput);
    document.removeEventListener("selectionchange", this.onSelectionChange);
  }

  render(project) {
    if (this.skipNextRender) {
      this.skipNextRender = false;
      return;
    }

    if (this.mode === "markdown") {
      this.markdownInput.value = renderDocumentMarkdown(project.blocks, this.side);
      return;
    }

    this.root.innerHTML = renderBlocksToHtml(project.blocks, this.side);
  }

  async onInput() {
    if (this.mode !== "rich") {
      return;
    }

    this.skipNextRender = true;
    const blocks = serializeEditorRoot(this.root);
    await this.documentController.updateSideFromBlocks(this.side, blocks);
  }

  onSelectionChange() {
    const activeElement = document.activeElement;
    if (activeElement !== this.root) {
      return;
    }

    this.highlightActiveBlock();
  }

  highlightActiveBlock() {
    const selection = document.getSelection();
    const rangeNode = selection?.anchorNode;
    const activeBlock = rangeNode?.nodeType === Node.ELEMENT_NODE
      ? rangeNode.closest?.("[data-block-id]")
      : rangeNode?.parentElement?.closest?.("[data-block-id]");

    this.root.querySelectorAll(".active-block").forEach((node) => node.classList.remove("active-block"));
    if (activeBlock) {
      activeBlock.classList.add("active-block");
    }
  }

  getActiveBlockId() {
    const current = this.root.querySelector(".active-block");
    return current?.dataset.blockId || this.root.querySelector("[data-block-id]")?.dataset.blockId || null;
  }

  toggleMarkdownMode(project) {
    if (this.mode === "rich") {
      this.mode = "markdown";
      this.root.hidden = true;
      this.markdownInput.hidden = false;
      this.markdownInput.value = renderDocumentMarkdown(project.blocks, this.side);
      return;
    }

    this.mode = "rich";
    this.root.hidden = false;
    this.markdownInput.hidden = true;
    this.root.innerHTML = renderBlocksToHtml(project.blocks, this.side);
  }

  async applyMarkdown() {
    const blocks = parseMarkdownDocument(this.markdownInput.value);
    await this.documentController.updateSideFromBlocks(this.side, blocks);
  }
}
