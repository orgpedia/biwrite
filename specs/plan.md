# BiWrite MVP Plan

## Purpose

This document defines the MVP implementation plan only.

It answers:

-   which files exist in MVP
-   what each file does
-   what the core JSON schemas are
-   what the main user flows are
-   how correctness will be validated

Assumptions:

-   pure JavaScript
-   Chrome extension using Manifest V3
-   Tiptap in vanilla JavaScript
-   user-initiated translation only
-   browser or OS IME for Marathi input in MVP

------------------------------------------------------------------------

# 1. MVP Scope

The MVP includes:

-   two-pane rich-text editor
-   source and target language configuration
-   canonical in-memory document model
-   block-based Markdown storage
-   manual `Sync Current Block`
-   manual `Sync All`
-   Gemini-based translation
-   translation policy and glossaries
-   project save/open
-   Markdown export to selected folder
-   PDF export for source or target language
-   optional advanced Markdown mode

The MVP excludes:

-   auto-sync after idle
-   auto-sync on paragraph exit
-   embedded phonetic transliteration library
-   bilingual side-by-side PDF export
-   collaboration
-   version history
-   track changes

------------------------------------------------------------------------

# 2. How We Validate Correctness

Yes, tests should be written, but not everywhere at once.

The MVP should use three validation layers:

## 2.1 Unit Tests

Write unit tests for logic-heavy modules that do not require the full
editor UI.

Priority unit test targets:

-   block creation and update logic
-   hash generation
-   file naming
-   translation memory keys
-   prompt builder output
-   response validator behavior
-   conflict detection
-   project serialization and deserialization

## 2.2 Integration Tests

Write integration tests for cross-module workflows.

Priority integration test targets:

-   rich text to Markdown round-trip
-   Markdown to rich text reload
-   `Sync Current Block`
-   `Sync All`
-   save then open project
-   export Markdown files
-   sync behavior when the editable pane contains direct text nodes
    rather than explicit paragraph elements

## 2.3 Manual Validation

Some risks need manual validation in Chrome because they depend on real
editor and browser behavior.

Priority manual checks:

-   Marathi Unicode typing
-   IME typing in browser window
-   cursor movement and backspace in Marathi
-   copy/paste behavior
-   PDF print quality
-   folder selection and export permissions
-   typing plain text into an empty pane and syncing immediately

## 2.4 Testing Strategy for MVP

Recommended rule:

-   write unit tests for pure logic modules as they are built
-   add integration tests once the first end-to-end editor flow exists
-   use manual test checklists for Unicode, IME, and PDF behavior

The goal is not “test everything first.” The goal is to put tests around
the parts most likely to break silently.

------------------------------------------------------------------------

# 3. MVP File List

Only the following files are planned for the MVP.

```text
biwrite/
  specs/
    requirements.txt
    tech.md
    plan.md
  src/
    manifest.json
    editor.html
    settings.html
    styles/
      base.css
      editor.css
      print.css
    app/
      main.js
      config.js
    core/
      project-model.js
      block-model.js
      document-controller.js
    editor/
      create-editor.js
      editor-schema.js
      editor-toolbar.js
      pane-controller.js
      markdown-mode.js
    markdown/
      markdown-service.js
      block-serializer.js
      block-parser.js
    sync/
      sync-controller.js
      conflict-detector.js
      translation-memory.js
    translation/
      gemini-client.js
      prompt-builder.js
      response-validator.js
      translation-policy.js
      glossary-store.js
    input/
      input-mode-controller.js
    persistence/
      project-storage.js
      folder-export.js
      file-naming.js
      secure-settings.js
    export/
      pdf-export.js
      html-renderer.js
    ui/
      shell.js
      split-view.js
      dialogs.js
      notifications.js
    util/
      ids.js
      hashes.js
      time.js
      language.js
```

------------------------------------------------------------------------

# 4. MVP File Responsibilities

## App

### `src/manifest.json`

-   Chrome extension manifest
-   declares permissions and entry pages

### `src/editor.html`

-   main editor page
-   hosts the two editor panes and toolbar

### `src/settings.html`

-   settings page for API key, languages, policy, glossaries, and export
    preferences

### `src/app/main.js`

-   application bootstrap
-   initializes settings, project model, editor panes, and UI

### `src/app/config.js`

-   shared constants
-   default settings
-   feature flags for MVP

## Core

### `src/core/project-model.js`

-   defines project shape
-   creates new project objects
-   validates project-level fields

### `src/core/block-model.js`

-   defines block shape
-   creates and updates blocks
-   manages sync state flags

### `src/core/document-controller.js`

