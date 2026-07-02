# BiWrite Technical Architecture

## Purpose

This document defines the technical architecture for BiWrite based on
the product requirements in `specs/requirements.txt`.

The goal is to choose a structure that:

-   preserves rich-text editing quality
-   keeps Markdown as the canonical representation
-   synchronizes documents at block level
-   supports controlled translation using policy and glossaries
-   supports local project persistence and export workflows
-   remains practical to implement as a browser extension

------------------------------------------------------------------------

# 1. System Overview

BiWrite is a browser extension with a dedicated editor page. The editor
maintains two synchronized representations of the same document:

-   source language document
-   target language document

The user primarily edits rich text. Internally, each document is stored
as structured Markdown blocks. Synchronization happens at block level,
not document level.

High-level pipeline:

Rich Text Editor
→ block extraction
→ canonical Markdown block model
→ translation engine
→ translated Markdown blocks
→ rendered rich-text view

Primary architectural principle:

-   rich text is the editing surface
-   Markdown is the canonical storage and translation format
-   synchronization metadata is maintained per block

------------------------------------------------------------------------

# 2. Architecture Components

The system should be organized into the following major components.

## 2.1 Extension Shell

Responsible for:

-   browser extension manifest and permissions
-   launching the dedicated editor page
-   settings access
-   secure storage access

Main responsibilities:

-   open the BiWrite editor as an extension page
-   manage extension-level configuration
-   persist API keys and user preferences

## 2.2 Editor Application

The editor application is the main UI runtime.

Responsibilities:

-   render source and target panes
-   manage toolbar actions
-   manage view modes
-   host rich-text and Markdown editing modes
-   dispatch sync, save, export, and settings actions

Recommended stack:

-   Tiptap for rich-text editing
-   an in-memory JavaScript document model shared by the editor,
    translation, persistence, and export layers
-   a Markdown parser/serializer compatible with Tiptap schema

Recommended editor stack for MVP in pure JavaScript:

-   `@tiptap/core`
-   `@tiptap/starter-kit`
-   `@tiptap/extension-underline`
-   Tiptap table extensions
-   Tiptap link support
-   Tiptap horizontal rule support
-   Tiptap Markdown extension

Rationale:

-   this covers the required formatting surface with a single editor
    framework
-   it works with plain JavaScript and does not require React or
    TypeScript
-   it provides a practical base for Markdown import/export

## 2.3 Document Model Layer

This layer owns the canonical project representation.

Responsibilities:

-   maintain document metadata
-   maintain block lists
-   map editor changes to blocks
-   track dirty state, hashes, timestamps, and sync status

This is the source of truth for persistence, translation, and export.

## 2.4 Synchronization Engine

The sync engine determines which blocks require translation, whether a
conflict exists, and when to call translation services.

Responsibilities:

-   detect block edits
-   compute content hashes
-   determine sync eligibility
-   resolve translation-memory hits
-   construct translation requests
-   update translated blocks
-   mark conflicts

## 2.5 Translation Service Layer

This layer isolates Gemini integration from the rest of the app.

Responsibilities:

-   build prompts
-   apply translation policy and glossaries
-   send requests to Gemini
-   validate response shape
-   return translated Markdown only

The rest of the application should not call Gemini directly.

## 2.6 Input Method Layer

This layer handles optional phonetic typing support for non-English
input.

Responsibilities:

-   enable native-script typing with no interference
-   optionally intercept Latin-script typing for phonetic conversion
-   surface transliteration suggestions or inline replacement
-   remain configurable per pane and per language

This layer must remain separate from translation and synchronization.

## 2.7 Persistence and Export Layer

This layer handles project save/open, Markdown export, and PDF export.

Responsibilities:

-   save native BiWrite project files
-   restore projects
-   write Markdown exports to a selected local folder
-   generate print-ready PDF output

------------------------------------------------------------------------

# 3. Runtime Data Model

## 3.1 Project Object

The native project format should be JSON-based and versioned.

