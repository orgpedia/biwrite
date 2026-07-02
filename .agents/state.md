# BiWrite Workspace State

This file captures the current status of the project review as of July 2, 2026.

## Current Context
- **Objective:** Review specs and code for BiWrite bilingual writing software.
- **Completed Work:** Analyzed the specifications ([requirements.txt](file:///Users/mukund/orgpedia/biwrite/specs/requirements.txt), [tech.md](file:///Users/mukund/orgpedia/biwrite/specs/tech.md), [plan.md](file:///Users/mukund/orgpedia/biwrite/specs/plan.md)) and source files in `src/`.
- **Review Artifact Created:** Detailed review is documented in [code_and_spec_review.md](file:///Users/mukund/.gemini/antigravity-cli/brain/0d3b2767-11b7-455c-b52f-a7c148c39a4c/code_and_spec_review.md).

## Identified Gaps & Bugs
1. **No Tiptap Editor**: Uses raw `contenteditable` and deprecated `document.execCommand` instead of the specified Tiptap framework.
2. **Block ID Rotation (Data Loss)**: Pressing enter and typing generates a new ID on every keystroke, wiping out target-side translations.
3. **Markdown Mode Data Erasure**: Switching back from Markdown mode regenerates all block IDs, wiping out target-side translations.
4. **PDF Export Crash**: Uses `noopener` when opening the printable popup, which blocks access to writing the document HTML and throws errors.
5. **Formatting/Parser Issues**: Underline tags (`<u>`) are escaped before replacement; empty table cells are deleted; direct text nodes are ignored.
6. **No Tests**: Missing the unit and integration tests outlined in the specifications.

## Proposed Action Plan / Options
- **Option 1**: Fix critical data-loss bugs (block ID rotation during typing and Markdown mode block matching).
- **Option 2**: Refactor rich text editing components to integrate Tiptap.
- **Option 3**: Add automated unit and integration tests for serialization and document controller operations.
