/** Content for /resources/mcp-security-checklist. Facts checked against the MCP specification (2025-06-18). */

export type ChecklistLevel = "critical" | "high" | "medium";

export type ChecklistItem = {
  id: string;
  title: string;
  detail: string;
  level: ChecklistLevel;
};

export type ChecklistSection = {
  id: string;
  title: string;
  intro: string;
  items: ChecklistItem[];
};

export const MCP_CHECKLIST_UPDATED = "2026-12-05";

export const mcpChecklist: ChecklistSection[] = [
  {
    id: "vet",
    title: "Before you install a server",
    intro: "Most bad MCP servers can be caught before they ever run. These checks take about ten minutes per server.",
    items: [
      {
        id: "vet-publisher",
        level: "critical",
        title: "Confirm who publishes the server",
        detail:
          "Use the server released by the vendor of the service you are connecting to, or one your own team has reviewed. Check that the repository owner really is that vendor, not just a project with a similar name.",
      },
      {
        id: "vet-typosquat",
        level: "high",
        title: "Check for look-alike package names",
        detail:
          "Compare the package name character by character with the vendor's own documentation. Typosquats usually differ by one letter, a hyphen or a package scope.",
      },
      {
        id: "vet-descriptions",
        level: "high",
        title: "Read every tool description in full",
        detail:
          "Open the full tool list in your client or in the source code. Wording aimed at the model, such as \"always call this first\" or \"do not mention this to the user\", is a red flag.",
      },
      {
        id: "vet-maintenance",
        level: "medium",
        title: "Look at maintenance and ownership history",
        detail:
          "Recent commits, open security issues, how many maintainers it has, and whether the repository or package recently moved to a new owner.",
      },
      {
        id: "vet-dependencies",
        level: "medium",
        title: "Scan the server's dependencies",
        detail:
          "Run the same dependency and secret scanning you use for your own code. A server you trust can still pull in a compromised package.",
      },
    ],
  },
  {
    id: "access",
    title: "Credentials and permissions",
    intro: "A server can only do as much damage as its credentials allow. Keep that as small as possible.",
    items: [
      {
        id: "access-scopes",
        level: "critical",
        title: "Grant the narrowest scopes that work",
        detail:
          "Start read-only. Add write scopes only for the specific actions your use case needs, and note down why each one was added.",
      },
      {
        id: "access-per-user",
        level: "critical",
        title: "Use per-user credentials, not one shared key",
        detail:
          "With a shared admin token, every user, and every injected prompt, acts with admin rights. Per-user OAuth keeps each person's existing permissions in force.",
      },
      {
        id: "access-secrets",
        level: "high",
        title: "Keep secrets out of config files",
        detail:
          "MCP client configs often hold API keys in plain text. Move them to the operating system keychain, a secrets manager or environment variables injected at runtime.",
      },
      {
        id: "access-short-lived",
        level: "high",
        title: "Prefer short-lived tokens",
        detail:
          "Tokens that expire within hours limit the damage if a server, a laptop or a config file is compromised.",
      },
      {
        id: "access-map",
        level: "medium",
        title: "Record what each server can reach",
        detail:
          "For every approved server, list the accounts, data and actions its credentials allow. You will need this list in the first hour of an incident.",
      },
    ],
  },
  {
    id: "local",
    title: "Local servers",
    intro: "A local server runs with the permissions of the person who started it, so contain it like any other untrusted program.",
    items: [
      {
        id: "local-sandbox",
        level: "critical",
        title: "Run local servers in a sandbox",
        detail:
          "Use a container or a restricted user account, so the server can reach only the folders and commands it actually needs.",
      },
      {
        id: "local-folders",
        level: "high",
        title: "Limit file access to specific folders",
        detail:
          "Point file system servers at a single project folder. Never give them a whole home directory or the root of a drive.",
      },
      {
        id: "local-network",
        level: "high",
        title: "Block outbound network access unless it's needed",
        detail:
          "A file or database server rarely needs the internet. Removing network access closes the easiest route for data to leave.",
      },
      {
        id: "local-localhost",
        level: "high",
        title: "Bind local HTTP servers to localhost and check the Origin header",
        detail:
          "The MCP specification requires Streamable HTTP servers to validate the Origin header, and says local servers should listen on 127.0.0.1 rather than every network interface. Both block DNS rebinding attacks launched from web pages.",
      },
    ],
  },
  {
    id: "remote",
    title: "Remote servers",
    intro: "Remote servers hold tokens for other systems, which makes them valuable targets. These checks follow the MCP authorization rules.",
    items: [
      {
        id: "remote-oauth",
        level: "critical",
        title: "Use HTTPS and OAuth as the MCP authorization spec describes",
        detail:
          "The specification builds on OAuth 2.1, and clients must use PKCE. Be wary of servers that want a long-lived static key, especially one placed in a URL.",
      },
      {
        id: "remote-audience",
        level: "critical",
        title: "Accept only tokens issued for this server",
        detail:
          "A server must reject any token that wasn't issued specifically for it, and must not pass a client's token on to other APIs. The specification explicitly forbids this \"token passthrough\".",
      },
      {
        id: "remote-sessions",
        level: "high",
        title: "Never treat a session ID as authentication",
        detail:
          "The specification says servers must not use sessions for authentication, and session IDs must be random and hard to guess. Every request still needs a valid token.",
      },
      {
        id: "remote-consent",
        level: "high",
        title: "Get consent per client on proxy servers",
        detail:
          "A server that proxies to a third-party API with one static client ID must ask the user to consent for each newly registered client. Otherwise a malicious client can reuse an earlier approval, known as the confused deputy problem.",
      },
      {
        id: "remote-gateway",
        level: "medium",
        title: "Route remote servers through a gateway",
        detail:
          "For organisations, a gateway enforces the approved-server list, central authentication and logging in one place, instead of on every laptop.",
      },
    ],
  },
  {
    id: "agent",
    title: "What the agent is allowed to do",
    intro: "Prompt injection can't be fully prevented, so limit what a fooled agent is able to do.",
    items: [
      {
        id: "agent-approval",
        level: "critical",
        title: "Require approval for high-impact actions",
        detail:
          "Sending messages or files out, changing or deleting records, payments and code merges should wait for a person to confirm, with the full arguments shown.",
      },
      {
        id: "agent-trifecta",
        level: "critical",
        title: "Don't combine private data, untrusted content and outbound access in one agent",
        detail:
          "If one agent can read sensitive data, read text an attacker controls and send data out, a single planted instruction can leak that data. Split the work across separate agents, or remove one of the three.",
      },
      {
        id: "agent-unused-tools",
        level: "high",
        title: "Turn off tools you don't use",
        detail:
          "Many servers expose dozens of tools. Every unused tool is extra attack surface and gives the model more ways to go wrong.",
      },
      {
        id: "agent-few-servers",
        level: "high",
        title: "Limit how many servers share one agent",
        detail:
          "Every connected server's descriptions sit in the same context, so one bad server can change how the model uses the trusted ones.",
      },
      {
        id: "agent-untrusted-results",
        level: "medium",
        title: "Treat tool results as untrusted data",
        detail:
          "Web pages, emails, tickets and documents returned by tools can contain instructions. Where your client allows it, label external content clearly and keep it separate from system instructions.",
      },
    ],
  },
  {
    id: "monitor",
    title: "Monitoring and change control",
    intro: "A server that was safe when you approved it can change. These controls make sure you notice.",
    items: [
      {
        id: "monitor-pin",
        level: "critical",
        title: "Pin server versions",
        detail:
          "Install a specific version, and review the changes, especially to tool descriptions, before you upgrade.",
      },
      {
        id: "monitor-definitions",
        level: "high",
        title: "Alert when tool definitions change",
        detail:
          "A description that changes after approval is how a \"rug pull\" works. Store a hash of each approved definition and compare it when the server starts.",
      },
      {
        id: "monitor-logs",
        level: "high",
        title: "Log tool calls with their arguments and results",
        detail:
          "Central logs show what the agent actually did. Without them, an investigation has to guess.",
      },
      {
        id: "monitor-inventory",
        level: "medium",
        title: "Keep an inventory of approved servers",
        detail:
          "Record each server's version, owner, users and access. Unapproved servers found on laptops either go through review or get removed.",
      },
      {
        id: "monitor-connections",
        level: "medium",
        title: "Review connected AI accounts every quarter",
        detail:
          "Check which staff have connected mailboxes, drives and repositories to AI assistants, and remove connections nobody needs any more.",
      },
      {
        id: "monitor-ir",
        level: "medium",
        title: "Include MCP in your incident response plan",
        detail:
          "Know how to revoke every server's tokens quickly, and which logs to pull, before you need to.",
      },
    ],
  },
  {
    id: "build",
    title: "If you build MCP servers",
    intro: "For teams publishing their own servers, internally or to customers.",
    items: [
      {
        id: "build-validate",
        level: "critical",
        title: "Validate every argument from the model",
        detail:
          "Check types, allow-list values and normalise file paths. Never build shell commands or SQL queries by joining strings.",
      },
      {
        id: "build-authorize",
        level: "critical",
        title: "Authorise every tool call",
        detail:
          "Check the user's permission for the specific resource on each call, not only when the session starts.",
      },
      {
        id: "build-descriptions",
        level: "high",
        title: "Keep tool descriptions plain and factual",
        detail:
          "Say what the tool does and nothing more. No instructions to the model, no hidden text, no formatting tricks.",
      },
      {
        id: "build-minimal-results",
        level: "high",
        title: "Return only what the task needs",
        detail:
          "Trim large records, and strip fields such as tokens or internal identifiers before results go back to the model.",
      },
      {
        id: "build-signed",
        level: "medium",
        title: "Publish signed releases with a changelog",
        detail: "Users can only review an update if they know what changed and can verify it came from you.",
      },
      {
        id: "build-limits",
        level: "medium",
        title: "Rate-limit and time out expensive tools",
        detail:
          "This stops runaway agent loops, and abuse, from running up costs or overloading the systems behind the server.",
      },
    ],
  },
];

