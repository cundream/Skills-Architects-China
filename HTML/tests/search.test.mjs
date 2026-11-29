import assert from "node:assert/strict";
import test from "node:test";
import { search } from "../assets/search.mjs";

const records = [
  { kind: "source", title: "建筑防火通用规范", aliases: ["GB 55037-2022"], url: "reference/sources/fire/",
    contexts: [{ topic: "cn-fire-life-safety", stage: "drawings", coverage: "reading" }] },
  { kind: "lesson", title: "建筑面积与计容面积", aliases: ["FAR", "计容", "容积率"], url: "lessons/area/",
    contexts: [{ topic: "cn-building-codes", stage: "scheme", coverage: "lesson" },
      { topic: "cn-spatial-planning", stage: "completion", coverage: "reading" }] },
  { kind: "term", title: "计容面积", aliases: ["计容"], url: "reference/#far-counted-area",
    contexts: [{ topic: "cn-building-codes", stage: "scheme", coverage: "lesson" }] },
];

test("code aliases and combined filters", () => {
  for (const q of ["GB55037", "GB 55037", "gb 55037-2022", "ＧＢ ５５０３７－２０２２"]) {
    assert.deepEqual(search(records, { q }), [records[0]], q);
  }
  assert.deepEqual(search(records, { q: "GB55037-2020" }), []);
  assert.deepEqual(search(records, { q: "计容", topic: "cn-building-codes", stage: "scheme", coverage: "lesson" }), records.slice(1));
  assert.deepEqual(search(records, { q: "计容", topic: "cn-building-codes", stage: "completion" }), []);
  assert.deepEqual(search(records, { q: "容积率", topic: "cn-spatial-planning", stage: "completion", coverage: "reading" }), [records[1]]);
});

test("Chinese terms and case-insensitive English aliases", () => {
  assert.deepEqual(search(records, { q: "计容" }), records.slice(1));
  assert.deepEqual(search(records, { q: "  far  " }), [records[1]]);
  assert.deepEqual(search(records, {}), records);
});
