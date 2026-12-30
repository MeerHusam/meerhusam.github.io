// node --test src/lib/sky.test.ts
import assert from "node:assert";
import { test } from "node:test";
import { lunarFrame } from "./phase.ts";
import { moonFrame, starsOverRiyadh } from "./sky.ts";

test("moon frame on known nights", (t) => {
  const frame = (iso: string) => {
    t.mock.timers.enable({ apis: ["Date"], now: Date.parse(iso) });
    const f = new Function(`return ${moonFrame}`)();
    t.mock.timers.reset();
    return f;
  };
  assert.equal(frame("2026-12-24T01:28Z"), 15); // full moon
  assert.ok([29, 0, 1].includes(frame("2026-08-12T17:37Z"))); // new moon, the total solar eclipse
});

test("Sirius is due south and 48.6° up when it crosses Riyadh's meridian", () => {
  // the brightest star is first in the list; find the moment it stops moving east to west
  const start = Date.parse("2026-12-29T18:00Z");
  const at = (min: number) => starsOverRiyadh(start + min * 60_000).find((s) => s.mag < -1.4)!;
  const min = Array.from({ length: 400 }, (_, i) => i).reduce((a, b) => (Math.abs(at(b).x) < Math.abs(at(a).x) ? b : a));
  assert.ok(Math.abs(at(min).x) < 0.01);
  assert.ok(Math.abs(at(min).y - -2 * Math.tan(((48.6 - 45) / 2) * (Math.PI / 180))) < 0.01);
  // Sirius crosses the meridian around midnight at the turn of the year (21:00 UTC in Riyadh)
  assert.ok(min > 150 && min < 220, `crossed after ${min} min`);
});

test("the moon explorer and the initial sky agree for every day of a lunar cycle", () => {
  for (let offset = -15; offset <= 15; offset++) {
    const time = Date.UTC(2026, 11, 30 + offset);
    const opening = new Function("now", "return " + moonFrame.replace("Date.now()", "now"))(time);
    assert.equal(lunarFrame(time), opening);
    assert.ok(opening >= 0 && opening < 30);
  }
});
