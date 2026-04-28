import { fetchUserRepositories } from "../utils/github.js";

export async function getRepositories(req, res, next) {
  try {
    const githubAccessToken = req.user.githubAccessToken;

    const repos = await fetchUserRepositories(githubAccessToken);

    const repositories = repos.map((repo) => ({
      id: repo.id,
      name: repo.name,
      fullName: repo.full_name,
      owner: repo.owner?.login,
      ownerAvatar: repo.owner?.avatar_url || "",
      private: repo.private,
      description: repo.description,
      defaultBranch: repo.default_branch,
      htmlUrl: repo.html_url,
      language: repo.language,
      stars: repo.stargazers_count,
      forks: repo.forks_count,
      updatedAt: repo.updated_at,
    }));

    return res.json({
      status: true,
      message: "Repositories fetched successfully",
      total: repositories.length,
      repositories,
    });
  } catch (error) {
    console.error(
      "Fetch repositories error:",
      error.response?.data || error.message
    );
    next(error);
  }
}