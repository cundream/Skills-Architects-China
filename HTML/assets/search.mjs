const filters = ["topic", "stage", "coverage"];
const fields = ["q", ...filters];
const indexURL = new URL("../reference/search-index.json", import.meta.url);
const siteURL = new URL("../", import.meta.url);
const groups = { lesson: "课程", topic: "主题", term: "术语", source: "资料" };

function normalize(value) {
  return value.normalize("NFKC").toLowerCase().trim()
    .replace(/\b(gb\s*\/\s*t|gb|jgj\s*\/\s*t|jgj|dbj|dgj|db)\s*(\d+)(?:\s*[-–—]\s*(\d{4}))?/g,
      (_, prefix, code, year) => `${prefix.replace(/\s/g, "")}${code}${year ? `-${year}` : ""}`);
}

function matchesContext(contexts, options) {
  const active = filters.filter(key => options[key]);
  return !active.length || contexts.some(context => active.every(key => context[key] === options[key]));
}

export function search(records, options) {
  const words = normalize(options.q ?? "").split(/\s+/).filter(Boolean);
  return records.filter(record => {
    if (!matchesContext(record.contexts, options)) return false;
    const text = normalize([record.title, record.summary ?? "", ...record.aliases].join(" "));
    return words.every(word => text.includes(word));
  });
}

function readOptions(form) {
  const parameters = new URLSearchParams(location.search);
  const options = {};
  for (const key of fields) {
    const control = form.elements.namedItem(key);
    if (!control) continue;
    control.value = parameters.get(key) ?? "";
    if (control.value) options[key] = control.value;
  }
  return options;
}

function connectForm(form, update) {
  form.hidden = false;
  function refresh() {
    update(readOptions(form));
  }
  function apply(parameters) {
    const url = new URL(location.href);
    url.search = parameters.toString();
    url.hash = "";
    if (url.href !== location.href) history.pushState(null, "", url);
    refresh();
  }
  form.addEventListener("submit", event => {
    event.preventDefault();
    const parameters = new URLSearchParams();
    for (const [key, value] of new FormData(form)) {
      if (value.trim()) parameters.set(key, value.trim());
    }
    apply(parameters);
  });
  form.querySelector("[data-clear-filters]").addEventListener("click", event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    apply(new URLSearchParams());
  });
  window.addEventListener("popstate", refresh);
  window.addEventListener("pageshow", event => {
    if (event.persisted) refresh();
  });
  refresh();
}

function listFilters(form) {
  const items = [...document.querySelectorAll("[data-filter-item]")].map(element => ({
    element, contexts: JSON.parse(element.dataset.filterItem),
  }));
  const status = document.querySelector("[data-list-status]");
  connectForm(form, options => {
    let count = 0;
    for (const { element, contexts } of items) {
      element.hidden = !matchesContext(contexts, options);
      if (!element.hidden) count++;
    }
    status.hidden = !Object.keys(options).length;
    status.textContent = count ? `找到 ${count} 项。` : "没有匹配项。可以清除条件后再试。";
    for (const link of document.querySelectorAll("[data-carry-filters]")) {
      const url = new URL(link.href);
      url.search = new URLSearchParams(options).toString();
      link.href = url;
    }
  });
}

function showResults(container, records) {
  container.replaceChildren();
  container.hidden = !records.length;
  for (const [kind, title] of Object.entries(groups)) {
    const matches = records.filter(item => item.kind === kind);
    if (!matches.length) continue;
    const section = document.createElement("section");
    section.className = "search-section";
    const heading = document.createElement("h2");
    heading.textContent = title;
    const list = document.createElement("ul");
    for (const record of matches) {
      const item = document.createElement("li");
      const anchor = document.createElement("a");
      anchor.href = new URL(record.url, siteURL);
      anchor.textContent = record.title;
      item.append(anchor);
      if (record.summary) {
        const summary = document.createElement("p");
        summary.textContent = record.summary;
        item.append(summary);
      }
      list.append(item);
    }
    section.append(heading, list);
    container.append(section);
  }
}

function referenceSearch(form) {
  const container = document.querySelector("[data-search-results]");
  const status = document.querySelector("[data-search-status]");
  const refinement = form.querySelector("details");
  const filterToggle = refinement.querySelector("summary");
  const phone = matchMedia("(max-width: 620px)");
  const setFilterLayout = () => { refinement.open = !phone.matches; };
  phone.addEventListener("change", setFilterLayout);
  setFilterLayout();
  let index;
  let revision = 0;
  connectForm(form, async options => {
    const active = filters.filter(key => options[key]).length;
    filterToggle.textContent = active ? `筛选（${active}）` : "筛选";
    if (phone.matches && refinement.open) {
      const restoreFocus = refinement.contains(document.activeElement);
      refinement.open = false;
      if (restoreFocus) filterToggle.focus();
    }
    const request = ++revision;
    status.hidden = !Object.keys(options).length;
    if (status.hidden) {
      showResults(container, []);
      return;
    }
    status.textContent = "正在查找资料…";
    try {
      index ??= fetch(indexURL).then(response => {
        if (!response.ok) throw new Error("Search index unavailable");
        return response.json();
      });
      const records = await index;
      if (request !== revision) return;
      const matches = search(records, options);
      status.textContent = matches.length ? `找到 ${matches.length} 项。` : "没有匹配项。试试其他搜索词，或清除条件。";
      showResults(container, matches);
    } catch {
      index = undefined;
      if (request !== revision) return;
      status.textContent = "暂时无法搜索。可以在下方浏览术语和资料。";
      showResults(container, []);
    }
  });
}

if (typeof document !== "undefined") {
  const list = document.querySelector("[data-list-filters]");
  const reference = document.querySelector("[data-reference-filters]");
  if (list) listFilters(list);
  if (reference) referenceSearch(reference);
}
