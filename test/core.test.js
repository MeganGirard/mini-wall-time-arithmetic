import test from "node:test";
import assert from "node:assert/strict";

import { add, subtract, toMinutes, format } from "../src/index.js";

test("toMinutes maps midnight to zero", () => {
  assert.equal(toMinutes(0, 0), 0);
});

test("toMinutes maps the last minute of the day to 1439", () => {
  assert.equal(toMinutes(23, 59), 1439);
});

test("toMinutes normalizes an over-24-hour input", () => {
  assert.equal(toMinutes(25, 0), 60);
});

test("toMinutes normalizes a negative input", () => {
  assert.equal(toMinutes(-1, 0), 1380);
});

test("add does not carry when the result stays in the same day", () => {
  assert.deepEqual(add(10, 30, 1, 15), { hours: 11, minutes: 45 });
});

test("add carries across midnight", () => {
  assert.deepEqual(add(23, 45, 0, 30), { hours: 0, minutes: 15 });
});

test("add wraps past a full day", () => {
  assert.deepEqual(add(1, 0, 25, 0), { hours: 2, minutes: 0 });
});

test("add with a mixed-sign offset applies the net delta", () => {
  assert.deepEqual(add(12, 0, -1, 30), { hours: 11, minutes: 30 });
});

test("add with a negative offset that crosses midnight goes to the previous day", () => {
  assert.deepEqual(add(0, 15, 0, -30), { hours: 23, minutes: 45 });
});

test("add with a large negative offset wraps backwards", () => {
  assert.deepEqual(add(0, 0, -25, 0), { hours: 23, minutes: 0 });
});

test("subtract does not carry when the result stays in the same day", () => {
  assert.deepEqual(subtract(10, 30, 1, 15), { hours: 9, minutes: 15 });
});

test("subtract carries backwards across midnight", () => {
  assert.deepEqual(subtract(0, 15, 0, 30), { hours: 23, minutes: 45 });
});

test("subtract wraps past a full day", () => {
  assert.deepEqual(subtract(1, 0, 25, 0), { hours: 0, minutes: 0 });
});

test("subtract with a negative offset adds instead", () => {
  assert.deepEqual(subtract(12, 0, -1, -30), { hours: 13, minutes: 30 });
});

test("format pads single-digit hours and minutes", () => {
  assert.equal(format(7, 5), "07:05");
});

test("format normalizes before printing", () => {
  assert.equal(format(23, 90), "00:30");
});

test("format prints midnight as 00:00", () => {
  assert.equal(format(0, 0), "00:00");
});
