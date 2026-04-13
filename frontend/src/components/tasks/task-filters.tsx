import type { User } from "@/lib/types";

interface TaskFiltersProps {
  statusFilter: string;
  assigneeFilter: string;
  onStatusChange: (value: string) => void;
  onAssigneeChange: (value: string) => void;
  users: User[];
}

export function TaskFilters({
  statusFilter,
  assigneeFilter,
  onStatusChange,
  onAssigneeChange,
  users,
}: TaskFiltersProps) {
  return (
    <div className="flex flex-wrap gap-3">
      <select
        value={statusFilter}
        onChange={(e) => onStatusChange(e.target.value)}
        className="h-9 rounded-md border border-input bg-background text-foreground pl-3 pr-9 text-sm themed-select"
        aria-label="Filter by status"
      >
        <option value="">All statuses</option>
        <option value="todo">To Do</option>
        <option value="in_progress">In Progress</option>
        <option value="done">Done</option>
      </select>
      <select
        value={assigneeFilter}
        onChange={(e) => onAssigneeChange(e.target.value)}
        className="h-9 rounded-md border border-input bg-background text-foreground pl-3 pr-9 text-sm themed-select"
        aria-label="Filter by assignee"
      >
        <option value="">All assignees</option>
        {users.map((u) => (
          <option key={u.id} value={u.id}>
            {u.name}
          </option>
        ))}
      </select>
    </div>
  );
}
