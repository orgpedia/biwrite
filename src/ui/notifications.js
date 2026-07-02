export class Notifications {
  constructor(root) {
    this.root = document.createElement("div");
    this.root.className = "notifications";
    root.append(this.root);
  }

  push(message, tone = "info") {
    const node = document.createElement("div");
    node.className = "notification";
    node.dataset.tone = tone;
    node.textContent = message;
    this.root.append(node);
    setTimeout(() => node.remove(), 3200);
  }
}
