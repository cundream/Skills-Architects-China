const storageKey = `mainland-atlas:progress:v1:${new URL("../", import.meta.url).pathname}`;
const kinds = ["recall", "scenario"];
const outcomes = ["correct", "missed", "recalled", "review", "skipped", "retired"];

function emptyState() {
  return { version: 1, bookmarks: [], studied: [], lastLesson: null, sessions: [], reviewQueue: [] };
}

function isRecord(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function isId(value) {
  return typeof value === "string" && value.length > 0;
}

function isQuestionVersion(value) {
  return isRecord(value) && isId(value.questionId) && Number.isSafeInteger(value.revision) && value.revision > 0;
}

function isItem(item) {
  if (!isQuestionVersion(item) || !kinds.includes(item.kind)) return false;
  if (item.outcome === "correct" || item.outcome === "missed") {
    return item.kind === "scenario" && isId(item.selectedChoiceId);
  }
  if (item.outcome === "recalled" || item.outcome === "review") {
    return item.kind === "recall" && item.selectedChoiceId === null;
  }
  return [null, "skipped", "retired"].includes(item.outcome) && item.selectedChoiceId === null;
}

function isSession(session) {
  return isRecord(session) && isId(session.id) && Number.isFinite(session.startedAt)
    && Array.isArray(session.items) && session.items.length > 0 && session.items.every(isItem)
    && new Set(session.items.map(item => item.questionId)).size === session.items.length;
}

function parseState(serialized) {
  try {
    const state = JSON.parse(serialized);
    if (state?.version === 1
      && Array.isArray(state.bookmarks) && state.bookmarks.every(isId)
      && Array.isArray(state.studied) && state.studied.every(isId)
      && (state.lastLesson === null || isId(state.lastLesson))
      && Array.isArray(state.sessions) && state.sessions.every(isSession)
      && new Set(state.sessions.map(session => session.id)).size === state.sessions.length
      && Array.isArray(state.reviewQueue) && state.reviewQueue.every(isQuestionVersion)) {
      return state;
    }
  } catch {
    // Corrupt or incompatible data starts a fresh notebook.
  }
  return emptyState();
}

export function nextUnanswered(session) {
  return session?.items.find(item => item.outcome === null);
}

export function summarizeSession(session) {
  const totals = Object.fromEntries([...outcomes, "pending"].map(outcome => [outcome, 0]));
  for (const { outcome } of session.items) totals[outcome ?? "pending"]++;
  return { ...totals, attempted: totals.correct + totals.missed };
}

export function createProgress(storage, questionBank, restoredProgress) {
  let state = restoredProgress ? structuredClone(restoredProgress) : emptyState();
  let persistent = Boolean(storage) && !restoredProgress;

  function current(item) {
    return questionBank.get(item.questionId)?.revision === item.revision;
  }

  function refresh() {
    if (persistent) {
      try {
        state = parseState(storage.getItem(storageKey));
      } catch {
        persistent = false;
      }
    }
    state.reviewQueue = state.reviewQueue.filter(current);
    for (const session of state.sessions) {
      for (const item of session.items) {
        if (item.outcome === null && !current(item)) item.outcome = "retired";
      }
    }
  }

  function save() {
    if (!persistent) return;
    try {
      storage.setItem(storageKey, JSON.stringify(state));
    } catch {
      persistent = false;
    }
  }

  function read() {
    refresh();
    const activeSessionId = state.sessions.findLast(nextUnanswered)?.id ?? null;
    return structuredClone({ ...state, activeSessionId, persistent });
  }

  function saveLesson(lessonId) {
    refresh();
    if (state.lastLesson !== lessonId) {
      state.lastLesson = lessonId;
      save();
    }
  }

  function toggleBookmark(lessonId) {
    refresh();
    const bookmarked = state.bookmarks.includes(lessonId);
    state.bookmarks = bookmarked ? state.bookmarks.filter(id => id !== lessonId) : [...state.bookmarks, lessonId];
    save();
    return !bookmarked;
  }

  function markStudied(lessonId) {
    refresh();
    if (!state.studied.includes(lessonId)) {
      state.studied.push(lessonId);
      save();
    }
  }

  function startSession(questionIds) {
    refresh();
    const items = [];
    for (const questionId of new Set(questionIds)) {
      const question = questionBank.get(questionId);
      if (question) items.push({ questionId, revision: question.revision, kind: question.kind, outcome: null, selectedChoiceId: null });
    }
    if (!items.length) return null;
    const id = crypto.getRandomValues(new Uint32Array(4)).join("-");
    state.sessions.push({ id, startedAt: Date.now(), items });
    save();
    return id;
  }

  function recordOutcome(sessionId, questionId, outcome, selectedChoiceId = null) {
    refresh();
    const session = state.sessions.find(entry => entry.id === sessionId);
    const item = session?.items.find(entry => entry.questionId === questionId);
    if (!item || item.outcome !== null) return false;
    const question = questionBank.get(questionId);
    if (outcome === "answer" && question.kind === "scenario") {
      if (!question.choices.some(choice => choice.id === selectedChoiceId)) return false;
      item.outcome = selectedChoiceId === question.correct_choice_id ? "correct" : "missed";
      item.selectedChoiceId = selectedChoiceId;
    } else if (outcome === "skipped" || (question.kind === "recall" && ["recalled", "review"].includes(outcome))) {
      item.outcome = outcome;
    } else {
      return false;
    }

    if (item.outcome !== "skipped") {
      state.reviewQueue = state.reviewQueue.filter(entry => entry.questionId !== questionId);
      if (["missed", "review"].includes(item.outcome)) state.reviewQueue.push({ questionId, revision: item.revision });
    }
    save();
    return true;
  }

  return { read, saveLesson, toggleBookmark, markStudied, startSession, recordOutcome };
}
