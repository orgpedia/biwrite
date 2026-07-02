import { createShell } from "../ui/shell.js";
import { Notifications } from "../ui/notifications.js";
import { createDialogRoot, confirmDialog } from "../ui/dialogs.js";
import { applyViewMode } from "../ui/split-view.js";
import { DocumentController } from "../core/document-controller.js";
import { createProject } from "../core/project-model.js";
import { PaneController } from "../editor/pane-controller.js";
import { bindFormatting } from "../editor/editor-toolbar.js";
import { applyMarkdownMode } from "../editor/markdown-mode.js";
import { loadSettings } from "../persistence/secure-settings.js";
import { saveProjectFile, openProjectFile } from "../persistence/project-storage.js";
import { SyncController } from "../sync/sync-controller.js";
import { describeInputMode } from "../input/input-mode-controller.js";
import { exportMarkdownToFolder } from "../persistence/folder-export.js";
import { choosePdfLanguage, exportPdf } from "../export/pdf-export.js";

async function main() {
  const root = document.querySelector("#app");
  const shell = createShell(root);
  const notifications = new Notifications(root);
  const dialog = createDialogRoot(root);
  const settings = await loadSettings();
  const documentController = new DocumentController(createProject({
    sourceLanguage: settings.sourceLanguage,
    targetLanguage: settings.targetLanguage,
    translationConfig: {
      provider: "gemini",
      model: settings.model,
      policyVersion: "policy_v1",
      glossaryVersion: "glossary_v1"
    }
  }));

  const sourcePane = new PaneController({
    side: "source",
    root: shell.sourceEditor,
    markdownInput: shell.sourceMarkdown,
    documentController
  });
  const targetPane = new PaneController({
    side: "target",
    root: shell.targetEditor,
    markdownInput: shell.targetMarkdown,
    documentController
  });
  sourcePane.attach();
  targetPane.attach();

  let focusedPane = sourcePane;
  shell.sourceEditor.addEventListener("focusin", () => { focusedPane = sourcePane; });
  shell.targetEditor.addEventListener("focusin", () => { focusedPane = targetPane; });
  shell.sourceMarkdown.addEventListener("focusin", () => { focusedPane = sourcePane; });
  shell.targetMarkdown.addEventListener("focusin", () => { focusedPane = targetPane; });

  const syncController = new SyncController({
    documentController,
    settingsProvider: loadSettings,
    confirmConflict: async () => confirmDialog(dialog, {
      title: "Conflict detected",
      message: "Both language versions changed after the last sync. Continue and keep the most recently edited side?",
      confirmText: "Continue"
    })
  });

  function render(project) {
    sourcePane.render(project);
    targetPane.render(project);
    shell.projectSummary.textContent = `${project.title} | ${project.sourceLanguage} -> ${project.targetLanguage} | ${project.blocks.length} blocks`;
    shell.sourceMeta.textContent = describeInputMode(project.settings.inputMode.source);
    shell.targetMeta.textContent = describeInputMode(project.settings.inputMode.target);
  }

  function setStatus(message) {
    shell.statusMessage.textContent = message;
  }

  documentController.addEventListener("change", (event) => {
    render(event.detail);
  });

  bindFormatting(shell.formattingToolbar, () => focusedPane);
  render(documentController.getProject());

  shell.toolbar.addEventListener("click", async (event) => {
    const button = event.target.closest("[data-action]");
    if (!button) {
      return;
    }

    try {
      const action = button.dataset.action;
      if (action === "new") {
        documentController.setProject(createProject({
          sourceLanguage: settings.sourceLanguage,
          targetLanguage: settings.targetLanguage
        }));
        setStatus("Created a new project.");
        return;
      }

      if (action === "open") {
        const project = await openProjectFile();
        documentController.setProject(project);
        setStatus("Project opened.");
        notifications.push("Project opened.");
        return;
      }

      if (action === "save") {
        await saveProjectFile(documentController.getProject());
        setStatus("Project saved.");
        notifications.push("Project saved.");
        return;
      }

      if (action === "save-to-folder") {
        const result = await exportMarkdownToFolder(documentController.getProject());
        setStatus(`Markdown exported: ${result.filenames.source}, ${result.filenames.target}`);
        notifications.push(result.mode === "directory" ? "Markdown files saved to selected folder." : "Markdown files downloaded.");
        return;
      }

      if (action === "export-pdf") {
        const project = documentController.getProject();
        const side = choosePdfLanguage(project);
        if (!side) {
          setStatus("PDF export cancelled.");
          return;
        }
        setStatus(`Preparing ${side} PDF...`);
        const result = await exportPdf(project, side);
        setStatus(`PDF export opened for printing: ${result.filename}`);
        notifications.push(`PDF export opened for ${side}.`);
        return;
      }

      if (action === "sync-current") {
        const blockId = focusedPane.getActiveBlockId();
        if (!blockId) {
          throw new Error("No active block found");
        }
        setStatus("Syncing current block...");
        await syncController.syncBlock(blockId, focusedPane.side);
        setStatus("Current block synced.");
        notifications.push("Current block synced.");
        return;
      }

      if (action === "sync-all") {
        setStatus("Syncing all dirty blocks...");
        const results = await syncController.syncDirtyBlocks();
        const failures = results.filter((result) => result.error).length;
        setStatus(`Sync finished. ${results.length - failures} succeeded, ${failures} failed.`);
        notifications.push(`Sync finished. ${results.length - failures} succeeded, ${failures} failed.`, failures ? "error" : "info");
        return;
      }

      if (action === "settings") {
        window.open(chrome.runtime.getURL("settings.html"), "_blank");
        return;
      }
    } catch (error) {
      setStatus(error.message);
      notifications.push(error.message, "error");
    }
  });

  shell.subtoolbar.addEventListener("click", async (event) => {
    const button = event.target.closest("[data-action]");
    if (!button) {
      return;
    }

    const action = button.dataset.action;
    if (action === "view-split") {
      applyViewMode(shell.workspace, "split");
      return;
    }
    if (action === "view-source") {
      applyViewMode(shell.workspace, "source-only");
      return;
    }
    if (action === "view-target") {
      applyViewMode(shell.workspace, "target-only");
      return;
    }
    if (action === "toggle-source-markdown") {
      sourcePane.toggleMarkdownMode(documentController.getProject());
      return;
    }
    if (action === "toggle-target-markdown") {
      targetPane.toggleMarkdownMode(documentController.getProject());
      return;
    }
    if (action === "apply-source-markdown") {
      await applyMarkdownMode(sourcePane);
      setStatus("Source Markdown applied.");
      return;
    }
    if (action === "apply-target-markdown") {
      await applyMarkdownMode(targetPane);
      setStatus("Target Markdown applied.");
    }
  });
}

main().catch((error) => {
  console.error(error);
});
