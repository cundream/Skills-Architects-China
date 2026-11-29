const atlas = document.querySelector("[data-atlas]");

if (atlas) {
  const details = new Map([...atlas.querySelectorAll("[data-atlas-detail]")].map(item => [item.id, item]));
  const diagram = atlas.querySelector("[data-atlas-board]");
  const visualControls = [...diagram.querySelectorAll("[data-atlas-visual]")];
  const textControls = [...atlas.querySelectorAll("[data-atlas-select]")];
  const presets = atlas.querySelector("[data-atlas-presets]");
  const tables = [...atlas.querySelectorAll("[data-atlas-metrics]")];
  const results = [...atlas.querySelectorAll("[data-atlas-results]")];
  const first = details.keys().next().value;

  function render() {
    const fragment = location.hash.slice(1);
    const selected = details.has(fragment) ? fragment : first;
    for (const [id, item] of details) item.hidden = id !== selected;
    for (const button of visualControls) {
      button.setAttribute("aria-pressed", String(button.dataset.atlasVisual === selected));
    }
    for (const link of textControls) {
      if (link.dataset.atlasSelect === selected) link.setAttribute("aria-current", "true");
      else link.removeAttribute("aria-current");
    }
    atlas.dataset.selected = selected;
    if (!presets) return;
    const requested = new URLSearchParams(location.search).get("example");
    const example = tables.find(item => item.dataset.atlasMetrics === requested) ?? tables[0];
    atlas.dataset.example = example.dataset.atlasMetrics;
    for (const table of tables) table.hidden = table !== example;
    for (const result of results) result.hidden = result.dataset.atlasResults !== atlas.dataset.example;
    for (const input of presets.querySelectorAll("input")) input.checked = input.value === atlas.dataset.example;
  }

  atlas.addEventListener("click", event => {
    const control = event.target.closest("[data-atlas-select], [data-atlas-visual]");
    if (!control || event.button !== 0 || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    const node = control.dataset.atlasSelect ?? control.dataset.atlasVisual;
    event.preventDefault();
    const url = new URL(location.href);
    url.hash = node;
    if (url.href !== location.href) history.pushState(null, "", url);
    render();
    if (event.detail === 0 || matchMedia("(max-width: 850px)").matches) details.get(node).querySelector("h3").focus();
  });

  presets?.addEventListener("change", event => {
    const url = new URL(location.href);
    url.searchParams.set("example", event.target.value);
    if (url.href !== location.href) history.pushState(null, "", url);
    render();
  });

  render();
  diagram.hidden = false;
  if (presets) presets.hidden = false;
  atlas.dataset.atlasReady = "";
  window.addEventListener("popstate", render);
  window.addEventListener("hashchange", render);
  window.addEventListener("pageshow", render);
}
