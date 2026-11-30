const assert = require("node:assert/strict");
const { setTimeout: delay } = require("node:timers/promises");
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || "playwright");

const base = new URL(process.env.ATLAS_BASE || "http://127.0.0.1:8765/");
const areaLesson = new URL("lessons/building-area-and-far/", base).href;

async function expectVisible(locator) {
  await locator.waitFor({ state: "visible" });
}

async function selectFilters(page, options) {
  const form = page.locator("[data-list-filters]");
  for (const [name, value] of Object.entries(options)) {
    await form.locator(`[name=${name}]`).selectOption(value);
  }
  await form.getByRole("button", { name: "筛选" }).click();
}

async function readingRoutes(page) {
  await page.goto(base.href);
  await page.locator("main").getByRole("link", { name: "按主题", exact: true }).click();
  await selectFilters(page, { topic: "cn-building-codes", coverage: "lesson" });
  await page.getByRole("link", { name: "建筑规范、技术与性能" }).click();
  const topicList = page.url();
  assert.equal(new URL(topicList).searchParams.get("topic"), "cn-building-codes");
  assert.equal(await page.locator(".index-row:visible").count(), 1);
  await page.getByRole("link", { name: "建筑规范与面积", exact: true }).click();
  await page.getByRole("link", { name: "建筑面积与计容面积", exact: true }).click();
  assert.equal(page.url(), areaLesson);

  const source = page.getByRole("link", { name: "《建筑工程建筑面积计算规范》阅读摘要" });
  await source.focus();
  await page.keyboard.press("Enter");
  const panel = page.getByRole("dialog");
  await expectVisible(panel.getByText("Regulatory Overview、Critical Topics", { exact: true }));
  await page.keyboard.press("Escape");
  await panel.waitFor({ state: "hidden" });
  assert.ok(await source.evaluate(element => document.activeElement === element));
  assert.equal(page.url(), areaLesson);
  await page.goBack();
  await page.goBack();
  assert.equal(page.url(), topicList);
  assert.equal(await page.locator('[name="coverage"]:visible').inputValue(), "lesson");

  await page.goto(base.href);
  await page.locator("main").getByRole("link", { name: "按项目阶段", exact: true }).click();
  await selectFilters(page, { stage: "scheme", coverage: "lesson" });
  const stageList = page.url();
  assert.equal(await page.locator(".stage-row:visible").count(), 1);
  await page.getByRole("link", { name: "方案设计", exact: true }).click();
  await expectVisible(page.getByRole("heading", { name: "资料与记录" }));
  await page.getByRole("link", { name: "建筑面积与计容面积", exact: true }).click();
  assert.equal(page.url(), areaLesson);
  await page.goBack();
  await page.goBack();
  assert.equal(page.url(), stageList);
  assert.equal(await page.locator('[name="stage"]:visible').inputValue(), "scheme");
}

async function referenceSearch(page) {
  await page.goto(base.href);
  const globalSearch = page.getByRole("search", { name: "全站搜索" });
  await globalSearch.getByRole("searchbox").fill("计容");
  await globalSearch.getByRole("button", { name: "搜索" }).click();
  const results = page.locator("[data-search-results]");
  await expectVisible(results.getByRole("link", { name: "建筑面积与计容面积", exact: true }));
  await expectVisible(results.getByRole("link", { name: "计容面积", exact: true }));
  const form = page.locator("[data-reference-filters]");
  await form.locator("[name=q]").fill("GB55037");
  await form.getByRole("button", { name: "搜索" }).click();
  await expectVisible(results.getByRole("link", { name: "《建筑防火通用规范》", exact: true }));
  await form.locator("[name=stage]").selectOption("scheme");
  await form.getByRole("button", { name: "搜索" }).click();
  await expectVisible(page.getByText("没有匹配项。试试其他搜索词，或清除条件。"));
  await form.getByRole("link", { name: "清除条件" }).click();
  await results.waitFor({ state: "hidden" });
  assert.equal(new URL(page.url()).search, "");
  await expectVisible(page.getByRole("heading", { name: "术语表" }));
}

async function mobileReferenceSearch(browser) {
  const height = 812;
  const page = await browser.newPage({ viewport: { width: 375, height } });
  try {
    await page.goto(new URL("reference/?q=计容", base).href);
    const form = page.locator("[data-reference-filters]");
    const firstResult = page.locator("[data-search-results] li").first();
    const bounds = await firstResult.boundingBox({ timeout: 2500 });
    assert.ok(bounds && bounds.y >= 0 && bounds.y + bounds.height <= height, "The first search result fits on the initial phone screen");
    const stage = form.locator('[name="stage"]');
    assert.equal(await stage.isVisible(), false, "Optional filters stay collapsed on mobile");
    await form.getByText("筛选", { exact: true }).click();
    await stage.selectOption("scheme");
    await form.getByRole("button", { name: "应用筛选" }).click();
    assert.equal(new URL(page.url()).searchParams.get("stage"), "scheme");
    assert.equal(await stage.isVisible(), false, "Applying filters returns the reader to results");
    await expectVisible(form.getByText("筛选（1）", { exact: true }));
    await expectVisible(firstResult);
    await page.goBack();
    assert.equal(new URL(page.url()).searchParams.get("stage"), null);
    await expectVisible(firstResult);
  } finally {
    await page.close();
  }
}

