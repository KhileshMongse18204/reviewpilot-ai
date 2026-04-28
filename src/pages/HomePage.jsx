import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  AlertTriangle,
  Calendar,
  Check,
  ChevronDown,
  Github,
  GitFork,
  Loader2,
  Lock,
  Plus,
  Search,
  Star,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { getRepositories, loginWithGithub } from "@/lib/api";
import { useAuthStore } from "@/store/authStore";

function formatRelativeDate(dateString) {
  if (!dateString) return "Recently updated";

  const now = new Date();
  const date = new Date(dateString);
  const diffMs = now.getTime() - date.getTime();
  const minutes = Math.floor(diffMs / (1000 * 60));
  const hours = Math.floor(diffMs / (1000 * 60 * 60));
  const days = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (Number.isNaN(diffMs)) return "Recently updated";
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes} min ago`;
  if (hours < 24) return `${hours} hr ago`;
  if (days < 30) return `${days} d ago`;

  return date.toLocaleDateString();
}

function RepoAvatar({ repo }) {
  const initial = repo?.name?.charAt(0)?.toUpperCase() || "R";

  if (repo?.ownerAvatar) {
    return (
      <img
        src={repo.ownerAvatar}
        alt={repo.name}
        className="h-11 w-11 rounded-full border border-white/10 object-cover"
      />
    );
  }

  return (
    <div className="flex h-11 w-11 items-center justify-center rounded-full border border-white/10 bg-white/5 text-sm font-bold text-white">
      {initial}
    </div>
  );
}

function HomePage() {
  const navigate = useNavigate();
  const { isAuthenticated, user, authChecked } = useAuthStore();
  const accountMenuRef = useRef(null);

  const [search, setSearch] = useState("");
  const [selectedRepoId, setSelectedRepoId] = useState("");
  const [isAccountMenuOpen, setIsAccountMenuOpen] = useState(false);

  useEffect(() => {
    if (authChecked && !isAuthenticated) {
      navigate("/", { replace: true });
    }
  }, [authChecked, isAuthenticated, navigate]);

  useEffect(() => {
    function handleClickOutside(event) {
      if (
        accountMenuRef.current &&
        !accountMenuRef.current.contains(event.target)
      ) {
        setIsAccountMenuOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ["repositories"],
    queryFn: getRepositories,
    enabled: authChecked && isAuthenticated,
    retry: 1,
  });

  const repositories = data?.repositories || [];

  const filteredRepositories = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return repositories;

    return repositories.filter((repo) => {
      const haystack = `${repo.name || ""} ${repo.fullName || ""} ${repo.language || ""}`.toLowerCase();
      return haystack.includes(q);
    });
  }, [repositories, search]);

  useEffect(() => {
    if (!selectedRepoId && filteredRepositories.length > 0) {
      setSelectedRepoId(String(filteredRepositories[0].id));
    }
  }, [filteredRepositories, selectedRepoId]);

  const selectedRepo = useMemo(() => {
    return repositories.find((repo) => String(repo.id) === String(selectedRepoId));
  }, [repositories, selectedRepoId]);

  const handleAnalyzeRepository = () => {
    if (!selectedRepo?.owner || !selectedRepo?.name) return;

    navigate(
      `/repository-analysis?owner=${encodeURIComponent(
        selectedRepo.owner
      )}&repo=${encodeURIComponent(selectedRepo.name)}`
    );
  };

  if (!authChecked) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-950 px-5 text-white">
        <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 px-6 py-4 text-sm font-semibold shadow-2xl">
          <Loader2 className="animate-spin" size={18} />
          Checking GitHub session...
        </div>
      </main>
    );
  }

  if (!isAuthenticated) {
    return null;
  }

  return (
    <main className="min-h-screen bg-slate-950 px-4 py-8 text-white md:px-8">
      <div className="mx-auto max-w-6xl">
        <div className="mb-6 flex flex-col justify-between gap-3 md:flex-row md:items-end">
          <div>
            <p className="text-sm text-slate-400">
              Signed in as{" "}
              <span className="font-semibold text-white">{user?.username}</span>
            </p>
            <p className="mt-1 text-sm text-slate-500">
              Select one repository and generate a deep technical decomposition.
            </p>
          </div>

          <button
            type="button"
            onClick={() => refetch()}
            className="w-fit rounded-xl border border-white/10 px-4 py-2 text-sm font-semibold text-white transition hover:bg-white/5"
          >
            Refresh Repositories
          </button>
        </div>

        <section className="rounded-[28px] border border-white/10 bg-black p-5 shadow-2xl md:p-7">
          <div className="flex flex-col justify-between gap-5 md:flex-row md:items-center">
            <div>
              <h1 className="text-3xl font-bold tracking-tight text-white md:text-4xl">
                Select Git Repository
              </h1>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-400">
                Choose a repository from your connected GitHub account. ReviewPilot AI will inspect its file tree, package configuration, architecture signals, integrations, and maintenance health.
              </p>
            </div>

            {selectedRepo && (
              <button
                type="button"
                onClick={handleAnalyzeRepository}
                className="rounded-xl bg-white px-5 py-3 text-sm font-bold text-black transition hover:bg-slate-200"
              >
                Analyze Repository
              </button>
            )}
          </div>

          <div className="mt-8 grid gap-4 md:grid-cols-[320px_1fr]">
            <div className="relative" ref={accountMenuRef}>
              <button
                type="button"
                onClick={() => setIsAccountMenuOpen((prev) => !prev)}
                className="flex h-14 w-full items-center justify-between rounded-2xl border border-white/10 bg-black px-4 text-left transition hover:border-white/20"
              >
                <div className="flex min-w-0 items-center gap-3">
                  {user?.avatarUrl ? (
                    <img
                      src={user.avatarUrl}
                      alt={user.username}
                      className="h-7 w-7 shrink-0 rounded-full"
                    />
                  ) : (
                    <Github className="shrink-0 text-white" size={18} />
                  )}
                  <span className="truncate text-base font-semibold text-white">
                    {user?.username || "GitHub Account"}
                  </span>
                </div>

                <ChevronDown
                  size={18}
                  className={`shrink-0 text-slate-300 transition-transform ${
                    isAccountMenuOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              {isAccountMenuOpen && (
                <div className="absolute left-0 top-[calc(100%+10px)] z-20 w-full rounded-2xl border border-white/10 bg-black p-2 shadow-2xl">
                  <button
                    type="button"
                    className="flex w-full items-center justify-between rounded-xl bg-white/10 px-4 py-3 text-left"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      {user?.avatarUrl ? (
                        <img
                          src={user.avatarUrl}
                          alt={user.username}
                          className="h-7 w-7 shrink-0 rounded-full"
                        />
                      ) : (
                        <Github size={18} className="shrink-0 text-white" />
                      )}
                      <span className="truncate text-base font-semibold text-white">
                        {user?.username || "GitHub Account"}
                      </span>
                    </div>
                    <Check size={18} className="text-white" />
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setIsAccountMenuOpen(false);
                      loginWithGithub();
                    }}
                    className="mt-2 flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-base font-semibold text-white transition hover:bg-white/5"
                  >
                    <Plus size={18} />
                    Add GitHub Account
                  </button>
                </div>
              )}
            </div>

            <div className="relative">
              <Search
                size={20}
                className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search repositories..."
                className="h-14 w-full rounded-2xl border border-white/10 bg-black pl-12 pr-4 text-base text-white outline-none transition placeholder:text-slate-500 focus:border-white/20"
              />
            </div>
          </div>

          <div className="mt-6 overflow-hidden rounded-2xl border border-white/10">
            {isLoading && (
              <div className="flex items-center justify-center px-6 py-14 text-slate-300">
                <div className="flex items-center gap-3 text-base">
                  <Loader2 className="animate-spin" size={18} />
                  Loading repositories...
                </div>
              </div>
            )}

            {isError && (
              <div className="px-6 py-10">
                <div className="flex items-center gap-3 text-red-400">
                  <AlertTriangle size={22} />
                  <p className="text-lg font-semibold">Failed to load repositories</p>
                </div>
                <p className="mt-2 text-sm leading-6 text-slate-400">
                  {error?.message || "Something went wrong while loading repositories."}
                </p>

                <div className="mt-5 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => refetch()}
                    className="rounded-xl bg-white px-5 py-2.5 text-sm font-semibold text-black transition hover:bg-slate-200"
                  >
                    Retry
                  </button>
                  <button
                    type="button"
                    onClick={loginWithGithub}
                    className="rounded-xl border border-white/10 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-white/5"
                  >
                    Sign in again
                  </button>
                </div>
              </div>
            )}

            {!isLoading && !isError && filteredRepositories.length === 0 && (
              <div className="px-6 py-14 text-center">
                <Github className="mx-auto text-slate-500" size={44} />
                <p className="mt-4 text-xl font-semibold text-white">
                  No repositories found
                </p>
                <p className="mt-2 text-sm text-slate-400">
                  Try another search or add a GitHub account.
                </p>
              </div>
            )}

            {!isLoading &&
              !isError &&
              filteredRepositories.map((repo, index) => {
                const isSelected = String(selectedRepoId) === String(repo.id);

                return (
                  <button
                    key={repo.id}
                    type="button"
                    onClick={() => setSelectedRepoId(String(repo.id))}
                    className={`flex w-full items-center justify-between gap-4 px-5 py-5 text-left transition ${
                      index !== filteredRepositories.length - 1
                        ? "border-b border-white/10"
                        : ""
                    } ${isSelected ? "bg-white/[0.05]" : "hover:bg-white/[0.03]"}`}
                  >
                    <div className="flex min-w-0 items-center gap-4">
                      <RepoAvatar repo={repo} />

                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="truncate text-lg font-semibold text-white md:text-xl">
                            {repo.name}
                          </h3>

                          {repo.private && <Lock size={15} className="text-slate-400" />}

                          <span className="text-slate-600">·</span>

                          <span className="flex items-center gap-1 text-sm text-slate-400">
                            <Calendar size={14} />
                            {formatRelativeDate(repo.updatedAt)}
                          </span>
                        </div>

                        <p className="mt-1 truncate text-sm text-slate-500">
                          {repo.fullName}
                        </p>

                        <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-slate-500">
                          {repo.language && <span>{repo.language}</span>}
                          <span className="flex items-center gap-1">
                            <Star size={13} /> {repo.stars ?? 0}
                          </span>
                          <span className="flex items-center gap-1">
                            <GitFork size={13} /> {repo.forks ?? 0}
                          </span>
                        </div>
                      </div>
                    </div>

                    <span
                      className={`shrink-0 rounded-xl px-5 py-3 text-sm font-semibold transition ${
                        isSelected
                          ? "bg-white text-black"
                          : "bg-white/10 text-white group-hover:bg-white/15"
                      }`}
                    >
                      {isSelected ? "Selected" : "Select"}
                    </span>
                  </button>
                );
              })}
          </div>

          {selectedRepo && (
            <div className="mt-5 flex flex-col gap-3 rounded-2xl border border-white/10 bg-white/[0.03] px-5 py-4 md:flex-row md:items-center md:justify-between">
              <div>
                <p className="text-sm text-slate-400">Selected repository</p>
                <p className="text-lg font-semibold text-white">
                  {selectedRepo.fullName}
                </p>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row">
                <a
                  href={selectedRepo.htmlUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center justify-center rounded-xl border border-white/10 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-white/5"
                >
                  Open on GitHub
                </a>

                <button
                  type="button"
                  onClick={handleAnalyzeRepository}
                  className="inline-flex items-center justify-center rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-black transition hover:bg-slate-200"
                >
                  Analyze Repository
                </button>
              </div>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}

export default HomePage;
