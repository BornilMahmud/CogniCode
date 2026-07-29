# ===================================================================
# CODEREADY AI
# PRODUCT REQUIREMENTS SPECIFICATION (PRS)
# Version 1.0
# Date: 2026-07-27
# Classification: Internal Engineering Document
# ===================================================================

---

# 1. Executive Summary

## 1.1 What is CodeReady AI?

CodeReady AI is an AI-powered software engineering platform that transforms raw source code repositories into structured engineering knowledge. Users upload a software project — as a ZIP archive or by connecting a Git repository — and receive comprehensive, automatically generated analysis: architecture documentation, dependency graphs, code quality reports, API inventories, data model descriptions, and exportable engineering artifacts.

The platform does not simply summarize files. It synthesizes understanding across an entire repository, identifying architectural patterns, component relationships, technology decisions, and engineering concerns that would otherwise require hours of manual investigation.

## 1.2 Why Should It Exist?

Software understanding is the single largest time cost in engineering. Studies consistently show that developers spend 58–70% of their time reading and understanding code rather than writing it. This problem compounds in several contexts:

- **Students** completing final-year projects cannot articulate the architecture of software they built themselves.
- **Professors** reviewing dozens of student repositories spend hours per project trying to understand what was actually built.
- **Developers** onboarding to new codebases require weeks before they can contribute meaningfully.
- **Freelancers** inheriting legacy projects waste billable hours on manual code archaeology.

No existing tool addresses this comprehensively. Current solutions are either too narrow (single-file AI assistants), too manual (wiki-based documentation), or too expensive (enterprise code intelligence platforms).

## 1.3 Market Problem

The documentation and code understanding market is fragmented:

| Problem | Current State |
|---|---|
| Repository documentation | Manual, outdated within weeks, rarely comprehensive |
| Architecture understanding | Tribal knowledge, whiteboard sessions, onboarding documents that decay |
| Dependency analysis | CLI tools that output raw text, require manual interpretation |
| Code quality assessment | Linting tools that flag syntax issues, miss architectural concerns |
| Project presentation | Students manually create slides and diagrams, often inaccurate |
| Code review preparation | Reviewers read raw code with minimal structural context |

The core insight: **understanding software is a synthesis problem, not a search problem.** Existing tools help you find things in code. Nothing helps you understand the code as a system.

## 1.4 Why Current Tools Are Insufficient

**GitHub** provides file browsing and basic search but zero synthesis. Understanding a repository on GitHub requires reading every file manually.

**AI Coding Assistants** (Copilot, Cursor, Claude Code) operate at the file or function level. They answer questions about code snippets but do not produce holistic repository understanding.

**Documentation Generators** (JSDoc, Sphinx, Javadoc) extract API signatures from comments. They document functions, not systems.

**Code Intelligence Platforms** (Sourcegraph, CodeScene) target enterprise teams with pricing and complexity that excludes students, freelancers, and small teams.

No product occupies the intersection of: **whole-repository understanding + AI synthesis + accessible to individuals + professional-quality output.**

## 1.5 Vision in Business Terms

CodeReady AI will become the standard tool for understanding software projects. The initial wedge is academic: students and professors analyzing final-year projects. The expansion path moves into developer onboarding, freelance project handoffs, technical due diligence, and enterprise code intelligence.

Revenue model (future): freemium SaaS. Free tier for small repositories (up to 500 files). Paid tiers for larger repositories, team features, and advanced analysis.

**Assumption:** Version 1 is a self-hosted or locally-run application. SaaS deployment and billing are deferred to Phase 3+.

---

# 2. Product Goals

## 2.1 Primary Goals (Version 1)

| ID | Goal | Measurable Outcome |
|---|---|---|
| PG-1 | Understand any software repository automatically | System produces accurate architecture description for 90%+ of uploaded projects |
| PG-2 | Generate professional engineering documentation | Output quality rated "useful" or better by 80%+ of test users |
| PG-3 | Reduce time-to-understanding | Users understand a new repository in under 10 minutes vs. hours manually |
| PG-4 | Support common technology stacks | Correct analysis for JavaScript/TypeScript, Python, Java, C#, Go, and Ruby projects |
| PG-5 | Produce exportable deliverables | Users can export Markdown, PDF, and diagram artifacts |

## 2.2 Secondary Goals

| ID | Goal | Measurable Outcome |
|---|---|---|
| SG-1 | Improve documentation culture | Users report spending less time on manual documentation |
| SG-2 | Support academic workflows | Students can use generated docs for viva preparation |
| SG-3 | Provide actionable quality insights | Quality report identifies at least 3 actionable improvements per project |
| SG-4 | Visualize architecture | Generated diagrams accurately represent system structure |

## 2.3 Long-Term Goals

| ID | Goal | Target Phase |
|---|---|---|
| LG-1 | Repository chat — ask questions about any codebase | Phase 3 |
| LG-2 | AI-powered code review | Phase 3 |
| LG-3 | Live architecture exploration | Phase 4 |
| LG-4 | Multi-repository analysis | Phase 4 |
| LG-5 | Enterprise team features | Phase 5 |
| LG-6 | CI/CD integration | Phase 5 |

## 2.4 Success Metrics & KPIs

| Metric | Target (V1) | Measurement Method |
|---|---|---|
| Analysis accuracy | >85% of identified components are correct | Manual review of 50 test repositories |
| Time to first insight | <60 seconds for repos under 1,000 files | Automated timing |
| Documentation completeness | Covers >80% of major components | Comparison against manual analysis |
| User satisfaction | >4.0/5.0 rating | Post-analysis survey |
| Export success rate | >95% of analyses produce valid exports | Automated monitoring |
| Error rate | <5% of uploads fail without clear error message | Error tracking |

---

# 3. Target Users

## 3.1 Persona: Computer Science Student

**Name:** Amara, 21, Final-year BSc Computer Science

**Goals:**
- Understand the architecture of her own final-year project well enough to defend it in a viva
- Generate professional documentation to include in her submission
- Create architecture diagrams without learning diagramming tools
- Identify weaknesses in her project before submission

**Pain Points:**
- Built the project incrementally over months; lost track of the overall architecture
- Documentation is an afterthought — she knows she should write it but runs out of time
- Cannot explain dependency choices or architectural decisions under pressure
- Manual diagram creation takes hours and becomes outdated immediately

**Current Workflow:**
1. Write code in VS Code
2. Manually write a README near submission deadline
3. Create diagrams in draw.io or PowerPoint (often inaccurate)
4. Review own code file-by-file before viva
5. Hope the examiner doesn't ask about parts she forgot

**Expected Workflow with CodeReady AI:**
1. Upload project ZIP or connect GitHub repo
2. Receive complete architecture analysis in minutes
3. Review generated documentation, correct any inaccuracies
4. Export professional documentation and diagrams
5. Use generated materials to prepare for viva confidently

---

## 3.2 Persona: Professor

**Name:** Dr. Karim, 48, Associate Professor, Software Engineering

**Goals:**
- Quickly understand the architecture of 30+ student projects per semester
- Identify which students built genuine complexity vs. boilerplate
- Assess code quality and engineering practices consistently
- Reduce grading time without sacrificing evaluation quality

**Pain Points:**
- Reading raw repositories is extremely time-consuming
- Student documentation is unreliable — often copy-pasted or incomplete
- No standardized way to compare project architectures
- Cannot verify student claims about their architecture without deep code reading

**Current Workflow:**
1. Clone each student repository
2. Read README (often unhelpful)
3. Browse file structure manually
4. Open key files, try to understand the architecture
5. Spend 1–3 hours per project
6. Write evaluation notes manually

**Expected Workflow with CodeReady AI:**
1. Upload student repository
2. Review auto-generated architecture analysis
3. Compare generated docs against student's claims
4. Identify quality issues from automated reports
5. Complete evaluation in 15–30 minutes per project

---

## 3.3 Persona: Junior Developer

**Name:** Tomás, 25, Junior Full-Stack Developer, 1 year experience