async function desktopHeadline(page) {
  await page.goto(base.href);
  await page.evaluate(() => document.fonts.ready.then(() => true));
  const lineCount = await page.locator("main h1").evaluate(heading => {
    const range = document.createRange();
    range.selectNodeContents(heading);
    return new Set([...range.getClientRects()].filter(rect => rect.width > 0).map(rect => rect.top)).size;
  });
  assert.equal(lineCount, 2, "The desktop headline fits on two lines");
}

async function staticReading(browser) {
  const context = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 375, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto(base.href);
    await page.locator("main").getByRole("link", { name: "按项目阶段", exact: true }).click();
    await page.getByRole("link", { name: "方案设计", exact: true }).click();
    await page.getByRole("link", { name: "建筑面积与计容面积", exact: true }).click();
    assert.equal(page.url(), areaLesson);
    await expectVisible(page.getByRole("heading", { name: "一张表，两种用途" }));
    await page.getByRole("link", { name: "《建筑工程建筑面积计算规范》阅读摘要" }).click();
    assert.equal(page.url(), new URL("reference/sources/gb50353-digest/", base).href);
    await expectVisible(page.getByText("Regulatory Overview、Critical Topics", { exact: true }));
    await page.goto(new URL("reference/?q=计容", base).href);
    await expectVisible(page.getByRole("heading", { name: "术语表" }));
    await expectVisible(page.getByRole("heading", { name: "资料目录" }));
    await page.getByRole("navigation", { name: "主要导航" }).getByRole("link", { name: "按主题" }).click();
    await page.getByRole("link", { name: "建筑规范、技术与性能" }).click();
    await page.getByRole("link", { name: "建筑规范与面积", exact: true }).click();
    await page.getByRole("link", { name: "建筑面积与计容面积", exact: true }).click();
    assert.equal(page.url(), areaLesson);
  } finally {
    await context.close();
  }
}

async function mobileFirstLesson(browser) {
  const page = await browser.newPage({ javaScriptEnabled: false, viewport: { width: 375, height: 667 } });
  try {
    await page.goto(base.href);
    const firstLesson = page.getByRole("link", { name: "第一课 · 红线与三个规划指标", exact: true });
    const bounds = await firstLesson.boundingBox({ timeout: 2500 });
    assert.ok(bounds && bounds.y >= 0 && bounds.y + bounds.height <= 667, "First lesson fits on the initial phone screen");
    await firstLesson.click();
    assert.equal(page.url(), new URL("lessons/red-lines-and-indicators/", base).href);
    await expectVisible(page.getByRole("heading", { name: "红线与三个规划指标", level: 1 }));
    const practice = page.locator(".recall").getByRole("link", { name: "练习本课" });
    await practice.waitFor({ timeout: 2500 });
    await practice.click();
    assert.equal(page.url(), new URL("practice/?lesson=red-lines-and-indicators", base).href);
  } finally {
    await page.close();
  }
}

async function mobileNavigation(browser) {
  const page = await browser.newPage({ javaScriptEnabled: false, viewport: { width: 375, height: 800 } });
  try {
    await page.goto(base.href);
    const nav = page.getByRole("navigation", { name: "主要导航" });
    const links = nav.getByRole("link");
    assert.deepEqual(await links.allTextContents(), ["按主题", "按项目阶段", "图解", "术语与资料", "练习", "我的复习"]);
    const boxes = await Promise.all((await links.all()).map(link => link.boundingBox()));
    assert.ok(boxes.every(box => box && box.width >= 44 && box.height >= 44), "All phone navigation destinations have large tap targets");
    assert.deepEqual(boxes.map(box => box.y), [...Array(3).fill(boxes[0].y), ...Array(3).fill(boxes[3].y)]);
    assert.ok(boxes[3].y > boxes[0].y, "Phone navigation has two rows of three links");
    await nav.getByRole("link", { name: "我的复习", exact: true }).click();
    await expectVisible(page.getByRole("heading", { name: "我的复习", level: 1 }));
  } finally {
    await page.close();
  }
}

async function submitAreaScenario(page, choice) {
  await page.locator(`input[value="${choice}"]`).check();
  await page.getByRole("button", { name: "提交答案" }).click();
}

