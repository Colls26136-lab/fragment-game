import { t } from "./i18n/index.js";

// The typed code and the wheels edit one value. Only Express judges the combination.
export function lockConsole(input) {
  const panel = document.createElement("fieldset");
  panel.className = "lock-console";
  const legend = document.createElement("legend");
  panel.append(legend);
  const announcement = document.createElement("span");
  announcement.className = "visually-hidden";
  announcement.setAttribute("role", "status");
  const wheels = ["left", "centre", "right"].map((position, index) => {
    const wheel = document.createElement("div");
    wheel.className = "wheel";
    const label = document.createElement("span");
    const digitWindow = document.createElement("span");
    digitWindow.className = "wheel-window";
    digitWindow.setAttribute("aria-hidden", "true");
    const digit = document.createElement("span");
    digit.className = "wheel-digit";
    digitWindow.append(digit);
    const valueText = document.createElement("span");
    valueText.id = "wheel-value-" + position;
    valueText.className = "visually-hidden";
    let rotation;
    function turn(delta) {
      if (input.readOnly) return;
      const values = input.value.normalize("NFKC").replace(/\D/g, "").padEnd(3, "0").slice(0, 3).split("");
      values[index] = String((Number(values[index]) + delta + 10) % 10);
      input.value = values.join("");
      input.dispatchEvent(new Event("input", { bubbles: true }));
      announcement.textContent = t("workshop.combinationValue", { code: values.join(" · ") });
      rotation?.cancel();
      if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
        rotation = digit.animate?.([
          { transform: `translateY(${delta * 55}%)`, opacity: .2 },
          { transform: "translateY(0)", opacity: 1 },
        ], { duration: 145, easing: "cubic-bezier(.12,.75,.35,1)" });
      }
    }
    function button(delta) {
      const control = document.createElement("button");
      control.type = "button";
      control.setAttribute("aria-describedby", valueText.id);
      control.textContent = delta > 0 ? "▲" : "▼";
      control.onclick = () => turn(delta);
      return control;
    }
    const up = button(1), down = button(-1);
    wheel.append(label, up, digitWindow, valueText, down);
    wheel.addEventListener("keydown", event => {
      if (event.key !== "ArrowUp" && event.key !== "ArrowDown") return;
      event.preventDefault();
      turn(event.key === "ArrowUp" ? 1 : -1);
    });
    panel.append(wheel);
    return { position, label, digit, valueText, up, down };
  });
  panel.append(announcement);
  function refresh() {
    announcement.textContent = "";
    const value = input.value.normalize("NFKC");
    panel.disabled = input.readOnly;
    legend.textContent = t("workshop.console");
    wheels.forEach(({ position, label, digit, valueText, up, down }, index) => {
      label.textContent = t("workshop." + position);
      digit.textContent = value[index] || "·";
      valueText.textContent = t("workshop.currentDigit", { digit: value[index] || t("workshop.unset") });
      up.setAttribute("aria-label", t("workshop.advance", { wheel: label.textContent }));
      down.setAttribute("aria-label", t("workshop.reverse", { wheel: label.textContent }));
    });
  }
  input.addEventListener("input", refresh);
  return { panel, refresh };
}

export function lockNotes(fragmentList, saved, onChange) {
  const notes = Array.from(fragmentList.children, (item, index) => {
    const [label, clue, mark] = item.children;
    const toggle = document.createElement("button");
    toggle.type = "button";
    toggle.className = "note-toggle";
    toggle.setAttribute("aria-controls", clue.id);
    label.classList.add("visually-hidden");
    item.insertBefore(toggle, clue.nextSibling);
    toggle.onclick = () => {
      setOpen(clue.hidden);
      onChange();
    };
    function setOpen(open) {
      toggle.setAttribute("aria-expanded", String(open));
      clue.hidden = mark.hidden = !open;
    }
    setOpen(saved.includes(index));
    return { toggle, clue };
  });
  return {
    state: () => notes.flatMap(({ clue }, index) => clue.hidden ? [] : [index]),
    refresh: () => notes.forEach(({ toggle }, index) => {
      toggle.textContent = t("workshop.inspectNote", { number: String(index + 1) });
    }),
  };
}