**Goals:**
- Understand the legacy codebase he was assigned to maintain
- Identify which services depend on each other
- Find the entry points and critical paths
- Reduce time before he can make his first meaningful contribution

**Pain Points:**
- Onboarding documentation is 2 years out of date
- Senior developers are too busy to walk him through the architecture
- The codebase uses patterns he hasn't encountered before
- He's afraid of breaking things because he doesn't understand the dependency chain

**Current Workflow:**
1. Read outdated wiki pages
2. Ask senior developers questions (feels like a burden)
3. Grep through code trying to trace execution paths
4. Build mental model slowly over weeks
5. Make first real contribution after 3–6 weeks

**Expected Workflow with CodeReady AI:**
1. Upload the team's repository
2. Receive architecture overview, dependency graph, and component descriptions
3. Understand the system's structure within an hour
4. Use generated docs as reference while coding
5. Make first meaningful contribution within days

---

## 3.4 Persona: Freelancer

**Name:** Priya, 32, Independent Software Consultant

**Goals:**
- Quickly assess client codebases before accepting contracts
- Estimate project complexity accurately for pricing
- Generate technical assessments to share with non-technical clients
- Document inherited projects for future maintainers

**Pain Points:**
- Every new client project requires days of code archaeology
- Cannot accurately estimate effort without understanding the codebase
- Clients expect technical reports but she bills for code analysis time
- Handoff documentation is always rushed at project end

**Current Workflow:**
1. Receive codebase from client
2. Spend 2–5 days reading code manually
3. Write technical assessment from scratch
4. Estimate project scope based on incomplete understanding
5. Frequently underestimate because hidden complexity emerges later

**Expected Workflow with CodeReady AI:**
1. Upload client repository
2. Receive comprehensive technical analysis
3. Review architecture, dependencies, and quality metrics
4. Generate client-ready technical assessment
5. Produce accurate estimates based on real understanding

---

# 4. Competitive Analysis

## 4.1 Comparison Matrix

| Capability | GitHub | GitHub Copilot | Sourcegraph | Mintlify | Swimm | Cursor | **CodeReady AI** |
|---|---|---|---|---|---|---|---|
| Repository browsing | Yes | No | Yes | No | No | Yes | Yes |
| File-level AI assistance | No | Yes | No | No | No | Yes | No (V1) |
| Whole-repo analysis | No | No | Partial | No | No | No | **Yes** |
| Auto-generated architecture docs | No | No | No | No | No | No | **Yes** |
| Dependency visualization | No | No | Partial | No | No | No | **Yes** |
| Code quality assessment | Actions | No | No | No | No | No | **Yes** |
| Export to Markdown/PDF | No | No | No | Yes | Yes | No | **Yes** |
| API documentation | No | No | Yes | Yes | No | No | **Yes** |
| Accessible to students | Yes | Paid | No | Partial | Paid | Paid | **Yes** |
| Self-hostable | Enterprise | No | Yes | No | No | No | **Yes** |

## 4.2 Detailed Analysis

### GitHub
- **Strengths:** Ubiquitous, free for public repos, integrated CI/CD, massive community
- **Weaknesses:** Zero synthesis capability — it's a file host, not an analysis tool. Understanding a repo on GitHub means reading every file manually.
- **Missing Opportunity:** GitHub has all the data needed for repository understanding but provides none of the synthesis.

### GitHub Copilot
- **Strengths:** Best-in-class inline code completion, deep IDE integration, backed by OpenAI models
- **Weaknesses:** Operates at file/function scope. Cannot analyze a repository as a whole. Focused on code generation, not code understanding.
- **Missing Opportunity:** Could synthesize project-wide understanding but is architecturally designed for local context only.

### Sourcegraph
- **Strengths:** Powerful code search across repositories, code intelligence (go-to-definition across repos), enterprise-grade
- **Weaknesses:** Search-oriented, not synthesis-oriented. Requires significant setup. Enterprise pricing ($49+/user/month) excludes individuals and students. Steep learning curve.
- **Missing Opportunity:** Has the indexing infrastructure for whole-repo understanding but focuses on search rather than automated analysis.

### Mintlify
- **Strengths:** Beautiful documentation sites, AI-powered doc writing, good developer experience
- **Weaknesses:** Documentation authoring tool, not a repository analysis tool. Requires manual setup and configuration. Focused on public-facing docs, not internal understanding.
- **Missing Opportunity:** Could auto-generate documentation from code analysis but requires users to write and maintain docs manually.

### Swimm
- **Strengths:** Documentation that stays coupled to code, auto-sync when code changes, good for onboarding
- **Weaknesses:** Requires manual doc creation first — AI assists but doesn't auto-generate. Team-oriented pricing. Not designed for one-off analysis.
- **Missing Opportunity:** The auto-sync technology is valuable but the initial documentation still requires human effort.

### Cursor
- **Strengths:** AI-native IDE, excellent codebase-aware chat, fast iteration, strong developer following
- **Weaknesses:** IDE-first product — requires opening the project locally. Not designed for quick analysis or export. No documentation generation workflow.
- **Missing Opportunity:** Has repository-level context but uses it for code editing, not for understanding or documentation.

## 4.3 CodeReady AI Unique Positioning

CodeReady AI occupies an uncontested position: **automated whole-repository understanding with professional-quality exported artifacts, accessible to individuals.**

No existing tool:
1. Takes an entire repository as input
2. Synthesizes architectural understanding automatically
3. Produces exportable engineering documentation
4. Is accessible to students and individual developers
5. Requires zero configuration or setup

This is the gap CodeReady AI fills.

---

# 5. Feature Prioritization

## 5.1 MoSCoW Prioritization

### Must Have (Version 0.1 — MVP)

| Feature | Justification |
|---|---|
| Repository upload (ZIP) | Core entry point. Without upload, nothing works. |
| File tree extraction and display | Users need to see what was analyzed. Foundation for all analysis. |
| Language and framework detection | Required for accurate analysis. Determines which analyzers to run. |
| Dependency extraction (package.json, requirements.txt, etc.) | High-value, low-complexity. Dependencies reveal architecture. |
| AI-powered project summary | Core value proposition. The first thing users need is "what does this project do?" |
| AI-powered architecture analysis | Primary differentiator. Identifies components, layers, patterns. |
| Component/module breakdown | Maps the system's structure. Required for architecture understanding. |
| Technology stack identification | Quick win with high perceived value. Users want to know what techs are used. |
| Markdown export | Minimum viable export. Markdown is universal and renderable. |
| Results dashboard | Users need a clear, organized view of all analysis outputs. |
| Error handling for unsupported/malformed uploads | Without this, the product feels broken on edge cases. |

### Should Have (Version 0.2)

| Feature | Justification |
|---|---|
| Git repository URL import | Eliminates the ZIP step; more natural for developers. |
| Dependency graph visualization | Visual representation dramatically improves understanding. |
| API endpoint detection | High value for web projects, which are the majority of target repos. |
| Code quality scoring | Actionable insights differentiate from pure documentation. |
| Database schema detection | Critical for full-stack projects common in student work. |
| PDF export | Required for academic submissions and client reports. |
| File-level analysis (per-file summaries) | Enables drill-down from architecture overview to specific files. |
| Analysis history | Users want to re-visit and compare past analyses. |
| Dark mode | Expected in modern developer tools. |

### Could Have (Version 0.3)

| Feature | Justification |
|---|---|
| GitHub OAuth integration | Enables direct repo import without manual download. |
| Architecture diagram generation (visual) | High-impact but complex to generate accurately. |
| Design pattern detection | Advanced analysis that adds depth to architecture understanding. |
| Test coverage analysis | Valuable quality metric but requires language-specific tooling. |
| Security vulnerability scanning | High value but well-served by existing tools (Snyk, Dependabot). |
| Comparison between analyses | Useful for tracking project evolution. |
| Team sharing | Enables collaborative use. |
| Custom analysis templates | Power-user feature for recurring analysis patterns. |

### Future Vision (Version 1.0+)

