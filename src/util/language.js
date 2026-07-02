export function normalizeLanguageCode(value, fallback = "en") {
  return String(value || fallback).trim().toLowerCase();
}

export function otherSide(side) {
  return side === "source" ? "target" : "source";
}

export function directionFromSide(side) {
  return side === "source" ? "source_to_target" : "target_to_source";
}
