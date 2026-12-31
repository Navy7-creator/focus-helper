const apiHost = window.location.hostname === "localhost" ? "localhost" : "127.0.0.1";
export const API_BASE = import.meta.env.VITE_API_BASE || `http://${apiHost}:8000`;
let accessToken = sessionStorage.getItem("access_token");

async function request(path, options = {}) {
  const headers = {
    ...(options.headers || {}),
    ...(accessToken
      ? { Authorization: `Bearer ${accessToken}` }
      : {}),
  };

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
    credentials: "include",
  });

  if (!response.ok) {
    let message = `Request failed: ${response.status}`;
    try {
      const error = await response.json();
      if (typeof error.detail === "string") message = error.detail;
    } catch {
      // Keep the HTTP status message when the response has no JSON body.
    }
    throw new Error(message);
  }

  if (response.status === 204) {
    return null;
  }

  return response.json();
}

export function checkAuth() {
  return request("/auth/me");
}

export async function login(formData) {
  const result = await request("/auth/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: formData.toString(),
  });

  accessToken = result.access_token;
  sessionStorage.setItem("access_token", accessToken);

  return result;
}

export async function logout() {
  try {
    await request("/auth/logout", { method: "POST" });
  } finally {
    accessToken = null;
    sessionStorage.removeItem("access_token");
  }
}

export function registerUser(userData) {
  return request("/auth/", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(userData),
  });
}

export function getTodos() {
  return request("/todos/");
}

export function createTodo(data) {
  return request("/todos/todo", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
}

export function updateTodo(id, data) {
  return request(`/todos/todo/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
}

export function deleteTodo(id) {
  return request(`/todos/todo/${id}`, { method: "DELETE" });
}

export function getNotes() {
  return request("/notes/");
}

export function createNote(text) {
  return request("/notes/", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ content: text }),
  });
}

export function deleteNote(id) {
  return request(`/notes/${id}`, { method: "DELETE" });
}

export function logSession(sessionData) {
  return request("/sessions/", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(sessionData),
  });
}

export function getAnalyticsSummary() {
  return request("/analytics/summary");
}
