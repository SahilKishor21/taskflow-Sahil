import { useDraggable } from "@dnd-kit/core";
import type { Task, User } from "@/lib/types";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Calendar,
  GripVertical,
  Pencil,
  Trash2,
  User as UserIcon,
} from "lucide-react";
import { format } from "date-fns";

const priorityColors = {
  low: "bg-gradient-to-r from-stone-100 to-stone-200 text-stone-700 dark:from-stone-800 dark:to-stone-700 dark:text-stone-300",
  medium:
    "bg-gradient-to-r from-amber-100 to-yellow-100 text-amber-800 dark:from-amber-900 dark:to-yellow-900 dark:text-amber-300",
  high: "bg-gradient-to-r from-red-100 to-rose-100 text-red-700 dark:from-red-900 dark:to-rose-900 dark:text-red-300",
};

interface TaskCardProps {
  task: Task;
  users: User[];
  onEdit: (task: Task) => void;
  onDelete: (taskId: string) => void;
}

export function TaskCard({ task, users, onEdit, onDelete }: TaskCardProps) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: task.id,
  });
  const assignee = users.find((u) => u.id === task.assignee_id);

  return (
    <div
      ref={setNodeRef}
      className={cn(
        "rounded-lg border bg-card p-3 shadow-sm transition-all duration-200 hover:shadow-md hover:-translate-y-0.5",
        isDragging && "opacity-30"
      )}
    >
      <div className="flex items-start gap-2">
        <button
          {...listeners}
          {...attributes}
          className="mt-1 cursor-grab active:cursor-grabbing text-muted-foreground hover:text-foreground touch-none"
          aria-label="Drag to reorder"
        >
          <GripVertical className="h-4 w-4" />
        </button>
        <div className="flex-1 min-w-0">
          <p className="font-medium text-sm truncate">{task.title}</p>
          {task.description && (
            <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
              {task.description}
            </p>
          )}
          <div className="flex flex-wrap items-center gap-2 mt-2">
            <Badge className={cn("text-xs", priorityColors[task.priority])}>
              {task.priority}
            </Badge>
            {assignee && (
              <span className="flex items-center gap-1 text-xs text-muted-foreground">
                <UserIcon className="h-3 w-3" /> {assignee.name}
              </span>
            )}
            {task.due_date && (
              <span className="flex items-center gap-1 text-xs text-muted-foreground">
                <Calendar className="h-3 w-3" />{" "}
                {format(new Date(task.due_date), "MMM d")}
              </span>
            )}
          </div>
        </div>
        <div className="flex gap-1 shrink-0">
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7"
            onClick={() => onEdit(task)}
            aria-label="Edit task"
          >
            <Pencil className="h-3 w-3" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7 text-destructive"
            onClick={() => onDelete(task.id)}
            aria-label="Delete task"
          >
            <Trash2 className="h-3 w-3" />
          </Button>
        </div>
      </div>
    </div>
  );
}
