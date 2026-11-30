import { createProgress, nextUnanswered, summarizeSession } from "./progress.mjs";

const siteURL = new URL("../", import.meta.url);
const storage = {
  getItem: key => window.localStorage.getItem(key),
  setItem: (key, value) => window.localStorage.setItem(key, value),
};

function element(tag, text = "", className = "") {
  const node = document.createElement(tag);
  node.textContent = text;
  if (className) node.className = className;
  return node;
}

function studyLink(path, label, className = "") {
  const node = element("a", label, className);
  node.href = new URL(path, siteURL);
  return node;
}

function button(label, action, className = "secondary-button") {
  const node = element("button", label, className);
  node.type = "button";
  node.addEventListener("click", action);
  return node;
}

function actions(...children) {
  const row = element("div", "", "study-actions");
  row.append(...children);
  return row;
}

function focusHeading(heading) {
  heading.tabIndex = -1;
  heading.focus();
}

function showStorageNotice({ persistent }) {
  const notice = document.querySelector("[data-storage-notice]");
  if (!notice) return;
  notice.hidden = persistent;
  notice.textContent = persistent ? "" : "浏览器无法保存复习记录。当前页面仍可练习，离开或刷新后本次进度可能丢失。";
}

function sessionURL(id) {
  return `practice/?${new URLSearchParams({ session: id })}`;
}

function scoreText(session) {
  const count = summarizeSession(session);
  return `答对 ${count.correct} / 作答 ${count.attempted}`;
}

function connectLesson(controls, progress) {
  const id = controls.dataset.lesson;
  const bookmark = controls.querySelector("[data-bookmark]");
  const studied = controls.querySelector("[data-studied]");
  function refresh() {
    const state = progress.read();
    bookmark.setAttribute("aria-pressed", String(state.bookmarks.includes(id)));
    studied.disabled = state.studied.includes(id);
    studied.textContent = studied.disabled ? "已标记为已学" : "标记为已学";
    showStorageNotice(state);
  }
  bookmark.hidden = studied.hidden = false;
  bookmark.addEventListener("click", () => { progress.toggleBookmark(id); refresh(); });
  studied.addEventListener("click", () => { progress.markStudied(id); refresh(); });
  window.addEventListener("pageshow", event => {
    if (event.persisted) progress.saveLesson(id);
    refresh();
  });
  window.addEventListener("storage", refresh);
  progress.saveLesson(id);
  refresh();
}

function connectHome(section, progress, lessons) {
  const links = section.querySelector("[data-home-links]");
  function refresh() {
    const state = progress.read();
    const recent = lessons.get(state.lastLesson);
    links.replaceChildren();
    if (state.activeSessionId) links.append(studyLink(sessionURL(state.activeSessionId), "继续未完成练习", "button"));
    if (recent) links.append(studyLink(recent.url, `上次阅读 · ${recent.title}`, "secondary-button"));
    if (state.reviewQueue.length) links.append(studyLink("practice/?retry=1", `重练待复习题目（${state.reviewQueue.length}）`, "secondary-button"));
    section.hidden = !links.childElementCount;
  }
  window.addEventListener("pageshow", refresh);
  window.addEventListener("storage", refresh);
  refresh();
}

function notebookSection(title, links) {
  if (!links.length) return null;
  const section = element("section", "", "notebook-section");
  const list = element("ul");
  for (const link of links) {
    const row = element("li");
    row.append(link);
    list.append(row);
  }
  section.append(element("h2", title), list);
  return section;
}

function nextRevisionReading(state, lessons, firstLessonId) {
  const recent = lessons.get(state.lastLesson);
  if (recent && !state.studied.includes(recent.id)) return studyLink(recent.url, `继续阅读 · ${recent.title}`);
  const first = lessons.get(firstLessonId) ?? lessons.values().next().value;
  const next = [first, ...lessons.values()].find(lesson => lesson && !state.studied.includes(lesson.id));
  if (!next) return studyLink("topics/", "按主题阅读");
  return studyLink(next.url, next === first ? "开始第一课" : `阅读 · ${next.title}`);
}

