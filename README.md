# MCP & A2A Mastery

A visual, offline study app that takes you from zero to a solid grasp of the **Model Context Protocol (MCP)** and the **Agent2Agent Protocol (A2A)** in three days.

**Open the app: https://amilawjsr.github.io/mcp-a2a-mastery/**

You walk through Signal Harbour, a memory palace with 14 places and 125 ideas. Every idea has a plain definition, an animated diagram, a strange memory picture, a comparison, examples, common mistakes, deeper facts, its history and its sources. There are 5,705 questions, and reviews come back after minutes, then hours, then days.

> **Unofficial.** This is a personal study project. It is not made, endorsed or checked by the MCP project, the A2A project, the Agentic AI Foundation or the Linux Foundation.

## Install on an iPhone

1. Open the link above in **Safari**.
2. Tap **Share**. On newer versions of iOS, first tap the page menu button beside the web address, or the three dots, and choose Share there.
3. Choose **Add to Home Screen**. If you do not see it, tap View More or scroll down.
4. If you see **Open as Web App**, leave it on. Tap **Add**.
5. Open the app once from its new icon while online. In **Progress**, wait for "Ready offline".

The installed app and Safari keep separate progress. Use Backup and Restore in **Progress** to move it.

## Privacy

No account, no server, no tracking. The app makes no requests to other sites. Progress stays on your device.

## How it is built

- `content/` holds the knowledge as plain text, one file for each place.
- `src/` holds the app: plain JavaScript, CSS and drawings made in code.
- `tools/build.mjs` writes `docs/`, which GitHub Pages serves. File addresses and the offline cache both carry a hash of the content, so old and new versions never mix.
- `tests/` holds the checks.

```bash
npm install
npm run build
npm test              # content, questions, spaced reviews
npm run test:browser  # layout, animation, play-through, offline (needs Google Chrome)
```

## Which versions the facts describe

MCP revision **2026-07-28** and A2A version **1.0**, as published in December 2026. Places where official sources disagree are listed in the app under "Where the sources disagree".

## Sources

All text was written in fresh words from these pages.

### Specifications and official guides