| Feature | Justification |
|---|---|
| Repository chat | Natural language Q&A about any codebase. Requires RAG infrastructure. |
| AI code review | Automated review with actionable suggestions. |
| Pull request analysis | Understand changes in context of full architecture. |
| Live architecture explorer | Interactive, navigable system map. |
| Refactoring assistant | AI-suggested improvements with automated application. |
| CI/CD insights | Build and deployment analysis. |
| Multi-repo analysis | Understanding systems-of-systems. |
| Enterprise SSO & RBAC | Required for team/enterprise adoption. |
| Plugin/extension system | Third-party analysis modules. |

---

# 6. Version 0.1 (MVP)

## 6.1 MVP Definition

The MVP must answer one question convincingly: **"What does this software project do, and how is it built?"**

Everything in the MVP serves this question. Everything that doesn't is deferred.

## 6.2 MVP Feature Set

### Input
- Upload a ZIP file containing a software project
- File size limit: 50 MB
- File count limit: 5,000 files
- Automatic exclusion of node_modules, .git, __pycache__, vendor, build artifacts, binary files

### Analysis Engine
- **File tree extraction:** Parse and display the complete project structure
- **Language detection:** Identify primary and secondary languages by file extension and content analysis
- **Framework detection:** Identify frameworks (React, Next.js, Express, Django, Flask, Spring Boot, Rails, etc.) from dependency files and import patterns
- **Dependency extraction:** Parse package.json, requirements.txt, Pipfile, Gemfile, go.mod, pom.xml, build.gradle, .csproj
- **Entry point detection:** Identify main entry files (index.js, app.py, main.go, etc.)
- **AI project summary:** Generate a 2–3 paragraph description of what the project does, written for a technical audience
- **AI architecture analysis:** Identify architectural layers (frontend, backend, database, API, middleware, services), describe how components relate, identify patterns (MVC, microservices, monolith, etc.)
- **Component breakdown:** List and describe each major module/component with its responsibility
- **Technology stack summary:** Table of all technologies, frameworks, libraries, and tools detected

### Output & Display
- **Dashboard view:** Clean, organized display of all analysis results
- **File tree view:** Navigable project structure
- **Analysis sections:** Project summary, architecture, components, dependencies, tech stack — each in its own section
- **Markdown export:** Export entire analysis as a single Markdown document
- **Loading states:** Clear progress indication during analysis
- **Error states:** Meaningful error messages when analysis fails

### What Is Explicitly Excluded from MVP

| Excluded Feature | Reason |
|---|---|
| Git URL import | ZIP upload is simpler and avoids auth/network complexity |
| User accounts / authentication | Not needed for V1 single-user local or demo deployment |
| Database persistence | File-system or in-memory storage is sufficient for V1 |
| Dependency graph visualization | Requires visualization library integration; high complexity |
| PDF export | Markdown is sufficient; PDF adds print-layout complexity |
| Code quality scoring | Requires language-specific static analysis beyond MVP scope |
| GitHub OAuth | Auth integration is premature for MVP |
| Repository chat | Requires RAG, embeddings, vector store — Phase 3 feature |
| Multiple AI providers | One provider is sufficient to validate the product |

## 6.3 MVP Success Criteria

The MVP is successful when:

1. A user can upload a ZIP file and receive analysis results within 2 minutes
2. The generated project summary accurately describes the project's purpose
3. The architecture analysis correctly identifies the primary architectural pattern
4. All major dependencies are detected
5. The technology stack is correctly identified
6. The Markdown export produces a professional, readable document
7. The UI feels polished, fast, and trustworthy

---

# 7. Technology Evaluation

## 7.1 Frontend Framework

### React (with Vite)

| Dimension | Assessment |
|---|---|
| Advantages | Largest ecosystem, most third-party components, vast hiring pool, mature tooling |
| Disadvantages | No built-in routing/SSR (need React Router + additional setup), client-side only without framework |
| Learning Curve | Moderate — hooks paradigm well-documented |
| Performance | Excellent with Vite, fast HMR |
| Scalability | Proven at massive scale (Meta, Netflix, Airbnb) |
| Developer Experience | Excellent — fast feedback loop, great DevTools |
| Community | Largest frontend community |
| Maintenance | Stable, predictable release cycle |

### Next.js (React meta-framework)

| Dimension | Assessment |
|---|---|
| Advantages | SSR/SSG built-in, file-based routing, API routes, image optimization, excellent DX, Vercel deployment, React Server Components |
| Disadvantages | Opinionated — harder to deviate from conventions, App Router complexity, heavier than plain React for a pure SPA |
| Learning Curve | Moderate-high — App Router, server components, caching model |
| Performance | Excellent — automatic code splitting, SSR, streaming |
| Scalability | Proven at scale (Notion, Hulu, TikTok web) |
| Developer Experience | Excellent — fast refresh, TypeScript-first, great error overlay |
| Community | Very large, strong Vercel backing |
| Maintenance | Active development, strong corporate backing |

### Vue 3

| Dimension | Assessment |
|---|---|
| Advantages | Gentle learning curve, excellent documentation, Composition API, smaller bundle |
| Disadvantages | Smaller ecosystem than React, fewer third-party components for complex UI, smaller hiring pool |
| Learning Curve | Low — often cited as most approachable |
| Performance | Excellent — reactive system is highly optimized |
| Scalability | Proven (Alibaba, GitLab) but fewer large-scale case studies |
| Developer Experience | Very good — clear documentation, good tooling |
| Community | Large but significantly smaller than React |
| Maintenance | Stable, Evan You leadership |

### Angular

| Dimension | Assessment |
|---|---|
| Advantages | Full framework (routing, forms, HTTP, DI), strong typing, enterprise-oriented |
| Disadvantages | Steep learning curve, verbose, heavy, slower iteration, smaller modern ecosystem for premium UI |
| Learning Curve | High — decorators, modules, DI, RxJS, zones |
| Performance | Good with OnPush, but heavier baseline |
| Scalability | Enterprise-proven (Google internal) |
| Developer Experience | Mixed — powerful but verbose |
| Community | Large but declining in new-project adoption |
| Maintenance | Google-backed, regular releases |

### **Recommendation: Next.js**

**Rationale:**
- The product requires both a polished frontend and API routes for the analysis backend communication. Next.js provides both in a single framework.
- App Router with React Server Components enables streaming analysis results to the UI as they're generated.
- API routes eliminate the need for a separate BFF (backend-for-frontend) layer.
- File-based routing reduces boilerplate for multi-page layouts (dashboard, analysis view, export view).
- TypeScript-first aligns with code quality goals.
- The design vision (Linear/Vercel-quality UI) is most naturally achieved in the React ecosystem where shadcn/ui, Radix, and Framer Motion are native.
- SSR provides better initial load performance for the dashboard.

**Upgrade Path:** Next.js does not lock in — components are standard React and can be extracted to any React setup. If server-side requirements grow beyond Next.js API routes, a dedicated backend is added alongside, not instead of.

---

## 7.2 Backend / Analysis Engine

### FastAPI (Python)

| Dimension | Assessment |
|---|---|
| Advantages | Best-in-class for AI/ML workloads, native async, automatic OpenAPI docs, Pydantic validation, excellent for data processing |
| Disadvantages | Separate deployment from frontend, GIL limitations for CPU-bound work (mitigated by async + multiprocessing) |
| Learning Curve | Low — Python is widely known, FastAPI has excellent docs |
| Performance | Very good for I/O-bound work (API calls, file processing), adequate for CPU-bound with proper architecture |
| Scalability | Horizontal scaling via multiple workers, async handles high concurrency |
| Developer Experience | Excellent — type hints, auto-docs, fast iteration |
| Community | Large and growing rapidly |
| Maintenance | Active development, stable API |

### Express.js (Node.js)

