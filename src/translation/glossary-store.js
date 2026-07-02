import { DEFAULT_GLOSSARIES } from "../app/config.js";

export function normalizeGlossaries(glossaries = {}) {
  return {
    translation: glossaries.translation || DEFAULT_GLOSSARIES.translation,
    transliteration: glossaries.transliteration || DEFAULT_GLOSSARIES.transliteration,
    preservation: glossaries.preservation || DEFAULT_GLOSSARIES.preservation
  };
}
