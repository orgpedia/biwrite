export function extractMarkdownFromGeminiResponse(response) {
  const text = response?.candidates?.[0]?.content?.parts?.map((part) => part.text || "").join("").trim();
  if (!text) {
    throw new Error("Gemini returned an empty response");
  }

  if (text.startsWith("```")) {
    return text.replace(/^```[a-z]*\n?/i, "").replace(/\n?```$/, "").trim();
  }

  return text;
}