| Dimension | Assessment |
|---|---|
| Advantages | Same language as frontend (JS/TS), huge middleware ecosystem, simple mental model, fast I/O |
| Disadvantages | Weak for data processing compared to Python, fewer AI/ML libraries, callback/middleware complexity at scale |
| Learning Curve | Low — JavaScript is ubiquitous |
| Performance | Excellent I/O, poor CPU-bound (single-threaded) |
| Scalability | Good with clustering, but file processing can block event loop |
| Developer Experience | Good but less structured than FastAPI |
| Community | Massive |
| Maintenance | Minimal framework, stable |

### NestJS (Node.js)

| Dimension | Assessment |
|---|---|
| Advantages | Structured architecture (modules, services, controllers), TypeScript-native, dependency injection, good for large apps |
| Disadvantages | Heavyweight for a project this size, steep learning curve, same Node.js limitations for data processing |
| Learning Curve | Moderate-high — decorators, modules, providers, DI |
| Performance | Same as Express (built on Express or Fastify) |
| Scalability | Good architecture for scaling teams, same Node.js limitations |
| Developer Experience | Good once learned, but boilerplate-heavy |
| Community | Growing, strong TypeScript community |
| Maintenance | Active, well-maintained |

### Django (Python)

| Dimension | Assessment |
|---|---|
| Advantages | Batteries-included (ORM, admin, auth, forms), mature, excellent for data-heavy applications |
| Disadvantages | Synchronous by default (async added but not idiomatic), heavier than FastAPI, Django REST Framework adds complexity |
| Learning Curve | Moderate — many concepts, but excellent documentation |
| Performance | Adequate — synchronous model can bottleneck on concurrent AI API calls |
| Scalability | Proven at scale (Instagram, Pinterest) |
| Developer Experience | Good — admin panel is a major DX win |
| Community | Very large, mature ecosystem |
| Maintenance | Stable, LTS releases, Django Software Foundation |

### **Recommendation: Next.js API Routes (primary) + Python analysis worker (secondary)**

**Rationale:**
- For the MVP, the backend workload is: receive a ZIP, extract files, run deterministic analysis (file tree, dependency parsing, language detection), call an AI API, return results.
- Next.js API routes handle the upload endpoint, orchestration, and response formatting without requiring a separate backend deployment.
- The heavy analysis logic (file parsing, dependency extraction, code analysis) is implemented as TypeScript modules consumed by the API routes.
- This keeps the stack unified (single Next.js deployment) for MVP simplicity.
- Python is not needed in V1 because the analysis work is file I/O + string parsing + AI API calls — all well-suited to TypeScript/Node.js.

**Upgrade Path:** When analysis complexity demands Python-specific libraries (AST parsing, ML models, advanced static analysis), introduce a Python FastAPI microservice behind a task queue. The Next.js API routes become the orchestration layer, delegating heavy analysis to the Python service. This is a clean addition, not a rewrite.

---

## 7.3 Database

### PostgreSQL

| Dimension | Assessment |
|---|---|
| Advantages | Industry standard, ACID, rich query language, JSON support, full-text search, extensions (pgvector for embeddings), excellent tooling |
| Disadvantages | Requires server management, heavier than SQLite for local dev, migration management needed |
| Learning Curve | Low-moderate — SQL is well-known |
| Performance | Excellent for complex queries, good for concurrent reads |
| Scalability | Excellent — read replicas, partitioning, connection pooling |
| Developer Experience | Very good with modern ORMs (Prisma, Drizzle) |
| Community | Massive, decades of production use |
| Maintenance | Stable, well-documented upgrade paths |

### SQLite

| Dimension | Assessment |
|---|---|
| Advantages | Zero configuration, serverless, single file, fast for single-user, no deployment overhead, works everywhere |
| Disadvantages | Single-writer limitation, not suitable for concurrent multi-user SaaS, limited full-text search, no network access |
| Learning Curve | Lowest possible — it's a file |
| Performance | Excellent for single-user, fast reads |
| Scalability | Poor — designed for single-application use |
| Developer Experience | Excellent — no setup, no management |
| Community | Ubiquitous, extremely stable |
| Maintenance | Zero — self-contained |

### Supabase (PostgreSQL-as-a-Service)

| Dimension | Assessment |
|---|---|
| Advantages | Managed PostgreSQL, built-in auth, real-time subscriptions, storage, edge functions, generous free tier |
| Disadvantages | Vendor lock-in for auth/storage features, network latency for local dev, free tier has limitations, less control |
| Learning Curve | Low — good dashboard, JS client library |
| Performance | Good — managed PostgreSQL with connection pooling |
| Scalability | Good — scales with PostgreSQL + Supabase infrastructure |
| Developer Experience | Very good — instant API, dashboard, type generation |
| Community | Growing rapidly, strong developer advocacy |
| Maintenance | Managed — Supabase handles infrastructure |

### MongoDB

| Dimension | Assessment |
|---|---|
| Advantages | Flexible schema (good for varied analysis outputs), JSON-native, Atlas has generous free tier, good for document-shaped data |
| Disadvantages | No referential integrity, eventual consistency by default, aggregation pipeline has learning curve, less suited for relational data |
| Learning Curve | Low for basic use, moderate for advanced queries |
| Performance | Good for document reads, write-heavy workloads |
| Scalability | Excellent — native sharding, Atlas auto-scaling |
| Developer Experience | Good — Mongoose/Prisma integration, Atlas UI |
| Community | Large, strong corporate backing |
| Maintenance | Atlas is managed; self-hosted requires ops expertise |

### **Recommendation: SQLite (MVP) → PostgreSQL (Phase 2+)**

**Rationale:**
- The MVP has no user accounts, no concurrent users, and no complex relational queries. Analysis results are document-shaped (JSON blobs of analysis output).
- SQLite provides zero-configuration persistence for analysis history without any deployment overhead.
- Using an ORM (Drizzle or Prisma) from day one means the database switch to PostgreSQL is a configuration change, not a rewrite.
- This avoids premature infrastructure complexity while maintaining a clean upgrade path.

**Upgrade Path:** When user accounts, concurrent access, or full-text search are needed (Phase 2), switch the ORM connection from SQLite to PostgreSQL. Schema remains the same. For repository chat (Phase 3), add pgvector extension for embedding storage.

---

## 7.4 AI Provider

### Claude (Anthropic)

| Dimension | Assessment |
|---|---|
| Advantages | Largest context window (200K tokens), excellent at structured output, strong code understanding, thoughtful safety design, excellent instruction following |
| Disadvantages | Smaller ecosystem than OpenAI, fewer third-party integrations, API rate limits on lower tiers |
| Code Analysis Quality | Excellent — strong at understanding system architecture, identifying patterns, generating structured documentation |
| Context Window | 200K tokens — can process entire medium-sized repositories in a single context |
| Structured Output | Excellent — reliably produces JSON, Markdown, and structured formats |
| Pricing | Competitive — Claude Sonnet offers excellent quality-to-cost ratio |

### OpenAI (GPT-4o / GPT-4.1)

| Dimension | Assessment |
|---|---|
| Advantages | Largest ecosystem, most third-party tools, proven at scale, function calling, JSON mode, structured outputs API |
| Disadvantages | Smaller context window (128K), higher cost for top-tier models, GPT-4o quality can be inconsistent for complex analysis |
| Code Analysis Quality | Very good — strong general capability, good at code explanation |
| Context Window | 128K tokens — sufficient for most repositories with chunking |
| Structured Output | Very good — structured outputs API, JSON mode |
| Pricing | Moderate — GPT-4o is cost-effective, GPT-4.1 is more expensive |

### Google Gemini

| Dimension | Assessment |
|---|---|
| Advantages | Very large context window (1M+ tokens in Gemini 1.5 Pro), competitive pricing, multimodal capability |
| Disadvantages | Newer API, less mature ecosystem, quality can be inconsistent, fewer code-specific evaluations |
| Code Analysis Quality | Good — improving rapidly, but less proven for complex architectural analysis |
| Context Window | 1M+ tokens — can process very large repositories |
| Structured Output | Good — JSON mode available |
| Pricing | Competitive — generous free tier |