function connectRevision(container, progress, lessons, bank) {
  function refresh() {
    const state = progress.read();
    const lessonLinks = ids => ids.filter(id => lessons.has(id)).map(id => {
      const lesson = lessons.get(id);
      return studyLink(lesson.url, lesson.title);
    });
    const unfinished = [];
    const completed = [];
    for (const session of [...state.sessions].reverse()) {
      const pending = nextUnanswered(session);
      const lesson = lessons.get(bank.get(session.items[0].questionId)?.lesson_id);
      const title = lesson?.title ?? "练习记录";
      const label = pending ? `继续 · ${title}（剩 ${summarizeSession(session).pending} 题）`
        : `${title} · ${scoreText(session)}`;
      (pending ? unfinished : completed).push(studyLink(sessionURL(session.id), label));
    }
    const retry = state.reviewQueue.length
      ? [studyLink("practice/?retry=1", `重练错题与待复习题（${state.reviewQueue.length}）`)] : [];
    const next = state.activeSessionId ? studyLink(sessionURL(state.activeSessionId), "继续未完成练习")
      : retry[0] ?? nextRevisionReading(state, lessons, container.dataset.firstLesson);
    next.classList.add("button");
    const nextSection = element("section", "", "notebook-next");
    nextSection.append(element("h2", "接下来"), next);
    const exceptNext = links => links.filter(link => link.href !== next.href);
    const browse = exceptNext([studyLink("topics/", "按主题阅读", "secondary-button"),
      studyLink("stages/", "按项目阶段阅读", "secondary-button")]);
    const sections = [
      notebookSection("待重练", exceptNext(retry)),
      notebookSection("其他未完成练习", exceptNext(unfinished)),
      notebookSection("上次阅读", exceptNext(lessonLinks([state.lastLesson]))),
      notebookSection("收藏课程", lessonLinks(state.bookmarks)),
      notebookSection("已学课程", lessonLinks(state.studied)),
      notebookSection("练习历史", completed),
    ].filter(Boolean);
    container.replaceChildren(nextSection, ...sections, actions(...browse));
    showStorageNotice(state);
  }
  window.addEventListener("pageshow", refresh);
  window.addEventListener("storage", refresh);
  refresh();
}

function practiceSelection(params, data, lessons, state) {
  if (params.get("retry") === "1") {
    return { title: "重练错题与待复习题", ids: state.reviewQueue.map(item => item.questionId) };
  }
  const lesson = params.get("lesson");
  const topic = params.get("topic");
  const stage = params.get("stage");
  let selected = data.questions;
  let title = "全部练习";
  if (lesson) {
    title = lessons.get(lesson)?.title ?? "课程练习";
    selected = selected.filter(question => question.lesson_id === lesson);
  } else if (topic) {
    title = Object.hasOwn(data.topics, topic) ? data.topics[topic] : "主题练习";
    selected = selected.filter(question => lessons.get(question.lesson_id).topics.includes(topic));
  } else if (stage) {
    title = Object.hasOwn(data.stages, stage) ? data.stages[stage] : "阶段练习";
    selected = selected.filter(question => lessons.get(question.lesson_id).stages.includes(stage));
  }
  return { title, ids: selected.map(question => question.id) };
}

function questionFeedback(question, item, advance) {
  const feedback = element("section", "", "study-feedback");
  feedback.dataset.feedback = "";
  const titles = { skipped: "已跳过", correct: "答对了", missed: "这题答错了", recalled: "已记住", review: "已加入待复习" };
  const heading = element("div", "", "study-feedback-heading");
  heading.append(element("h3", titles[item?.outcome] ?? "参考答案"));
  if (advance) heading.append(advance);
  feedback.append(heading);
  if (item?.outcome === "skipped") return feedback;
  if (question.kind === "scenario") {
    const missed = item.outcome === "missed";
    const alternative = question.choices.find(choice =>
      missed ? choice.id === item.selectedChoiceId : choice.id !== question.correct_choice_id);
    const correct = question.choices.find(choice => choice.id === question.correct_choice_id);
    if (missed) feedback.append(element("p", `参考选项 · ${correct.label}`));
    feedback.append(element("p", missed ? question.feedback : correct.reason), element("p",
      `${missed ? "你选择了" : "容易混淆的选项"}「${alternative.label}」${alternative.reason}`));
  } else {
    feedback.append(element("p", question.feedback));
  }
  const sources = element("ul", "", "citations");
  for (const citation of question.citations) {
    const row = element("li");
    const link = studyLink(citation.url, citation.title);
    link.dataset.sourceId = citation.source_id;
    link.dataset.locator = citation.locator;
    row.append(link, element("span", citation.locator));
    sources.append(row);
  }
  feedback.append(sources);
  return feedback;
}

function scenarioForm(question, submit, skip) {
  const form = element("form");
  const field = element("fieldset", "", "study-choices");
  field.append(element("legend", "选择一个答案"));
  for (const choice of question.choices) {
    const label = element("label", "", "study-choice");
    const input = element("input");
    input.type = "radio";
    input.name = "choice";
    input.value = choice.id;
    input.required = true;
    label.append(input, element("span", choice.label));
    field.append(label);
  }
  const answer = element("button", "提交答案", "button");
  answer.type = "submit";
  form.append(field, actions(answer, button("跳过此题", skip)));
  form.addEventListener("submit", event => {
    event.preventDefault();
    submit(new FormData(form).get("choice"));
  });
  return form;
}

