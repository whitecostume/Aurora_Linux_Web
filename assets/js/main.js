/* Screenshots are pre-rendered and usable without JavaScript. Enhance the
 * two previews as tabs once their controls and panels are available. */
document.querySelectorAll("[data-tabs]").forEach((group) => {
  const list = group.querySelector('[role="tablist"]');
  const tabs = Array.from(list.querySelectorAll('[role="tab"]'));
  const panels = tabs.map((tab) => document.getElementById(tab.getAttribute("aria-controls")));

  function select(index) {
    tabs.forEach((tab, i) => {
      const selected = i === index;
      tab.setAttribute("aria-selected", String(selected));
      tab.tabIndex = selected ? 0 : -1;
      panels[i].hidden = !selected;
    });
  }

  tabs.forEach((tab, index) => {
    const panel = panels[index];
    panel.setAttribute("role", "tabpanel");
    panel.setAttribute("aria-labelledby", tab.id);
    panel.tabIndex = 0;

    tab.addEventListener("click", () => select(index));
    tab.addEventListener("keydown", (event) => {
      const vertical = list.getAttribute("aria-orientation") === "vertical";
      const nextKey = vertical ? "ArrowDown" : "ArrowRight";
      const previousKey = vertical ? "ArrowUp" : "ArrowLeft";
      let target;

      if (event.key === nextKey) target = (index + 1) % tabs.length;
      else if (event.key === previousKey) target = (index - 1 + tabs.length) % tabs.length;
      else if (event.key === "Home") target = 0;
      else if (event.key === "End") target = tabs.length - 1;
      else return;

      event.preventDefault();
      select(target);
      tabs[target].focus();
    });
  });

  if (list.classList.contains("gallery-tabs")) {
    const orientation = window.matchMedia("(max-width: 760px)");

    function updateOrientation() {
      list.setAttribute("aria-orientation", orientation.matches ? "horizontal" : "vertical");
    }
    orientation.addEventListener("change", updateOrientation);
    updateOrientation();
  }

  select(0);
  list.hidden = false;
});

const language = document.querySelector(".language");
const languageToggle = language.querySelector("summary");

language.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && language.open) {
    language.open = false;
    languageToggle.focus();
  }
});

document.addEventListener("click", (event) => {
  if (!language.contains(event.target)) language.open = false;
});

document.addEventListener("focusin", (event) => {
  if (!language.contains(event.target)) language.open = false;
});