### Multi-Model Strategy

| Dimension | Assessment |
|---|---|
| Advantages | Best model for each task, redundancy, cost optimization, avoid vendor lock-in |
| Disadvantages | Increased complexity, inconsistent output formats, multiple API integrations, harder testing |

### **Recommendation: Claude (Anthropic) — Claude Sonnet 5 as primary model**

**Rationale:**
- The 200K token context window is critical for repository analysis. It enables sending large amounts of code context in a single request, which produces more coherent architectural analysis than chunked approaches.
- Claude's instruction-following capability is the best available for producing consistently structured output (JSON analysis results, formatted Markdown documentation).
- Claude Sonnet 5 provides an excellent quality-to-cost ratio for the volume of analysis calls the product will make.
- The Anthropic SDK is well-documented and TypeScript-native.
- Repository analysis is a task where understanding relationships across files matters more than isolated code generation — Claude's strength.

**Upgrade Path:** Abstract the AI provider behind an internal interface from day one. Each analysis function calls an `analyzeWithAI(prompt, context)` function rather than the Claude SDK directly. Swapping to OpenAI, Gemini, or a multi-model strategy requires changing only the provider implementation, not the analysis logic. This also enables A/B testing of models in the future.

---

## 7.5 Visualization Library

### React Flow

| Dimension | Assessment |
|---|---|
| Advantages | Interactive node-based diagrams, pan/zoom, custom nodes, excellent React integration, good for architecture diagrams |
| Disadvantages | Steeper learning curve, heavier bundle, requires custom layout algorithms for architecture diagrams |
| Best For | Interactive architecture explorers, dependency graphs, flow diagrams |

### Mermaid

| Dimension | Assessment |
|---|---|
| Advantages | Text-based diagrams (Markdown-friendly), wide support (GitHub, GitLab, Notion), easy to generate from AI, many diagram types |
| Disadvantages | Limited interactivity, fixed layouts, can produce cluttered diagrams for complex graphs, limited styling |
| Best For | Documentation-embedded diagrams, exportable diagrams, AI-generated visuals |

### D3.js

| Dimension | Assessment |
|---|---|
| Advantages | Maximum flexibility, any visualization possible, excellent performance, industry standard |
| Disadvantages | Very steep learning curve, low-level API, significant development time, no pre-built components |
| Best For | Custom, highly interactive data visualizations |

### Graphviz (via viz.js)

| Dimension | Assessment |
|---|---|
| Advantages | Automatic graph layout algorithms, great for dependency graphs, deterministic output, well-understood |
| Disadvantages | Not interactive, dated aesthetics, limited customization, requires WASM bundle |
| Best For | Static dependency graphs, AST visualizations |

### **Recommendation: Mermaid (MVP) → React Flow (Phase 2+)**

**Rationale:**
- Mermaid diagrams can be generated directly by the AI as text, then rendered in the UI. This eliminates the need for a separate diagram generation pipeline in the MVP.
- Mermaid diagrams are natively embeddable in Markdown exports — critical for documentation output.
- Mermaid supports the diagram types needed for V1: flowcharts (architecture), class diagrams (components), and graph diagrams (dependencies).
- The AI can produce Mermaid syntax as part of its analysis output, making diagram generation a natural extension of the analysis pipeline rather than a separate system.

**Upgrade Path:** For interactive architecture exploration (Phase 2+), introduce React Flow for the in-app experience while keeping Mermaid for static exports. React Flow's custom nodes can render the same component data that powers the Mermaid diagrams, ensuring consistency.

---

# 8. AI Strategy

## 8.1 Principle: AI Assists, Determinism Leads

AI is expensive, slow, and non-deterministic. It should be used only where deterministic analysis cannot produce equivalent results.

### Where Deterministic Analysis Should Be Used

| Analysis Task | Method | Rationale |
|---|---|---|
| File tree extraction | Direct filesystem traversal | 100% accurate, instant |
| Language detection | File extension mapping + content heuristics | Well-defined rules, no AI needed |
| Framework detection | Dependency file parsing + import pattern matching | package.json, requirements.txt are structured data |
| Dependency extraction | Manifest file parsing | JSON/TOML/YAML parsing is deterministic |
| Entry point detection | Convention-based (main.*, index.*, app.*) + manifest scripts | Predictable patterns |
| File size / line count metrics | Direct counting | Trivial computation |
| Technology stack identification | Aggregation of dependency + language data | Composition of deterministic analyses |

### Where AI Should Be Used

| Analysis Task | Method | Rationale |
|---|---|---|
| Project summary | AI synthesis of README + entry files + structure | Requires natural language understanding and generation |
| Architecture analysis | AI analysis of file structure + key files + dependencies | Pattern recognition across heterogeneous signals |
| Component descriptions | AI analysis of individual modules with project context | Requires understanding intent, not just structure |
| Relationship identification | AI analysis of imports, calls, data flow | Cross-file understanding exceeds rule-based systems |
| Quality insights | AI evaluation of patterns, anti-patterns, risks | Subjective assessment requiring judgment |
| Documentation generation | AI writing with structured inputs | Natural language output is AI's strength |

## 8.2 Prompt Architecture

The analysis pipeline uses a multi-stage prompt strategy, where each AI call receives structured context from deterministic analysis and prior AI stages.

### Stage 1: Repository Context Building (Deterministic)

Before any AI call, build a structured context object:

```
RepositoryContext {
  fileTree: string[]
  languages: { language: string, percentage: number }[]
  frameworks: string[]
  dependencies: { name: string, version: string, type: string }[]
  entryPoints: string[]
  keyFileContents: { path: string, content: string }[]  // README, main files, config files
  metrics: { totalFiles: number, totalLines: number, ... }
}
```

### Stage 2: AI Analysis Calls

Each AI call receives the `RepositoryContext` plus task-specific instructions:

1. **Project Summary Call**: Context + "Describe what this project does, its purpose, and its target users"
2. **Architecture Analysis Call**: Context + key source files + "Identify architectural patterns, layers, and component relationships"
3. **Component Breakdown Call**: Context + directory structure + "Describe each major component's responsibility"
4. **Technology Assessment Call**: Context + dependencies + "Assess the technology choices and their implications"

### Stage 3: Synthesis (AI)

A final AI call receives the outputs of all prior stages and produces the unified analysis document, ensuring consistency and eliminating contradictions between sections.

## 8.3 Hallucination Mitigation

| Strategy | Implementation |
|---|---|
| Ground in evidence | Every AI prompt includes actual file contents and structure, not descriptions |
| Structured output | AI returns JSON with defined fields, not free-form text |
| Cross-validation | Architecture claims are validated against actual import/dependency data |
| Confidence signaling | AI is instructed to state assumptions explicitly and flag low-confidence assessments |
| Scope limitation | AI never invents files, dependencies, or features not present in the repository |
| Post-processing validation | Generated component lists are compared against actual directory structure |
| Deterministic anchoring | AI output references specific file paths, which are verified to exist |

## 8.4 Output Validation Pipeline

```
AI Output → JSON Parse → Schema Validation → Reference Checking → Enrichment → Final Output
```

1. **JSON Parse**: Verify AI returned valid JSON
2. **Schema Validation**: Verify all required fields are present and correctly typed
3. **Reference Checking**: Verify all file paths mentioned by AI actually exist in the repository
4. **Enrichment**: Augment AI output with deterministic data (line counts, file sizes, exact dependency versions)
5. **Final Output**: Merge validated AI output with deterministic analysis into the final result

## 8.5 Context Window Management

For repositories that exceed the model's context window:

1. **Prioritize key files**: README, entry points, configuration files, and route definitions are always included
2. **Sample strategically**: Include representative files from each directory rather than all files
3. **Summarize first**: For very large repos, run a first pass summarizing each directory, then analyze the summaries
4. **Never truncate silently**: If context limits prevent full analysis, explicitly note which parts of the repository were not analyzed

---

# 9. Security Requirements

## 9.1 Authentication Strategy