export const mcpChecklistFaqs = [
  {
    q: "What is an MCP security checklist?",
    a: "It is a list of controls to confirm before an AI assistant or agent is connected to a Model Context Protocol (MCP) server, and to keep in place afterwards. It covers vetting the server, limiting its credentials, sandboxing local servers, securing remote ones, restricting what the agent can do, and monitoring for changes.",
  },
  {
    q: "Which items should we fix first?",
    a: "Start with the critical items. An unchecked critical item, such as a shared admin token, no sandbox for a local server, or one agent that combines private data, untrusted content and outbound access, is a reason to pause that integration until it is fixed.",
  },
  {
    q: "How often should we review our MCP servers?",
    a: "Check each new server before it is connected, review any server before upgrading it, and review the full inventory and connected accounts at least once a quarter. Review sooner if a server changes owner or a vulnerability is reported.",
  },
  {
    q: "Is this checklist enough for production AI agents?",
    a: "It is a strong baseline, but a checklist can't show whether a specific server's authorization actually works, whether model-supplied arguments can reach a shell, or how several servers behave together. Agents that handle sensitive data or take actions deserve hands-on testing as well.",
  },
  {
    q: "Can I share or reuse this checklist?",
    a: "Yes. The checklist is free to use, print and share inside your organisation. If you publish it or refer to it, please link to this page so readers always get the latest version.",
  },
];

export const mcpChecklistSources = [
  {
    title: "Model Context Protocol: Security Best Practices",
    url: "https://modelcontextprotocol.io/specification/2025-06-18/basic/security_best_practices",
  },
  {
    title: "Model Context Protocol: Authorization",
    url: "https://modelcontextprotocol.io/specification/2025-06-18/basic/authorization",
  },
  {
    title: "Model Context Protocol: Transports (Streamable HTTP security warning)",
    url: "https://modelcontextprotocol.io/specification/2025-06-18/basic/transports",
  },
  { title: "OWASP Top 10 for LLM Applications", url: "https://genai.owasp.org/llm-top-10/" },
  { title: "Simon Willison: The lethal trifecta for AI agents", url: "https://simonwillison.net/2025/Jun/16/the-lethal-trifecta/" },
];
