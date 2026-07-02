import { loadSettings, saveSettings } from "../persistence/secure-settings.js";
import { normalizePolicy } from "../translation/translation-policy.js";
import { normalizeGlossaries } from "../translation/glossary-store.js";

function stringifyMapping(mapping) {
  return Object.entries(mapping || {}).map(([key, value]) => `${key} => ${value}`).join("\n");
}

function parseMapping(value) {
  return value
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .reduce((accumulator, line) => {
      const [key, ...rest] = line.split("=>");
      if (key && rest.length) {
        accumulator[key.trim()] = rest.join("=>").trim();
      }
      return accumulator;
    }, {});
}

function parseList(value) {
  return value.split("\n").map((line) => line.trim()).filter(Boolean);
}

async function main() {
  const form = document.querySelector("#settings-form");
  const status = document.querySelector("#settings-status");
  const settings = await loadSettings();
  const policy = normalizePolicy(settings.translationPolicy);
  const glossaries = normalizeGlossaries(settings.glossaries);

  form.apiKey.value = settings.apiKey || "";
  form.model.value = settings.model || "";
  form.sourceLanguage.value = settings.sourceLanguage || "";
  form.targetLanguage.value = settings.targetLanguage || "";
  form.translateCategories.value = policy.translate.join("\n");
  form.transliterateCategories.value = policy.transliterate.join("\n");
  form.preserveCategories.value = policy.preserve.join("\n");
  form.translationGlossary.value = stringifyMapping(glossaries.translation);
  form.transliterationGlossary.value = stringifyMapping(glossaries.transliteration);
  form.preservationGlossary.value = Array.isArray(glossaries.preservation) ? glossaries.preservation.join("\n") : "";

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const next = {
      ...settings,
      apiKey: form.apiKey.value.trim(),
      model: form.model.value.trim(),
      sourceLanguage: form.sourceLanguage.value.trim(),
      targetLanguage: form.targetLanguage.value.trim(),
      translationPolicy: normalizePolicy({
        translate: parseList(form.translateCategories.value),
        transliterate: parseList(form.transliterateCategories.value),
        preserve: parseList(form.preserveCategories.value)
      }),
      glossaries: normalizeGlossaries({
        translation: parseMapping(form.translationGlossary.value),
        transliteration: parseMapping(form.transliterationGlossary.value),
        preservation: parseList(form.preservationGlossary.value)
      })
    };

    await saveSettings(next);
    status.textContent = "Settings saved.";
  });
}

main();
