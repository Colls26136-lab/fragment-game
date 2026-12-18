export function orderedBoard(initial, saved, { name, earlier, later, decorate, change }) {
  const order = Array.isArray(saved) && saved.length === initial.length && initial.every(id => saved.includes(id))
    ? [...saved] : [...initial];
  const list = document.createElement("ol");
  list.className = "order-board";
  const rows = new Map(order.map(id => {
    const item = document.createElement("li");
    const number = document.createElement("span");
    number.className = "order-number";
    number.setAttribute("aria-hidden", "true");
    const caption = document.createElement("span");
    caption.className = "order-caption";
    const label = document.createElement("strong");
    caption.append(label);
    if (decorate) caption.prepend(decorate(id));
    const controls = document.createElement("div");
    controls.className = "order-moves";
    const buttons = [-1, 1].map(delta => {
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = delta === -1 ? "↑" : "↓";
      button.onclick = () => {
        const index = order.indexOf(id);
        const destination = index + delta;
        if (destination < 0 || destination >= order.length) return;
        [order[index], order[destination]] = [order[destination], id];
        refresh();
        (button.disabled ? buttons.find(other => !other.disabled) : button)?.focus();
        change();
      };
      controls.append(button);
      return button;
    });
    item.append(number, caption, controls);
    return [id, { item, number, label, buttons }];
  }));
  function refresh() {
    order.forEach((id, index) => {
      const { item, number, label, buttons } = rows.get(id);
      const title = name(id);
      number.textContent = String(index + 1).padStart(2, "0");
      label.textContent = title;
      buttons[0].disabled = index === 0;
      buttons[1].disabled = index === order.length - 1;
      buttons[0].setAttribute("aria-label", earlier(title));
      buttons[1].setAttribute("aria-label", later(title));
      if (list.children[index] !== item) list.insertBefore(item, list.children[index] ?? null);
    });
  }
  return { list, order, refresh };
}
