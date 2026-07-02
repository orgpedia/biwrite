import { markdownFilename } from "./file-naming.js";
import { loadDirectoryHandle, saveDirectoryHandle } from "./folder-handle-store.js";
import { renderDocumentMarkdown } from "../markdown/markdown-service.js";

async function ensurePermission(handle) {
  if (!handle || !handle.queryPermission || !handle.requestPermission) {
    return !!handle;
  }

  const options = { mode: "readwrite" };
  if ((await handle.queryPermission(options)) === "granted") {
    return true;
  }

  return (await handle.requestPermission(options)) === "granted";
}

async function selectDirectory() {
  if (!window.showDirectoryPicker) {
    return null;
  }

  const handle = await window.showDirectoryPicker({ mode: "readwrite" });
  await saveDirectoryHandle(handle);
  return handle;
}

async function getDirectoryHandle() {
  const stored = await loadDirectoryHandle().catch(() => null);
  if (stored && await ensurePermission(stored)) {
    return stored;
  }

  const selected = await selectDirectory();
  if (selected && await ensurePermission(selected)) {
    return selected;
  }

  return null;
}

function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

async function writeFileToDirectory(handle, filename, contents) {
  const fileHandle = await handle.getFileHandle(filename, { create: true });
  const writable = await fileHandle.createWritable();
  await writable.write(contents);
  await writable.close();
}

export async function exportMarkdownToFolder(project) {
  const sourceMarkdown = renderDocumentMarkdown(project.blocks, "source");
  const targetMarkdown = renderDocumentMarkdown(project.blocks, "target");
  const filenames = {
    source: markdownFilename(project, project.sourceLanguage),
    target: markdownFilename(project, project.targetLanguage)
  };

  const handle = await getDirectoryHandle();
  if (handle) {
    await writeFileToDirectory(handle, filenames.source, sourceMarkdown);
    await writeFileToDirectory(handle, filenames.target, targetMarkdown);
    return { mode: "directory", filenames };
  }

  downloadBlob(new Blob([sourceMarkdown], { type: "text/markdown" }), filenames.source);
  downloadBlob(new Blob([targetMarkdown], { type: "text/markdown" }), filenames.target);
  return { mode: "download", filenames };
}