async function inspectPracticeSource(page, heading) {
  const feedback = page.locator("[data-feedback]");
  await expectVisible(feedback.getByRole("heading", { name: heading }));
  const citation = feedback.getByRole("link", { name: "《建筑工程建筑面积计算规范》阅读摘要" });
  await citation.focus();
  await page.keyboard.press("Enter");
  const panel = page.getByRole("dialog");
  await expectVisible(panel.getByText("Regulatory Overview、Critical Topics", { exact: true }));
  await page.keyboard.press("Escape");
  await panel.waitFor({ state: "hidden" });
  assert.ok(await citation.evaluate(element => document.activeElement === element));
  await expectVisible(feedback.getByRole("heading", { name: heading }));
}

async function mobileSourceInspector(browser) {
  const page = await browser.newPage({ viewport: { width: 375, height: 667 } });
  try {
    const panel = page.getByRole("dialog");
    for (const source of [
      { url: areaLesson, id: "gb50353-digest", type: "资料摘要", locator: "Regulatory Overview、Critical Topics" },
      { url: new URL("lessons/fire-acceptance-and-handover/", base).href, id: "fire-law", type: "法律与规章", locator: "第13–15条", official: true },
    ]) {
      await page.goto(source.url);
      const citation = page.locator(`a[data-source-id="${source.id}"]`);
      await citation.click();
      const sourcePage = panel.getByRole("link", { name: "打开资料页" });
      await sourcePage.waitFor({ timeout: 2500 });
      assert.equal(await sourcePage.evaluate(link => link.href), new URL(`reference/sources/${source.id}/`, base).href);
      const issuer = await panel.getByText("发布机构", { exact: true }).boundingBox();
      const dialog = await panel.boundingBox();
      const controls = [panel.getByText(source.type, { exact: true }), panel.getByText(source.locator, { exact: true }), sourcePage];
      const official = panel.getByRole("link", { name: "查看官方发布" });
      if (source.official) {
        assert.equal(new URL(await official.getAttribute("href")).protocol, "https:");
        controls.push(official);
      } else {
        assert.equal(await official.count(), 0);
      }
      for (const control of controls) {
        const bounds = await control.boundingBox();
        assert.ok(bounds && issuer && dialog && bounds.y >= dialog.y
          && bounds.y + bounds.height <= Math.min(issuer.y, dialog.y + dialog.height),
        `${await control.innerText()} appears above the publication details and inside the open dialog`);
      }
      const review = panel.getByText("内容复核日期", { exact: true });
      await review.scrollIntoViewIfNeeded();
      await expectVisible(review);
      await page.keyboard.press("Escape");
      await panel.waitFor({ state: "hidden" });
      assert.equal(await citation.evaluate(link => link === document.activeElement), true);
    }
  } finally {
    await page.close();
  }
}

async function returnFromPracticeSource(page, heading, sourceName = "《建筑工程建筑面积计算规范》阅读摘要", sourceId = "gb50353-digest") {
  const feedback = page.locator("[data-feedback]");
  const explanation = await feedback.innerText();
  await feedback.getByRole("link", { name: sourceName, exact: true }).click();
  await page.getByRole("dialog").getByRole("link", { name: "打开资料页" }).click();
  await page.waitForURL(new URL(`reference/sources/${sourceId}/`, base).href);
  await page.goBack();
  await feedback.getByRole("heading", { name: heading }).waitFor({ timeout: 2500 });
  assert.equal(await feedback.innerText(), explanation);
}