- [MCP docs: What is MCP](https://modelcontextprotocol.io/docs/getting-started/intro)
- [MCP docs: Architecture overview](https://modelcontextprotocol.io/docs/learn/architecture)
- [MCP docs: Understanding servers](https://modelcontextprotocol.io/docs/learn/server-concepts)
- [MCP specification 2026-07-28: Architecture](https://modelcontextprotocol.io/specification/2026-07-28/architecture)
- [MCP specification 2026-07-28: Overview](https://modelcontextprotocol.io/specification/2026-07-28)
- [MCP specification: Base protocol](https://modelcontextprotocol.io/specification/2026-07-28/basic)
- [MCP specification: Versioning](https://modelcontextprotocol.io/specification/2026-07-28/basic/versioning)
- [MCP specification: Discovery](https://modelcontextprotocol.io/specification/2026-07-28/server/discover)
- [MCP specification: Multi round-trip requests](https://modelcontextprotocol.io/specification/2026-07-28/basic/patterns/mrtr)
- [MCP specification: Subscriptions](https://modelcontextprotocol.io/specification/2026-07-28/basic/patterns/subscriptions)
- [MCP specification: Progress](https://modelcontextprotocol.io/specification/2026-07-28/basic/patterns/progress)
- [MCP specification: Cancellation](https://modelcontextprotocol.io/specification/2026-07-28/basic/patterns/cancellation)
- [MCP specification: stdio transport](https://modelcontextprotocol.io/specification/2026-07-28/basic/transports/stdio)
- [MCP specification: Streamable HTTP](https://modelcontextprotocol.io/specification/2026-07-28/basic/transports/streamable-http)
- [MCP specification: Authorization](https://modelcontextprotocol.io/specification/2026-07-28/basic/authorization)
- [MCP specification: Authorization security considerations](https://modelcontextprotocol.io/specification/2026-07-28/basic/authorization/security-considerations)
- [MCP specification: Client registration](https://modelcontextprotocol.io/specification/2026-07-28/basic/authorization/client-registration)
- [MCP specification: Authorization server discovery](https://modelcontextprotocol.io/specification/2026-07-28/basic/authorization/authorization-server-discovery)
- [MCP specification: Tools](https://modelcontextprotocol.io/specification/2026-07-28/server/tools)
- [MCP specification: Resources](https://modelcontextprotocol.io/specification/2026-07-28/server/resources)
- [MCP specification: Prompts](https://modelcontextprotocol.io/specification/2026-07-28/server/prompts)
- [MCP specification: Pagination](https://modelcontextprotocol.io/specification/2026-07-28/server/utilities/pagination)
- [MCP specification: Caching](https://modelcontextprotocol.io/specification/2026-07-28/server/utilities/caching)
- [MCP specification: Completion](https://modelcontextprotocol.io/specification/2026-07-28/server/utilities/completion)
- [MCP specification: Elicitation](https://modelcontextprotocol.io/specification/2026-07-28/client/elicitation)
- [MCP specification: Sampling](https://modelcontextprotocol.io/specification/2026-07-28/client/sampling)
- [MCP specification: Deprecated features](https://modelcontextprotocol.io/specification/2026-07-28/deprecated)
- [MCP specification: Changelogs of every revision](https://modelcontextprotocol.io/specification/2026-07-28/changelog)
- [MCP docs: Security best practices](https://modelcontextprotocol.io/docs/tutorials/security/security_best_practices)
- [MCP docs: Client best practices](https://modelcontextprotocol.io/docs/develop/clients/client-best-practices)
- [MCP docs: Extensions overview](https://modelcontextprotocol.io/extensions/overview)
- [MCP docs: Tasks extension](https://modelcontextprotocol.io/extensions/tasks/overview)
- [MCP docs: MCP Apps](https://modelcontextprotocol.io/extensions/apps/overview)
- [MCP docs: Skills over MCP](https://modelcontextprotocol.io/extensions/skills/overview)
- [MCP docs: Events](https://modelcontextprotocol.io/extensions/events/overview)
- [MCP docs: Enterprise-managed authorization](https://modelcontextprotocol.io/extensions/auth/enterprise-managed-authorization)
- [MCP docs: OAuth client credentials](https://modelcontextprotocol.io/extensions/auth/oauth-client-credentials)
- [MCP docs: The MCP Registry](https://modelcontextprotocol.io/registry/about)
- [A2A specification 1.0](https://a2a-protocol.org/latest/specification/)
- [A2A canonical data model (a2a.proto)](https://github.com/a2aproject/A2A/blob/main/specification/a2a.proto)
- [A2A docs: What is A2A?](https://a2a-protocol.org/latest/topics/what-is-a2a/)
- [A2A docs: Key concepts](https://a2a-protocol.org/latest/topics/key-concepts/)
- [A2A docs: Life of a task](https://a2a-protocol.org/latest/topics/life-of-a-task/)
- [A2A docs: Streaming and asynchronous operations](https://a2a-protocol.org/latest/topics/streaming-and-async/)
- [A2A docs: Agent discovery](https://a2a-protocol.org/latest/topics/agent-discovery/)
- [A2A docs: Enterprise-ready features](https://a2a-protocol.org/latest/topics/enterprise-ready/)
- [A2A docs: A2A and MCP](https://a2a-protocol.org/latest/topics/a2a-and-mcp/)
- [A2A docs: Extensions](https://a2a-protocol.org/latest/topics/extensions/)
- [A2A docs: Extensions list](https://a2a-protocol.org/latest/topics/extensions-list/)
- [A2A docs: Multi-tenancy](https://a2a-protocol.org/latest/topics/multi-tenancy/)
- [A2A docs: Custom protocol bindings](https://a2a-protocol.org/latest/topics/custom-protocol-bindings/)
- [A2A docs: What's new in v1.0](https://a2a-protocol.org/latest/whats-new-v1/)

### Governance

- [MCP community: Governance](https://modelcontextprotocol.io/community/governance)
- [MCP community: Feature lifecycle and deprecation](https://modelcontextprotocol.io/community/feature-lifecycle)
- [MCP community: SDK tiers](https://modelcontextprotocol.io/community/sdk-tiers)
- [MCP community: Design principles](https://modelcontextprotocol.io/community/design-principles)
- [A2A governance](https://github.com/a2aproject/A2A/blob/main/GOVERNANCE.md)
- [A2A roadmap](https://a2a-protocol.org/latest/roadmap/)

### Announcements

- [MCP blog: The 2026-07-28 specification](https://blog.modelcontextprotocol.io/posts/2026-07-28/)
- [MCP blog: Two years of MCP builders (Nov 2026)](https://blog.modelcontextprotocol.io/posts/mcp-turns-two/)
- [MCP blog: One year of MCP (Nov 2025)](https://blog.modelcontextprotocol.io/posts/2025-11-25-first-mcp-anniversary/)
- [MCP blog: MCP joins the Agentic AI Foundation (Dec 2025)](https://blog.modelcontextprotocol.io/posts/2025-12-09-mcp-joins-agentic-ai-foundation/)
- [MCP blog: The new MCP roadmap (Aug 2026)](https://blog.modelcontextprotocol.io/posts/mcp-roadmap/)
- [MCP blog: A more predictable release cycle (Nov 2026)](https://blog.modelcontextprotocol.io/posts/mcp-release-cycle/)
- [MCP blog: Tool annotations as risk vocabulary (Mar 2026)](https://blog.modelcontextprotocol.io/posts/2026-03-16-tool-annotations/)
- [Anthropic: Introducing the Model Context Protocol (Nov 2024)](https://www.anthropic.com/news/model-context-protocol)
- [A2A blog: Announcing 1.0 (Mar 2026)](https://a2a-protocol.org/latest/blog/)
- [A2A blog: A2A joins the AAIF (Aug 2026)](https://a2a-protocol.org/latest/blog/)
- [Google: Announcing the Agent2Agent Protocol (Apr 2025)](https://developers.googleblog.com/en/a2a-a-new-era-of-agent-interoperability/)
- [Linux Foundation: Launch of the Agent2Agent project (Jun 2025)](https://www.linuxfoundation.org/press/linux-foundation-launches-the-agent2agent-protocol-project-to-enable-secure-intelligent-communication-between-ai-agents)
- [LF AI & Data: ACP joins forces with A2A (Aug 2025)](https://lfaidata.foundation/?p=7689)
- [Linux Foundation: Four new AAIF projects (Oct 2026)](https://linuxfoundation.org/press/agentic-ai-foundation-announces-four-new-projects-agent-skills-open-responses-openenv-and-opensandbox)

### Research and analysis

- [Invariant Labs: MCP tool poisoning (Apr 2025)](https://invariantlabs.ai/blog/mcp-security-notification)
- [Simon Willison: The lethal trifecta (Jun 2025)](https://simonwillison.net/2025/Jun/16/the-lethal-trifecta/)

### Talks and event programmes (located, not watched)

- [Latent Space: The creators of MCP (podcast, Apr 2025)](https://www.latent.space/p/mcp)
- [Video: MCP origins and requests for startups (AI Engineer World's Fair 2025)](https://ai.engineer/talks/x-8pBqWiTzk-mcp-origins-requests-startups)
- [Slides: MCP Dev Summit Toronto schedule (Oct 2026)](https://events.linuxfoundation.org/mcp-dev-summit-toronto/program/schedule/)
- [Slides: AGNTCon + MCPCon Europe session index (Sep 2026)](https://www.radixia.ai/labs/agntcon-eu-2026/sessions/)
- [Slides with transcripts: AGNTCon + MCPCon Shanghai (2026)](https://github.com/lzpsqzr/agntcon-mcpcon-shanghai-2026-replay)
- [Report: AGNTCon + MCPCon Europe, day two (Sep 2026)](https://lucaberton.com/blog/agntcon-mcpcon-europe-day2-2026/)

## Credits and licences

- Code, text and drawings: [MIT](LICENSE).
- Fonts: Big Shoulders Display, Atkinson Hyperlegible Next and Atkinson Hyperlegible Mono, under the SIL Open Font License 1.1. See `src/fonts/`.
- MCP and A2A belong to their projects, hosted by the Agentic AI Foundation. Names are used only to describe the subject.
