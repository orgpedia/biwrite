export function applyViewMode(workspace, mode) {
  workspace.classList.remove("source-only", "target-only");
  if (mode === "source-only") {
    workspace.classList.add("source-only");
  } else if (mode === "target-only") {
    workspace.classList.add("target-only");
  }
}
