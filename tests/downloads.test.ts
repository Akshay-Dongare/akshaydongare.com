import { afterEach, test } from "node:test";
import assert from "node:assert/strict";
import { FALLBACK, getPackageStats } from "../lib/downloads.ts";

// pepy's badges repeat each label twice (drop shadow, then visible text); the count is the last text node.
const badge = (value: string) =>
    `<svg><text>downloads</text><text>downloads</text><text>${value}</text><text>${value}</text></svg>`;
// 35 releases with files, at the floor of 34 and one over, plus a yanked one with none.
const pypi = (withFiles: number) => JSON.stringify({
    releases: Object.fromEntries([
        ...Array.from({ length: withFiles }, (_, i) => [`0.${i}.0`, [{}]]),
        ["0.99.1", []],
    ]),
});

// pepy's daily counts, per version, the way /api/v2/projects answers: `n` days ending `last`, each `perDay` in all.
const daily = (n: number, perDay: number, last = "2026-12-10", extra: Record<string, Record<string, number>> = {}) => {
    const end = Date.parse(last);
    const days = Object.fromEntries(Array.from({ length: n }, (_, i) => [
        new Date(end - i * 864e5).toISOString().slice(0, 10),
        { "0.1.0": perDay - 1000, "0.2.0": 1000 },
    ]));
    return JSON.stringify({ id: "langchain-litellm", total_downloads: 1, downloads: { ...days, ...extra } });
};

type Reply = string | { status: number; body?: string } | Error;
const realFetch = globalThis.fetch;
// Typed as read-only by @types/node, but the phase is plain environment, which is what the module reads.
const env = process.env as Record<string, string | undefined>;
const realEnv = { NODE_ENV: env.NODE_ENV, NEXT_PHASE: env.NEXT_PHASE };
const realWarn = console.warn;
afterEach(() => {
    globalThis.fetch = realFetch;
    console.warn = realWarn;
    for (const [k, v] of Object.entries(realEnv)) {
        if (v === undefined) delete env[k];
        else env[k] = v;
    }
});

// Answers the four requests getPackageStats makes: the all-time badge, pepy's daily counts, the monthly badge and
// PyPI's JSON. The daily counts fail unless given, so the monthly badge, their fallback, answers for the month.
function serve({ total, month, days = new Error("no daily counts"), releases = pypi(35) }:
    { total: Reply; month: Reply; days?: Reply; releases?: Reply }) {
    console.warn = () => {};
    globalThis.fetch = (async (input: string | URL | Request) => {
        const url = new URL(String(input));
        const reply = url.pathname.startsWith("/api/") ? days
            : url.pathname.includes("personalized-badge") ? month : url.hostname === "pypi.org" ? releases : total;
        if (reply instanceof Error) throw reply;
        return typeof reply === "string" ? new Response(reply) : new Response(reply.body ?? "", { status: reply.status });
    }) as typeof fetch;
}

// What `next dev`, `next build` and `next start` (or Vercel's runtime) set.
function phase(name: "dev" | "build" | "server") {
    env.NODE_ENV = name === "dev" ? "development" : "production";
    if (name === "build") env.NEXT_PHASE = "phase-production-build";
    else delete env.NEXT_PHASE;
}

const FALLBACK_STATS = {
    compact: "18M",
    long: "18 million",
    monthlyCompact: "1M",
    monthlyLong: "1 million",
    releases: 34,
    floor: { total: true, monthly: true },
};

test("formats the live figures", async () => {
    serve({ total: badge("19M"), month: badge("1,234,567") });
    assert.deepEqual(await getPackageStats(), {
        compact: "19M",
        long: "19 million",
        monthlyCompact: "1.2M",
        monthlyLong: "1.2 million",
        releases: 35, // the yanked 0.99.1 has no files
        floor: { total: false, monthly: false },
    });
});

test("rounds the monthly count to one decimal, as pepy's page does", async () => {
    for (const [raw, shown] of [["1149999", "1.1M"], ["1150000", "1.2M"], ["999960", "1M"], ["2,000,000", "2M"], ["612,345", "612.3K"]]) {
        serve({ total: badge("19M"), month: badge(raw) });
        assert.equal((await getPackageStats()).monthlyCompact, shown, raw);
    }
});

test("passes an already compact badge through, in either case", async () => {
    serve({ total: badge("19m"), month: badge("1M") });
    const stats = await getPackageStats();
    assert.equal(stats.compact, "19M");
    assert.equal(stats.long, "19 million");
    assert.equal(stats.monthlyLong, "1 million");
});

test("falls back rather than render an error page as a figure", async () => {
    serve({ total: "<html><body>Not found</body></html>", month: { status: 500 }, releases: new Error("offline") });
    assert.deepEqual(await getPackageStats(), FALLBACK_STATS);
});

