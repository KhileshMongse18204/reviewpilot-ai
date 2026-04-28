import axios from "axios";

export async function fetchUserRepositories(githubAccessToken) {
  const repos = [];
  let page = 1;
  const perPage = 100;

  while (page <= 5) {
    const response = await axios.get("https://api.github.com/user/repos", {
      headers: {
        Authorization: `Bearer ${githubAccessToken}`,
        Accept: "application/vnd.github+json",
        "X-GitHub-Api-Version": "2022-11-28",
      },
      params: {
        visibility: "all",
        affiliation: "owner,collaborator,organization_member",
        sort: "updated",
        direction: "desc",
        per_page: perPage,
        page,
      },
    });

    const batch = response.data || [];
    repos.push(...batch);

    if (batch.length < perPage) break;

    page += 1;
  }

  return repos;
}