async function practiceAndRevision(page) {
  const nav = page.getByRole("navigation", { name: "主要导航" });
  await page.goto(base.href);
  await nav.getByRole("link", { name: "按主题" }).click();
  await page.getByRole("link", { name: "建筑规范、技术与性能" }).click();
  await page.getByRole("link", { name: "建筑规范与面积", exact: true }).click();
  await page.getByRole("link", { name: "练习本主题" }).click();
  await expectVisible(page.getByText("本组共 12 题。", { exact: true }));
  await page.goBack();
  await page.getByRole("link", { name: "建筑面积与计容面积", exact: true }).click();
  assert.equal(page.url(), areaLesson);
  await page.getByRole("button", { name: "收藏课程" }).click();
  await page.getByRole("button", { name: "标记为已学" }).click();

  await nav.getByRole("link", { name: "按项目阶段" }).click();
  await page.getByRole("link", { name: "方案设计", exact: true }).click();
  await page.getByRole("link", { name: "练习本阶段" }).click();
  await expectVisible(page.getByText("本组共 18 题。", { exact: true }));
  await page.goBack();
  await page.getByRole("link", { name: "建筑面积与计容面积", exact: true }).click();
  assert.equal(page.url(), areaLesson);
  await expectVisible(page.getByRole("button", { name: "收藏课程", pressed: true }));
  await expectVisible(page.getByRole("button", { name: "已标记为已学" }));

  await page.locator("[data-lesson]").getByRole("link", { name: "练习本课" }).click();
  await page.getByRole("button", { name: "开始练习" }).click();
  await submitAreaScenario(page, "copy-total");
  const original = page.url();
  await inspectPracticeSource(page, "这题答错了");
  await returnFromPracticeSource(page, "这题答错了");
  await page.reload();
  await expectVisible(page.getByText("第 2 / 2 题 · 回想卡", { exact: true }));
  await page.getByRole("link", { name: "建筑实务图册" }).click();
  await expectVisible(page.getByRole("link", { name: "上次阅读 · 建筑面积与计容面积" }));
  await page.getByRole("link", { name: "继续未完成练习" }).click();
  assert.equal(page.url(), original);
  await page.getByRole("button", { name: "显示参考答案" }).click();
  await expectVisible(page.getByRole("heading", { name: "参考答案" }));
  await returnFromPracticeSource(page, "参考答案", "建筑规范与建筑面积导读", "building-codes");
  await page.getByRole("button", { name: "已记住", exact: true }).click();
  await page.getByRole("button", { name: "查看本次结果" }).click();
  await expectVisible(page.getByText("答对 0 / 作答 1", { exact: true }));
  await expectVisible(page.getByText(/错题 1 · 已记住 1/));

  await page.getByRole("link", { name: "回到我的复习" }).click();
  await expectVisible(page.locator(".notebook-section").filter({ has: page.getByRole("heading", { name: "上次阅读" }) })
    .getByRole("link", { name: "建筑面积与计容面积", exact: true }));
  await expectVisible(page.locator(".notebook-section").filter({ has: page.getByRole("heading", { name: "收藏课程" }) })
    .getByRole("link", { name: "建筑面积与计容面积", exact: true }));
  await expectVisible(page.locator(".notebook-section").filter({ has: page.getByRole("heading", { name: "已学课程" }) })
    .getByRole("link", { name: "建筑面积与计容面积", exact: true }));
  await page.getByRole("link", { name: "重练错题与待复习题（1）" }).click();
  await page.getByRole("button", { name: "开始练习" }).click();
  await submitAreaScenario(page, "verify-local");
  await expectVisible(page.getByRole("heading", { name: "答对了" }));
  await expectVisible(page.getByText(/^容易混淆的选项/));
  await page.getByRole("button", { name: "查看本次结果" }).click();
  await expectVisible(page.getByText("答对 1 / 作答 1", { exact: true }));
  await page.getByRole("link", { name: "回到我的复习" }).click();
  await page.getByRole("link", { name: /重练错题与待复习题/ }).waitFor({ state: "hidden" });
  await page.getByRole("link", { name: "建筑面积与计容面积 · 答对 0 / 作答 1" }).click();
  assert.equal(page.url(), original);
  await expectVisible(page.getByText("答对 0 / 作答 1", { exact: true }));

  await page.goto(new URL("practice/?lesson=fire-acceptance-and-handover", base).href);
  await page.getByRole("button", { name: "开始练习" }).click();
  await page.locator('input[value="verify-acceptance"]').check();
  await page.getByRole("button", { name: "提交答案" }).click();
  await expectVisible(page.getByRole("heading", { name: "答对了" }));
  await expectVisible(page.locator("[data-feedback]").getByRole("link", { name: "《中华人民共和国消防法》" }));
}

async function mobileRevisionNextAction(browser) {
  const page = await browser.newPage({ viewport: { width: 375, height: 800 } });
  try {
    const revision = new URL("revision/", base).href;
    const primary = page.locator("[data-revision] .button");
    const checkPrimary = async (label, path) => {
      const action = primary.filter({ hasText: label });
      await action.waitFor({ timeout: 2500 });
      assert.equal(await primary.count(), 1);
      assert.equal(await action.innerText(), label);
      assert.equal(new URL(await action.getAttribute("href"), base).href, new URL(path, base).href);
    };
    await page.goto(revision);
    await checkPrimary("开始第一课", "lessons/red-lines-and-indicators/");
    assert.equal(await page.getByRole("heading", { name: "练习历史" }).isVisible(), false);
    await page.goto(areaLesson);
    await page.goto(revision);
    await checkPrimary("继续阅读 · 建筑面积与计容面积", areaLesson);

    await page.goto(new URL("practice/?lesson=building-area-and-far", base).href);
    await page.getByRole("button", { name: "开始练习" }).click();
    await submitAreaScenario(page, "copy-total");
    const session = page.url();
    await page.goto(revision);
    await checkPrimary("继续未完成练习", session);
    await primary.click();
    await page.getByRole("button", { name: "跳过此题" }).click();
    await page.getByRole("button", { name: "查看本次结果" }).click();
    await page.getByRole("link", { name: "回到我的复习" }).click();
    await checkPrimary("重练错题与待复习题（1）", "practice/?retry=1");
    await expectVisible(page.getByRole("heading", { name: "练习历史" }));
  } finally {
    await page.close();
  }
}