function setPracticeFeedback(feedback) {
  history.replaceState({ ...history.state, practiceFeedback: feedback }, "");
}

function connectPractice(container, progress, data, lessons, bank, restoredFeedback) {
  function showSummary(session, moveFocus) {
    const count = summarizeSession(session);
    const heading = element("h2", "本次练习结果");
    const score = element("p", scoreText(session), "study-score");
    const detail = element("p", `错题 ${count.missed} · 已记住 ${count.recalled} · 需要复习 ${count.review} · 跳过 ${count.skipped} · 题目已更新 ${count.retired}`);
    container.replaceChildren(heading, score, detail,
      actions(studyLink("revision/", "回到我的复习", "button"), studyLink("practice/", "开始其他练习", "secondary-button")));
    if (moveFocus) focusHeading(heading);
  }

  function showQuestion(session, item, moveFocus, showSavedFeedback = false) {
    const question = bank.get(item.questionId);
    const lesson = lessons.get(question.lesson_id);
    const step = session.items.indexOf(item) + 1;
    const card = element("article", "", "study-question");
    const label = question.kind === "scenario" ? "情境题" : "回想卡";
    const heading = element("h2", question.prompt);
    const content = element("div");
    card.append(element("p", `第 ${step} / ${session.items.length} 题 · ${label}`, "study-step"), heading,
      studyLink(lesson.url, lesson.title, "study-lesson-link"), content);
    container.replaceChildren(card);

    function rememberFeedback(state) {
      setPracticeFeedback({ sessionId: session.id, questionId: question.id, progress: state.persistent ? null : state });
    }

    function showResult(updated, result, focus) {
      const next = nextUnanswered(updated) ? "下一题" : "查看本次结果";
      const advance = button(next, () => {
        setPracticeFeedback(null);
        render(true);
      }, "button");
      const feedback = questionFeedback(question, result, advance);
      content.replaceChildren(feedback);
      if (focus) focusHeading(feedback.querySelector("h3"));
    }

    function record(outcome, selectedChoiceId) {
      if (!progress.recordOutcome(session.id, question.id, outcome, selectedChoiceId)) {
        render(true);
        return;
      }
      const state = progress.read();
      const updated = state.sessions.find(entry => entry.id === session.id);
      const result = updated.items.find(entry => entry.questionId === question.id);
      showStorageNotice(state);
      rememberFeedback(state);
      showResult(updated, result, true);
    }

    const skip = () => record("skipped");
    function showRecall(focus) {
      const feedback = questionFeedback(question, null);
      content.replaceChildren(feedback, actions(button("已记住", () => record("recalled"), "button"),
        button("需要复习", () => record("review")), button("跳过此题", skip)));
      if (focus) focusHeading(feedback.querySelector("h3"));
    }

    if (showSavedFeedback) {
      if (item.outcome === null) showRecall(moveFocus);
      else showResult(session, item, moveFocus);
      return;
    }

    if (moveFocus) focusHeading(heading);
    if (question.kind === "scenario") {
      content.append(scenarioForm(question, choice => record("answer", choice), skip));
    } else {
      const reveal = () => {
        rememberFeedback(progress.read());
        showRecall(true);
      };
      content.append(actions(button("显示参考答案", reveal, "button"), button("跳过此题", skip)));
    }
  }

  function showSelection(params, state, moveFocus) {
    const selection = practiceSelection(params, data, lessons, state);
    const heading = element("h2", selection.title);
    const detail = element("p", selection.ids.length
      ? `本组共 ${selection.ids.length} 题。` : params.get("retry") === "1" ? "暂无待重练题目。" : "当前范围暂无练习题。");
    container.replaceChildren(heading, detail);
    if (selection.ids.length) {
      const start = button("开始练习", () => {
        const current = practiceSelection(params, data, lessons, progress.read());
        const id = progress.startSession(current.ids);
        if (!id) return render(true);
        const url = new URL(location.href);
        url.search = new URLSearchParams({ session: id }).toString();
        history.pushState(null, "", url);
        render(true);
      }, "button");
      const resume = state.activeSessionId ? studyLink(sessionURL(state.activeSessionId), "继续未完成练习", "secondary-button") : null;
      container.append(resume ? actions(start, resume) : actions(start));
    } else {
      container.append(actions(studyLink("practice/", "查看全部练习", "secondary-button")));
    }
    if (moveFocus) focusHeading(heading);
  }

  function render(moveFocus = false, feedback) {
    const state = progress.read();
    showStorageNotice(state);
    const params = new URLSearchParams(location.search);
    const id = params.get("session");
    if (!id) return showSelection(params, state, moveFocus);
    const session = state.sessions.find(entry => entry.id === id);
    if (!session) {
      container.replaceChildren(element("h2", "找不到这次练习"), element("p", "可以重新开始，或查看本浏览器保存的复习记录。"),
        actions(studyLink("practice/", "开始练习", "button"), studyLink("revision/", "我的复习", "secondary-button")));
      return;
    }
    if (feedback?.sessionId === session.id) {
      const saved = session.items.find(item => item.questionId === feedback.questionId
        && bank.get(item.questionId)?.revision === item.revision
        && item.outcome !== "retired" && (item.outcome !== null || item.kind === "recall"));
      if (saved) return showQuestion(session, saved, moveFocus, true);
    }
    const item = nextUnanswered(session);
    if (item) showQuestion(session, item, moveFocus);
    else showSummary(session, moveFocus);
  }
  window.addEventListener("popstate", () => render(true, history.state?.practiceFeedback));
  render(Boolean(restoredFeedback), restoredFeedback);
}

