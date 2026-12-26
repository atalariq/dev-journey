import { describe, it, expect } from "vitest";
import { formatDate, onlyPublished, sortByDateDesc, groupByTopic } from "./collections";

const d = (s: string) => new Date(s);

describe("onlyPublished", () => {
  it("keeps only entries with publish === true", () => {
    const entries = [{ data: { publish: true } }, { data: { publish: false } }];
    expect(onlyPublished(entries)).toHaveLength(1);
    expect(onlyPublished(entries)[0].data.publish).toBe(true);
  });
});

describe("sortByDateDesc", () => {
  it("sorts newest first and does not mutate input", () => {
    const input = [
      { data: { date: d("2026-01-01") } },
      { data: { date: d("2026-03-01") } },
      { data: { date: d("2026-02-01") } },
    ];
    const out = sortByDateDesc(input);
    expect(out.map((e) => (e.data.date as Date).getUTCMonth())).toEqual([2, 1, 0]);
    expect((input[0].data.date as Date).getUTCMonth()).toBe(0); // unchanged
  });

  it("sorts undated entries last", () => {
    const input = [
      { data: { date: d("2026-02-01") } },
      { data: { date: undefined } },
      { data: { date: d("2026-01-01") } },
    ];
    const out = sortByDateDesc(input);
    expect(out[0].data.date?.valueOf()).toBe(d("2026-02-01").valueOf());
    expect(out[1].data.date?.valueOf()).toBe(d("2026-01-01").valueOf());
    expect(out[2].data.date).toBeUndefined();
  });
});

describe("groupByTopic", () => {
  it("buckets entries by topic preserving order", () => {
    const input = [
      { data: { topic: "webdev" } },
      { data: { topic: "math" } },
      { data: { topic: "webdev" } },
    ];
    const map = groupByTopic(input);
    expect(map.get("webdev")).toHaveLength(2);
    expect(map.get("math")).toHaveLength(1);
  });

  it("groups entries with undefined topic under 'untagged'", () => {
    const input = [
      { data: { topic: "webdev" } },
      { data: { topic: undefined } },
      { data: { topic: undefined } },
    ];
    const map = groupByTopic(input);
    expect(map.get("untagged")).toHaveLength(2);
    expect(map.get("webdev")).toHaveLength(1);
  });
});

it("displays the Jakarta calendar day at midnight WIB", () => {
  expect(formatDate(d("2026-02-28T16:59:59Z"))).toBe("28 Februari 2026");
  expect(formatDate(d("2026-02-28T17:00:00Z"))).toBe("1 Maret 2026");
});
