# TaskFlow

A minimal task management system built with React, TypeScript, and Mock Service Worker.

## Overview

TaskFlow is a frontend application for managing projects and tasks. Users can register, log in, create projects, add tasks to those projects, and assign tasks to team members. The UI features a responsive kanban board with drag-and-drop task management, dark mode support, and optimistic UI updates.

### Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | React 18 + TypeScript |
| Build Tool | Vite 5 |
| Styling | Tailwind CSS 3 with CSS custom properties |
| Routing | React Router v6 |
| Components | Custom components built on Radix UI primitives (shadcn/ui pattern) |
| Mock API | Mock Service Worker (MSW) v2 |
| Drag & Drop | @dnd-kit/core |
| Icons | Lucide React |
| Notifications | Sonner |
| Date Formatting | date-fns |
| Testing | Vitest + Testing Library |

## Architecture Decisions

### Mock API Strategy

I chose **MSW (Mock Service Worker)** over json-server because it intercepts requests at the network level using a Service Worker, providing a realistic development experience. The mock handlers implement the full API spec including authentication, authorization, validation errors, and proper HTTP status codes (400, 401, 403, 404). This means the frontend code is production-ready — swapping MSW for a real backend requires zero frontend changes beyond removing the MSW initialization.

### Component Design

UI components follow the **shadcn/ui pattern**: unstyled Radix UI primitives composed with Tailwind CSS utility classes via `class-variance-authority`. This provides accessible, customizable components without the overhead of a full component library. Components are colocated by feature (`components/tasks/`, `components/projects/`) rather than by type.

### State Management

React Context is used for cross-cutting concerns (auth, theme). Page-level state stays local to each page component. This avoids unnecessary complexity — the app's state needs don't justify Redux, Zustand, or TanStack Query at this scale.

### Optimistic Updates

Task status changes via drag-and-drop are applied **optimistically**: the UI updates immediately and reverts on API error. This provides a responsive experience while maintaining data integrity.

### Dark Mode

Theme preference uses a CSS class strategy (`dark` class on `<html>`) with CSS custom properties. The preference persists in `localStorage` across sessions.

### Authentication

JWT tokens and user data are stored in `localStorage`. The auth context reads from storage on mount, so sessions survive page refreshes. Protected routes redirect unauthenticated users to `/login`.

### Tradeoffs

- **No global state library**: Context + local state suffice at this scale. Would add TanStack Query with a real backend for caching and cache invalidation.
- **Mock data is in-memory**: Changes persist only during the browser session. Acceptable for a demo.
- **No form library**: Forms are simple enough for controlled components with manual validation. Would adopt React Hook Form + Zod with more complex forms.

## Running Locally

### With Docker

```bash
git clone https://github.com/SahilKishor21/taskflow-Sahil.git
cd taskflow-Sahil
cp .env.example .env
docker compose up
# App available at http://localhost:3000
```

### Without Docker

```bash
cd frontend
npm install
npm run dev
# App available at http://localhost:3000
```

## Running Migrations

Not applicable for this frontend-only submission. The application uses MSW (Mock Service Worker) to intercept network requests in the browser — there is no real database. Seed data (users, projects, tasks) is defined in `frontend/src/mocks/data.ts` and is loaded automatically when the app starts.

## Test Credentials

```
Email:    test@example.com
Password: password123
```

Additional test users (pre-seeded):

| Name | Email | Password |
|------|-------|----------|
| Test User | test@example.com | password123 |
| Jane Smith | jane@example.com | password123 |
| Bob Johnson | bob@example.com | password123 |

The seed data includes 7 projects (e.g., "Website Redesign", "Mobile App MVP", "API Documentation") with 3 tasks in different statuses (todo, in_progress, done) in the first project.

## API Reference

All endpoints are mocked via MSW. The frontend sends standard `fetch` requests — no MSW-specific code in feature components.