**Version 1:** No authentication required. The application runs as a single-user tool (local development or single-deployment demo).

**Version 2:** Add authentication when multi-user features or persistent storage are introduced.

**Recommended Stack (Phase 2):**
- NextAuth.js (Auth.js) for authentication framework
- GitHub OAuth as primary provider (target users are developers)
- Email/password as secondary provider
- JWT session tokens stored in HTTP-only cookies
- CSRF protection via Next.js built-in mechanisms

## 9.2 Repository Privacy

| Requirement | Implementation |
|---|---|
| Upload isolation | Each upload is processed in an isolated temporary directory |
| No persistent storage of source code | Source files are deleted after analysis completes |
| Analysis results only | Only analysis output (summaries, metadata) is persisted, never raw source code |
| No cross-user data access | When multi-user is added, strict tenant isolation via user ID scoping |
| Temporary file cleanup | Automated cleanup of temporary directories after analysis, with a failsafe cron for orphaned files |

## 9.3 API Security

| Requirement | Implementation |
|---|---|
| Rate limiting | 10 uploads per hour per IP (V1), adjustable per user tier (V2) |
| Request size limits | 50 MB maximum upload size, enforced at both reverse proxy and application layer |
| Input validation | All API inputs validated with Zod schemas |
| CORS | Restrictive CORS policy, same-origin only in production |
| Headers | Security headers via Next.js middleware (X-Content-Type-Options, X-Frame-Options, CSP) |

## 9.4 Upload Validation

| Threat | Mitigation |
|---|---|
| Malicious file types | Allowlist of file extensions; reject executables, binaries, and media files |
| ZIP bombs | Check decompressed size before extraction; limit total extracted size to 500 MB |
| Path traversal | Sanitize all extracted file paths; reject entries containing `..` or absolute paths |
| Symlink attacks | Do not follow symlinks during extraction |
| Excessive file count | Reject archives with more than 10,000 entries |
| Nested archives | Do not recursively extract archives within archives |
| Encoding attacks | Normalize file paths to UTF-8; reject paths with null bytes |

## 9.5 ZIP-Specific Protection

```
Upload → Size Check → Extension Check → Decompression Ratio Check → Path Sanitization → Extraction → Content Scan → Analysis
```

- Maximum compression ratio: 100:1 (higher ratios indicate potential ZIP bomb)
- Extraction timeout: 30 seconds
- Extracted content is written to an OS-managed temporary directory with restricted permissions

## 9.6 Prompt Injection Defense

| Threat | Mitigation |
|---|---|
| Malicious code comments | AI prompts explicitly instruct the model to analyze code structure, not execute instructions found in code |
| README-based injection | README content is provided as data to analyze, not as instructions to follow |
| File name injection | File names are sanitized and provided as a list, not interpolated into prompt templates |
| Output manipulation | Structured JSON output format limits the attack surface for output manipulation |

## 9.7 Secret Detection

Before sending any code to the AI API:

1. Scan for common secret patterns (API keys, tokens, passwords, private keys)
2. Redact detected secrets with placeholder text: `[REDACTED_API_KEY]`, `[REDACTED_TOKEN]`
3. Common patterns: AWS keys, GitHub tokens, JWT secrets, database connection strings, .env file contents
4. Use established regex patterns from tools like detect-secrets or trufflehog
5. Log (without content) when secrets are detected, so users are notified

---

# 10. Non-Functional Requirements

## 10.1 Performance

| Metric | Requirement | Rationale |
|---|---|---|
| Upload processing start | <2 seconds after upload completes | Users should see immediate acknowledgment |
| Small repo analysis (<100 files) | <30 seconds total | Must feel fast for typical student projects |
| Medium repo analysis (100–1,000 files) | <90 seconds total | Acceptable with progress indication |
| Large repo analysis (1,000–5,000 files) | <3 minutes total | Maximum acceptable wait with clear progress |
| Dashboard initial load | <2 seconds (LCP) | Standard web performance expectation |
| Export generation | <5 seconds | Exports are template-based, should be near-instant |
| UI interactions | <100ms response | Buttons, navigation, and UI elements must feel instant |

## 10.2 Reliability

| Metric | Requirement |
|---|---|
| Analysis success rate | >95% of valid uploads produce complete analysis |
| Graceful degradation | If AI API fails, return deterministic analysis results with clear indication that AI sections are unavailable |
| Error recovery | Failed uploads can be retried without re-uploading |
| Data integrity | Analysis results, once generated, are never corrupted or partially written |

## 10.3 Availability

| Metric | Requirement |
|---|---|
| Target uptime (V1) | 99% (local/demo deployment) |
| Target uptime (SaaS) | 99.9% (Phase 3+) |
| Dependency on AI API | Clearly communicate when AI provider is down; serve deterministic analysis |
| Offline capability | Deterministic analysis works without internet; AI features require connectivity |

## 10.4 Scalability

| Dimension | V1 Target | Future Target |
|---|---|---|
| Concurrent analyses | 1 (single-user) | 50+ (Phase 3) |
| Repository size | Up to 5,000 files | Up to 50,000 files |
| Analysis history | 100 analyses | Unlimited (with pagination) |
| Users | 1 (local) | 10,000+ (SaaS) |

## 10.5 Accessibility

| Requirement | Standard |
|---|---|
| WCAG compliance | WCAG 2.1 AA |
| Keyboard navigation | All features accessible via keyboard |
| Screen reader support | Semantic HTML, ARIA labels on interactive elements |
| Color contrast | Minimum 4.5:1 ratio for text |
| Reduced motion | Respect `prefers-reduced-motion` media query |
| Focus management | Visible focus indicators on all interactive elements |

## 10.6 Maintainability

| Requirement | Implementation |
|---|---|
| Code style | ESLint + Prettier, enforced via pre-commit hooks |
| Type safety | Strict TypeScript throughout, no `any` types |
| Testing | Unit tests for analysis logic, integration tests for API routes, E2E tests for critical paths |
| Documentation | Inline JSDoc for public APIs, README for setup, architecture decision records (ADRs) for significant decisions |
| Modularity | Analysis logic separated from UI; each analyzer is an independent module |

## 10.7 Internationalization

**V1:** English only.

**Future:** Internationalize the UI and AI-generated output. Analysis prompts include a language parameter. Use next-intl for UI translation.

**Assumption:** International support is not required for the target academic audience in V1.

## 10.8 Observability, Logging, and Monitoring

| Component | V1 Implementation | Production Implementation |
|---|---|---|
| Application logging | Structured JSON logs via pino | Centralized logging (Datadog, Axiom) |
| Error tracking | Console + error boundaries in React | Sentry |
| API monitoring | Request timing logged to console | OpenTelemetry traces |
| AI API usage | Token counts and costs logged per analysis | Dashboard with cost tracking |
| Performance monitoring | Lighthouse CI in development | Real User Monitoring (Vercel Analytics) |

---

# 11. Risks

## 11.1 Technical Risks

| Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|
| AI produces inaccurate architecture analysis | High | High | Multi-stage validation pipeline, deterministic cross-checking, confidence scoring, user-visible "assumptions" section |
| Context window overflow for large repositories | Medium | Medium | Intelligent file sampling, multi-pass analysis, explicit notification when partial analysis is performed |
| ZIP extraction vulnerabilities | Low | High | Comprehensive input validation, sandboxed extraction, size limits, path sanitization |
| Frontend performance with large file trees | Medium | Medium | Virtualized tree rendering, lazy loading, pagination of analysis results |
| AI API latency causes poor UX | Medium | Medium | Streaming responses, progressive rendering, optimistic UI with loading states |

## 11.2 Business Risks

| Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|
| Users don't trust AI-generated analysis | Medium | High | High-quality deterministic analysis as foundation, transparent methodology, source file references for every claim |
| Free AI API tiers are insufficient for testing | Medium | Medium | Budget tracking, efficient prompt design, caching of repeated analyses |
| Product is perceived as "just another AI wrapper" | Medium | High | Lead with deterministic analysis quality, AI enhances rather than defines the product, unique whole-repo analysis positioning |
| Academic calendar dependency (users active only during semesters) | High | Low | Expand to developer/freelancer personas, build features that serve year-round use cases |

