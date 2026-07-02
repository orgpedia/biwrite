export function hasConflict(block) {
  if (!block.lastSyncedAt) {
    return false;
  }

  const syncedAt = Date.parse(block.lastSyncedAt);
  const sourceEditedAt = Date.parse(block.sourceEditedAt || 0);
  const targetEditedAt = Date.parse(block.targetEditedAt || 0);
  return sourceEditedAt > syncedAt && targetEditedAt > syncedAt;
}