function indexStudyData(data) {
  const textFields = (record, ...fields) => fields.every(field => typeof record?.[field] === "string" && record[field].length);
  const labels = value => value && typeof value === "object" && !Array.isArray(value);
  if (!Array.isArray(data?.questions) || !Array.isArray(data.lessons)
    || !labels(data.topics) || !labels(data.stages)) throw new TypeError("Invalid practice data");

  const lessons = new Map();
  for (const lesson of data.lessons) {
    if (!textFields(lesson, "id", "title", "url") || !Array.isArray(lesson.topics) || !Array.isArray(lesson.stages)) {
      throw new TypeError("Invalid practice lesson");
    }
    lessons.set(lesson.id, lesson);
  }

  const bank = new Map();
  for (const question of data.questions) {
    if (!textFields(question, "id", "prompt", "feedback") || !lessons.has(question.lesson_id)
      || !Number.isSafeInteger(question.revision) || question.revision < 1 || !["scenario", "recall"].includes(question.kind)
      || !Array.isArray(question.citations)
      || !question.citations.every(citation => textFields(citation, "source_id", "title", "locator", "url"))) {
      throw new TypeError("Invalid practice question");
    }
    if (question.kind === "scenario" && (!Array.isArray(question.choices)
      || !question.choices.every(choice => textFields(choice, "id", "label", "reason"))
      || !question.choices.some(choice => choice.id === question.correct_choice_id)
      || !question.choices.some(choice => choice.id !== question.correct_choice_id))) {
      throw new TypeError("Invalid practice choices");
    }
    bank.set(question.id, question);
  }
  return { bank, lessons };
}

async function connectStudy(retry = false) {
  const practice = document.querySelector("[data-practice]");
  const revision = document.querySelector("[data-revision]");
  const lesson = document.querySelector("[data-lesson]");
  const home = document.querySelector("[data-home-revision]");
  const mount = practice ?? revision;
  if (mount) {
    const loading = element("p", "正在载入…");
    loading.setAttribute("role", "status");
    mount.replaceChildren(loading);
    mount.hidden = false;
  }
  let data;
  let bank;
  let lessons;
  try {
    const response = await fetch(new URL("practice/revision-data.json", siteURL), retry ? { cache: "reload" } : undefined);
    if (!response.ok) throw new Error("Practice data unavailable");
    data = await response.json();
    ({ bank, lessons } = indexStudyData(data));
  } catch {
    if (mount) {
      const notice = element("p", "无法载入练习资料。请重试，或先阅读课程。", "storage-notice");
      notice.setAttribute("role", "alert");
      mount.replaceChildren(notice, actions(button("重试", () => connectStudy(true), "button"),
        studyLink("topics/", "按主题阅读", "secondary-button")));
    }
    return;
  }
  const savedFeedback = practice && history.state?.practiceFeedback;
  // Reloads and revision links resume the exercise. Browser history can restore the feedback the reader left open.
  const restoredFeedback = performance.getEntriesByType("navigation")[0]?.type === "back_forward" ? savedFeedback : null;
  if (savedFeedback && !restoredFeedback) setPracticeFeedback(null);
  const progress = createProgress(storage, bank, restoredFeedback?.progress);
  if (practice) connectPractice(practice, progress, data, lessons, bank, restoredFeedback);
  if (revision) connectRevision(revision, progress, lessons, bank);
  if (lesson) connectLesson(lesson, progress);
  if (home) connectHome(home, progress, lessons);
}

connectStudy();