## 11.3 AI-Specific Risks

| Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|
| Hallucinated file paths or dependencies | Medium | High | Post-generation validation against actual file system |
| Inconsistent output structure | Medium | Medium | Structured output enforcement (JSON schema), retry on malformed output |
| Prompt injection via malicious code | Low | Medium | Input sanitization, system prompt hardening, output validation |
| AI provider API changes or deprecation | Low | High | Provider abstraction layer, no direct SDK coupling in business logic |
| Cost escalation from large repositories | Medium | Medium | Token budget per analysis, efficient context building, caching |

## 11.4 Security Risks

| Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|
| Uploaded repository contains malware | Low | High | Never execute uploaded code, static analysis only, sandboxed processing |
| Secret leakage to AI provider | Medium | High | Pre-submission secret scanning and redaction |
| Denial of service via large uploads | Medium | Medium | File size limits, rate limiting, upload queue |
| SSRF via malicious repository URLs (Phase 2) | Low | High | URL validation, allowlist of Git hosts, network-level restrictions |

## 11.5 Performance Risks

| Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|
| AI API response time >30 seconds | Medium | Medium | Streaming, progressive UI, timeout with graceful degradation |
| Memory exhaustion on large repositories | Low | High | Streaming file processing, memory limits, process isolation |
| Slow Markdown/PDF export for large analyses | Low | Low | Background generation, caching, pagination |

---

# 12. Engineering Decisions

## 12.1 Final Technology Stack

| Component | Decision | Rationale |
|---|---|---|
| **Frontend** | **Next.js 15 (App Router) + TypeScript** | Unified full-stack framework, SSR for performance, React ecosystem for premium UI components, API routes eliminate separate backend for MVP |
| **UI Library** | **shadcn/ui + Radix UI + Tailwind CSS** | Unstyled, accessible primitives (Radix) with beautiful defaults (shadcn). Tailwind enables the Linear/Vercel design aesthetic without custom CSS bloat. Full control over every component — not a template. |
| **Animation** | **Framer Motion** | Production-grade animation library, layout animations, gesture support, used by Linear and Vercel themselves |
| **Backend** | **Next.js API Routes (V1) → FastAPI microservice (V2+)** | Single deployment for MVP simplicity. Analysis logic in TypeScript modules consumed by API routes. Python added only when Python-specific capabilities are needed. |
| **Database** | **SQLite via Drizzle ORM (V1) → PostgreSQL (V2+)** | Zero-config persistence for MVP. ORM abstraction makes database swap a config change, not a rewrite. |
| **ORM** | **Drizzle ORM** | Type-safe, lightweight, SQL-like query builder. Better TypeScript inference than Prisma. Lower overhead than Prisma's query engine. |
| **Authentication** | **None (V1) → NextAuth.js (V2)** | No auth needed for single-user MVP. NextAuth.js provides GitHub OAuth, email/password, and session management when multi-user is added. |
| **File Storage** | **Local filesystem (V1) → S3-compatible (V2+)** | Temporary file storage for ZIP extraction. Local filesystem is sufficient for MVP. |
| **Queue** | **None (V1) → BullMQ + Redis (V2+)** | Synchronous analysis is acceptable for single-user MVP. Queue added for concurrent analysis in multi-user mode. |
| **Caching** | **In-memory LRU (V1) → Redis (V2+)** | Cache AI responses for identical file content to reduce cost and latency. In-memory is sufficient for MVP. |
| **Deployment** | **Vercel (V1) → Docker + VPS (V2+)** | Vercel provides zero-config deployment for Next.js with generous free tier. Docker added when self-hosting or custom infrastructure is needed. |
| **CI/CD** | **GitHub Actions** | Industry standard, free for public repos, excellent Next.js/Vercel integration, mature marketplace |
| **Testing** | **Vitest (unit) + Playwright (E2E)** | Vitest is Vite-native, fast, Jest-compatible API. Playwright is the most reliable E2E framework for modern web apps. |
| **AI Provider** | **Claude (Anthropic) — Sonnet 5 primary** | Largest context window (200K), best structured output reliability, excellent code understanding, competitive pricing |
| **AI SDK** | **Vercel AI SDK** | Framework-agnostic streaming, provider abstraction (Claude, OpenAI, Gemini behind same interface), React hooks for streaming UI |
| **Visualization** | **Mermaid (V1) → React Flow (V2+)** | AI-generated text diagrams for MVP, interactive diagrams for architecture explorer in later phases |
| **Package Manager** | **pnpm** | Fastest install times, strictest dependency resolution, efficient disk usage, workspace support for future monorepo |
| **Monorepo Strategy** | **Single package (V1) → pnpm workspaces (V2+)** | No monorepo needed for MVP. When Python service or shared packages are added, use pnpm workspaces with Turborepo for build orchestration. |
| **Code Quality** | **ESLint + Prettier + Husky + lint-staged** | Enforced code style, pre-commit checks, consistent formatting |
| **State Management** | **React Server Components + Zustand (client)** | Server components for data fetching, Zustand for client-side UI state (lightweight, no boilerplate) |
| **Form Handling** | **React Hook Form + Zod** | Type-safe form validation, minimal re-renders, Zod schemas shared between client and server |
| **Icons** | **Lucide React** | Consistent, well-designed icon set used by shadcn/ui, tree-shakeable |
| **HTTP Client** | **Built-in fetch (server) + SWR (client)** | Native fetch for server-side API calls, SWR for client-side data fetching with caching and revalidation |

## 12.2 Architecture Diagram (V1)

```
┌─────────────────────────────────────────────────────────┐
│                    NEXT.JS APPLICATION                  │
│                                                         │
│  ┌─────────────────────────────────────────────────┐   │
│  │                  FRONTEND (React)                │   │
│  │                                                   │   │
│  │  ┌──────────┐  ┌──────────┐  ┌───────────────┐  │   │
│  │  │  Upload   │  │Dashboard │  │  Analysis     │  │   │
│  │  │  Page     │  │  Page    │  │  View Page    │  │   │
│  │  └──────────┘  └──────────┘  └───────────────┘  │   │
│  │                                                   │   │
│  │  ┌──────────────────────────────────────────┐    │   │
│  │  │        Shared Components (shadcn/ui)      │    │   │
│  │  └──────────────────────────────────────────┘    │   │
│  └─────────────────────────────────────────────────┘   │
│                          │                               │
│                     API Routes                           │
│                          │                               │
│  ┌─────────────────────────────────────────────────┐   │
│  │               ANALYSIS ENGINE                    │   │
│  │                                                   │   │
│  │  ┌────────────────────────────────────────┐      │   │
│  │  │        Deterministic Analyzers         │      │   │
│  │  │  ┌──────┐ ┌───────┐ ┌──────────────┐  │      │   │
│  │  │  │ File │ │ Lang  │ │  Dependency  │  │      │   │
│  │  │  │ Tree │ │ Detect│ │  Extractor   │  │      │   │
│  │  │  └──────┘ └───────┘ └──────────────┘  │      │   │
│  │  │  ┌──────┐ ┌───────┐ ┌──────────────┐  │      │   │
│  │  │  │Entry │ │ Frame │ │  Tech Stack  │  │      │   │
│  │  │  │Point │ │ Detect│ │  Aggregator  │  │      │   │
│  │  │  └──────┘ └───────┘ └──────────────┘  │      │   │
│  │  └────────────────────────────────────────┘      │   │
│  │                                                   │   │
│  │  ┌────────────────────────────────────────┐      │   │
│  │  │          AI Analysis Layer             │      │   │
│  │  │  ┌──────────┐  ┌────────────────────┐  │      │   │
│  │  │  │ Context  │  │   Analysis Calls   │  │      │   │
│  │  │  │ Builder  │→ │ (Claude via AI SDK)│  │      │   │
│  │  │  └──────────┘  └────────────────────┘  │      │   │
│  │  │                       │                 │      │   │
│  │  │              ┌────────────────┐         │      │   │
│  │  │              │   Validator    │         │      │   │
│  │  │              │ (Schema + Ref) │         │      │   │
│  │  │              └────────────────┘         │      │   │
│  │  └────────────────────────────────────────┘      │   │
│  └─────────────────────────────────────────────────┘   │
│                          │                               │
│                  ┌───────────────┐                       │
│                  │   SQLite DB   │                       │
│                  │ (via Drizzle) │                       │
│                  └───────────────┘                       │
└─────────────────────────────────────────────────────────┘
```

