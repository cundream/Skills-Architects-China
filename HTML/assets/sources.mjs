const panel = document.querySelector("[data-source-panel]");
const sourceURL = new URL("../reference/sources.json", import.meta.url);
const types = {
  skill: "实务导读", digest: "资料摘要", atlas: "图集", template: "模板",
  "official-standard": "官方标准", "official-guidance": "官方指引", "official-regulation": "法律与规章",
};

function sourceFields(fields, className) {
  const list = document.createElement("dl");
  list.className = className;
  for (const [label, value] of fields) {
    if (!value) continue;
    const row = document.createElement("div");
    const field = document.createElement("dt");
    const detail = document.createElement("dd");
    field.textContent = label;
    detail.textContent = value;
    row.append(field, detail);
    list.append(row);
  }
  return list;
}

function sourceLink(href, label) {
  const link = document.createElement("a");
  link.href = href;
  link.textContent = label;
  link.addEventListener("click", event => {
    if (event.button === 0 && !event.altKey && !event.ctrlKey && !event.metaKey && !event.shiftKey) panel.close();
  });
  return link;
}

if (typeof panel?.showModal === "function") {
  const heading = panel.querySelector("h2");
  const body = panel.querySelector("[data-source-body]");
  let sourceIndex;
  let trigger;
  panel.addEventListener("close", () => {
    trigger?.focus();
    trigger = undefined;
  });
  document.addEventListener("click", async event => {
    const link = event.target.closest("a[data-source-id]");
    if (!link || event.defaultPrevented || event.button !== 0 || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    event.preventDefault();
    trigger = link;
    heading.textContent = link.textContent;
    body.textContent = "正在打开资料…";
    panel.showModal();
    panel.scrollTop = 0;
    try {
      sourceIndex ??= fetch(sourceURL).then(response => {
        if (!response.ok) throw new Error("Sources unavailable");
        return response.json();
      });
      const record = (await sourceIndex).find(item => item.id === link.dataset.sourceId);
      if (!panel.open || trigger !== link) return;
      if (!record) throw new Error("Missing source record");
      const summary = document.createElement("div");
      summary.className = "panel-summary";
      const actions = document.createElement("p");
      actions.className = "panel-links";
      actions.append(sourceLink(link.href, "打开资料页"));
      if (record.official_url) actions.append(sourceLink(record.official_url, "查看官方发布"));
      summary.append(sourceFields([
        ["类型", types[record.type]], ["定位", link.dataset.locator || record.locator],
      ], "panel-key-fields"), actions);

      const details = document.createElement("h3");
      details.textContent = "发布与复核";
      body.replaceChildren(summary, details, sourceFields([
        ["发布机构", record.issuer], ["版次", record.edition], ["适用地域", record.jurisdiction],
        ["内容范围", record.scope], ["适用说明", record.applicability_notes],
        ["内容复核日期", record.reviewed_on], ["官方链接核对日期", record.checked_on],
      ], "fields panel-details"));
    } catch {
      sourceIndex = undefined;
      if (!panel.open || trigger !== link) return;
      body.replaceChildren("暂时无法打开详情。", sourceLink(link.href, "打开资料页"));
    }
  });
}
