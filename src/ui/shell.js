export function createShell(root) {
  root.innerHTML = `
    <div class="app-shell">
      <section class="toolbar">
        <div class="toolbar-group">
          <button type="button" data-action="new">New</button>
          <button type="button" data-action="open">Open</button>
          <button type="button" data-action="save">Save</button>
          <button type="button" data-action="save-to-folder">Save to Folder</button>
          <button type="button" data-action="export-pdf">Export PDF</button>
          <button type="button" data-action="sync-current" data-variant="primary">Sync Current Block</button>
          <button type="button" data-action="sync-all">Sync All</button>
          <button type="button" data-action="settings">Settings</button>
        </div>
      </section>
      <section class="subtoolbar">
        <div class="subtoolbar-group" id="formatting-toolbar">
          <button type="button" data-command="bold">Bold</button>
          <button type="button" data-command="italic">Italic</button>
          <button type="button" data-command="underline">Underline</button>
          <button type="button" data-command="insertUnorderedList">Bullets</button>
          <button type="button" data-command="insertOrderedList">Numbered</button>
          <button type="button" data-command="formatBlockHeading">Heading</button>
          <button type="button" data-command="createLink">Link</button>
          <button type="button" data-command="insertHorizontalRule">Rule</button>
          <button type="button" data-command="insertTable">Table</button>
        </div>
        <div class="subtoolbar-group">
          <button type="button" data-action="view-split">Split View</button>
          <button type="button" data-action="view-source">Source Only</button>
          <button type="button" data-action="view-target">Target Only</button>
          <button type="button" data-action="toggle-source-markdown">Source Markdown</button>
          <button type="button" data-action="toggle-target-markdown">Target Markdown</button>
          <button type="button" data-action="apply-source-markdown">Apply Source Markdown</button>
          <button type="button" data-action="apply-target-markdown">Apply Target Markdown</button>
        </div>
      </section>
      <section class="workspace" id="workspace">
        <article class="panel pane" data-side="source">
          <header class="pane-header">
            <h2>Source</h2>
            <span class="pane-meta" id="source-meta"></span>
          </header>
          <div class="editor-surface">
            <div id="source-editor" class="editor-root" contenteditable="true" spellcheck="true"></div>
            <textarea id="source-markdown" class="markdown-input" hidden></textarea>
          </div>
        </article>
        <article class="panel pane" data-side="target">
          <header class="pane-header">
            <h2>Target</h2>
            <span class="pane-meta" id="target-meta"></span>
          </header>
          <div class="editor-surface">
            <div id="target-editor" class="editor-root" contenteditable="true" spellcheck="true"></div>
            <textarea id="target-markdown" class="markdown-input" hidden></textarea>
          </div>
        </article>
      </section>
      <section class="status-bar">
        <span id="status-message">Ready</span>
        <span id="project-summary"></span>
      </section>
    </div>
  `;

  return {
    toolbar: root.querySelector(".toolbar"),
    subtoolbar: root.querySelector(".subtoolbar"),
    formattingToolbar: root.querySelector("#formatting-toolbar"),
    workspace: root.querySelector("#workspace"),
    sourceEditor: root.querySelector("#source-editor"),
    targetEditor: root.querySelector("#target-editor"),
    sourceMarkdown: root.querySelector("#source-markdown"),
    targetMarkdown: root.querySelector("#target-markdown"),
    statusMessage: root.querySelector("#status-message"),
    projectSummary: root.querySelector("#project-summary"),
    sourceMeta: root.querySelector("#source-meta"),
    targetMeta: root.querySelector("#target-meta")
  };
}
