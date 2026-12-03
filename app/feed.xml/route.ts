import { blogPosts, type BlogBlock, type BlogPost } from "../data/blogs";
import { SITE_URL } from "../lib/config";

export const dynamic = "force-static";

const FEED_TITLE = "EclipticLink Security Insights";
const FEED_DESCRIPTION =
  "Practical guides on managed detection and response, penetration testing, AI and LLM security, and cybersecurity compliance from the EclipticLink security team.";
const AUTHOR = "EclipticLink Security Team";

/** Escape plain text for XML and HTML. */
function esc(text: string): string {
  return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

/** Article HTML is trusted first-party content; make its site-relative links absolute for feed readers. */
function absolutize(html: string): string {
  return html.replace(/(href|src)="\/(?!\/)/g, `$1="${SITE_URL}/`);
}

function blockToHtml(block: BlogBlock): string {
  switch (block.type) {
    case "h2":
      return `<h2>${esc(block.text)}</h2>`;
    case "h3":
      return `<h3>${esc(block.text)}</h3>`;
    case "p":
      return `<p>${absolutize(block.text)}</p>`;
    case "ul":
      return `<ul>${block.items.map((i) => `<li>${absolutize(i)}</li>`).join("")}</ul>`;
    case "ol":
      return `<ol>${block.items.map((i) => `<li>${absolutize(i)}</li>`).join("")}</ol>`;
    case "blockquote":
      return `<blockquote><p>${esc(block.text)}</p></blockquote>`;
    case "table":
      return (
        `<table><thead><tr>${block.headers.map((h) => `<th>${esc(h)}</th>`).join("")}</tr></thead>` +
        `<tbody>${block.rows.map((r) => `<tr>${r.map((c) => `<td>${esc(c)}</td>`).join("")}</tr>`).join("")}</tbody></table>`
      );
    default:
      return "";
  }
}

/** Full article text, so the feed can be syndicated (e.g. Security Boulevard requires full text). */
function articleHtml(post: BlogPost, url: string): string {
  const parts = post.body.map(blockToHtml);
  if (post.faqs?.length) {
    parts.push("<h2>Frequently asked questions</h2>");
    for (const f of post.faqs) parts.push(`<h3>${esc(f.q)}</h3><p>${esc(f.a)}</p>`);
  }
  if (post.sources?.length) {
    parts.push("<h2>Sources</h2>");
    parts.push(`<ul>${post.sources.map((s) => `<li><a href="${esc(s.url)}">${esc(s.title)}</a></li>`).join("")}</ul>`);
  }
  parts.push(
    `<p><em>This article was originally published by EclipticLink at <a href="${url}">${esc(url)}</a>.</em></p>`,
  );
  // A CDATA section cannot contain its own terminator.
  return parts.join("\n").replace(/]]>/g, "]]&gt;");
}

const rfc822 = (date: string) => new Date(`${date}T08:00:00Z`).toUTCString();

export function GET() {
  const posts = [...blogPosts].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
  const lastBuild = posts.reduce((max, p) => {
    const d = p.updatedAt ?? p.publishedAt;
    return d > max ? d : max;
  }, "1970-01-01");

  const items = posts
    .map((post) => {
      const url = `${SITE_URL}/blogs/${post.slug}`;
      return [
        "    <item>",
        `      <title>${esc(post.title)}</title>`,
        `      <link>${url}</link>`,
        `      <guid isPermaLink="true">${url}</guid>`,
        `      <pubDate>${rfc822(post.publishedAt)}</pubDate>`,
        `      <dc:creator>${AUTHOR}</dc:creator>`,
        `      <category>${esc(post.category)}</category>`,
        `      <description>${esc(post.excerpt)}</description>`,
        `      <content:encoded><![CDATA[${articleHtml(post, url)}]]></content:encoded>`,
        "    </item>",
      ].join("\n");
    })
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:content="http://purl.org/rss/1.0/modules/content/" xmlns:dc="http://purl.org/dc/elements/1.1/">
  <channel>
    <title>${FEED_TITLE}</title>
    <link>${SITE_URL}/blogs</link>
    <atom:link href="${SITE_URL}/feed.xml" rel="self" type="application/rss+xml" />
    <description>${esc(FEED_DESCRIPTION)}</description>
    <language>en</language>
    <lastBuildDate>${rfc822(lastBuild)}</lastBuildDate>
    <image>
      <url>${SITE_URL}/icon.png</url>
      <title>${FEED_TITLE}</title>
      <link>${SITE_URL}/blogs</link>
    </image>
${items}
  </channel>
</rss>
`;

  return new Response(xml, {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
