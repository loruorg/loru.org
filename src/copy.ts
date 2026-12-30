const SHOWN_FOR = 1600;

/** Selects the text, so that the visitor can copy it with the keyboard. */
function select(node: Node): void {
  const range = document.createRange();
  range.selectNodeContents(node);
  const selection = getSelection();
  selection?.removeAllRanges();
  selection?.addRange(range);
}

export function mountCopy(status: HTMLElement): void {
  for (const button of document.querySelectorAll<HTMLButtonElement>("[data-copy]")) {
    const code = button.parentElement?.querySelector("code");
    if (!code) continue;
    const label = button.textContent;
    let timer = 0;
    const say = (short: string, long: string): void => {
      button.textContent = short;
      status.textContent = long;
      clearTimeout(timer);
      timer = window.setTimeout(() => {
        button.textContent = label;
        status.textContent = "";
      }, SHOWN_FOR);
    };
    button.hidden = false;
    button.addEventListener("click", () => {
      navigator.clipboard.writeText(code.textContent).then(
        () => say("Copied", "Copied"),
        () => {
          select(code);
          say("Selected", "The browser blocked the copy. The commands are selected. Copy them with the keyboard.");
        },
      );
    });
  }
}
