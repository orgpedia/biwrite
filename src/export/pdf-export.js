import { pdfFilename } from "../persistence/file-naming.js";
import { renderBlocksToPrintableHtml } from "./html-renderer.js";

export function choosePdfLanguage(project) {
  const source = project.sourceLanguage;
  const target = project.targetLanguage;
  const answer = window.prompt(`Export PDF for which language? Type "${source}" or "${target}"`, target);
  if (!answer) {
    return null;
  }

  const normalized = answer.trim().toLowerCase();
  if (normalized === source.toLowerCase()) {
    return "source";
  }
  if (normalized === target.toLowerCase()) {
    return "target";
  }

  throw new Error(`Choose either ${source} or ${target}`);
}

export async function exportPdf(project, side) {
  const html = renderBlocksToPrintableHtml(project, side);
  const filename = pdfFilename(project, side === "source" ? project.sourceLanguage : project.targetLanguage);
  const popup = window.open("", "_blank", "noopener,noreferrer,width=900,height=1000");
  if (!popup) {
    throw new Error("Popup blocked. Allow popups to export PDF.");
  }

  popup.document.open();
  popup.document.write(html);
  popup.document.close();
  popup.document.title = filename;

  await new Promise((resolve) => {
    popup.addEventListener("load", () => resolve(), { once: true });
    setTimeout(resolve, 400);
  });

  popup.focus();
  popup.print();
  return { filename };
}