async function sourceReturnWithStorageBlocked(browser) {
  const context = await browser.newContext({ viewport: { width: 375, height: 800 } });
  try {
    await context.addInitScript(() => {
      Storage.prototype.setItem = () => { throw new DOMException("Storage blocked", "SecurityError"); };
    });
    const page = await context.newPage();
    await page.goto(new URL("practice/?lesson=building-area-and-far", base).href);
    await page.getByRole("button", { name: "开始练习" }).click();
    await expectVisible(page.getByText(/^浏览器无法保存复习记录/));
    await submitAreaScenario(page, "copy-total");
    await inspectPracticeSource(page, "这题答错了");
    await returnFromPracticeSource(page, "这题答错了");
    await page.getByRole("button", { name: "下一题" }).click();
    await page.getByRole("button", { name: "显示参考答案" }).click();
    await returnFromPracticeSource(page, "参考答案", "建筑规范与建筑面积导读", "building-codes");
    await page.getByRole("button", { name: "跳过此题" }).click();
    await page.getByRole("button", { name: "查看本次结果" }).click();
    await expectVisible(page.getByText("答对 0 / 作答 1", { exact: true }));
    await expectVisible(page.getByText(/跳过 1/));
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 375);
  } finally {
    await context.close();
  }
}

async function practiceLoadRecovery(browser) {
  const page = await browser.newPage();
  try {
    const errors = [];
    page.on("pageerror", error => errors.push(error.message));
    const endpoint = "**/practice/revision-data.json";
    for (const response of [
      { json: {} },
      { json: { questions: [null], lessons: [], topics: {}, stages: {} } },
      { status: 503 },
      { contentType: "application/json", body: "{" },
    ]) {
      await page.route(endpoint, route => route.fulfill(response));
      await page.goto(new URL("practice/?lesson=building-area-and-far", base).href);
      await page.getByRole("alert").filter({ hasText: "无法载入练习资料" }).waitFor({ timeout: 2500 });
      await expectVisible(page.getByRole("link", { name: "按主题阅读" }));
      await page.unroute(endpoint);
      await page.getByRole("button", { name: "重试" }).click();
      await expectVisible(page.getByText("本组共 2 题。", { exact: true }));
    }
    assert.deepEqual(errors, []);
  } finally {
    await page.close();
  }
}

const atlasCases = [
  { view: "planning-indicators", initial: "land", node: "footprint", source: "spatial-planning" },
  { view: "reading-standards", initial: "mandatory-code", node: "detail-atlas", source: "atlas-index" },
  { view: "project-lifecycle", initial: "scheme", node: "construction-permit", source: "approval-scheduling" },
  { view: "completion-and-handover", initial: "special-design-review", node: "opening-check", source: "fire-law" },
];

async function atlasSelectionAndSourceReturn(page) {
  await page.goto(base.href);
  await page.getByRole("navigation", { name: "主要导航" }).getByRole("link", { name: "图解" }).click();
  for (const { view, initial, node, source } of atlasCases) {
    const route = new URL(`explore/${view}/`, base);
    await page.goto(new URL(`#${node}`, route).href);
    assert.deepEqual((await page.locator("[data-atlas-select]").allTextContents()).sort(),
      (await page.locator("[data-atlas-visual]").allTextContents()).sort(), view);
    const item = page.locator(`#${node}`);
    await expectVisible(item);
    assert.equal(await page.locator("[data-atlas-detail]:visible").count(), 1);
    assert.equal(await page.locator(`[data-atlas-visual="${node}"]`).getAttribute("aria-pressed"), "true");
    await page.locator(`[data-atlas-visual="${initial}"]`).click();
    await item.waitFor({ state: "hidden" });
    assert.equal(new URL(page.url()).hash, `#${initial}`);
    const textual = page.locator(`[data-atlas-select="${node}"]`);
    assert.equal(await textual.innerText(), await page.locator(`[data-atlas-visual="${node}"]`).innerText());
    await textual.focus();
    await page.keyboard.press("Enter");
    await expectVisible(item);
    assert.equal(new URL(page.url()).hash, `#${node}`);

    const citation = item.locator(`[data-source-id="${source}"]`);
    await citation.focus();
    await page.keyboard.press("Enter");
    const panel = page.getByRole("dialog");
    const standalone = panel.getByRole("link", { name: "打开资料页" });
    await expectVisible(standalone);
    await page.keyboard.press("Escape");
    await panel.waitFor({ state: "hidden" });
    assert.ok(await citation.evaluate(element => element === document.activeElement));
    await citation.click();
    await standalone.click();
    assert.equal(page.url(), new URL(`reference/sources/${source}/`, base).href);
    await page.goBack();
    await expectVisible(item);
    await panel.waitFor({ state: "hidden" });
    assert.equal(new URL(page.url()).hash, `#${node}`);
  }

  await page.goto(new URL("explore/planning-indicators/#counted-area", base).href);
  const table = page.locator("[data-atlas-metrics]:visible");
  assert.deepEqual(await table.locator("tbody tr td:last-child").allTextContents(), ["1.20", "30%", "35%"]);
  await page.getByRole("radio", { name: "方案 B" }).check();
  assert.deepEqual(await table.locator("tbody tr td:last-child").allTextContents(), ["1.75", "35%", "30%"]);
  assert.deepEqual(await page.locator("[data-atlas-results]:visible dd").allTextContents(), ["1.75", "35%", "30%"]);
  await page.reload();
  assert.deepEqual(await table.locator("tbody tr td:last-child").allTextContents(), ["1.75", "35%", "30%"]);
  await expectVisible(page.locator("#counted-area"));
}

