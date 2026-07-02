export const APP_NAME = "BiWrite";
export const PROJECT_FILE_EXTENSION = ".biwrite.json";
export const DEFAULT_PROJECT_FILENAME = `document${PROJECT_FILE_EXTENSION}`;
export const DEFAULT_MODEL = "gemini-2.5-flash";
export const DEFAULT_LANGUAGES = {
  source: "en",
  target: "mr"
};

export const DEFAULT_TRANSLATION_POLICY = {
  translate: ["body_text", "headings", "government_departments", "legal_terminology"],
  transliterate: ["person_names", "organization_names", "place_names", "addresses"],
  preserve: ["urls", "email_addresses", "file_names", "numbers", "ids", "reference_numbers", "product_names"]
};

export const DEFAULT_GLOSSARIES = {
  translation: {
    "Finance Department": "वित्त विभाग"
  },
  transliteration: {
    Mukund: "मुकुंद"
  },
  preservation: ["GSTIN", "ISO 9001", "report.pdf"]
};

export const DEFAULT_SETTINGS = {
  apiKey: "",
  model: DEFAULT_MODEL,
  sourceLanguage: DEFAULT_LANGUAGES.source,
  targetLanguage: DEFAULT_LANGUAGES.target,
  viewMode: "split",
  inputMode: {
    source: "native",
    target: "ime"
  },
  translationPolicy: DEFAULT_TRANSLATION_POLICY,
  glossaries: DEFAULT_GLOSSARIES
};
