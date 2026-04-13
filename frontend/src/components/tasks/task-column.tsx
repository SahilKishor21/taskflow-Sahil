import { useDroppable } from "@dnd-kit/core";
import type { Task, TaskStatus, User } from "@/lib/types";
import { TaskCard } from "./task-card";
import { cn } from "@/lib/utils";

interface TaskColumnProps {
  id: TaskStatus;
  title: string;
  tasks: Task[];
  users: User[];
  onEdit: (task: Task) => void;
  onDelete: (taskId: string) => void;
}

const statusGradients: Record<TaskStatus, string> = {
  todo: "bg-gradient-to-r from-stone-400 to-stone-500",
  in_progress: "bg-gradient-to-r from-amber-600 to-yellow-500",
  done: "bg-gradient-to-r from-green-500 to-emerald-500",
};

export function TaskColumn({
  id,
  title,
  tasks,
  users,
  onEdit,
  onDelete,
}: TaskColumnProps) {
  const { setNodeRef, isOver } = useDroppable({ id });

  return (
    <div
      ref={setNodeRef}
      className={cn(
        "rounded-lg border bg-muted/50 p-4 min-h-[200px] transition-colors",
        isOver && "bg-accent/50 border-primary"
      )}
    >
      <div className="flex items-center gap-2 mb-4">
        <div className={cn("h-2.5 w-2.5 rounded-full", statusGradients[id])} />
        <h3 className="font-medium text-sm">{title}</h3>
        <span className="ml-auto text-xs text-white gradient-bg rounded-full px-2 py-0.5">
          {tasks.length}
        </span>
      </div>
      <div className="space-y-3">
        {tasks.length === 0 ? (
          <p className="text-sm text-muted-foreground text-center py-8">
            No tasks
          </p>
        ) : (
          tasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              users={users}
              onEdit={onEdit}
              onDelete={onDelete}
            />
          ))
        )}
      </div>
    </div>
  );
}
