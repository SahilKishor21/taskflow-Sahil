import type { AuthResponse, Pagination, Project, ProjectWithTasks, Task, User } from "./types";

const API_BASE = import.meta.env.VITE_API_URL || "";

function getToken(): string | null {
  return localStorage.getItem("token");
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: { ...headers, ...(options.headers as Record<string, string>) },
  });

  if (!response.ok) {
    let error;
    try {
      error = await response.json();
    } catch {
      error = { error: "An unexpected error occurred" };
    }
    throw error;
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return response.json();
}

export function register(name: string, email: string, password: string) {
  return request<AuthResponse>("/auth/register", {
    method: "POST",
    body: JSON.stringify({ name, email, password }),
  });
}

export function login(email: string, password: string) {
  return request<AuthResponse>("/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
}

export function getProjects(page = 1, perPage = 6) {
  const params = new URLSearchParams();
  params.set("page", String(page));
  params.set("per_page", String(perPage));
  return request<{ projects: Project[]; pagination: Pagination }>(
    `/projects?${params.toString()}`
  );
}

export function getProject(id: string) {
  return request<ProjectWithTasks>(`/projects/${encodeURIComponent(id)}`);
}

export function createProject(data: { name: string; description?: string }) {
  return request<Project>("/projects", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export function updateProject(
  id: string,
  data: { name?: string; description?: string }
) {
  return request<Project>(`/projects/${encodeURIComponent(id)}`, {
    method: "PATCH",
    body: JSON.stringify(data),
  });
}

export function deleteProject(id: string) {
  return request<void>(`/projects/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
}

export function getTasks(
  projectId: string,
  filters?: { status?: string; assignee?: string }
) {
  const params = new URLSearchParams();
  if (filters?.status) params.set("status", filters.status);
  if (filters?.assignee) params.set("assignee", filters.assignee);
  const query = params.toString() ? `?${params.toString()}` : "";
  return request<{ tasks: Task[] }>(
    `/projects/${encodeURIComponent(projectId)}/tasks${query}`
  );
}

export function createTask(
  projectId: string,
  data: {
    title: string;
    description?: string;
    priority?: string;
    assignee_id?: string;
    due_date?: string;
  }
) {
  return request<Task>(
    `/projects/${encodeURIComponent(projectId)}/tasks`,
    {
      method: "POST",
      body: JSON.stringify(data),
    }
  );
}

export function updateTask(
  taskId: string,
  data: Partial<
    Pick<
      Task,
      "title" | "description" | "status" | "priority" | "assignee_id" | "due_date"
    >
  >
) {
  return request<Task>(`/tasks/${encodeURIComponent(taskId)}`, {
    method: "PATCH",
    body: JSON.stringify(data),
  });
}

export function deleteTask(taskId: string) {
  return request<void>(`/tasks/${encodeURIComponent(taskId)}`, {
    method: "DELETE",
  });
}

export function getUsers() {
  return request<{ users: User[] }>("/users");
}