async function atlasAtPhoneWidth(browser) {
  for (const javaScriptEnabled of [true, false]) {
    const context = await browser.newContext({ javaScriptEnabled, viewport: { width: 375, height: 800 } });
    try {
      const page = await context.newPage();
      for (const { view, node, source } of atlasCases) {
        await page.goto(new URL(`explore/${view}/#${node}`, base).href);
        await expectVisible(page.locator(`#${node}`));
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 375, view);
        if (!javaScriptEnabled) {
          assert.ok(await page.locator("[data-atlas-detail]:visible").count() > 1);
          if (view === "planning-indicators") assert.equal(await page.locator("[data-atlas-metrics]:visible").count(), 2);
          await page.locator(`#${node} [data-source-id="${source}"]`).click();
          assert.equal(page.url(), new URL(`reference/sources/${source}/`, base).href);
        }
      }
    } finally {
      await context.close();
    }
  }
}

async function mobileAtlasFigures(browser) {
  const height = 800;
  const page = await browser.newPage({ viewport: { width: 375, height } });
  try {
    await page.goto(new URL("explore/planning-indicators/", base).href);
    await page.locator('[data-atlas-visual="green-area"]').click();
    const detail = page.getByRole("heading", { name: "计入绿地的面积" });
    const figures = page.locator("[data-atlas-results]:visible");
    const [explanation, values] = await Promise.all([detail.boundingBox(), figures.boundingBox()]);
    assert.ok(explanation && values && values.y >= 0 && explanation.y + explanation.height <= height
      && Math.abs(explanation.y - (values.y + values.height)) <= 48, "Selected explanation and live figures stay together in the viewport");
    await page.getByRole("radio", { name: "方案 B" }).check();
    assert.deepEqual(await figures.locator("dd").allTextContents(), ["1.75", "35%", "30%"]);
    await expectVisible(detail);
    assert.equal(new URL(page.url()).hash, "#green-area");
  } finally {
    await page.close();
  }
}

async function keyboardFocus(page, target) {
  await expectVisible(target);
  for (let step = 0; step < 80; step++) {
    if (await target.evaluate(element => element === document.activeElement)) {
      assert.ok(await target.evaluate(element => {
        const style = getComputedStyle(element);
        return element.matches(":focus-visible") && style.outlineStyle !== "none" && parseFloat(style.outlineWidth) > 0;
      }), `Missing focus outline for ${await target.textContent()}`);
      return;
    }
    await page.keyboard.press("Tab");
  }
  assert.fail(`Keyboard could not reach ${await target.textContent()} at ${page.url()}`);
}

async function keyboardActivate(page, target, key = "Enter") {
  await keyboardFocus(page, target);
  await page.keyboard.press(key);
}

