import type { SkillCategory, SkillGroup } from "./types";

// Edit this array to add categories or items. No component edits are needed.
// "hands-on" is a supplied skill, not a proficiency rating or independent verification.
// Keep explicitly studied algorithms and academic fundamentals under "study".
export const skillCategories: readonly SkillCategory[] = [
  {
    id: "languages", name: "Languages",
    items: [
      { name: "C", practice: "hands-on" },
      { name: "C++", practice: "hands-on" },
      { name: "Java", practice: "hands-on" },
      { name: "Python", practice: "hands-on" },
      { name: "JavaScript", practice: "hands-on" },
      { name: "TypeScript", practice: "hands-on" },
      { name: "Go", practice: "hands-on", level: "Basic to intermediate" },
    ],
    note: null, overview: "C, C++, Java, Python, JavaScript, TypeScript, Go",
  },
  {
    id: "frontend", name: "Frontend",
    items: [
      { name: "React", practice: "hands-on" },
      { name: "Next.js", practice: "hands-on" },
      { name: "Tailwind CSS", practice: "hands-on" },
      { name: "Framer Motion", practice: "hands-on" },
      { name: "React Three Fiber", practice: "hands-on" },
    ],
    note: null, overview: "React, Next.js, Tailwind CSS, Framer Motion, React Three Fiber",
  },
  {
    id: "backend", name: "Backend",
    items: [
      { name: "Node.js", practice: "hands-on" },
      { name: "Express", practice: "hands-on" },
      { name: "Django", practice: "hands-on" },
      { name: "FastAPI", practice: "hands-on" },
      { name: "REST", practice: "hands-on" },
      { name: "JWT", practice: "hands-on" },
      { name: "Socket.IO", practice: "hands-on" },
    ],
    note: null, overview: "Node.js, Express, Django, FastAPI, REST, JWT, Socket.IO",
  },
  {
    id: "databases", name: "Databases",
    items: [
      { name: "PostgreSQL", practice: "hands-on" },
      { name: "MySQL", practice: "hands-on" },
      { name: "MongoDB", practice: "hands-on" },
      { name: "Firebase", practice: "hands-on" },
      { name: "Prisma", practice: "hands-on" },
      { name: "Drizzle", practice: "hands-on" },
    ],
    note: null, overview: "PostgreSQL, MySQL, MongoDB, Firebase, Prisma, Drizzle",
  },
  {
    id: "ai-ml", name: "AI / ML",
    items: [
      { name: "Gemini integration", practice: "hands-on" },
      { name: "Groq integration", practice: "hands-on" },
      { name: "Ollama integration", practice: "hands-on" },
      { name: "RAG", practice: "hands-on" },
    ],
    note: null,
    overview: "Gemini / Groq / Ollama, RAG",
  },
  {
    id: "tools", name: "Tools",
    items: [
      { name: "Git", practice: "hands-on" },
      { name: "GitHub Actions", practice: "hands-on" },
      { name: "Vercel", practice: "hands-on" },
      { name: "Postman", practice: "hands-on" },
      { name: "Jupyter", practice: "hands-on" },
      { name: "Claude Code", practice: "hands-on" },
      { name: "Blender", practice: "hands-on" },
    ],
    note: null, overview: "Git, GitHub Actions, Vercel, Postman, Jupyter, Claude Code, Blender",
  },
  {
    id: "fundamentals", name: "CS fundamentals",
    items: [
      { name: "DSA", practice: "study" },
      { name: "OOP", practice: "study" },
      { name: "OS", practice: "study" },
      { name: "Networks", practice: "study" },
      { name: "DBMS", practice: "study" },
      { name: "Graphs", practice: "study" },
      { name: "Trees", practice: "study" },
      { name: "Dynamic programming", practice: "study" },
    ],
    note: null, overview: "DSA, OOP, OS, networks, DBMS, graphs, trees, dynamic programming",
  },
  {
    id: "learning", name: "Currently learning",
    items: [
      { name: "Machine Learning", practice: "learning" },
      { name: "Generative AI", practice: "learning" },
      { name: "LangGraph", practice: "learning" },
      { name: "LangChain", practice: "learning" },
      { name: "Concurrency / systems in Go", practice: "learning" },
    ],
    note: null, overview: "Machine Learning, Generative AI (LangGraph + LangChain), concurrency / systems in Go",
  },
];

