function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

function inlineMarkdownToHtml(text) {
  return escapeHtml(text)
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>')
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
    .replace(/\*([^*]+)\*/g, "<em>$1</em>")
    .replace(/<u>(.*?)<\/u>/g, "<u>$1</u>");
}

function blockMarkdownToHtml(markdown) {
  const value = String(markdown || "").trim();
  if (!value) {
    return "<p></p>";
  }

  if (value === "---") {
    return "<hr>";
  }

  const headingMatch = value.match(/^(#{1,6})\s+(.*)$/);
  if (headingMatch) {
    const level = headingMatch[1].length;
    return `<h${level}>${inlineMarkdownToHtml(headingMatch[2])}</h${level}>`;
  }

  if (value.startsWith("- ")) {
    const items = value.split("\n").filter(Boolean).map((line) => `<li>${inlineMarkdownToHtml(line.replace(/^- /, ""))}</li>`).join("");
    return `<ul>${items}</ul>`;
  }

  if (/^\d+\.\s/.test(value)) {
    const items = value.split("\n").filter(Boolean).map((line) => `<li>${inlineMarkdownToHtml(line.replace(/^\d+\.\s/, ""))}</li>`).join("");
    return `<ol>${items}</ol>`;
  }

  if (value.startsWith("|")) {
    const rows = value
      .split("\n")
      .filter(Boolean)
      .filter((line, index) => !(index === 1 && line.includes("---")))
      .map((line) => line.split("|").map((cell) => cell.trim()).filter(Boolean))
      .map((cells) => `<tr>${cells.map((cell) => `<td>${inlineMarkdownToHtml(cell)}</td>`).join("")}</tr>`)
      .join("");
    return `<table><tbody>${rows}</tbody></table>`;
  }

  return `<p>${inlineMarkdownToHtml(value)}</p>`;
}

export function renderBlocksToPrintableHtml(project, side) {
  const blocks = project.blocks
    .map((block) => (side === "source" ? block.sourceMarkdown : block.targetMarkdown))
    .map((markdown) => blockMarkdownToHtml(markdown))
    .join("\n");

  const language = side === "source" ? project.sourceLanguage : project.targetLanguage;

  return `<!doctype html>
<html lang="${language}">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>${escapeHtml(project.title)}</title>
    <link rel="stylesheet" href="${new URL("../styles/print.css", import.meta.url).href}">
  </head>
  <body>
    <header>
      <h1>${escapeHtml(project.title)}</h1>
      <p>${escapeHtml(language.toUpperCase())}</p>
    </header>
    <main>${blocks}</main>
  </body>
</html>`;
}
