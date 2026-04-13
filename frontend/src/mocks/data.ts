import type { User, Project, Task } from "@/lib/types";

export const users: (User & { password: string })[] = [
  {
    id: "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
    name: "Test User",
    email: "test@example.com",
    password: "password123",
  },
  {
    id: "b2c3d4e5-f6a7-8901-bcde-f12345678901",
    name: "Jane Smith",
    email: "jane@example.com",
    password: "password123",
  },
  {
    id: "c3d4e5f6-a7b8-9012-cdef-123456789012",
    name: "Bob Johnson",
    email: "bob@example.com",
    password: "password123",
  },
];

export const projects: Project[] = [
  {
    id: "p1a2b3c4-d5e6-7890-abcd-ef1234567890",
    name: "Website Redesign",
    description: "Complete overhaul of the company website for Q2 launch",
    owner_id: "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
    created_at: "2026-04-01T10:00:00Z",
  },
  {
    id: "p2b3c4d5-e6f7-8901-bcde-f12345678901",
    name: "Mobile App MVP",
    description: "Build the first version of the iOS and Android app",
    owner_id: "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
    created_at: "2026-04-02T08:00:00Z",
  },
  {
    id: "p3c4d5e6-f7a8-9012-cdef-123456789012",
    name: "API Documentation",
    description: "Write comprehensive API docs with examples for all endpoints",
    owner_id: "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
    created_at: "2026-04-03T09:00:00Z",
  },
  {
    id: "p4d5e6f7-a8b9-0123-def0-234567890123",
    name: "Design System",
    description: "Create a shared component library and design tokens",
    owner_id: "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
    created_at: "2026-04-04T10:00:00Z",
  },
  {
    id: "p5e6f7a8-b9c0-1234-ef01-345678901234",
    name: "Performance Audit",
    description: "Identify and fix performance bottlenecks across the platform",
    owner_id: "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
    created_at: "2026-04-05T11:00:00Z",
  },
  {
    id: "p6f7a8b9-c0d1-2345-f012-456789012345",
    name: "User Onboarding Flow",
    description: "Design and implement the new user onboarding experience",
    owner_id: "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
    created_at: "2026-04-06T12:00:00Z",
  },
  {
    id: "p7a8b9c0-d1e2-3456-0123-567890123456",
    name: "Analytics Dashboard",
    description: "Build real-time analytics dashboard with charts and KPIs",
    owner_id: "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
    created_at: "2026-04-07T13:00:00Z",
  },
];

export const tasks: Task[] = [
  {
    id: "t1a2b3c4-d5e6-7890-abcd-ef1234567890",
    title: "Design homepage mockup",
    description:
      "Create high-fidelity mockup for the new homepage layout",
    status: "todo",
    priority: "high",
    project_id: "p1a2b3c4-d5e6-7890-abcd-ef1234567890",
    assignee_id: "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
    due_date: "2026-04-15",
    created_at: "2026-04-02T09:00:00Z",
    updated_at: "2026-04-02T09:00:00Z",
  },
  {
    id: "t2b3c4d5-e6f7-8901-bcde-f12345678901",
    title: "Implement authentication flow",
    description:
      "Build login and registration pages with JWT handling",
    status: "in_progress",
    priority: "medium",
    project_id: "p1a2b3c4-d5e6-7890-abcd-ef1234567890",
    assignee_id: "b2c3d4e5-f6a7-8901-bcde-f12345678901",
    due_date: "2026-04-20",
    created_at: "2026-04-03T11:00:00Z",
    updated_at: "2026-04-05T14:30:00Z",
  },
  {
    id: "t3c4d5e6-f7a8-9012-cdef-123456789012",
    title: "Set up CI/CD pipeline",
    description:
      "Configure GitHub Actions for automated testing and deployment",
    status: "done",
    priority: "low",
    project_id: "p1a2b3c4-d5e6-7890-abcd-ef1234567890",
    assignee_id: "c3d4e5f6-a7b8-9012-cdef-123456789012",
    due_date: "2026-04-10",
    created_at: "2026-04-01T15:00:00Z",
    updated_at: "2026-04-08T10:00:00Z",
  },
];
