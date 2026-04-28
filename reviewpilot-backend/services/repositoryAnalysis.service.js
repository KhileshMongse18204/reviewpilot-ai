import axios from "axios";
import { analyzeRepositoryWithGemini } from "./geminiRepositoryAnalyzer.service.js";

function githubClient(token) {
  return axios.create({
    baseURL: "https://api.github.com",
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
    },
  });
}

function safeParseJson(content) {
  try {
    return JSON.parse(content);
  } catch {
    return null;
  }
}

function isTextFile(path) {
  const allowed = [
    ".js",
    ".jsx",
    ".ts",
    ".tsx",
    ".json",
    ".md",
    ".css",
    ".scss",
    ".html",
    ".yml",
    ".yaml",
    ".env.example",
    ".prisma",
  ];

  return allowed.some((ext) => path.toLowerCase().endsWith(ext));
}

function isImportantFile(path) {
  const p = path.toLowerCase();

  if (p === "package.json") return true;
  if (p === "readme.md") return true;
  if (p === "vite.config.js") return true;
  if (p === "vite.config.ts") return true;
  if (p === "tailwind.config.js") return true;
  if (p === "tailwind.config.ts") return true;
  if (p === "next.config.js") return true;
  if (p === "server.js") return true;
  if (p === "app.js") return true;
  if (p === "src/main.jsx") return true;
  if (p === "src/main.tsx") return true;
  if (p === "src/app.jsx") return true;
  if (p === "src/app.tsx") return true;
  if (p === "src/index.jsx") return true;
  if (p === "src/index.tsx") return true;
  if (p === "prisma/schema.prisma") return true;

  if (p.includes("/routes/") && isTextFile(p)) return true;
  if (p.includes("/controllers/") && isTextFile(p)) return true;
  if (p.includes("/services/") && isTextFile(p)) return true;
  if (p.includes("/models/") && isTextFile(p)) return true;
  if (p.includes("/middleware/") && isTextFile(p)) return true;
  if (p.includes("/store/") && isTextFile(p)) return true;
  if (p.includes("/pages/") && isTextFile(p)) return true;
  if (p.includes("/components/") && isTextFile(p)) return true;

  return false;
}

function shouldSkip(path) {
  const p = path.toLowerCase();

  return (
    p.includes("node_modules/") ||
    p.includes("dist/") ||
    p.includes("build/") ||
    p.includes(".git/") ||
    p.endsWith("package-lock.json") ||
    p.endsWith("yarn.lock") ||
    p.endsWith("pnpm-lock.yaml") ||
    p.endsWith(".png") ||
    p.endsWith(".jpg") ||
    p.endsWith(".jpeg") ||
    p.endsWith(".webp") ||
    p.endsWith(".gif") ||
    p.endsWith(".svg") ||
    p.endsWith(".pdf") ||
    p.endsWith(".zip")
  );
}

async function fetchTextFile(api, owner, repo, path, branch) {
  try {
    const response = await api.get(`/repos/${owner}/${repo}/contents/${path}`, {
      params: { ref: branch },
    });

    if (!response.data?.content) return null;

    const content = Buffer.from(response.data.content, "base64").toString(
      "utf-8"
    );

    return content.slice(0, 12000);
  } catch {
    return null;
  }
}

function buildFileTreeSummary(files) {
  return files.slice(0, 500).map((file) => ({
    path: file.path,
    size: file.size,
  }));
}

function selectImportantFiles(files) {
  return files
    .filter((file) => !shouldSkip(file.path))
    .filter((file) => isImportantFile(file.path))
    .sort((a, b) => {
      const aPath = a.path.toLowerCase();
      const bPath = b.path.toLowerCase();

      const priority = [
        "package.json",
        "readme.md",
        "server.js",
        "app.js",
        "src/main.jsx",
        "src/main.tsx",
        "src/app.jsx",
        "src/app.tsx",
        "src/index.jsx",
        "src/index.tsx",
        "vite.config.js",
        "vite.config.ts",
      ];

      const aIndex = priority.indexOf(aPath);
      const bIndex = priority.indexOf(bPath);

      if (aIndex !== -1 && bIndex !== -1) return aIndex - bIndex;
      if (aIndex !== -1) return -1;
      if (bIndex !== -1) return 1;

      return aPath.localeCompare(bPath);
    })
    .slice(0, 35);
}

function getPackageSummary(packageText) {
  const packageJson = safeParseJson(packageText);

  if (!packageJson) return null;

  return {
    name: packageJson.name,
    version: packageJson.version,
    type: packageJson.type,
    scripts: packageJson.scripts || {},
    dependencies: packageJson.dependencies || {},
    devDependencies: packageJson.devDependencies || {},
    engines: packageJson.engines || {},
  };
}

export async function analyzeRepositoryFromGithub({
  githubAccessToken,
  owner,
  repo,
}) {
  const api = githubClient(githubAccessToken);

  const repoResponse = await api.get(`/repos/${owner}/${repo}`);
  const repoData = repoResponse.data;
  const branch = repoData.default_branch;

  const treeResponse = await api.get(
    `/repos/${owner}/${repo}/git/trees/${branch}`,
    {
      params: { recursive: "1" },
    }
  );

  const files = (treeResponse.data?.tree || [])
    .filter((item) => item.type === "blob")
    .map((item) => ({
      path: item.path,
      size: item.size || 0,
    }));

  const importantFiles = selectImportantFiles(files);

  const fileContents = [];

  for (const file of importantFiles) {
    const content = await fetchTextFile(api, owner, repo, file.path, branch);

    if (content) {
      fileContents.push({
        path: file.path,
        size: file.size,
        content,
      });
    }
  }

  const packageFile = fileContents.find(
    (file) => file.path.toLowerCase() === "package.json"
  );

  const packageSummary = packageFile
    ? getPackageSummary(packageFile.content)
    : null;

  const repositoryContext = {
    repository: {
      id: repoData.id,
      name: repoData.name,
      fullName: repoData.full_name,
      owner: repoData.owner?.login,
      private: repoData.private,
      htmlUrl: repoData.html_url,
      defaultBranch: repoData.default_branch,
      language: repoData.language,
      description: repoData.description,
      stars: repoData.stargazers_count,
      forks: repoData.forks_count,
      openIssues: repoData.open_issues_count,
      createdAt: repoData.created_at,
      updatedAt: repoData.updated_at,
    },
    scan: {
      totalFilesFound: files.length,
      filesIncludedInTreeSummary: Math.min(files.length, 500),
      importantFilesRead: fileContents.length,
    },
    fileTreeSummary: buildFileTreeSummary(files),
    packageSummary,
    keyFiles: fileContents,
  };

  const geminiAnalysis = await analyzeRepositoryWithGemini(repositoryContext);

  return {
    repository: repositoryContext.repository,
    metrics: {
  filesScanned: files.length,
  keyFilesRead: fileContents.length,
  aiProvider: "Gemini",
  aiModel:
    geminiAnalysis?.aiMeta?.model ||
    process.env.GEMINI_MODEL ||
    "gemini-2.5-flash",
},
...geminiAnalysis,
  };
}