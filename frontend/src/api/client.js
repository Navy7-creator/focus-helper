export const API_BASE = "http://127.0.0.1:8000";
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
    throw new Error(`Request failed: ${response.status}`);
  }

  if (response.status === 204) {
    return null;
  }

  return response.json();
}

export function checkAuth() {
  return request("/user/");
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

export function logout() {
  accessToken = null;
  sessionStorage.removeItem("access_token");
  return Promise.resolve();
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
