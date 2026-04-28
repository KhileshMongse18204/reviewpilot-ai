import { analyzeRepositoryFromGithub } from "../services/repositoryAnalysis.service.js";

export async function analyzeRepositoryController(req, res, next) {
  try {
    const { owner, repo } = req.query;

    if (!owner || !repo) {
      return res.status(400).json({
        status: false,
        message: "owner and repo are required",
      });
    }

    const analysis = await analyzeRepositoryFromGithub({
      githubAccessToken: req.user.githubAccessToken,
      owner,
      repo,
    });

    return res.json({
      status: true,
      message: "Repository analyzed successfully",
      analysis,
    });
  } catch (error) {
    console.error(
      "Repository analysis error:",
      error.response?.data || error.message
    );
    next(error);
  }
}