-   central in-memory document coordinator
-   reads and writes project and block state
-   exposes data to editor, translation, save, and export flows

## Editor

### `src/editor/create-editor.js`

-   creates Tiptap editor instances
-   applies common editor configuration

### `src/editor/editor-schema.js`

-   defines Tiptap extensions needed for MVP formatting
-   configures Markdown-compatible schema

### `src/editor/editor-toolbar.js`

-   binds toolbar buttons to editor commands and sync/export actions

### `src/editor/pane-controller.js`

-   manages source and target pane instances
-   maps editor events to document updates

### `src/editor/markdown-mode.js`

-   implements optional advanced Markdown editing for one pane at a time

## Markdown

### `src/markdown/markdown-service.js`

-   shared Markdown parse/serialize entry point

### `src/markdown/block-serializer.js`

-   converts editor content into ordered canonical Markdown blocks

### `src/markdown/block-parser.js`

-   converts canonical Markdown blocks back into editor content

## Sync

### `src/sync/sync-controller.js`

-   handles `Sync Current Block` and `Sync All`
-   coordinates translation-memory lookup, Gemini call, validation, and
    block update

### `src/sync/conflict-detector.js`

-   detects when both source and target sides changed before sync

### `src/sync/translation-memory.js`

-   stores and retrieves cached block translations

## Translation

### `src/translation/gemini-client.js`

-   Gemini API transport
-   sends request and returns raw response

### `src/translation/prompt-builder.js`

-   builds prompts from block content, language direction, policy, and
    glossaries

### `src/translation/response-validator.js`

-   ensures Gemini output is Markdown-only and structurally acceptable

### `src/translation/translation-policy.js`

-   stores structured policy definitions
-   validates policy configuration

### `src/translation/glossary-store.js`

-   stores translation, transliteration, and preservation dictionaries

## Input

### `src/input/input-mode-controller.js`

-   stores per-pane input mode preferences
-   supports native and IME-driven input assumptions

## Persistence

### `src/persistence/project-storage.js`

-   save/open native BiWrite project files

### `src/persistence/folder-export.js`

-   export source and target Markdown files to chosen folder

### `src/persistence/file-naming.js`

-   creates deterministic filenames for projects and Markdown exports

### `src/persistence/secure-settings.js`

-   stores API key, language settings, folder handle, and preferences

## Export

### `src/export/pdf-export.js`

-   handles source or target PDF export flow

### `src/export/html-renderer.js`

-   converts canonical blocks into clean printable HTML

## UI

### `src/ui/shell.js`

-   renders top-level application shell

### `src/ui/split-view.js`

-   manages split view, source-only, target-only, and print-preview
    layout behavior

### `src/ui/dialogs.js`

-   conflict, save, export, and error dialogs

### `src/ui/notifications.js`

-   transient success and error messages

## Utilities

### `src/util/ids.js`

-   creates stable project IDs and block IDs

### `src/util/hashes.js`

-   computes deterministic content hashes

### `src/util/time.js`

-   timestamp helpers

### `src/util/language.js`

-   normalizes language codes and translation direction helpers

------------------------------------------------------------------------

# 5. MVP Data Schemas

## 5.1 Project Schema

```json
{
  "version": 1,
  "projectId": "proj_001",
  "title": "Untitled Document",
  "sourceLanguage": "en",
  "targetLanguage": "mr",
  "createdAt": "2026-06-29T00:00:00Z",
  "updatedAt": "2026-06-29T00:00:00Z",
  "settings": {
    "viewMode": "split",
    "markdownMode": {
      "source": false,
      "target": false
    },
    "inputMode": {
      "source": "native",
      "target": "ime"
    }
  },
  "translationConfig": {
    "provider": "gemini",
    "model": "gemini-1.5-pro",
    "policyVersion": "policy_v1",
    "glossaryVersion": "glossary_v1"
  },
  "blocks": []
}
```

Required project fields:

-   `version`
-   `projectId`
-   `title`
-   `sourceLanguage`
-   `targetLanguage`
-   `createdAt`
-   `updatedAt`
-   `settings`
-   `translationConfig`
-   `blocks`

## 5.2 Block Schema

```json
{
  "id": "b42",
  "type": "paragraph",
  "sourceMarkdown": "Finance Department",
  "targetMarkdown": "वित्त विभाग",
  "sourceHash": "sha256:abc",
  "targetHash": "sha256:def",
  "lastEditedSide": "source",
  "sourceEditedAt": "2026-06-29T00:00:00Z",
  "targetEditedAt": "2026-06-29T00:00:00Z",
  "lastSyncedAt": "2026-06-29T00:00:00Z",
  "syncStatus": "synced",
  "conflict": false,
  "error": null
}
```

