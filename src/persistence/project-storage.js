import { projectFilename } from "./file-naming.js";

function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function saveProjectFile(project) {
  const payload = JSON.stringify(project, null, 2);
  const filename = projectFilename(project);

  if (window.showSaveFilePicker) {
    const handle = await window.showSaveFilePicker({
      suggestedName: filename,
      types: [
        {
          description: "BiWrite Project",
          accept: { "application/json": [".json"] }
        }
      ]
    });
    const writable = await handle.createWritable();
    await writable.write(payload);
    await writable.close();
    return;
  }

  downloadBlob(new Blob([payload], { type: "application/json" }), filename);
}

export async function openProjectFile() {
  if (window.showOpenFilePicker) {
    const [handle] = await window.showOpenFilePicker({
      multiple: false,
      types: [
        {
          description: "BiWrite Project",
          accept: { "application/json": [".json"] }
        }
      ]
    });
    const file = await handle.getFile();
    return JSON.parse(await file.text());
  }

  return new Promise((resolve, reject) => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = ".json,application/json";
    input.addEventListener("change", async () => {
      const file = input.files && input.files[0];
      if (!file) {
        reject(new Error("No file selected"));
        return;
      }

      resolve(JSON.parse(await file.text()));
    });
    input.click();
  });
}