### Authentication

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/auth/register` | Register with name, email, password. Returns JWT + user object. |
| POST | `/auth/login` | Authenticate with email + password. Returns JWT + user object. |

**Register Request:**
```json
{ "name": "Jane Doe", "email": "jane@example.com", "password": "secret123" }
```

**Login Request:**
```json
{ "email": "jane@example.com", "password": "secret123" }
```

**Auth Response (200/201):**
```json
{
  "token": "<jwt>",
  "user": { "id": "uuid", "name": "Jane Doe", "email": "jane@example.com" }
}
```

### Projects

All project endpoints require `Authorization: Bearer <token>`.

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/projects` | List projects (paginated). Supports `?page=` and `?per_page=` query params |
| POST | `/projects` | Create a project (owner = current user) |
| GET | `/projects/:id` | Get project details + its tasks |
| PATCH | `/projects/:id` | Update name/description (owner only) |
| DELETE | `/projects/:id` | Delete project and all its tasks (owner only) |

**Paginated Response (GET /projects):**
```json
{
  "projects": [{ "id": "uuid", "name": "...", "description": "...", "owner_id": "uuid", "created_at": "..." }],
  "pagination": { "page": 1, "per_page": 6, "total": 7, "total_pages": 2 }
}
```

### Tasks

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/projects/:id/tasks` | List tasks. Supports `?status=` and `?assignee=` query filters |
| POST | `/projects/:id/tasks` | Create a task in the project |
| PATCH | `/tasks/:id` | Update task fields (title, description, status, priority, assignee, due_date) |
| DELETE | `/tasks/:id` | Delete a task |

### Users

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/users` | List all users (for assignee dropdowns) |

### Error Responses

```json
// 400 Validation error
{ "error": "validation failed", "fields": { "email": "is required" } }

// 401 Unauthenticated
{ "error": "unauthorized" }

// 403 Forbidden
{ "error": "forbidden" }

// 404 Not found
{ "error": "not found" }
```

## Bonus Features Implemented

- **Drag-and-drop**: Tasks can be dragged between status columns (To Do, In Progress, Done) using @dnd-kit
- **Dark mode toggle**: Persists across sessions via localStorage
- **Optimistic UI**: Task status changes apply immediately, revert on error
- **Responsive design**: Works at 375px mobile and 1280px desktop widths
- **Empty states**: Meaningful empty states for projects list and task columns
- **Loading skeletons**: Skeleton placeholders while data loads
- **Pagination**: Projects list is paginated (6 per page) with page navigation
- **Tests**: Unit tests with Vitest + Testing Library for `cn()` utility, `useAuth` hook, and `LoginPage` component (18 tests)
- **Confirmation dialogs**: Destructive actions (delete project/task) require explicit confirmation
- **Error boundary**: Route-level error boundary catches rendering errors and shows a recovery UI

## Running Tests

```bash
cd frontend
npm test        # Run all tests once
npm run test:watch  # Run in watch mode
```

Tests cover:
- `cn()` utility (class merging, Tailwind conflict resolution)
- `useAuth` hook (login, logout, persistence, error recovery)
- `LoginPage` (rendering, validation, API integration, error display)

## What I'd Do With More Time

- **E2E tests**: Add Playwright tests for auth flow and full task CRUD.
- **Form validation**: Adopt React Hook Form + Zod for declarative schema-based validation with better error UX.
- **Data fetching layer**: Introduce TanStack Query for caching, background refetch, optimistic updates, and request deduplication — especially important once connected to a real backend.
- **Accessibility audit**: Run axe-core, test with screen readers, and ensure all interactive elements have proper ARIA attributes beyond what Radix provides out of the box.
- **Search**: Full-text search across projects and tasks.
- **Keyboard shortcuts**: Add keyboard navigation for power users (e.g., `n` for new task).
- **Animation**: Add transition animations for task column changes and modal open/close using Framer Motion.
- **Performance**: Virtualize long task lists with @tanstack/react-virtual for projects with hundreds of tasks.
