import { createId } from "../util/ids.js";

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

function htmlToInlineMarkdown(html) {
  const node = document.createElement("div");
  node.innerHTML = html;

  function visit(element) {
    if (element.nodeType === Node.TEXT_NODE) {
      return element.textContent || "";
    }

    if (element.nodeType !== Node.ELEMENT_NODE) {
      return "";
    }

    const content = Array.from(element.childNodes).map(visit).join("");
    const tag = element.tagName.toLowerCase();

    switch (tag) {
      case "strong":
      case "b":
        return `**${content}**`;
      case "em":
      case "i":
        return `*${content}*`;
      case "u":
        return `<u>${content}</u>`;
      case "a":
        return `[${content}](${element.getAttribute("href") || ""})`;
      case "br":
        return "\n";
      default:
        return content;
    }
  }

  return Array.from(node.childNodes).map(visit).join("").trim();
}

function blockElementToMarkdown(element) {
  const tag = element.tagName.toLowerCase();
  const inner = htmlToInlineMarkdown(element.innerHTML);

  if (/^h[1-6]$/.test(tag)) {
    const level = Number(tag[1]);
    return `${"#".repeat(level)} ${inner}`.trim();
  }

  if (tag === "ul") {
    return Array.from(element.children)
      .map((child) => `- ${htmlToInlineMarkdown(child.innerHTML)}`)
      .join("\n");
  }

  if (tag === "ol") {
    return Array.from(element.children)
      .map((child, index) => `${index + 1}. ${htmlToInlineMarkdown(child.innerHTML)}`)
      .join("\n");
  }

  if (tag === "hr") {
    return "---";
  }

  if (tag === "table") {
    const rows = Array.from(element.querySelectorAll("tr")).map((row) =>
      `| ${Array.from(row.children).map((cell) => htmlToInlineMarkdown(cell.innerHTML)).join(" | ")} |`
    );

    if (rows.length > 0) {
      const columns = Array.from(element.querySelectorAll("tr")[0].children).length;
      rows.splice(1, 0, `| ${Array(columns).fill("---").join(" | ")} |`);
    }

    return rows.join("\n");
  }

  return inner;
}

function markdownBlockToHtml(markdown, type = "paragraph", blockId = createId("b")) {
  const value = String(markdown || "").trim();

  if (type === "hr" || value === "---") {
    return `<hr data-block-id="${blockId}">`;
  }

  if (value.startsWith("#")) {
    const match = value.match(/^(#{1,6})\s+(.*)$/);
    if (match) {
      const level = match[1].length;
      return `<h${level} data-block-id="${blockId}">${inlineMarkdownToHtml(match[2])}</h${level}>`;
    }
  }

  if (value.startsWith("- ")) {
    const items = value.split("\n").filter(Boolean).map((line) => line.replace(/^- /, ""));
    return `<ul data-block-id="${blockId}">${items.map((item) => `<li>${inlineMarkdownToHtml(item)}</li>`).join("")}</ul>`;
  }

  if (/^\d+\.\s/.test(value)) {
    const items = value.split("\n").filter(Boolean).map((line) => line.replace(/^\d+\.\s/, ""));
    return `<ol data-block-id="${blockId}">${items.map((item) => `<li>${inlineMarkdownToHtml(item)}</li>`).join("")}</ol>`;
  }

  if (value.startsWith("|")) {
    const lines = value.split("\n").filter(Boolean);
    const contentLines = lines.filter((line, index) => !(index === 1 && /^|\s*---/.test(line)));
    const rows = contentLines
      .map((line) => line.split("|").map((cell) => cell.trim()).filter(Boolean))
      .map((cells) => `<tr>${cells.map((cell) => `<td>${inlineMarkdownToHtml(cell)}</td>`).join("")}</tr>`)
      .join("");
    return `<table data-block-id="${blockId}"><tbody>${rows}</tbody></table>`;
  }

  return `<p data-block-id="${blockId}">${inlineMarkdownToHtml(value)}</p>`;
}

function guessBlockType(markdown) {
  const value = String(markdown || "").trim();
  if (value === "---") {
    return "hr";
  }
  if (/^#{1,6}\s/.test(value)) {
    return "heading";
  }
  if (value.startsWith("- ")) {
    return "bullet_list";
  }
  if (/^\d+\.\s/.test(value)) {
    return "ordered_list";
  }
  if (value.startsWith("|")) {
    return "table";
  }
  return "paragraph";
}

export function serializeEditorRoot(root) {
  const children = Array.from(root.children).filter((child) => child.nodeType === Node.ELEMENT_NODE);
  if (children.length === 0) {
    const text = (root.innerText || root.textContent || "").trim();
    return [{
      id: root.dataset.blockId || createId("b"),
      type: "paragraph",
      markdown: text
    }];
  }

  return children.map((element) => ({
    id: element.dataset.blockId || createId("b"),
    type: guessBlockType(blockElementToMarkdown(element)),
    markdown: blockElementToMarkdown(element)
  }));
}

export function renderBlocksToHtml(blocks, side) {
  return blocks
    .map((block) => markdownBlockToHtml(side === "source" ? block.sourceMarkdown : block.targetMarkdown, block.type, block.id))
    .join("");
}

export function renderDocumentMarkdown(blocks, side) {
  return blocks
    .map((block) => (side === "source" ? block.sourceMarkdown : block.targetMarkdown) || "")
    .join("\n\n");
}

export function parseMarkdownDocument(markdown) {
  const raw = String(markdown || "").replace(/\r\n/g, "\n").trim();
  if (!raw) {
    return [{ id: createId("b"), type: "paragraph", markdown: "" }];
  }

  const parts = raw.split(/\n{2,}/).map((entry) => entry.trim()).filter(Boolean);
  return parts.map((part) => ({
    id: createId("b"),
    type: guessBlockType(part),
    markdown: part
  }));
}
