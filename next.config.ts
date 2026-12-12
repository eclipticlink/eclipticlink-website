import type { NextConfig } from "next";

/** Old automation / dev-services URLs → closest cybersecurity equivalent (301) */
const legacyServiceRedirects: Record<string, string> = {
  "ai-automations": "/services",
  "operations-automation": "/services",
  ai: "/services/ai-security",
  "custom-software-development": "/services/application-security",
  "mobile-app-development": "/services/application-security",
  "cloud-devops": "/services/cloud-security",
  "big-data": "/services/managed-detection-response",
  "ui-ux-design": "/services",
};

const legacyBlogRedirects: Record<string, string> = {
  "how-to-integrate-ai-into-existing-business-systems": "/blogs/prompt-injection-attacks-how-to-secure-llm-applications",
  "custom-ai-chatbot-vs-off-the-shelf": "/blogs/prompt-injection-attacks-how-to-secure-llm-applications",
  "fundamentals-of-software-application-design": "/services/application-security",
  "how-we-build-software-ddd-tdd-trunk-based-railway": "/services/application-security",
  "gohighlevel-lead-follow-up-automation": "/blogs",
  "n8n-make-zapier-which-automation-tool": "/blogs",
  "hubspot-zoho-crm-automation-for-sales-pipelines": "/blogs",
  "ai-workflow-automation-guide-for-small-businesses": "/blogs",
  "ai-automation-use-cases-that-deliver-roi": "/blogs",
  "ai-document-processing-automation": "/blogs",
  "react-native-vs-flutter-2026": "/blogs",
  "progressive-web-app-vs-native-app": "/blogs",
  "custom-software-vs-saas": "/blogs",
};

const nextConfig: NextConfig = {
  poweredByHeader: false,
  async redirects() {
    return [
      { source: "/index.html", destination: "/", permanent: true },
      // Malformed external link reported as 404 in Search Console
      { source: "/7", destination: "/", permanent: true },
      { source: "/service-details.html", destination: "/services", permanent: true },
      // Common feed paths readers and aggregators guess
      { source: "/rss.xml", destination: "/feed.xml", permanent: true },
      { source: "/blogs/feed", destination: "/feed.xml", permanent: true },
      // Staff augmentation pages retired
      { source: "/hire", destination: "/services", permanent: true },
      { source: "/hire/:path*", destination: "/services", permanent: true },
      ...Object.entries(legacyServiceRedirects).map(([from, to]) => ({
        source: `/services/${from}`,
        destination: to,
        permanent: true,
      })),
      ...Object.entries(legacyBlogRedirects).map(([from, to]) => ({
        source: `/blogs/${from}`,
        destination: to,
        permanent: true,
      })),
    ];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), interest-cohort=()" },
          { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
        ],
      },
    ];
  },
};

export default nextConfig;