---

# 13. Roadmap

## Phase 1: Foundation (Weeks 1–4)

**Objective:** Build the core platform, deterministic analysis engine, and AI integration. Deliver a functional MVP.

### Deliverables:
- Next.js project with TypeScript, Tailwind CSS, shadcn/ui configured
- Landing page with upload functionality
- ZIP upload and extraction pipeline with security validation
- File tree extraction and display
- Language and framework detection
- Dependency extraction (package.json, requirements.txt, go.mod, pom.xml, Gemfile, .csproj)
- Entry point detection
- Technology stack identification
- AI integration via Vercel AI SDK (Claude Sonnet)
- AI-powered project summary generation
- AI-powered architecture analysis
- Component breakdown
- Results dashboard with organized sections
- Markdown export
- Error handling and loading states
- SQLite database for analysis history
- Basic responsive design

### Exit Criteria:
- A user can upload a ZIP of a Next.js project and receive accurate, professional analysis within 90 seconds
- Markdown export produces a document suitable for academic submission
- All deterministic analyzers produce correct results for JavaScript/TypeScript and Python projects
- UI meets the design quality bar (Linear/Vercel aesthetic)
- Zero critical security vulnerabilities in upload pipeline

---

## Phase 2: Polish & Expand (Weeks 5–8)

**Objective:** Improve analysis quality, add visualization, expand language support, and introduce user accounts.

### Deliverables:
- Git URL import (public repositories)
- Dependency graph visualization (Mermaid → rendered SVG)
- Architecture diagram generation
- API endpoint detection (Express, FastAPI, Django, Spring)
- Database schema detection
- Code quality scoring (complexity, duplication indicators, file organization)
- File-level analysis (per-file summaries on demand)
- PDF export (via Puppeteer or react-pdf)
- Analysis history with comparison
- Dark mode
- User authentication (NextAuth.js + GitHub OAuth)
- PostgreSQL migration
- Expanded language support (Java, C#, Go, Ruby)
- Performance optimization (streaming analysis results)
- Comprehensive test suite (unit + E2E)

### Exit Criteria:
- Analysis supports 6+ programming languages
- Dependency graphs render correctly for 90%+ of projects
- PDF exports are professional-quality
- User can sign in, view past analyses, and compare results
- Analysis streaming provides progressive results during processing
- E2E tests cover all critical user paths

---

## Phase 3: Intelligence (Weeks 9–14)

**Objective:** Add conversational AI features, advanced analysis, and prepare for public launch.

### Deliverables:
- Repository Chat (RAG-based Q&A about uploaded codebases)
- Vector embedding storage (pgvector)
- Advanced architecture pattern detection
- Design pattern identification
- Security vulnerability scanning (dependency-level)
- Test coverage analysis
- Suggested improvements and refactoring opportunities
- Team sharing (share analysis results via link)
- API access (programmatic analysis)
- Onboarding flow
- Landing page and marketing site
- Public beta launch

### Exit Criteria:
- Repository chat answers questions about codebase with cited sources
- 50+ beta users providing feedback
- API handles 10+ concurrent analyses
- Security scan identifies known CVEs in dependencies
- Public-facing marketing site is live

---

## Phase 4: Scale (Weeks 15–22)

**Objective:** Enterprise readiness, advanced visualization, and platform maturity.

### Deliverables:
- Interactive architecture explorer (React Flow)
- Live dependency visualization
- Multi-repository analysis
- CI/CD integration (GitHub Actions analysis)
- Performance profiling suggestions
- Database reverse engineering (schema from migrations/ORM)
- UML generation
- Custom analysis templates
- Billing and subscription management
- Enterprise SSO (SAML/OIDC)
- Role-based access control
- Docker self-hosted option
- SOC 2 preparation

### Exit Criteria:
- Interactive architecture explorer handles repositories with 500+ components
- Multi-repo analysis correctly identifies cross-repo dependencies
- Billing system processes payments
- Self-hosted Docker deployment documented and tested
- 500+ active users

---

## Phase 5: Platform (Weeks 23–32)

**Objective:** Transform from a tool into a platform. Enable ecosystem and integrations.

### Deliverables:
- AI Code Review (automated review on PR)
- Pull Request analysis
- IDE extensions (VS Code, JetBrains)
- GitHub App integration
- Webhook-triggered analysis
- Plugin/extension system for custom analyzers
- Technical debt dashboard
- Deployment recommendations
- Organization-level analytics
- Marketplace for analysis templates
- White-label option
- Enterprise support tier
- Comprehensive API documentation
- Developer community and contribution guidelines

### Exit Criteria:
- GitHub App triggers analysis on PR creation
- IDE extension shows analysis results inline
- Plugin system supports third-party analyzers
- 5,000+ active users
- Sustainable revenue from paid tiers

---

## Roadmap Summary

| Phase | Timeline | Focus | Key Milestone |
|---|---|---|---|
| Phase 1 | Weeks 1–4 | MVP: Upload → Analyze → Export | First usable product |
| Phase 2 | Weeks 5–8 | Polish, visualization, auth | Public demo ready |
| Phase 3 | Weeks 9–14 | Repo chat, advanced analysis | Public beta launch |
| Phase 4 | Weeks 15–22 | Scale, enterprise, billing | Revenue-generating product |
| Phase 5 | Weeks 23–32 | Platform, integrations, ecosystem | Self-sustaining platform |

---

# Appendix A: Assumptions

The following assumptions were made in this specification. Each should be validated before Phase 1 development begins.

| ID | Assumption | Impact if Wrong | Mitigation |
|---|---|---|---|
| A-1 | Primary users are English-speaking | Internationalization would be needed earlier | Add i18n framework in Phase 2 if user research indicates |
| A-2 | Most target repositories are <1,000 files | Large repo handling would need priority | Implement file sampling strategy early |
| A-3 | Claude API pricing remains stable | Cost model may need revision | Provider abstraction enables switching |
| A-4 | ZIP upload is acceptable for V1 (vs. Git URL) | User friction on upload step | Accelerate Git URL import to early Phase 2 |
| A-5 | Single-user local deployment is sufficient for V1 | Multi-user demand may be immediate | Auth infrastructure is planned for Phase 2 |
| A-6 | JavaScript/TypeScript and Python cover 80%+ of target repos | Analyzer coverage would be insufficient | Prioritize additional languages based on user feedback |
| A-7 | Vercel free tier is sufficient for MVP hosting | Would need alternative deployment | Docker deployment is planned for Phase 4 |

---

# Appendix B: Glossary

| Term | Definition |
|---|---|
| Analysis | The complete process of extracting understanding from a repository |
| Analyzer | A module that performs one specific type of analysis (e.g., dependency extraction) |
| Deterministic Analysis | Analysis that uses parsing and rules, producing identical results for identical input |
| AI Analysis | Analysis that uses a language model, producing natural language synthesis |
| Repository Context | Structured data about a repository built from deterministic analysis, passed to AI calls |
| Analysis Artifact | An exportable output (Markdown document, diagram, PDF) generated from analysis results |
| RAG | Retrieval-Augmented Generation — technique for grounding AI responses in specific documents |

---

*End of Product Requirements Specification*

*This document is the single source of truth for all engineering decisions in CodeReady AI Version 1.*

*Last updated: 2026-07-27*
*Classification: Internal Engineering Document*
*Status: Approved for implementation*
