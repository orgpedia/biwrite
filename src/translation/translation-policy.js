import { DEFAULT_TRANSLATION_POLICY } from "../app/config.js";

export function normalizePolicy(policy = {}) {
  return {
    translate: Array.isArray(policy.translate) ? policy.translate : DEFAULT_TRANSLATION_POLICY.translate,
    transliterate: Array.isArray(policy.transliterate) ? policy.transliterate : DEFAULT_TRANSLATION_POLICY.transliterate,
    preserve: Array.isArray(policy.preserve) ? policy.preserve : DEFAULT_TRANSLATION_POLICY.preserve
  };
}
