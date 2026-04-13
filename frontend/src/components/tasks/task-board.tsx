import { useState } from "react";
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from "@dnd-kit/core";
import type { Task, TaskStatus, User } from "@/lib/types";
import { TaskColumn } from "./task-column";

const COLUMNS: { id: TaskStatus; title: string }[] = [
  { id: "todo", title: "To Do" },
  { id: "in_progress", title: "In Progress" },
  { id: "done", title: "Done" },
];

interface TaskBoardProps {
  tasks: Task[];
  users: User[];
  onStatusChange: (taskId: string, status: TaskStatus) => void;
  onEdit: (task: Task) => void;
  onDelete: (taskId: string) => void;
}

export function TaskBoard({
  tasks,
  users,
  onStatusChange,
  onEdit,
  onDelete,
}: TaskBoardProps) {
  const [activeId, setActiveId] = useState<string | null>(null);
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } })
  );

  const activeTask = activeId ? tasks.find((t) => t.id === activeId) : null;

  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(event.active.id as string);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    setActiveId(null);
    const { active, over } = event;
    if (!over) return;
    const taskId = active.id as string;
    const overId = over.id as string;
    const column = COLUMNS.find((c) => c.id === overId);
    if (column) {
      const task = tasks.find((t) => t.id === taskId);
      if (task && task.status !== column.id) {
        onStatusChange(taskId, column.id);
      }
    }
  };

  return (
    <DndContext
      sensors={sensors}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <div className="grid gap-4 grid-cols-1 md:grid-cols-3">
        {COLUMNS.map((col) => (
          <TaskColumn
            key={col.id}
            id={col.id}
            title={col.title}
            tasks={tasks.filter((t) => t.status === col.id)}
            users={users}
            onEdit={onEdit}
            onDelete={onDelete}
          />
        ))}
      </div>
      <DragOverlay>
        {activeTask && (
          <div className="rounded-lg border bg-card p-3 shadow-lg rotate-2 w-72 opacity-90">
            <p className="font-medium text-sm">{activeTask.title}</p>
            <p className="text-xs text-muted-foreground mt-1">
              {activeTask.priority} priority
            </p>
          </div>
        )}
      </DragOverlay>
    </DndContext>
  );
}