Example shape:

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
    "syncMode": "manual",
    "viewMode": "split",
    "markdownMode": false,
    "inputAssist": {
      "source": "native",
      "target": "phonetic"
    }
  },
  "blocks": []
}
```

## 3.2 Block Object

Each logical block is stored independently.

Example shape:

```json
{
  "id": "b42",
  "type": "paragraph",
  "sourceMarkdown": "Finance Department",
  "targetMarkdown": "वित्त विभाग",
  "sourceHash": "sha256:...",
  "targetHash": "sha256:...",
  "lastEditedSide": "source",
  "lastSyncedAt": "2026-06-29T00:00:00Z",
  "sourceEditedAt": "2026-06-29T00:00:00Z",
  "targetEditedAt": "2026-06-29T00:00:00Z",
  "syncStatus": "synced",
  "conflict": false
}
```

Recommended fields:

-   `id`: stable block identifier
-   `type`: paragraph, heading, list item, table, horizontal rule, link
    container, and so on
-   `sourceMarkdown`: canonical source-side Markdown for the block
-   `targetMarkdown`: canonical target-side Markdown for the block
-   `sourceHash` and `targetHash`: content hashes used for change
    detection and translation memory
-   `lastEditedSide`: `source` or `target`
-   `sourceEditedAt` and `targetEditedAt`: timestamps for conflict
    detection
-   `lastSyncedAt`: most recent successful synchronization timestamp
-   `syncStatus`: `synced`, `dirty`, `translating`, `conflict`, `error`
-   `conflict`: explicit conflict flag

## 3.3 Translation Memory Record

Translation memory should be keyed by a deterministic composite key.

Recommended key:

-   source or target block hash
-   source language
-   target language
-   translation policy version
-   glossary version
-   model identifier

Example shape:

```json
{
  "key": "sha256:...|en|mr|policy_v3|glossary_v5|gemini-1.5-pro",
  "inputMarkdown": "Finance Department",
  "outputMarkdown": "वित्त विभाग",
  "createdAt": "2026-06-29T00:00:00Z"
}
```

This prevents stale cache reuse when policy or glossary changes.

------------------------------------------------------------------------

# 4. Editor Architecture

## 4.1 Editing Modes

BiWrite should support two editing modes:

-   default rich-text mode
-   optional advanced Markdown mode

Recommended behavior:

-   rich-text mode is the default for both panes
-   Markdown mode is an advanced toggle in settings or toolbar
-   Markdown mode edits one pane at a time to reduce ambiguity and
    accidental dual-side corruption
-   switching modes always round-trips through the canonical block model

Rationale:

-   editing both languages as raw Markdown simultaneously is possible,
    but error-prone
-   one-pane Markdown editing is simpler to validate and synchronize

## 4.2 Rich Text Representation

The editor should maintain a Tiptap document per pane.

Each pane runtime should support:

-   rendering from block Markdown
-   change tracking at block boundaries
-   selection and cursor state
-   formatting commands
-   paste normalization

Important rule:

-   block boundaries in the editor must map deterministically to block
    identities in the canonical model

Recommended editor choice:

-   use Tiptap in vanilla JavaScript mode for both panes
-   configure identical schema support on both source and target editors
-   keep BiWrite-specific block metadata outside the Tiptap document
    itself wherever possible

## 4.3 Markdown Conversion

Round-trip conversion is a critical path:

-   Rich Text → Markdown blocks
-   Markdown blocks → Rich Text

The serializer/parser must preserve:

-   headings
-   emphasis
-   list structure
-   tables
-   links
-   horizontal rules

Unsupported constructs should be explicitly rejected or normalized
rather than silently corrupted.

Recommended conversion approach:

-   use the Tiptap Markdown extension as the base import/export layer
-   use editor-to-Markdown conversion for pane serialization
-   use Markdown-to-editor conversion for loading or switching modes
-   wrap this with a BiWrite-specific block conversion layer that:
    - splits documents into logical blocks
    - reattaches stable block identifiers
    - preserves per-block metadata outside Markdown

Reason for the wrapper:

-   raw Markdown conversion alone does not know about bilingual block
    mapping, conflict state, timestamps, or sync metadata

## 4.4 Unicode and Script Support

The editor stack must support Unicode text, including Indic scripts such
as Marathi.

Architecture assumption:

-   Tiptap should work with Unicode text because it is built on normal
    browser text editing behavior

However, this must be validated explicitly in MVP testing.

Required validation scenarios:

-   typing Marathi and other non-English scripts directly
-   handling combining characters correctly
-   cursor movement within Indic-script words
-   backspace and delete behavior near combining marks
-   copy/paste of Unicode text
-   Markdown serialization and reloading of Unicode text without
    corruption
-   serialization of plain text typed directly into an empty editor
    before the browser wraps it in explicit block elements

Implementation note from MVP build:

-   the editor integration must not assume all visible content already
    exists inside explicit paragraph, heading, or list wrapper elements
-   direct text nodes inside a contenteditable root must still serialize
    into canonical paragraph blocks
-   otherwise the sync layer may send empty Markdown to Gemini and the
    opposite pane may be overwritten with an error-like response from the
    model

If any script-specific issue appears, it should be treated as an editor
integration bug, not as a translation issue.

------------------------------------------------------------------------

# 5. Synchronization Design

## 5.1 Sync Trigger Modes

The sync engine should support:

-   manual sync
-   auto-sync after idle timeout
-   auto-sync on paragraph or block exit

Recommended internal model:

-   document changes mark blocks `dirty`
-   in MVP, translation runs only when the user explicitly requests it
    through `Sync Current Block` or `Sync All`
-   auto-sync modes can be added later without changing the block model
-   sync execution runs per block, not per entire document

## 5.2 Change Detection

When a block changes:

1.  update the pane editor state
2.  serialize the changed block to Markdown
3.  compute the new hash
4.  compare with the last synced hash
5.  mark the block `dirty`
6.  record `lastEditedSide`

## 5.3 Conflict Detection

A conflict should be raised when:

-   source block changed after last sync
-   target block changed after last sync
-   neither change has yet been reconciled

Recommended conflict behavior:

-   do not auto-overwrite either side
-   visually mark the block as conflicted
-   allow the user to choose:
    - keep source and regenerate target
    - keep target and regenerate source
    - manually edit and sync again

## 5.4 Sync Flow

Recommended per-block sync flow:

1.  confirm block is dirty and not conflicted
2.  check translation memory
3.  if hit, reuse cached translation
4.  if miss, build Gemini request
5.  validate response is Markdown-only
6.  update opposite-language block
7.  recompute hashes
8.  mark block `synced`
9.  store translation memory entry

------------------------------------------------------------------------

# 6. Translation Architecture

## 6.1 Translation Direction

Translation must be bidirectional.

This means the engine must support:

-   source → target
-   target → source

Prompt generation must therefore be parameterized by translation
direction.

## 6.2 Prompt Builder

Prompt construction should be centralized and deterministic.

Inputs:

-   source language
-   target language
-   block Markdown
-   translation policy
-   translation glossary
-   transliteration dictionary
-   preservation dictionary

Prompt requirements:

-   preserve Markdown structure exactly
-   translate only where policy says translate
-   transliterate only where policy or dictionary says transliterate
-   preserve protected tokens exactly
-   return Markdown only
-   return no explanation or commentary

## 6.3 Response Validation

Gemini responses must be validated before acceptance.

Validation checks:

-   response is non-empty
-   response is plain Markdown text
-   no surrounding prose or explanation exists
-   structure is parseable
-   block type remains compatible with source block

If validation fails:

-   mark block `error`
-   preserve existing opposite-side content
-   surface retry option to the user

## 6.4 Translation Policy Representation

The policy should be stored as structured data, not freeform prose.

Example shape:

```json
{
  "translate": [
    "body_text",
    "headings",
    "government_departments",
    "legal_terminology"
  ],
  "transliterate": [
    "person_names",
    "organization_names",
    "place_names",
    "addresses"
  ],
  "preserve": [
    "urls",
    "email_addresses",
    "file_names",
    "numbers",
    "ids",
    "reference_numbers",
    "product_names"
  ]
}
```

This makes prompts reproducible and cache keys reliable.

------------------------------------------------------------------------

# 7. Input Method Support

## 7.1 Input Modes

Each pane should support an independently selected input mode:

-   native
-   phonetic transliteration

This matters because:

-   source language may be English with normal keyboard input
-   target language may require script conversion assistance

## 7.2 Suggested Layering

The input-assist layer should operate before content is committed to the
editor document.

Recommended flow:

keyboard input
→ input-assist adapter
→ candidate suggestion or conversion
→ accepted text insertion into editor
→ normal block serialization

## 7.3 Architecture Constraints

The transliteration system must:

-   be optional
-   be reversible by normal backspace/edit actions
-   avoid corrupting editor formatting state
-   remain separate from translation policy and LLM translation

Possible implementation options:

-   browser or operating-system IME integration
-   embedded transliteration library
-   remote transliteration service

For MVP, the architecture should allow any of these behind a common
adapter interface.

------------------------------------------------------------------------

# 8. Persistence Architecture

## 8.1 Local Runtime Storage

The application needs multiple storage classes.

### Secure settings storage

Used for:

-   Gemini API key
-   chosen model
-   default languages
-   selected output folder handle where supported

### Local project state storage

Used for:

-   draft recovery
-   translation memory
-   recent project metadata
-   user preferences

## 8.2 Native Project Format

`Save` and `Open` should use a BiWrite-native file format.

Recommended characteristics:

-   JSON-based
-   versioned
-   contains both language versions
-   contains block metadata
-   contains sync metadata
-   contains project settings relevant to restoration

Possible filename:

-   `document.biwrite.json`

## 8.3 Markdown Export to Folder

`Save to Folder` should write two Markdown files:

-   source-language Markdown
-   target-language Markdown

Recommended file naming:

-   `document.en.md`
-   `document.mr.md`

The selected folder handle should be stored if the browser permits
persistent access. If not, the app should reprompt the user.

------------------------------------------------------------------------

# 9. PDF Export Architecture

## 9.1 Export Modes

The export layer should support:

-   source-language PDF
-   target-language PDF
-   future bilingual side-by-side PDF

The initial implementation must at minimum generate individual PDFs for
both language versions.

Export interaction:

-   the user explicitly chooses which language to export
-   PDF export runs one language at a time
-   batch export of both languages is not required for MVP

## 9.2 Rendering Pipeline

Recommended pipeline:

canonical Markdown blocks
→ HTML render template
→ print stylesheet
→ browser print/PDF generation flow

This is consistent with the requirement to use HTML → PDF.

## 9.3 Print Layout Concerns

The PDF renderer should control:

-   page size
-   margins
-   heading styles
-   table wrapping
-   page breaks
-   font selection for non-English scripts

Print output should not depend on the interactive editor DOM directly.
Instead, export should use a dedicated HTML print template to improve
consistency.

------------------------------------------------------------------------

# 10. Settings Architecture

Settings should be divided into user-visible groups.

## 10.1 Translation Settings

-   Gemini API key
-   Gemini model
-   source language
-   target language
-   sync mode

## 10.2 Policy and Glossary Settings

-   translation policy
-   translation glossary
-   transliteration dictionary
-   preservation dictionary

## 10.3 Editor Settings

-   default view mode
-   Markdown mode availability
-   phonetic input enablement per pane

## 10.4 Export Settings

-   default output folder
-   PDF page size
-   PDF layout mode
-   file naming preferences

------------------------------------------------------------------------

# 11. Error Handling and Recovery

The architecture should distinguish between editing, sync, translation,
storage, and export failures.

## 11.1 Sync and Translation Errors

If translation fails:

-   keep the source of truth unchanged
-   do not erase previously translated content
-   mark the block as `error`
-   allow retry at block or document level

## 11.2 Persistence Errors

If folder access or file writing fails:

-   preserve in-memory document state
-   show a clear failure reason
-   allow the user to choose another folder or retry

## 11.3 Conversion Errors

If Markdown cannot be safely parsed or serialized:

-   reject the mode switch or export
-   preserve the last known valid state
-   expose the affected block to the user for correction

Additional editor integration rule:

-   if serialization would otherwise produce an empty block while the
    live editor still contains visible text, the serializer must treat
    that visible text as paragraph content rather than as empty input

------------------------------------------------------------------------

# 12. Security and Privacy

Key security requirements:

-   Gemini API key must be stored in secure browser storage
-   project data should remain local unless explicitly sent to Gemini for
    translation
-   local folder access must be user-authorized
-   export and project save flows must not require cloud services

Data sent to Gemini should be minimized to only the blocks being
synchronized.

------------------------------------------------------------------------

# 13. Recommended Internal Modules

Suggested module boundaries:

-   `editor-shell`
-   `editor-source-pane`
-   `editor-target-pane`
-   `document-store`
-   `block-serializer`
-   `markdown-converter`
-   `sync-engine`
-   `translation-service`
-   `prompt-builder`
-   `translation-memory`
-   `input-method-adapter`
-   `project-storage`
-   `folder-export`
-   `pdf-export`
-   `settings-store`

These are conceptual modules, not a required folder structure.

------------------------------------------------------------------------

# 14. MVP Implementation Guidance

To reduce initial risk, the MVP should prioritize the following order:

1.  Canonical project and block model
2.  Rich-text editing with reliable Markdown round-trip
3.  Manual block sync using Gemini
4.  Translation policy and glossary injection
5.  Translation memory
6.  Project save/open
7.  Markdown export to local folder
8.  Source and target PDF export
9.  Advanced Markdown mode
10. Optional phonetic input support

This order puts the highest-risk architecture first: editor fidelity,
block identity, and sync correctness.

------------------------------------------------------------------------

# 15. Resolved Decisions

## 15.1 Browser Extension Compatibility

BiWrite should target Chrome Manifest V3.

Compatibility target:

-   the extension should work on approximately the last 10 Chrome
    versions

Architecture implication:

-   use stable Chrome extension APIs supported by current Manifest V3
    releases
-   avoid depending on newly introduced APIs unless a fallback exists

## 15.2 Language and Code Style

All application code should be written in pure JavaScript.

Architecture implication:

-   do not require TypeScript for the MVP
-   keep module boundaries explicit because type-level enforcement will
    not exist

## 15.3 In-Memory Document Model Approach

The MVP does not require a heavy state management library.

Because translation is user-initiated rather than continuously
automatic, the architecture can be simplified:

-   users edit one pane
-   users explicitly invoke translation
-   the opposite pane updates only after the translation action finishes

What BiWrite still needs is an in-memory document model that acts as the
application source of truth.

The browser can preserve DOM state, but it does not represent:

-   canonical Markdown per block
-   source and target block mapping
-   current project metadata
-   translation settings and glossary versions
-   dirty vs last-translated content
-   exportable project data

Recommended MVP approach:

-   do not introduce Redux or similar libraries
-   maintain one shared in-memory document model in pure JavaScript
-   let the editor panes act as views over that model
-   update the model explicitly on edit, translate, save, and export

Rationale:

-   this preserves a reliable project source of truth
-   it keeps save/open/export independent from the live editor DOM
-   it is sufficient for manual translation workflows

## 15.4 Markdown Conversion Around Tiptap

Recommended MVP stack:

-   Tiptap as the editing framework
-   ProseMirror-compatible Markdown parsing and serialization beneath
    Tiptap
-   a BiWrite-specific conversion layer that maps between:
    - Tiptap document nodes
    - canonical block objects
    - Markdown strings per block

Recommendation:

-   do not depend on a single opaque HTML-to-Markdown utility as the
    core conversion path
-   keep conversion schema-driven so block identity and formatting can be
    preserved more reliably

Architecture implication:

-   BiWrite should own the final block serializer and parser behavior
    even if third-party libraries are used underneath

## 15.5 Phonetic Input in MVP

Recommended MVP choice:

-   use browser or operating-system IME support for Marathi and other
    supported non-English languages
-   do not include an embedded phonetic transliteration library in the
    MVP

Rationale:

-   OS/browser IMEs are usually more mature for real typing workflows
-   they reduce engineering risk in the first version
-   they avoid coupling the editor to a specific transliteration engine
-   they still satisfy the requirement that native-script typing must
    work and phonetic input should be possible

Future direction:

-   if user testing shows IME setup is too cumbersome, add an embedded
    transliteration adapter later behind the same input-method
    abstraction

## 15.6 PDF Export Interaction

`Export PDF` should export one language at a time based on explicit user
selection.

Recommended interaction:

-   user chooses `Source PDF` or `Target PDF`
-   the export pipeline generates only the selected output

------------------------------------------------------------------------

# 16. In-Memory Document Model Notes

The minimum shared runtime model should include:

-   current project metadata
-   ordered block list
-   active pane and view mode
-   editor mode per pane: rich text or Markdown
-   translation settings and glossary versions
-   conflict markers
-   export status
-   persistence status

Recommended model shape:

```json
{
  "project": {},
  "blocks": [],
  "ui": {},
  "settings": {},
  "exports": {}
}
```

Recommended behavior:

-   editor events update the relevant block records
-   translate actions read from this model, not directly from the DOM
-   save and export flows serialize from this model
-   UI components may read from this model or subscribe to targeted
    updates, but the MVP does not require a formal external state
    library

This should be implemented as application infrastructure, not as a
collection of ad hoc mutable globals.
