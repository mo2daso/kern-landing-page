import { describe, expect, it } from "vitest";
import {
  seedSubscribers,
  metrics,
  monthlyValue,
  invoiceValue,
  filterSubscribers,
  upsertSubscriber,
  validateSubscriber,
  subscriberCsv,
  readStored,
  writeStored,
  subscriberSchema,
  storedSubscribersSchema,
} from "./data";
import { z } from "zod";
const base = {
  name: "New User",
  email: "new@example.test",
  company: "New Studio",
  plan: "Grow",
  status: "Active",
  interval: "Annual",
  joined: "2026-11-01",
  renewal: "2026-12-01",
};
describe("subscriber operations", () => {
  it("uses a business-defined plan and invoice amount independently of workspace prices", () => {
    const custom = upsertSubscriber(
      [],
      { ...base, plan: "Annual coaching", billingAmount: 1200 },
      undefined,
      () => "custom",
    )[0];
    expect(invoiceValue(custom)).toBe(1200);
    expect(monthlyValue(custom)).toBe(100);
    expect(metrics([custom], "2026-12-01").arr).toBe(1200);
    expect(
      filterSubscribers([custom], {
        search: "",
        plan: "Annual coaching",
        status: "",
        interval: "",
        sort: "name",
      }),
    ).toHaveLength(1);
  });
  it("validates custom billing amounts and preserves free plans", () => {
    for (const billingAmount of [-1, NaN, Infinity, 1000001, 10.005])
      expect(validateSubscriber({ ...base, billingAmount }, []).ok).toBe(false);
    expect(
      validateSubscriber({ ...base, plan: "Custom", billingAmount: 0 }, []).ok,
    ).toBe(true);
    expect(validateSubscriber({ ...base, plan: "Custom" }, []).ok).toBe(false);
  });
  it("keeps legacy saved subscription amounts compatible", () => {
    expect(
      invoiceValue(base as Parameters<typeof invoiceValue>[0]),
    ).toBeCloseTo(470.4);
    expect(
      monthlyValue(base as Parameters<typeof monthlyValue>[0]),
    ).toBeCloseTo(39.2);
  });

  it("rejects duplicate identities in stored records", () => {
    const seed = seedSubscribers("2026-12-01");
    expect(storedSubscribersSchema.safeParse(seed).success).toBe(true);
    expect(storedSubscribersSchema.safeParse([...seed, seed[0]]).success).toBe(
      false,
    );
    expect(
      storedSubscribersSchema.safeParse([
        ...seed,
        { ...seed[0], id: "another" },
      ]).success,
    ).toBe(false);
  });
  it("creates and edits one record without modifying the original list", () => {
    const initial = seedSubscribers("2026-12-01");
    const added = upsertSubscriber(initial, base, undefined, () => "new-id");
    expect(initial).toHaveLength(24);
    expect(added).toHaveLength(25);
    const edited = upsertSubscriber(
      added,
      { ...base, company: "Changed" },
      "new-id",
    );
    expect(edited.find((s) => s.id === "new-id")?.company).toBe("Changed");
    expect(edited).toHaveLength(25);
  });
  it("normalizes email and prevents case-insensitive duplicates", () => {
    const a = upsertSubscriber([], base, undefined, () => "a");
    expect(
      validateSubscriber({ ...base, email: " NEW@EXAMPLE.TEST " }, a).ok,
    ).toBe(false);
    expect(validateSubscriber(base, a, "a").ok).toBe(true);
  });
  it("rejects invalid calendar dates and renewal before signup", () => {
    expect(validateSubscriber({ ...base, renewal: "2026-02-31" }, []).ok).toBe(
      false,
    );
    expect(validateSubscriber({ ...base, renewal: "2026-01-01" }, []).ok).toBe(
      false,
    );
  });
  it("combines filters without mutating data", () => {
    const list = seedSubscribers("2026-12-01");
    const filtered = filterSubscribers(list, {
      search: "studio",
      plan: "Launch",
      status: "Active",
      interval: "",
      sort: "name",
    });
    expect(filtered.length).toBeGreaterThan(0);
    expect(
      filtered.every(
        (s) =>
          s.company.toLowerCase().includes("studio") &&
          s.plan === "Launch" &&
          s.status === "Active",
      ),
    ).toBe(true);
    expect(list[0].id).toBe("sample-0");
  });
  it("normalizes annual revenue and excludes trials/past-due/canceled from active MRR", () => {
    const active = upsertSubscriber([], base, undefined, () => "a")[0];
    expect(monthlyValue(active)).toBeCloseTo(39.2);
    const result = metrics(
      [
        active,
        { ...active, id: "t", status: "Trial" },
        { ...active, id: "c", status: "Canceled" },
        { ...active, id: "p", status: "Past due" },
      ],
      "2026-12-01",
    );
    expect(result.mrr).toBeCloseTo(39.2);
    expect(result.arr).toBeCloseTo(470.4);
    expect(result.risk).toBeCloseTo(39.2);
  });
  it("neutralizes spreadsheet formulas and escapes CSV quotes", () => {
    const a = upsertSubscriber(
      [],
      { ...base, company: '=HYPERLINK("x")' },
      undefined,
      () => "a",
    );
    const csv = subscriberCsv(a);
    expect(csv).toContain('"\'=HYPERLINK(""x"")"');
  });
  it("recovers malformed and invalid stored data", () => {
    const schema = z.array(subscriberSchema);
    for (const raw of ["{bad", '[{"id":"x"}]']) {
      const loaded = readStored(
        { getItem: () => raw, setItem: () => {} },
        "x",
        schema,
        () => [],
      );
      expect(loaded.recovered).toBe(true);
      expect(loaded.value).toEqual([]);
    }
  });
  it("round trips stored records and propagates storage failures", () => {
    const map = new Map<string, string>();
    const storage = {
      getItem: (k: string) => map.get(k) ?? null,
      setItem: (k: string, v: string) => {
        map.set(k, v);
      },
    };
    const seed = seedSubscribers("2026-12-01");
    writeStored(storage, "x", seed);
    expect(
      readStored(storage, "x", z.array(subscriberSchema), () => []).value,
    ).toEqual(seed);
    expect(() =>
      writeStored(
        {
          getItem: () => null,
          setItem: () => {
            throw new Error("Quota");
          },
        },
        "x",
        seed,
      ),
    ).toThrow("Quota");
  });
});
