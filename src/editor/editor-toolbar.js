export function bindFormatting(toolbar, getFocusedPane) {
  toolbar.addEventListener("click", (event) => {
    const button = event.target.closest("[data-command]");
    if (!button) {
      return;
    }

    const pane = getFocusedPane();
    if (!pane || pane.mode !== "rich") {
      return;
    }

    const command = button.dataset.command;
    if (command === "createLink") {
      const href = window.prompt("Enter URL");
      if (!href) {
        return;
      }
      document.execCommand(command, false, href);
      return;
    }

    if (command === "insertTable") {
      document.execCommand("insertHTML", false, "<table><tbody><tr><td>Cell 1</td><td>Cell 2</td></tr><tr><td>Cell 3</td><td>Cell 4</td></tr></tbody></table>");
      return;
    }

    if (command === "formatBlockHeading") {
      document.execCommand("formatBlock", false, "<h2>");
      return;
    }

    document.execCommand(command, false, null);
  });
}