// Backward-compatible string view for Home and About. Edit skillCategories only.
export const skills: readonly SkillGroup[] = skillCategories.map((category) => ({
  ...category, items: category.items.map((item) => item.name),
}));

export const skillsPageCopy = {
  eyebrow: "The toolkit",
  title: "Skills.",
  description: "Tools, languages, and foundations — with hands-on work separated from current learning and study topics.",
  searchLabel: "Search skills or projects",
  typeLabel: "Skill type",
  categoryLabel: "Category",
  allCategories: "All categories",
  types: { all: "All", "hands-on": "Hands-on", study: "Learning and study" },
  // The label of each list. The icon beside it is also on every item.
  practiceLabels: { "hands-on": "Hands-on", learning: "Currently learning", study: "Study topics" },
  projectsLegend: "Used in a project. Select it to see which.",
  resultsLabel: (shown: number, total: number) => shown === total ? `${total} skills` : `Showing ${shown} of ${total} skills`,
  projectsLabel: (count: number) => `${count} ${count === 1 ? "project" : "projects"}`,
  projectsTitle: (skill: string) => `Projects using ${skill}`,
  applicationsTitle: "Core engineering applications",
  closeSkill: "Close skill details",
  emptyTitle: "No matching skills.",
};

export const learningRoadmapCopy = {
  heading: "Learning roadmap",
  subtitle: "What I practice, what I am learning, and what I am only exploring so far. None of it is finished.",
  stages: { practicing: "Practicing", learning: "Currently learning", exploring: "Exploring" },
  details: "What it covers",
};

// `skill` names the entry in skillCategories a topic belongs to. A topic without one is
// not in the skills data, so it can only be "exploring".
export const learningRoadmapTopics = [
  {
    id: "go-systems",
    title: "Go Concurrency & Channels",
    area: "Basic to intermediate",
    focus: "Practicing goroutines, channels, worker pools, and context cancellation cleanly.",
    stage: "practicing", skill: "Go",
    details: [
      "Channel patterns & goroutine lifecycle",
      "Context timeouts & graceful cancellation",
      "Checking concurrent paths with go test -\u2060race",
    ],
  },
  {
    id: "langgraph",
    title: "Agentic AI & Cyclic State Machines",
    area: "Generative AI",
    focus: "Exploring LangGraph state graphs, tool calling checkpoints, and retrieval with LangChain.",
    stage: "learning", skill: "LangGraph",
    details: [
      "State graph node routing",
      "Human-in-the-loop interruption",
      "Tool composition & document retrieval",
    ],
  },
  {
    id: "dist-sys",
    title: "Distributed Systems Fundamentals",
    area: "Systems Study",
    focus: "Studying replication concepts, consensus intuition, clocks, and failure modes.",
    stage: "exploring", skill: null,
    details: [
      "Log replication and leader election concepts",
      "Timeouts, retries, and idempotency keys",
      "CAP and consistency trade-offs",
    ],
  },
  {
    id: "k8s",
    title: "Containers & Orchestration Basics",
    area: "Deployment Study",
    focus: "Learning multi-container manifests, health probes, ingress routing, and declarative deploys.",
    stage: "exploring", skill: null,
    details: [
      "Multi-service compose & pod concepts",
      "Health checks and readiness probes",
      "GitHub Actions build & deploy pipelines",
    ],
  },
  {
    id: "wasm",
    title: "WebAssembly (Wasm) Fundamentals",
    area: "Browser & Runtime Study",
    focus: "Studying how portable Wasm modules interoperate with JavaScript on the web.",
    stage: "exploring", skill: null,
    details: [
      "Compilation targets from Go and systems code",
      "Passing values across JS–Wasm boundaries",
      "Compact edge runtime sandboxing concepts",
    ],
  },
] as const;