Required block fields:

-   `id`
-   `type`
-   `sourceMarkdown`
-   `targetMarkdown`
-   `sourceHash`
-   `targetHash`
-   `lastEditedSide`
-   `sourceEditedAt`
-   `targetEditedAt`
-   `lastSyncedAt`
-   `syncStatus`
-   `conflict`

Allowed `syncStatus` values:

-   `synced`
-   `dirty`
-   `translating`
-   `conflict`
-   `error`

## 5.3 Translation Memory Schema

```json
{
  "key": "sha256:abc|en|mr|policy_v1|glossary_v1|gemini-1.5-pro",
  "inputMarkdown": "Finance Department",
  "outputMarkdown": "वित्त विभाग",
  "direction": "source_to_target",
  "createdAt": "2026-06-29T00:00:00Z"
}
```

------------------------------------------------------------------------

# 6. MVP Core User Flows

## 6.1 Edit -> Sync Current Block

1.  User edits a block in source or target pane.
2.  Pane controller updates the in-memory block record.
3.  Block is serialized to canonical Markdown.
    If the browser has not yet wrapped visible text in explicit block
    elements, the serializer must still capture that text as a paragraph
    block.
4.  Hash is recomputed and block is marked `dirty`.
5.  User clicks `Sync Current Block`.
6.  Sync controller identifies the active block and translation
    direction.
7.  Conflict detector checks whether both sides changed since last sync.
8.  If conflict exists, user is prompted to resolve it.
9.  If no conflict exists, translation memory is checked.
10. If cache hit exists, opposite side is updated from cache.
11. If cache miss exists, prompt builder creates Gemini request.
12. Gemini response is validated.
13. Opposite side Markdown is updated.
14. Opposite editor pane is refreshed from the canonical model.
15. Block is marked `synced`.

## 6.2 Edit -> Sync All

1.  User edits one or more blocks.
2.  Changed blocks are marked `dirty`.
3.  User clicks `Sync All`.
4.  Sync controller collects dirty blocks.
5.  Each block is processed one by one.
6.  Conflict blocks are skipped and reported.
7.  Successful blocks update the opposite pane.
8.  Completion summary is shown to the user.

## 6.3 Save Project

1.  User clicks `Save`.
2.  Document controller returns the current canonical project object.
3.  Project storage serializes project JSON.
4.  File is written as native BiWrite project format.
5.  Save success or failure is shown to the user.

## 6.4 Open Project

1.  User clicks `Open`.
2.  User selects a BiWrite project file.
3.  Project storage parses and validates the file.
4.  Document controller replaces current in-memory project.
5.  Both panes are re-rendered from project blocks.

## 6.5 Save to Folder

1.  User clicks `Save to Folder`.
2.  App checks for an existing permitted folder handle.
3.  If absent, user selects a folder.
4.  Source Markdown document is assembled from source blocks.
5.  Target Markdown document is assembled from target blocks.
6.  Files are written using deterministic names.
7.  Success or failure is shown to the user.

## 6.6 Export PDF

1.  User clicks `Export PDF`.
2.  User chooses `Source` or `Target`.
3.  Canonical blocks for that side are rendered to export HTML.
4.  Print stylesheet is applied.
5.  Browser PDF generation flow is invoked.
6.  Resulting PDF is saved by the user.

## 6.7 Markdown Mode

1.  User enables Markdown mode for a pane.
2.  Pane content is loaded from canonical block Markdown.
3.  User edits raw Markdown.
4.  On apply, Markdown is parsed and validated.
5.  Canonical blocks are updated if valid.
6.  Rich-text pane is reconstructed from updated blocks.
7.  If invalid, the change is rejected and the user is notified.

------------------------------------------------------------------------

# 7. MVP Build Order

The recommended implementation order is:

1.  `util`
2.  `core`
3.  `editor`
4.  `markdown`
5.  `translation`
6.  `sync`
7.  `persistence`
8.  `export`
9.  `ui`
10. `app`

Reason:

-   the editor and workflows should be built on top of a stable document
    model, not the other way around

------------------------------------------------------------------------

# 8. Immediate Next Step Before Coding

The plan is now specific enough to begin implementation.

Before coding starts, the only practical preparation left is to confirm:

1.  native project filename convention, for example
    `document.biwrite.json`
2.  Markdown export naming convention, for example `document.en.md` and
    `document.mr.md`
3.  exact Gemini model default for MVP

These are small configuration choices, not architecture blockers.
