export function createDialogRoot(root) {
  const backdrop = document.createElement("div");
  backdrop.className = "dialog-backdrop";
  backdrop.innerHTML = `
    <div class="dialog">
      <h3 id="dialog-title"></h3>
      <p id="dialog-message"></p>
      <div class="dialog-actions">
        <button type="button" data-role="cancel">Cancel</button>
        <button type="button" data-role="confirm">Continue</button>
      </div>
    </div>
  `;
  root.append(backdrop);
  return backdrop;
}

export function confirmDialog(backdrop, { title, message, confirmText = "Continue", cancelText = "Cancel" }) {
  backdrop.classList.add("open");
  backdrop.querySelector("#dialog-title").textContent = title;
  backdrop.querySelector("#dialog-message").textContent = message;
  backdrop.querySelector('[data-role="confirm"]').textContent = confirmText;
  backdrop.querySelector('[data-role="cancel"]').textContent = cancelText;

  return new Promise((resolve) => {
    const cleanup = (value) => {
      backdrop.classList.remove("open");
      confirm.removeEventListener("click", onConfirm);
      cancel.removeEventListener("click", onCancel);
      resolve(value);
    };

    const onConfirm = () => cleanup(true);
    const onCancel = () => cleanup(false);
    const confirm = backdrop.querySelector('[data-role="confirm"]');
    const cancel = backdrop.querySelector('[data-role="cancel"]');
    confirm.addEventListener("click", onConfirm);
    cancel.addEventListener("click", onCancel);
  });
}
