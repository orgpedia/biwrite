function formatDictionary(title, data) {
  if (Array.isArray(data)) {
    return `${title}:\n${data.map((entry) => `- ${entry}`).join("\n")}`;
  }

  return `${title}:\n${Object.entries(data || {}).map(([key, value]) => `- ${key} => ${value}`).join("\n")}`;
}

export function buildPrompt({ markdown, sourceLanguage, targetLanguage, policy, glossaries }) {
  return [
    `Translate the following Markdown from ${sourceLanguage} to ${targetLanguage}.`,
    "Return Markdown only.",
    "Do not add explanations.",
    "Preserve Markdown structure exactly.",
    "Apply the translation policy exactly.",
    formatDictionary("Translate categories", policy.translate),
    formatDictionary("Transliterate categories", policy.transliterate),
    formatDictionary("Preserve categories", policy.preserve),
    formatDictionary("Translation glossary", glossaries.translation),
    formatDictionary("Transliteration dictionary", glossaries.transliteration),
    formatDictionary("Preservation dictionary", glossaries.preservation),
    "Input Markdown:",
    markdown
  ].join("\n\n");
}