async function keyboardOnlyAtPhoneWidth(browser) {
  const page = await browser.newPage({ viewport: { width: 375, height: 800 } });
  try {
    await page.goto(base.href);
    const nav = page.getByRole("navigation", { name: "主要导航" });
    await keyboardActivate(page, nav.getByRole("link", { name: "按项目阶段" }));
    await page.waitForURL(new URL("stages/", base).href);
    await keyboardActivate(page, page.getByRole("link", { name: "方案设计", exact: true }));
    await page.waitForURL(new URL("stages/scheme/", base).href);
    await keyboardActivate(page, page.getByRole("link", { name: "建筑面积与计容面积", exact: true }));
    await page.waitForURL(areaLesson);
    await keyboardActivate(page, page.locator(".recall").getByRole("link", { name: "练习本课" }));
    await page.waitForURL(new URL("practice/?lesson=building-area-and-far", base).href);
    await keyboardActivate(page, page.getByRole("button", { name: "开始练习" }));
    await keyboardActivate(page, page.getByRole("radio", { name: "把这项建筑面积原样填入计容栏。" }), "Space");
    await keyboardActivate(page, page.getByRole("button", { name: "提交答案" }));
    const feedback = page.locator("[data-feedback]");
    const outcome = feedback.getByRole("heading", { name: "这题答错了" });
    await expectVisible(outcome);
    const next = page.getByRole("button", { name: "下一题" });
    const outcomeBounds = await outcome.boundingBox();
    const nextBounds = await next.boundingBox();
    assert.ok(nextBounds && outcomeBounds && Math.abs(nextBounds.y - outcomeBounds.y) < 30
      && nextBounds.y >= 0 && nextBounds.y + nextBounds.height <= 800, "Next question is visible beside the feedback heading");
    await expectVisible(feedback.getByText(/建筑面积表只说明测量口径/));
    const citation = feedback.getByRole("link", { name: "《建筑工程建筑面积计算规范》阅读摘要" });
    await keyboardActivate(page, citation);
    const dialog = page.getByRole("dialog");
    await expectVisible(dialog.getByText("Regulatory Overview、Critical Topics", { exact: true }));
    await page.keyboard.press("Escape");
    await dialog.waitFor({ state: "hidden" });
    assert.ok(await citation.evaluate(element => element === document.activeElement));
    await keyboardActivate(page, next);
    await keyboardActivate(page, page.getByRole("button", { name: "显示参考答案" }));
    await expectVisible(page.getByRole("heading", { name: "参考答案" }));

    await keyboardActivate(page, nav.getByRole("link", { name: "图解" }));
    await page.waitForURL(new URL("explore/", base).href);
    await keyboardActivate(page, page.getByRole("link", { name: "看懂地块指标", exact: true }));
    await page.waitForURL(new URL("explore/planning-indicators/", base).href);
    await keyboardActivate(page, page.getByRole("navigation", { name: "图解条目" }).getByRole("link", { name: "建筑基底面积" }));
    await expectVisible(page.locator("#footprint").getByText(/在地面占了多少/));
    assert.equal(new URL(page.url()).hash, "#footprint");
  } finally {
    await page.close();
  }
}

async function statutoryRelationships(browser) {
  const route = new URL("reference/relationships/", base);
  const page = await browser.newPage({ javaScriptEnabled: false, viewport: { width: 375, height: 800 } });
  try {
    await page.goto(new URL("reference/", base).href);
    await keyboardActivate(page, page.getByRole("link", { name: "法规与标准关系", exact: true }));
    await page.waitForURL(route.href);
    const contents = page.getByRole("navigation", { name: "关系图目录" });
    await keyboardActivate(page, contents.getByRole("link", { name: "六城规划文件及适用状态" }));
    await page.waitForURL(new URL("#city-instruments", route).href);
    const cityNotes = page.locator("#city-instruments .relationship-note");
    await expectVisible(cityNotes.filter({ hasText: /成府函〔2024〕41号原则同意/ }));
    const approval = page.locator("#city-instruments .relationship-sources").getByRole("link", { name: /成府函〔2024〕41号.*第2页/ });
    await expectVisible(approval);
    assert.equal(await approval.getAttribute("href"),
      "https://cszl.swupl.edu.cn/docs/2025-04/5b368e84ea994f05adad2c3b83465362.pdf#page=2");
    await expectVisible(cityNotes.filter({ hasText: /2025年10月10日起施行.*成府函〔2025〕88号/ }));

    const anchors = await contents.getByRole("link").evaluateAll(links => links.map(link => link.hash));
    assert.equal(anchors.length, 6);
    for (const anchor of anchors) {
      await page.goto(new URL(anchor, route).href);
      const diagram = page.locator(anchor);
      await expectVisible(diagram.getByRole("heading", { name: "关系条目" }));
      await expectVisible(diagram.getByRole("heading", { name: "资料来源" }));
      const image = diagram.getByRole("img");
      await expectVisible(image);
      assert.ok(await image.evaluate(node => node.complete && node.naturalWidth > 0), anchor);
      assert.ok((await image.getAttribute("alt")).length > 0, anchor);
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 375, anchor);
    }
    await expectVisible(page.locator("#fire-floor .relationship-note").getByText(/2027年1月1日/));
    const firstDiagram = page.locator("#planning-read-order").getByRole("region");
    await page.goto(new URL("#planning-read-order", route).href);
    await keyboardFocus(page, firstDiagram);
    await firstDiagram.press("ArrowRight");
    // Poll from Node because this page runs with scripting disabled.
    let scrolled = false;
    for (let attempt = 0; attempt < 30; attempt++) {
      scrolled = await firstDiagram.evaluate(node => node.scrollLeft > 0);
      if (scrolled) break;
      await delay(50);
    }
    assert.ok(scrolled, "ArrowRight scrolls the focused diagram");
  } finally {
    await page.close();
  }
}

