function slugify(value) {
  return String(value || "document")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "") || "document";
}

export function projectFilename(project) {
  return `${slugify(project.title)}.biwrite.json`;
}

export function markdownFilename(project, languageCode) {
  return `${slugify(project.title)}.${languageCode}.md`;
}

export function pdfFilename(project, languageCode) {
  return `${slugify(project.title)}.${languageCode}.pdf`;
}
