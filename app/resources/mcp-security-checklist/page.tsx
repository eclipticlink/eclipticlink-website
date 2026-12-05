import type { Metadata } from "next";
import Link from "next/link";
import { ArticleCta } from "../../components/article-cta";
import { CtaBand } from "../../components/cta-band";
import { JsonLd } from "../../components/json-ld";
import { PageHero } from "../../components/page-hero";
import {
  MCP_CHECKLIST_UPDATED,
  mcpChecklist,
  mcpChecklistFaqs,
  mcpChecklistSources,
} from "../../data/mcp-checklist";
import { BASE_OG, SITE_URL } from "../../lib/config";
import { breadcrumbJsonLd, faqJsonLd } from "../../lib/seo";
import { McpChecklist } from "./checklist";

const PATH = "/resources/mcp-security-checklist";
const URL = `${SITE_URL}${PATH}`;
const TITLE = "MCP Server Security Checklist (Free, Interactive)";
const DESCRIPTION =
  "Free MCP server security checklist: 36 controls for vetting, credentials, sandboxing, remote auth, agent permissions and monitoring. Track progress or export.";
const ITEM_COUNT = mcpChecklist.reduce((n, s) => n + s.items.length, 0);

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: [
    "MCP security checklist",
    "MCP server security",
    "Model Context Protocol security",
    "MCP security best practices",
    "AI agent security checklist",
    "tool poisoning",
  ],
  alternates: { canonical: URL },
  openGraph: { ...BASE_OG, title: TITLE, description: DESCRIPTION, url: URL, type: "website" },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION },
};

export default function McpChecklistPage() {
  const updated = new Date(MCP_CHECKLIST_UPDATED).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  });

  return (
    <>
      <JsonLd
        data={[
          breadcrumbJsonLd(SITE_URL, [{ name: "MCP Server Security Checklist", path: PATH }]),
          {
            "@context": "https://schema.org",
            "@type": "WebPage",
            name: TITLE,
            description: DESCRIPTION,
            url: URL,
            dateModified: MCP_CHECKLIST_UPDATED,
            isAccessibleForFree: true,
            inLanguage: "en",
            publisher: { "@id": `${SITE_URL}/#organization` },
            about: { "@type": "Thing", name: "Model Context Protocol security" },
            citation: mcpChecklistSources.map((s) => ({ "@type": "CreativeWork", name: s.title, url: s.url })),
          },
          faqJsonLd(mcpChecklistFaqs),
        ]}
      />

      <PageHero
        eyebrow="Free resource · AI security"
        title="MCP server security checklist"
        description={`${ITEM_COUNT} controls to check before your AI assistants and agents connect to a Model Context Protocol server, and to keep in place afterwards. Tick what you already have, see what's left, and export the result.`}
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Resources" }, { label: "MCP security checklist" }]}
      >
        <p className="font-mono text-xs text-subtle">
          EclipticLink Security Team · Updated {updated} · Based on the MCP specification and OWASP guidance
        </p>
      </PageHero>

      <div className="section-pad">
        <div className="mx-auto max-w-3xl px-5 sm:px-6 lg:px-0">
          <section aria-labelledby="how-heading" className="print:hidden">
            <h2 id="how-heading" className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
              How to use this checklist
            </h2>
            <div className="mt-4 space-y-4 leading-relaxed text-muted">
              <p>
                Every MCP server you connect is someone else&apos;s code with a direct line into your model&apos;s
                context, and usually credentials for real systems as well. This checklist turns that risk into
                concrete controls. It is written for the people who approve AI tools (security, IT and platform
                teams) and, in the final section, for developers who build servers.
              </p>
              <p>
                Work through it once for each server or agent. Each control is marked{" "}
                <strong className="text-ink">critical</strong>, <strong className="text-ink">high</strong> or{" "}
                <strong className="text-ink">medium</strong>. Treat any open critical item as a reason to hold the
                integration back until it is fixed. Your ticks are saved in this browser only, nothing is sent to us,
                and you can copy the result as Markdown for a ticket or wiki page, or save it as a PDF.
              </p>
              <p>
                Want the reasoning behind each control? Our guide to{" "}
                <Link href="/blogs/mcp-security-risks" className="underline underline-offset-4 hover:text-accent">
                  MCP server security risks
                </Link>{" "}
                explains tool poisoning, rug pulls, tool shadowing and the other attacks these checks are designed to
                stop.
              </p>
            </div>
          </section>

          <div className="mt-12">
            <McpChecklist sections={mcpChecklist} />
          </div>
        </div>

        <div className="print:hidden">
          <ArticleCta serviceId="ai-security" serviceTitle="MCP and AI agent security" from="resource-mcp-checklist" />
        </div>

        <div className="mx-auto max-w-3xl px-5 print:hidden sm:px-6 lg:px-0">
          <section aria-labelledby="beyond-heading">
            <h2 id="beyond-heading" className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
              Where a checklist stops
            </h2>
            <div className="mt-4 space-y-4 leading-relaxed text-muted">
              <p>
                A checklist confirms that controls exist. It can&apos;t tell you whether they hold up when someone
                attacks them: whether a server&apos;s authorization can be bypassed, whether a crafted argument reaches
                a shell, or whether two harmless-looking servers become dangerous when the same agent uses both.
              </p>
              <p>
                For agents that touch customer data, production systems or money, pair this checklist with hands-on
                testing. An{" "}
                <Link
                  href="/services/ai-security/mcp-security-assessment"
                  className="underline underline-offset-4 hover:text-accent"
                >
                  MCP security assessment
                </Link>{" "}
                tests your servers and agent design the way an attacker would, and gives your engineers specific fixes.
              </p>
            </div>
          </section>

          <section className="mt-14" aria-labelledby="faq-heading">
            <h2 id="faq-heading" className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
              Frequently asked questions
            </h2>
            <div className="mt-6 divide-y divide-line border-y border-line">
              {mcpChecklistFaqs.map((f, i) => (
                <details key={f.q} className="group py-5" open={i === 0}>
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-6 font-semibold text-ink [&::-webkit-details-marker]:hidden">
                    <h3>{f.q}</h3>
                    <span
                      className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-line text-accent transition group-open:rotate-45"
                      aria-hidden="true"
                    >
                      +
                    </span>
                  </summary>
                  <p className="mt-3 leading-relaxed text-muted">{f.a}</p>
                </details>
              ))}
            </div>
          </section>

          <section className="mt-14" aria-labelledby="sources-heading">
            <h2 id="sources-heading" className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
              Sources
            </h2>
            <ul className="mt-5 space-y-2.5" role="list">
              {mcpChecklistSources.map((s) => (
                <li key={s.url} className="leading-7 text-muted">
                  <a href={s.url} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4 hover:text-accent">
                    {s.title}
                  </a>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>

      <div className="print:hidden">
        <CtaBand href="/contact?service=ai-security&from=resource-mcp-checklist-footer" />
      </div>
    </>
  );
}
