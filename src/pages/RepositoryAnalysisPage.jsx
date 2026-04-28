import React from "react";
import {
  AlertTriangle,
  ArrowLeft,
  Bot,
  CheckCircle2,
  Code2,
  Database,
  FileCode,
  Github,
  Layers3,
  Loader2,
  Rocket,
  ShieldAlert,
  Wrench,
} from "lucide-react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { analyzeRepository } from "@/lib/api";

function asText(value) {
  if (value === null || value === undefined || value === "") {
    return "Not detected";
  }

  if (Array.isArray(value)) {
    return value.length ? value.join(", ") : "Not detected";
  }

  if (typeof value === "boolean") {
    return value ? "Yes" : "No";
  }

  return String(value);
}

function SectionCard({ icon: Icon, title, children }) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="mb-5 flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-cyan-50 text-cyan-700">
          <Icon size={22} />
        </div>
        <h2 className="text-xl font-black text-slate-950">{title}</h2>
      </div>

      {children}
    </section>
  );
}

function KeyValueTable({ rows = [] }) {
  return (
    <div className="overflow-hidden rounded-xl border border-slate-200">
      {rows.map((row, index) => (
        <div
          key={`${row.label}-${index}`}
          className={`grid gap-3 px-4 py-3 text-sm md:grid-cols-[220px_1fr] ${
            index !== rows.length - 1 ? "border-b border-slate-200" : ""
          }`}
        >
          <div className="font-bold text-slate-700">{row.label}</div>
          <div className="break-words text-slate-600">{asText(row.value)}</div>
        </div>
      ))}
    </div>
  );
}

function BulletList({ items = [] }) {
  if (!items || items.length === 0) {
    return <p className="text-sm text-slate-500">No details detected.</p>;
  }

  return (
    <ul className="space-y-3">
      {items.map((item, index) => (
        <li
          key={`${item}-${index}`}
          className="flex gap-3 text-sm leading-7 text-slate-700"
        >
          <CheckCircle2 className="mt-1 shrink-0 text-emerald-600" size={16} />
          <span>{String(item)}</span>
        </li>
      ))}
    </ul>
  );
}

function RepositoryAnalysisPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const owner = searchParams.get("owner");
  const repo = searchParams.get("repo");

  const { data, isLoading, isError, error } = useQuery({
    queryKey: ["repository-analysis", owner, repo],
    queryFn: () => analyzeRepository({ owner, repo }),
    enabled: Boolean(owner && repo),
    retry: 1,
  });

  const analysis = data?.analysis || null;

  if (!owner || !repo) {
    return (
      <main className="min-h-screen bg-slate-50 px-5 py-10">
        <div className="mx-auto max-w-4xl rounded-2xl border border-red-200 bg-red-50 p-6">
          <h1 className="text-xl font-black text-red-900">
            Repository not selected
          </h1>
          <p className="mt-2 text-sm text-red-700">
            Please go back to Home page and select a repository first.
          </p>
          <button
            onClick={() => navigate("/home")}
            className="mt-5 rounded-xl bg-red-900 px-4 py-2 text-sm font-bold text-white"
          >
            Back to Home
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50 text-slate-950">
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-5 py-8 lg:px-8">
          <button
            onClick={() => navigate("/home")}
            className="mb-6 inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-bold text-slate-700 transition hover:bg-slate-50"
          >
            <ArrowLeft size={17} />
            Back to Repository Selection
          </button>

          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-cyan-200 bg-cyan-50 px-3 py-1 text-xs font-bold uppercase tracking-[0.18em] text-cyan-700">
              <Bot size={14} />
              Repository Decomposition
            </div>

            <h1 className="text-4xl font-black tracking-tight md:text-5xl">
              Technical Project Analysis
            </h1>

            <p className="mt-3 flex items-center gap-2 text-base text-slate-600">
              <Github size={18} />
              {owner}/{repo}
            </p>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-8 lg:px-8">
        {isLoading && (
          <div className="flex min-h-[420px] items-center justify-center rounded-2xl border border-slate-200 bg-white">
            <div className="text-center">
              <Loader2
                className="mx-auto animate-spin text-cyan-700"
                size={38}
              />
              <h2 className="mt-5 text-xl font-black text-slate-950">
                Analyzing repository...
              </h2>
              <p className="mt-2 text-sm text-slate-500">
                Fetching file tree, package files, source entry points, and
                project structure.
              </p>
            </div>
          </div>
        )}

        {isError && (
          <div className="rounded-2xl border border-red-200 bg-red-50 p-6">
            <div className="flex items-center gap-3">
              <AlertTriangle className="text-red-700" size={24} />
              <h2 className="text-xl font-black text-red-900">
                Analysis failed
              </h2>
            </div>
            <p className="mt-3 text-sm leading-7 text-red-700">
              {error?.message || "Unable to analyze this repository."}
            </p>
          </div>
        )}

        {!isLoading && !isError && !analysis && (
          <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6">
            <h2 className="text-xl font-black text-amber-900">
              No analysis data returned
            </h2>
            <p className="mt-2 text-sm text-amber-700">
              Backend responded, but no analysis object was found.
            </p>
          </div>
        )}

        {analysis && (
          <div className="grid gap-6">
            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex flex-col justify-between gap-5 md:flex-row md:items-start">
                <div>
                  <h2 className="text-2xl font-black text-slate-950">
                    Executive Summary
                  </h2>
                  <p className="mt-3 max-w-4xl text-base leading-8 text-slate-700">
                    {asText(analysis.executiveSummary?.elevatorPitch)}
                  </p>
                </div>

                {analysis.repository?.htmlUrl && (
                  <a
                    href={analysis.repository.htmlUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex w-fit items-center justify-center gap-2 rounded-xl bg-slate-950 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-slate-800"
                  >
                    <Github size={17} />
                    Open GitHub
                  </a>
                )}
              </div>
            </section>

            <SectionCard icon={Rocket} title="At-a-Glance Metrics">
  <KeyValueTable
    rows={[
      { label: "Repository", value: analysis.repository?.fullName },
      { label: "Project Type", value: analysis.atAGlance?.projectType },
      { label: "Primary Language", value: analysis.atAGlance?.primaryLanguage },
      { label: "Frameworks", value: analysis.atAGlance?.frameworks },
      { label: "Build Tools", value: analysis.atAGlance?.buildTools },
      { label: "Package Manager", value: analysis.atAGlance?.packageManager },
      { label: "Styling", value: analysis.atAGlance?.styling },
      { label: "Database", value: analysis.atAGlance?.database },
      { label: "External APIs", value: analysis.atAGlance?.externalApis },
    ]}
  />
</SectionCard>

            <SectionCard icon={Code2} title="1. Tech Stack & Environment">
              <KeyValueTable
                rows={[
                  {
                    label: "Frameworks",
                    value: analysis.techStack?.frameworks,
                  },
                  {
                    label: "Build Tools",
                    value: analysis.techStack?.buildTools,
                  },
                  {
                    label: "Package Manager",
                    value: analysis.techStack?.packageManager,
                  },
                  {
                    label: "Styling",
                    value: analysis.techStack?.styling,
                  },
                  {
                    label: "Language",
                    value: analysis.techStack?.languages,
                  },
                  {
                    label: "Runtime",
                    value: analysis.techStack?.runtime,
                  },
                ]}
              />
            </SectionCard>

            <SectionCard icon={Layers3} title="2. Architecture & Patterns">
              <div className="grid gap-6 md:grid-cols-2">
                <div>
                  <h3 className="mb-3 font-black text-slate-900">
                    Folder Structure Pattern
                  </h3>
                  <BulletList items={analysis.architecture?.patterns} />
                </div>

                <div>
                  <h3 className="mb-3 font-black text-slate-900">
                    Routing & Entry Points
                  </h3>
                  <BulletList items={analysis.architecture?.routing} />
                </div>
              </div>
            </SectionCard>

            <SectionCard
              icon={FileCode}
              title="3. Business Logic & Feature Mapping"
            >
              <div className="grid gap-6 md:grid-cols-2">
                <div>
                  <h3 className="mb-3 font-black text-slate-900">
                    Major Modules
                  </h3>
                  <BulletList items={analysis.businessLogic?.majorModules} />
                </div>

                <div>
                  <h3 className="mb-3 font-black text-slate-900">
                    Reusable Components
                  </h3>
                  <BulletList
                    items={analysis.businessLogic?.reusableComponents}
                  />
                </div>
              </div>

              <div className="mt-6">
                <h3 className="mb-3 font-black text-slate-900">
                  External Integrations
                </h3>
                <BulletList
                  items={analysis.businessLogic?.externalIntegrations}
                />
              </div>
            </SectionCard>

            <SectionCard icon={Wrench} title="4. Maintenance & Health">
              <div className="grid gap-6 md:grid-cols-2">
                <div>
                  <h3 className="mb-3 font-black text-slate-900">
                    Testing & CI/CD
                  </h3>
                  <BulletList items={analysis.maintenance?.testingAndCicd} />
                </div>

                <div>
                  <h3 className="mb-3 font-black text-slate-900">
                    Technical Debt
                  </h3>
                  <BulletList items={analysis.maintenance?.technicalDebt} />
                </div>
              </div>
            </SectionCard>

            <SectionCard icon={Database} title="Database & Schema Detection">
              <BulletList items={analysis.businessLogic?.databaseSchemas} />
            </SectionCard>

            <SectionCard icon={ShieldAlert} title="Security Notes">
              <BulletList items={analysis.maintenance?.securityRisks} />
            </SectionCard>

            <SectionCard icon={Rocket} title="Quick Start">
              <div className="rounded-xl bg-slate-950 p-5 font-mono text-sm leading-7 text-slate-100">
                {(analysis.executiveSummary?.quickStart || []).map(
                  (cmd, index) => (
                    <div key={`${cmd}-${index}`}>{cmd}</div>
                  )
                )}
              </div>
            </SectionCard>
          </div>
        )}
      </section>
    </main>
  );
}

export default RepositoryAnalysisPage;