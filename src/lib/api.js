export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";

export function loginWithGithub() {
  window.location.href = `${API_BASE_URL}/api/auth/github`;
}

export async function getCurrentUser() {
  const response = await fetch(`${API_BASE_URL}/api/auth/me`, {
    method: "GET",
    credentials: "include",
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Not authenticated");
  }

  return data;
}

export async function logoutUser() {
  const response = await fetch(`${API_BASE_URL}/api/auth/logout`, {
    method: "POST",
    credentials: "include",
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Logout failed");
  }

  return data;
}

export async function getRepositories() {
  const response = await fetch(`${API_BASE_URL}/api/pr/repositories`, {
    method: "GET",
    credentials: "include",
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to fetch repositories");
  }

  return data;
}

export async function analyzeRepository({ owner, repo }) {
  const params = new URLSearchParams({
    owner,
    repo,
  });

  const response = await fetch(
    `${API_BASE_URL}/api/analyze/repository?${params.toString()}`,
    {
      method: "GET",
      credentials: "include",
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to analyze repository");
  }

  return data;
}