import type { Project } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Trash2, FolderOpen } from "lucide-react";
import { format } from "date-fns";

interface ProjectCardProps {
  project: Project;
  onClick: () => void;
  onDelete: () => void;
}

export function ProjectCard({ project, onClick, onDelete }: ProjectCardProps) {
  return (
    <div
      className="rounded-lg border bg-card p-5 shadow-sm transition-all duration-200 hover:shadow-lg hover:-translate-y-1 cursor-pointer group gradient-border animate-slide-up"
      onClick={onClick}
    >
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-2">
          <FolderOpen className="h-5 w-5 text-amber-700 dark:text-amber-400" />
          <h3 className="font-semibold">{project.name}</h3>
        </div>
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity text-destructive"
          aria-label="Delete project"
          onClick={(e) => {
            e.stopPropagation();
            onDelete();
          }}
        >
          <Trash2 className="h-4 w-4" />
        </Button>
      </div>
      {project.description && (
        <p className="text-sm text-muted-foreground mt-2 line-clamp-2">
          {project.description}
        </p>
      )}
      <p className="text-xs text-muted-foreground mt-3">
        Created {format(new Date(project.created_at), "MMM d, yyyy")}
      </p>
    </div>
  );
}
