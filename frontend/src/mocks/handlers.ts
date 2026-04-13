import { http, HttpResponse } from "msw";
import { users, projects, tasks } from "./data";

function generateId() {
  return crypto.randomUUID();
}

function createToken(userId: string, email: string) {
  const header = btoa(JSON.stringify({ alg: "HS256", typ: "JWT" }));
  const payload = btoa(
    JSON.stringify({ user_id: userId, email, exp: Date.now() + 86400000 })
  );
  const signature = btoa("mock-signature");
  return `${header}.${payload}.${signature}`;
}

function getUserFromToken(authHeader: string | null) {
  if (!authHeader?.startsWith("Bearer ")) return null;
  const token = authHeader.slice(7);
  try {
    const payload = JSON.parse(atob(token.split(".")[1]));
    return users.find((u) => u.id === payload.user_id) || null;
  } catch {
    return null;
  }
}

export const handlers = [
  http.post("/auth/register", async ({ request }) => {
    const body = (await request.json()) as {
      name: string;
      email: string;
      password: string;
    };

    const fields: Record<string, string> = {};
    if (!body.name) fields.name = "is required";
    if (!body.email) fields.email = "is required";
    if (!body.password) fields.password = "is required";
    if (Object.keys(fields).length > 0) {
      return HttpResponse.json(
        { error: "validation failed", fields },
        { status: 400 }
      );
    }

    if (users.find((u) => u.email === body.email)) {
      return HttpResponse.json(
        { error: "validation failed", fields: { email: "already exists" } },
        { status: 400 }
      );
    }

    const newUser = {
      id: generateId(),
      name: body.name,
      email: body.email,
      password: body.password,
    };
    users.push(newUser);

    return HttpResponse.json(
      {
        token: createToken(newUser.id, newUser.email),
        user: { id: newUser.id, name: newUser.name, email: newUser.email },
      },
      { status: 201 }
    );
  }),

  http.post("/auth/login", async ({ request }) => {
    const body = (await request.json()) as {
      email: string;
      password: string;
    };

    const fields: Record<string, string> = {};
    if (!body.email) fields.email = "is required";
    if (!body.password) fields.password = "is required";
    if (Object.keys(fields).length > 0) {
      return HttpResponse.json(
        { error: "validation failed", fields },
        { status: 400 }
      );
    }

    const user = users.find(
      (u) => u.email === body.email && u.password === body.password
    );
    if (!user) {
      return HttpResponse.json(
        { error: "invalid credentials" },
        { status: 401 }
      );
    }

    return HttpResponse.json({
      token: createToken(user.id, user.email),
      user: { id: user.id, name: user.name, email: user.email },
    });
  }),

  http.get("/projects", ({ request }) => {
    const user = getUserFromToken(request.headers.get("Authorization"));
    if (!user) {
      return HttpResponse.json({ error: "unauthorized" }, { status: 401 });
    }

    const url = new URL(request.url);
    const page = Math.max(1, parseInt(url.searchParams.get("page") || "1", 10));
    const perPage = Math.max(1, Math.min(50, parseInt(url.searchParams.get("per_page") || "6", 10)));

    const userProjects = projects.filter(
      (p) =>
        p.owner_id === user.id ||
        tasks.some(
          (t) => t.project_id === p.id && t.assignee_id === user.id
        )
    );

    const total = userProjects.length;
    const totalPages = Math.ceil(total / perPage);
    const start = (page - 1) * perPage;
    const paginated = userProjects.slice(start, start + perPage);

    return HttpResponse.json({
      projects: paginated,
      pagination: { page, per_page: perPage, total, total_pages: totalPages },
    });
  }),

  http.post("/projects", async ({ request }) => {
    const user = getUserFromToken(request.headers.get("Authorization"));
    if (!user) {
      return HttpResponse.json({ error: "unauthorized" }, { status: 401 });
    }

    const body = (await request.json()) as {
      name: string;
      description?: string;
    };
    if (!body.name) {
      return HttpResponse.json(
        { error: "validation failed", fields: { name: "is required" } },
        { status: 400 }
      );
    }

    const newProject = {
      id: generateId(),
      name: body.name,
      description: body.description || "",
      owner_id: user.id,
      created_at: new Date().toISOString(),
    };
    projects.push(newProject);
    return HttpResponse.json(newProject, { status: 201 });
  }),

  http.get("/projects/:id", ({ params, request }) => {
    const user = getUserFromToken(request.headers.get("Authorization"));
    if (!user) {
      return HttpResponse.json({ error: "unauthorized" }, { status: 401 });
    }

    const project = projects.find((p) => p.id === params.id);
    if (!project) {
      return HttpResponse.json({ error: "not found" }, { status: 404 });
    }

    const projectTasks = tasks.filter((t) => t.project_id === project.id);
    return HttpResponse.json({ ...project, tasks: projectTasks });
  }),

  http.patch("/projects/:id", async ({ params, request }) => {
    const user = getUserFromToken(request.headers.get("Authorization"));
    if (!user) {
      return HttpResponse.json({ error: "unauthorized" }, { status: 401 });
    }

    const project = projects.find((p) => p.id === params.id);
    if (!project) {
      return HttpResponse.json({ error: "not found" }, { status: 404 });
    }
    if (project.owner_id !== user.id) {
      return HttpResponse.json({ error: "forbidden" }, { status: 403 });
    }

    const body = (await request.json()) as {
      name?: string;
      description?: string;
    };
    if (body.name !== undefined) project.name = body.name;
    if (body.description !== undefined) project.description = body.description;
    return HttpResponse.json(project);
  }),

  http.delete("/projects/:id", ({ params, request }) => {
    const user = getUserFromToken(request.headers.get("Authorization"));
    if (!user) {
      return HttpResponse.json({ error: "unauthorized" }, { status: 401 });
    }

    const idx = projects.findIndex((p) => p.id === params.id);
    if (idx === -1) {
      return HttpResponse.json({ error: "not found" }, { status: 404 });
    }
    if (projects[idx].owner_id !== user.id) {
      return HttpResponse.json({ error: "forbidden" }, { status: 403 });
    }

    const projectId = projects[idx].id;
    projects.splice(idx, 1);

    for (let i = tasks.length - 1; i >= 0; i--) {
      if (tasks[i].project_id === projectId) {
        tasks.splice(i, 1);
      }
    }

    return new HttpResponse(null, { status: 204 });
  }),

  http.get("/projects/:id/tasks", ({ params, request }) => {
    const user = getUserFromToken(request.headers.get("Authorization"));
    if (!user) {
      return HttpResponse.json({ error: "unauthorized" }, { status: 401 });
    }

    const url = new URL(request.url);
    const status = url.searchParams.get("status");
    const assignee = url.searchParams.get("assignee");

    let filtered = tasks.filter((t) => t.project_id === params.id);
    if (status) filtered = filtered.filter((t) => t.status === status);
    if (assignee) filtered = filtered.filter((t) => t.assignee_id === assignee);

    return HttpResponse.json({ tasks: filtered });
  }),

  http.post("/projects/:id/tasks", async ({ params, request }) => {
    const user = getUserFromToken(request.headers.get("Authorization"));
    if (!user) {
      return HttpResponse.json({ error: "unauthorized" }, { status: 401 });
    }

    const project = projects.find((p) => p.id === params.id);
    if (!project) {
      return HttpResponse.json({ error: "not found" }, { status: 404 });
    }

    const body = (await request.json()) as {
      title: string;
      description?: string;
      priority?: string;
      assignee_id?: string;
      due_date?: string;
    };
    if (!body.title) {
      return HttpResponse.json(
        { error: "validation failed", fields: { title: "is required" } },
        { status: 400 }
      );
    }

    const newTask = {
      id: generateId(),
      title: body.title,
      description: body.description || "",
      status: "todo" as const,
      priority: (body.priority || "medium") as "low" | "medium" | "high",
      project_id: params.id as string,
      assignee_id: body.assignee_id || null,
      due_date: body.due_date || null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    tasks.push(newTask);
    return HttpResponse.json(newTask, { status: 201 });
  }),

  http.patch("/tasks/:id", async ({ params, request }) => {
    const user = getUserFromToken(request.headers.get("Authorization"));
    if (!user) {
      return HttpResponse.json({ error: "unauthorized" }, { status: 401 });
    }

    const task = tasks.find((t) => t.id === params.id);
    if (!task) {
      return HttpResponse.json({ error: "not found" }, { status: 404 });
    }

    const body = (await request.json()) as Record<string, unknown>;
    if (body.title !== undefined) task.title = body.title as string;
    if (body.description !== undefined)
      task.description = body.description as string;
    if (body.status !== undefined)
      task.status = body.status as "todo" | "in_progress" | "done";
    if (body.priority !== undefined)
      task.priority = body.priority as "low" | "medium" | "high";
    if (body.assignee_id !== undefined)
      task.assignee_id = (body.assignee_id as string) || null;
    if (body.due_date !== undefined)
      task.due_date = (body.due_date as string) || null;
    task.updated_at = new Date().toISOString();

    return HttpResponse.json(task);
  }),

  http.delete("/tasks/:id", ({ params, request }) => {
    const user = getUserFromToken(request.headers.get("Authorization"));
    if (!user) {
      return HttpResponse.json({ error: "unauthorized" }, { status: 401 });
    }

    const idx = tasks.findIndex((t) => t.id === params.id);
    if (idx === -1) {
      return HttpResponse.json({ error: "not found" }, { status: 404 });
    }

    tasks.splice(idx, 1);
    return new HttpResponse(null, { status: 204 });
  }),

  http.get("/users", ({ request }) => {
    const user = getUserFromToken(request.headers.get("Authorization"));
    if (!user) {
      return HttpResponse.json({ error: "unauthorized" }, { status: 401 });
    }

    return HttpResponse.json({
      users: users.map((u) => ({ id: u.id, name: u.name, email: u.email })),
    });
  }),
];