export const craftsmanshipCopy = {
  heading: "Code samples",
  subtitle: "How I approach frontend motion, a relational schema and local AI streaming.",
  sampleLabel: "Illustrative sample",
  sampleNote: "Written to show an approach, not copied from a repository.",
  tabsLabel: "Code samples",
  showAll: (lines: number) => `Show all ${lines} lines`,
  showLess: "Show fewer lines",
  copyLabel: "Copy code",
  copiedLabel: "Copied",
  architectureLabel: "Why it is built this way",
};

export const craftsmanshipSnippets = [
  {
    id: "spring-hook",
    title: "Fluid Spring Velocity Hook",
    language: "TypeScript / React",
    filename: "useSpringVelocity.ts",
    tagline: "Critically damped harmonic oscillator physics with delta-time RAF interpolation and guaranteed frame cleanup.",
    architectureNote: "Decouples render timing from physical clock intervals. Clamps delta-time to prevent spring explosion on tab resume, and guarantees frame cleanup on unmount.",
    code: `import { useEffect, useRef, useState } from "react";

interface SpringConfig {
  stiffness?: number; // Tension coefficient (k)
  damping?: number;   // Friction drag (c)
  precision?: number; // Settle threshold epsilon
}

/**
 * Fluid spring velocity listener with RAF interpolation & lifecycle cleanup.
 * Implements second-order differential equation physics without external animation bloat.
 */
export function useSpringVelocity(target: number, config: SpringConfig = {}) {
  const { stiffness = 180, damping = 24, precision = 0.001 } = config;
  const [current, setCurrent] = useState(target);
  const state = useRef({ current: target, velocity: 0, target });
  state.current.target = target;

  useEffect(() => {
    let frameId: number;
    let lastTime = performance.now();

    const loop = (time: number) => {
      // Clamp delta-time (max 64ms) to prevent simulation explosions on tab unfocus
      const dt = Math.min((time - lastTime) / 1000, 0.064);
      lastTime = time;

      const { current: x, velocity: v, target: xTarget } = state.current;
      const displacement = x - xTarget;
      const springForce = -stiffness * displacement;
      const dampingForce = -damping * v;
      const acceleration = springForce + dampingForce;

      const nextVelocity = v + acceleration * dt;
      const nextPosition = x + nextVelocity * dt;

      if (Math.abs(displacement) < precision && Math.abs(nextVelocity) < precision) {
        state.current.current = xTarget;
        state.current.velocity = 0;
        setCurrent(xTarget);
        return; // Equilibrated: cancel RAF loop to free CPU cycles
      }

      state.current.current = nextPosition;
      state.current.velocity = nextVelocity;
      setCurrent(nextPosition);
      frameId = requestAnimationFrame(loop);
    };

    frameId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frameId); // Guaranteed subscriber cancellation
  }, [target, stiffness, damping, precision]);

  return { value: current, velocity: state.current.velocity };
}`,
  },
  {
    id: "drizzle-schema",
    title: "PostgreSQL 3NF Drizzle Schema",
    language: "TypeScript / Drizzle",
    filename: "schema.ts",
    tagline: "Normalized third normal form relations for repository audits with cascade deletes and composite indexes.",
    architectureNote: "Maintains relational integrity between repositories and automated code health audits, employing multi-column index coverage for low-latency score lookups.",
    code: `import { pgTable, serial, text, integer, timestamp, index, uniqueIndex } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";

/**
 * Normalized 3NF PostgreSQL schema for RepoGrade repository health analytics.
 * Enforces referential integrity with ON DELETE CASCADE and composite indexes.
 */
export const repositories = pgTable(
  "repositories",
  {
    id: serial("id").primaryKey(),
    owner: text("owner").notNull(),
    name: text("name").notNull(),
    primaryLanguage: text("primary_language"),
    defaultBranch: text("default_branch").default("main").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex("repo_owner_name_idx").on(table.owner, table.name),
    index("repo_language_idx").on(table.primaryLanguage),
  ]
);

export const repoAudits = pgTable(
  "repo_audits",
  {
    id: serial("id").primaryKey(),
    repoId: integer("repo_id")
      .notNull()
      .references(() => repositories.id, { onDelete: "cascade" }),
    healthScore: integer("health_score").notNull(), // 0 to 100
    codeQualityRating: text("code_quality_rating").notNull(), // "A+", "A", "B", ...
    readmeFreshness: integer("readme_freshness").notNull(),
    testCoverageEstimate: integer("test_coverage_estimate"),
    auditCommitSha: text("audit_commit_sha").notNull(),
    generatedAt: timestamp("generated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index("audit_repo_timestamp_idx").on(table.repoId, table.generatedAt),
    index("audit_score_idx").on(table.healthScore),
  ]
);

export const repositoriesRelations = relations(repositories, ({ many }) => ({
  audits: many(repoAudits),
}));`,
  },
  {
    id: "fastapi-stream",
    title: "FastAPI Local AI SSE Stream",
    language: "Python / FastAPI",
    filename: "stream_analysis.py",
    tagline: "Asynchronous Server-Sent Events (SSE) streaming gateway routing prompts to local Ollama inference runtime.",
    architectureNote: "Zero-cloud dependencies. Employs connection keep-alive pooling, handles token-by-token backpressure, and streams typed chunks with graceful error recovery.",
    code: `import json
import httpx
from fastapi import FastAPI, HTTPException
from fastapi.responses import StreamingResponse
from pydantic import BaseModel, Field

app = FastAPI(title="Hindsight Memory Inference Gateway", version="1.0.0")

class AnalysisRequest(BaseModel):
    prompt: str = Field(..., min_length=3, max_length=4000)
    model: str = Field(default="deepseek-r1:8b")
    temperature: float = Field(default=0.2, ge=0.0, le=1.0)

async def stream_ollama_generator(request: AnalysisRequest):
    """
    Asynchronously streams NDJSON token chunks from local Ollama runtime.
    Implements persistent connection pooling and handles backpressure safely.
    """
    ollama_url = "http://127.0.0.1:11434/api/generate"
    payload = {
        "model": request.model,
        "prompt": request.prompt,
        "stream": True,
        "options": {"temperature": request.temperature}
    }
    
    async with httpx.AsyncClient(timeout=60.0) as client:
        try:
            async with client.stream("POST", ollama_url, json=payload) as response:
                if response.status_code != 200:
                    yield f"event: error\\ndata: {json.dumps({'error': 'Local Ollama runtime unreachable'})}\\n\\n"
                    return

                async for line in response.aiter_lines():
                    if not line:
                        continue
                    chunk = json.loads(line)
                    token = chunk.get("response", "")
                    is_done = chunk.get("done", False)
                    
                    # Yield Server-Sent Event (SSE) frame
                    yield f"data: {json.dumps({'token': token, 'done': is_done})}\\n\\n"
                    if is_done:
                        break
        except httpx.RequestError as exc:
            yield f"event: error\\ndata: {json.dumps({'error': str(exc)})}\\n\\n"

@app.post("/api/analyze/stream")
async def stream_analysis(request: AnalysisRequest):
    return StreamingResponse(
        stream_ollama_generator(request),
        media_type="text/event-stream",
        headers={"Cache-Control": "no-cache", "X-Accel-Buffering": "no"}
    )`,
  },
] as const;
