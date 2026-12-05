"use client";

import { useEffect, useMemo, useState } from "react";
import type { ChecklistLevel, ChecklistSection } from "../../data/mcp-checklist";

const STORAGE_KEY = "eclipticlink-mcp-checklist-v1";
const PAGE_URL = "https://eclipticlink.com/resources/mcp-security-checklist";

const LEVEL_STYLE: Record<ChecklistLevel, string> = {
  critical: "border-red-500/30 bg-red-500/10 text-red-700",
  high: "border-amber-500/30 bg-amber-500/10 text-amber-700",
  medium: "border-line bg-surface text-muted",
};

export function McpChecklist({ sections }: { sections: ChecklistSection[] }) {
  const [done, setDone] = useState<Record<string, boolean>>({});
  const [loaded, setLoaded] = useState(false);
  const [copied, setCopied] = useState<"" | "markdown" | "link">("");

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      // eslint-disable-next-line react-hooks/set-state-in-effect -- restore saved progress after hydration
      if (saved) setDone(JSON.parse(saved));
    } catch {
      /* storage unavailable: start empty */
    }
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(done));
    } catch {
      /* ignore */
    }
  }, [done, loaded]);

  const all = useMemo(() => sections.flatMap((s) => s.items), [sections]);
  const total = all.length;
  const checked = all.filter((i) => done[i.id]).length;
  const openCritical = all.filter((i) => i.level === "critical" && !done[i.id]).length;
  const pct = Math.round((checked / total) * 100);

  const toggle = (id: string) => setDone((d) => ({ ...d, [id]: !d[id] }));

  const copy = async (text: string, kind: "markdown" | "link") => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(kind);
      setTimeout(() => setCopied(""), 2000);
    } catch {
      /* clipboard blocked */
    }
  };

  const markdown = () =>
    [
      "# MCP Server Security Checklist",
      `Source: ${PAGE_URL}`,
      `Progress: ${checked}/${total}`,
      "",
      ...sections.flatMap((s) => [
        `## ${s.title}`,
        ...s.items.map((i) => `- [${done[i.id] ? "x" : " "}] **${i.title}** (${i.level}): ${i.detail}`),
        "",
      ]),
    ].join("\n");

  const status =
    checked === 0
      ? "Tick each control you already have in place."
      : openCritical > 0
        ? `${openCritical} critical ${openCritical === 1 ? "item is" : "items are"} still open. Fix those first.`
        : checked === total
          ? "Every control is in place. Review again before your next upgrade."
          : "All critical items are covered. Work through the high items next.";

  return (
    <div>
      <div className="card z-20 rounded-2xl lg:sticky lg:top-20 p-5 shadow-[0_20px_40px_-30px_rgb(11_32_27/0.45)] print:static print:shadow-none sm:p-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-mono text-xs uppercase tracking-wider text-accent">Your progress</p>
            <p className="mt-1 text-2xl font-semibold text-ink" aria-live="polite">
              {checked} of {total} controls <span className="text-muted">({pct}%)</span>
            </p>
          </div>
          <div className="flex flex-wrap gap-2 print:hidden">
            <button
              type="button"
              onClick={() => copy(markdown(), "markdown")}
              className="min-h-10 rounded-lg border border-line-strong px-4 text-sm font-semibold text-ink transition-colors hover:border-accent/50 hover:text-accent"
              data-location="mcp-checklist-copy"
            >
              {copied === "markdown" ? "Copied" : "Copy as Markdown"}
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="min-h-10 rounded-lg border border-line-strong px-4 text-sm font-semibold text-ink transition-colors hover:border-accent/50 hover:text-accent"
              data-location="mcp-checklist-print"
            >
              Print or save as PDF
            </button>
            <button
              type="button"
              onClick={() => setDone({})}
              className="min-h-10 rounded-lg px-3 text-sm font-semibold text-subtle transition-colors hover:text-accent"
            >
              Reset
            </button>
          </div>
        </div>
        <div
          className="mt-4 h-2 overflow-hidden rounded-full bg-surface"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={total}
          aria-valuenow={checked}
          aria-label="Checklist progress"
        >
          <div className="h-full rounded-full bg-accent transition-[width] duration-500" style={{ width: `${pct}%` }} />
        </div>
        <p className="mt-3 text-sm text-muted">{status}</p>
      </div>

      <div className="mt-10 space-y-12">
        {sections.map((s, si) => {
          const sDone = s.items.filter((i) => done[i.id]).length;
          return (
            <section key={s.id} aria-labelledby={`sec-${s.id}`} className="break-inside-avoid-page">
              <div className="flex flex-wrap items-baseline justify-between gap-3">
                <h2 id={`sec-${s.id}`} className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
                  <span className="mr-3 font-mono text-base text-accent">{String(si + 1).padStart(2, "0")}</span>
                  {s.title}
                </h2>
                <span className="font-mono text-xs text-subtle">
                  {sDone}/{s.items.length} done
                </span>
              </div>
              <p className="mt-3 max-w-2xl leading-relaxed text-muted">{s.intro}</p>
              <ul className="mt-6 space-y-3" role="list">
                {s.items.map((item) => {
                  const on = !!done[item.id];
                  return (
                    <li key={item.id}>
                      <button
                        type="button"
                        role="checkbox"
                        aria-checked={on}
                        onClick={() => toggle(item.id)}
                        className={`card group flex w-full items-start gap-4 rounded-xl p-5 text-left transition-colors ${
                          on ? "border-accent/40 bg-accent-soft" : "hover:border-accent/40"
                        }`}
                      >
                        <span
                          className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md border-2 transition-colors ${
                            on ? "border-accent bg-accent text-white" : "border-line-strong text-transparent group-hover:border-accent"
                          }`}
                          aria-hidden="true"
                        >
                          <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2.5">
                            <path d="M3 8.5l3.2 3L13 4.5" strokeLinecap="round" strokeLinejoin="round" />
                          </svg>
                        </span>
                        <span className="flex-1">
                          <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
                            <span className={`font-semibold text-ink ${on ? "line-through decoration-accent/60" : ""}`}>
                              {item.title}
                            </span>
                            <span
                              className={`rounded border px-2 py-0.5 font-mono text-[0.68rem] uppercase tracking-wider ${LEVEL_STYLE[item.level]}`}
                            >
                              {item.level}
                            </span>
                          </span>
                          <span className="mt-1.5 block text-sm leading-relaxed text-muted">{item.detail}</span>
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </section>
          );
        })}
      </div>

      <aside className="card mt-14 rounded-2xl p-6 print:hidden sm:p-7" aria-labelledby="share-heading">
        <p id="share-heading" className="font-semibold text-ink">
          Share or reference this checklist
        </p>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          Free to use and share. If you mention it in an article, policy or internal wiki, link to this page so readers
          always get the latest version.
        </p>
        <code className="mt-4 block overflow-x-auto rounded-lg border border-line bg-surface p-3 font-mono text-xs text-ink">
          {`<a href="${PAGE_URL}">MCP Server Security Checklist</a>`}
        </code>
        <button
          type="button"
          onClick={() => copy(`<a href="${PAGE_URL}">MCP Server Security Checklist</a>`, "link")}
          className="mt-3 min-h-10 rounded-lg border border-line-strong px-4 text-sm font-semibold text-ink transition-colors hover:border-accent/50 hover:text-accent"
          data-location="mcp-checklist-share"
        >
          {copied === "link" ? "Copied" : "Copy link HTML"}
        </button>
      </aside>
    </div>
  );
}