async function reflowAt200Percent(browser) {
  // A 1440-pixel canvas at 200% zoom lays out 720 CSS pixels at a scale of two.
  const page = await browser.newPage({ viewport: { width: 720, height: 450 }, deviceScaleFactor: 2 });
  try {
    for (const route of ["", "topics/", "lessons/building-area-and-far/", "practice/",
      "revision/", "reference/?q=计容", "explore/planning-indicators/#counted-area",
      "reference/relationships/#residential-repeals"]) {
      await page.goto(new URL(route, base).href);
      await expectVisible(page.locator("main h1"));
      const metrics = await page.evaluate(() => ({
        layout: innerWidth, scale: devicePixelRatio, scroll: document.documentElement.scrollWidth,
        textSize: parseFloat(getComputedStyle(document.querySelector("main")).fontSize),
      }));
      assert.equal(metrics.layout * metrics.scale, 1440, route);
      assert.equal(metrics.scale, 2, route);
      assert.equal(metrics.scroll, metrics.layout, route);
      assert.ok(metrics.textSize >= 16, route);
    }
  } finally {
    await page.close();
  }
}

async function subpathDeepLinks(page) {
  const resources = new Map();
  const types = new Set(["stylesheet", "script", "fetch", "xhr"]);
  const record = response => {
    const url = new URL(response.url());
    if (url.origin === base.origin && types.has(response.request().resourceType())) {
      resources.set(url.href, response.status());
    }
  };
  page.on("response", record);
  try {
    await page.goto(areaLesson);
    await expectVisible(page.getByRole("button", { name: "收藏课程" }));
    await page.getByRole("link", { name: "《建筑工程建筑面积计算规范》阅读摘要" }).click();
    await page.getByRole("dialog").getByRole("link", { name: "打开资料页" }).click();
    assert.equal(page.url(), new URL("reference/sources/gb50353-digest/", base).href);

    await page.goto(new URL("reference/?q=计容&stage=scheme&coverage=lesson", base).href);
    const result = page.locator("[data-search-results]").getByRole("link", { name: "建筑面积与计容面积", exact: true });
    await expectVisible(result);
    await result.click();
    assert.equal(page.url(), areaLesson);

    const source = new URL("reference/sources/gb55037/", base).href;
    await page.goto(source);
    await expectVisible(page.getByRole("link", { name: "查看官方发布" }));
    await page.getByRole("navigation", { name: "当前位置" }).getByRole("link", { name: "术语与资料" }).click();
    assert.equal(page.url(), new URL("reference/", base).href);

    await page.goto(new URL("explore/planning-indicators/?example=b#footprint", base).href);
    await expectVisible(page.locator("#footprint"));
    await expectVisible(page.locator("[data-atlas-results]:visible").getByText("1.75", { exact: true }));
    await page.locator("#footprint").getByRole("link", { name: "建筑面积与计容面积", exact: true }).click();
    assert.equal(page.url(), areaLesson);

    for (const relative of ["assets/site.css", "assets/study.mjs", "assets/atlas.mjs",
      "practice/revision-data.json", "reference/search-index.json", "reference/sources.json"]) {
      assert.ok(resources.has(new URL(relative, base).href), relative);
    }
    for (const [url, status] of resources) {
      assert.ok(url.startsWith(base.href), url);
      assert.ok(status < 400, `${status} ${url}`);
    }
  } finally {
    page.off("response", record);
  }
}

async function main() {
  const browser = await chromium.launch({ executablePath: process.env.CHROME_BINARY, headless: true });
  try {
    const desktop = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    const errors = [];
    desktop.on("pageerror", error => errors.push(error.message));
    await desktopHeadline(desktop);
    await readingRoutes(desktop);
    await referenceSearch(desktop);
    await mobileReferenceSearch(browser);
    await desktop.goto(areaLesson);
    await expectVisible(desktop.getByRole("heading", { name: "建筑面积与计容面积" }));
    await practiceAndRevision(desktop);
    await atlasSelectionAndSourceReturn(desktop);
    await subpathDeepLinks(desktop);
    assert.deepEqual(errors, []);
    await staticReading(browser);
    await mobileFirstLesson(browser);
    await mobileNavigation(browser);
    await mobileRevisionNextAction(browser);
    await mobileSourceInspector(browser);
    await sourceReturnWithStorageBlocked(browser);
    await practiceLoadRecovery(browser);
    await atlasAtPhoneWidth(browser);
    await mobileAtlasFigures(browser);
    await keyboardOnlyAtPhoneWidth(browser);
    await statutoryRelationships(browser);
    await reflowAt200Percent(browser);

    const phone = await browser.newPage({ viewport: { width: 375, height: 800 } });
    for (const path of ["", "topics/", "stages/", "lessons/building-area-and-far/", "reference/?q=计容"]) {
      await phone.goto(new URL(path, base).href);
      await expectVisible(phone.locator("main h1"));
      assert.equal(await phone.evaluate(() => document.documentElement.scrollWidth), 375, path);
    }
    console.log(`Passed at ${base.href}: mobile first lesson, citation return with and without storage, practice recovery, reading, keyboard, reflow, and deep links.`);
  } finally {
    await browser.close();
  }
}

main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