test("rejects a 0, a value under the floor and a non-numeric badge", async () => {
    for (const [total, month] of [["0", "0"], ["17M", "499,999"], ["17.9M", "0.4M"], ["n/a", "inf"], ["-19M", "1e6"]]) {
        serve({ total: badge(total), month: badge(month), releases: pypi(33) });
        assert.deepEqual(await getPackageStats(), FALLBACK_STATS, `${total} / ${month}`);
    }
});

test("accepts a value at the floor", async () => {
    serve({ total: badge("18M"), month: badge("500,000"), releases: pypi(34) });
    const stats = await getPackageStats();
    assert.deepEqual([stats.compact, stats.monthlyCompact, stats.releases], ["18M", "500K", 34]);
    assert.deepEqual(stats.floor, { total: false, monthly: false });
});

test("marks only the figure that fell back as a floor", async () => {
    serve({ total: badge("19M"), month: badge("0") });
    const stats = await getPackageStats();
    assert.equal(stats.compact, "19M");
    assert.equal(stats.monthlyCompact, FALLBACK.monthlyCompact);
    assert.deepEqual(stats.floor, { total: false, monthly: true });
});

test("throws on a production server, so the last good page stays cached", async () => {
    phase("server");
    serve({ total: badge("0"), month: badge("1,234,567") });
    await assert.rejects(getPackageStats(), /total: 0 is below the floor/);
    serve({ total: badge("19M"), month: badge("1,234,567"), releases: new Error("offline") });
    await assert.rejects(getPackageStats(), /releases: offline/);
    serve({ total: badge("19M"), month: badge("1,234,567") });
    assert.equal((await getPackageStats()).compact, "19M");
});

test("falls back during next build and next dev, so neither breaks offline", async () => {
    for (const name of ["build", "dev"] as const) {
        phase(name);
        serve({ total: { status: 503 }, month: badge("0"), releases: new Error("offline") });
        assert.deepEqual(await getPackageStats(), FALLBACK_STATS, name);
    }
});

test("sums the last 30 days of pepy's daily counts, as its page does", async () => {
    // 31 days of 42,000: the badge's window and the page's differ by a day, and only 30 of them count.
    serve({ total: badge("19M"), month: badge("1"), days: daily(31, 42_000) });
    const stats = await getPackageStats();
    assert.equal(stats.monthlyCompact, "1.3M"); // 1,260,000; the 29 days the badge sums would say 1.2M
    assert.equal(stats.monthlyLong, "1.3 million");
    assert.equal(stats.floor.monthly, false);
});

test("counts a missing day as none, by date rather than by entry", async () => {
    // 30 entries, but one falls 31 days back: the window holds 29 of them.
    const old = { "2026-11-10": { "0.1.0": 42_000 } };
    serve({ total: badge("19M"), month: badge("1"), days: daily(29, 42_000, "2026-12-10", old) });
    assert.equal((await getPackageStats()).monthlyCompact, "1.2M"); // 1,218,000
});

test("uses the monthly badge when pepy's daily counts fail or cannot be trusted", async () => {
    const cases: [string, Reply][] = [
        ["HTTP 401", { status: 401 }],
        ["offline", new Error("offline")],
        ["not JSON", "<html>sign in</html>"],
        ["no downloads", JSON.stringify({ id: "langchain-litellm" })],
        ["a non-number", JSON.stringify({ downloads: { "2026-12-10": { "0.1.0": "many" } } })],
        // Over the floor in all, so only the negative count itself can reject it.
        ["a negative count", daily(30, 90_000, "2026-12-10", { "2026-12-10": { "0.1.0": 90_000, "0.2.0": -5 } })],
        ["a bad date", JSON.stringify({ downloads: { yesterday: { "0.1.0": 5 } } })],
        ["under 30 days of data", daily(20, 90_000)],
        ["under the floor", daily(30, 10_000)],
    ];
    for (const [name, days] of cases) {
        serve({ total: badge("19M"), month: badge("1,234,567"), days });
        const stats = await getPackageStats();
        assert.equal(stats.monthlyCompact, "1.2M", name);
        assert.equal(stats.floor.monthly, false, name);
    }
});

test("falls back to the floor only when both monthly sources fail", async () => {
    serve({ total: badge("19M"), month: { status: 500 }, days: { status: 500 } });
    const stats = await getPackageStats();
    assert.equal(stats.monthlyCompact, FALLBACK.monthlyCompact);
    assert.deepEqual(stats.floor, { total: false, monthly: true });
});

test("throws on a production server only when both monthly sources fail", async () => {
    phase("server");
    serve({ total: badge("19M"), month: badge("1,234,567"), days: { status: 401 } });
    assert.equal((await getPackageStats()).monthlyCompact, "1.2M");
    serve({ total: badge("19M"), month: badge("0"), days: { status: 401 } });
    await assert.rejects(getPackageStats(), /monthly: daily counts: HTTP 401; badge: 0 is below the floor/);
});
