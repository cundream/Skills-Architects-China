import assert from "node:assert/strict";
import test from "node:test";
import { createProgress, nextUnanswered, summarizeSession } from "../assets/progress.mjs";

const bank = new Map([
  ["area-scenario", { revision: 1, kind: "scenario", correct_choice_id: "local-rule", choices: [{ id: "local-rule" }, { id: "total-area" }] }],
  ["area-recall", { revision: 1, kind: "recall" }],
  ["fire-recall", { revision: 1, kind: "recall" }],
]);

function memoryStorage() {
  const entries = new Map();
  return {
    getItem: key => entries.get(key) ?? null,
    setItem: (key, value) => entries.set(key, value),
  };
}

test("bookmarks, study marks and recent lessons survive reopening", () => {
  const storage = memoryStorage();
  const first = createProgress(storage, bank);
  first.saveLesson("area");
  first.toggleBookmark("area");
  first.markStudied("area");
  const reopened = createProgress(storage, bank);
  assert.deepEqual(reopened.read().bookmarks, ["area"]);
  assert.deepEqual(reopened.read().studied, ["area"]);
  assert.equal(reopened.read().lastLesson, "area");
  reopened.toggleBookmark("area");
  assert.deepEqual(first.read().bookmarks, []);
});

test("resume starts at the first unanswered item and tracks skips and recall separately", () => {
  const storage = memoryStorage();
  const first = createProgress(storage, bank);
  const id = first.startSession(["area-scenario", "area-recall", "fire-recall"]);
  first.recordOutcome(id, "area-scenario", "answer", "local-rule");
  const reopened = createProgress(storage, bank);
  const inProgress = reopened.read();
  assert.equal(inProgress.activeSessionId, id);
  assert.equal(nextUnanswered(inProgress.sessions[0]).questionId, "area-recall");
  reopened.recordOutcome(id, "area-recall", "review");
  reopened.recordOutcome(id, "fire-recall", "skipped");
  const finished = reopened.read();
  assert.equal(finished.activeSessionId, null);
  assert.deepEqual(summarizeSession(finished.sessions[0]), {
    attempted: 1, correct: 1, missed: 0, recalled: 0, review: 1, skipped: 1, retired: 0, pending: 0,
  });
  assert.deepEqual(finished.reviewQueue, [{ questionId: "area-recall", revision: 1 }]);
});

test("a successful retry clears its current queue entry and preserves the first score", () => {
  const progress = createProgress(memoryStorage(), bank);
  const first = progress.startSession(["area-scenario"]);
  progress.recordOutcome(first, "area-scenario", "answer", "total-area");
  assert.deepEqual(progress.read().reviewQueue, [{ questionId: "area-scenario", revision: 1 }]);
  const skipped = progress.startSession(["area-scenario"]);
  progress.recordOutcome(skipped, "area-scenario", "skipped");
  assert.equal(progress.read().reviewQueue.length, 1);
  const retry = progress.startSession(progress.read().reviewQueue.map(item => item.questionId));
  progress.recordOutcome(retry, "area-scenario", "answer", "local-rule");
  const state = progress.read();
  assert.deepEqual(state.reviewQueue, []);
  assert.equal(summarizeSession(state.sessions[0]).missed, 1);
  assert.equal(summarizeSession(state.sessions[2]).correct, 1);
  assert.equal(state.sessions[0].items[0].selectedChoiceId, "total-area");
});

test("preserves history when a question changes", () => {
  const storage = memoryStorage();
  const first = createProgress(storage, bank);
  const prior = first.startSession(["area-scenario"]);
  first.recordOutcome(prior, "area-scenario", "answer", "total-area");
  const active = first.startSession(["area-scenario", "area-recall"]);

  const updated = new Map(bank);
  updated.set("area-scenario", { ...bank.get("area-scenario"), revision: 2 });
  const reopened = createProgress(storage, updated);
  const state = reopened.read();
  assert.equal(state.activeSessionId, active);
  assert.equal(summarizeSession(state.sessions[0]).missed, 1);
  assert.equal(summarizeSession(state.sessions[1]).retired, 1);
  assert.equal(nextUnanswered(state.sessions[1]).questionId, "area-recall");
  assert.deepEqual(state.reviewQueue, []);
  const current = reopened.startSession(["area-scenario", "missing-item", "area-scenario"]);
  assert.deepEqual(reopened.read().sessions.find(session => session.id === current).items, [
    { questionId: "area-scenario", revision: 2, kind: "scenario", outcome: null, selectedChoiceId: null },
  ]);
});

test("malformed stored state opens a fresh, usable notebook", () => {
  for (const broken of ["{", '{"version":1,"sessions":[{}]}', '{"version":99}']) {
    let value = broken;
    const progress = createProgress({ getItem: () => value, setItem: (_, next) => { value = next; } }, bank);
    assert.deepEqual(progress.read().sessions, []);
    progress.toggleBookmark("area");
    assert.deepEqual(progress.read().bookmarks, ["area"]);
  }
});

test("blocked reads or writes keep the current session usable in memory", () => {
  const fail = () => { throw new Error("Storage blocked"); };
  for (const storage of [{ getItem: fail, setItem: fail }, { getItem: () => null, setItem: fail }]) {
    const progress = createProgress(storage, bank);
    const id = progress.startSession(["area-scenario", "area-recall"]);
    progress.recordOutcome(id, "area-scenario", "answer", "local-rule");
    const state = progress.read();
    assert.equal(state.persistent, false);
    assert.equal(nextUnanswered(state.sessions[0]).questionId, "area-recall");
    assert.equal(summarizeSession(state.sessions[0]).correct, 1);
  }
});

test("an answered item keeps its first result", () => {
  const progress = createProgress(memoryStorage(), bank);
  const id = progress.startSession(["area-scenario"]);
  assert.equal(progress.recordOutcome(id, "area-scenario", "answer", "missing-choice"), false);
  assert.equal(progress.recordOutcome(id, "area-scenario", "answer", "total-area"), true);
  assert.equal(progress.recordOutcome(id, "area-scenario", "answer", "local-rule"), false);
  assert.equal(summarizeSession(progress.read().sessions[0]).missed, 1);
});
