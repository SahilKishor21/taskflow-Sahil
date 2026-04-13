import { useState, useEffect, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import * as api from "@/lib/api";
import type { Task, User, ProjectWithTasks, TaskStatus, TaskPriority } from "@/lib/types";
import { useAuth } from "@/hooks/use-auth";
import { TaskBoard } from "@/components/tasks/task-board";
import { TaskFilters } from "@/components/tasks/task-filters";
import { TaskFormDialog } from "@/components/tasks/task-form-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowLeft, Plus, Pencil, Trash2, Check, X } from "lucide-react";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";

export function ProjectDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [project, setProject] = useState<ProjectWithTasks | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("");
  const [assigneeFilter, setAssigneeFilter] = useState("");
  const [taskDialogOpen, setTaskDialogOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [editing, setEditing] = useState(false);
  const [editName, setEditName] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [deleteProjectOpen, setDeleteProjectOpen] = useState(false);
  const [deleteTaskTarget, setDeleteTaskTarget] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    if (!id) return;
    try {
      const [projectData, usersData] = await Promise.all([
        api.getProject(id),
        api.getUsers(),
      ]);
      setProject(projectData);
      setTasks(projectData.tasks);
      setUsers(usersData.users);
      setEditName(projectData.name);
      setEditDescription(projectData.description);
    } catch {
      toast.error("Failed to load project");
      navigate("/projects");
    } finally {
      setLoading(false);
    }
  }, [id, navigate]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const filteredTasks = tasks.filter((t) => {
    if (statusFilter && t.status !== statusFilter) return false;
    if (assigneeFilter && t.assignee_id !== assigneeFilter) return false;
    return true;
  });

  const handleCreateTask = async (data: {
    title: string;
    description?: string;
    priority?: string;
    assignee_id?: string;
    due_date?: string;
  }) => {
    if (!id) return;
    const task = await api.createTask(id, data);
    setTasks((prev) => [...prev, task]);
    setTaskDialogOpen(false);
    toast.success("Task created");
  };

  const handleUpdateTask = async (
    taskId: string,
    data: {
      title?: string;
      description?: string;
      status?: TaskStatus;
      priority?: TaskPriority;
      assignee_id?: string;
      due_date?: string;
    }
  ) => {
    const updated = await api.updateTask(taskId, data);
    setTasks((prev) => prev.map((t) => (t.id === taskId ? updated : t)));
    setEditingTask(null);
    setTaskDialogOpen(false);
    toast.success("Task updated");
  };

  const handleDeleteTask = async (taskId: string) => {
    try {
      await api.deleteTask(taskId);
      setTasks((prev) => prev.filter((t) => t.id !== taskId));
      toast.success("Task deleted");
    } catch {
      toast.error("Failed to delete task");
    } finally {
      setDeleteTaskTarget(null);
    }
  };

  const handleStatusChange = async (taskId: string, newStatus: TaskStatus) => {
    const task = tasks.find((t) => t.id === taskId);
    if (!task) return;
    const previousStatus = task.status;
    setTasks((prev) =>
      prev.map((t) => (t.id === taskId ? { ...t, status: newStatus } : t))
    );
    try {
      await api.updateTask(taskId, { status: newStatus });
    } catch {
      setTasks((prev) =>
        prev.map((t) =>
          t.id === taskId ? { ...t, status: previousStatus } : t
        )
      );
      toast.error("Failed to update task status");
    }
  };

  const handleSaveProject = async () => {
    if (!id) return;
    try {
      const updated = await api.updateProject(id, {
        name: editName,
        description: editDescription,
      });
      setProject((prev) => (prev ? { ...prev, ...updated } : null));
      setEditing(false);
      toast.success("Project updated");
    } catch {
      toast.error("Failed to update project");
    }
  };

  const handleDeleteProject = async () => {
    if (!id) return;
    try {
      await api.deleteProject(id);
      toast.success("Project deleted");
      navigate("/projects");
    } catch {
      toast.error("Failed to delete project");
    } finally {
      setDeleteProjectOpen(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-4 w-96" />
        <div className="grid gap-4 grid-cols-1 md:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-64" />
          ))}
        </div>
      </div>
    );
  }

  if (!project) return null;

  const isOwner = project.owner_id === user?.id;

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
        <div className="space-y-1 min-w-0">
          <button
            onClick={() => navigate("/projects")}
            className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground mb-2"
          >
            <ArrowLeft className="h-4 w-4" /> Back to projects
          </button>
          {editing ? (
            <div className="space-y-2">
              <Input
                className="text-xl font-bold"
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                autoFocus
              />
              <Input
                className="text-sm"
                value={editDescription}
                onChange={(e) => setEditDescription(e.target.value)}
                placeholder="Description"
              />
              <div className="flex gap-2">
                <Button size="sm" onClick={handleSaveProject}>
                  <Check className="mr-1 h-4 w-4" /> Save
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => {
                    setEditing(false);
                    setEditName(project.name);
                    setEditDescription(project.description);
                  }}
                >
                  <X className="mr-1 h-4 w-4" /> Cancel
                </Button>
              </div>
            </div>
          ) : (
            <>
              <h1 className="text-2xl font-bold tracking-tight truncate gradient-text">
                {project.name}
              </h1>
              {project.description && (
                <p className="text-muted-foreground">{project.description}</p>
              )}
            </>
          )}
        </div>
        <div className="flex gap-2 shrink-0">
          {isOwner && !editing && (
            <>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setEditing(true)}
              >
                <Pencil className="mr-2 h-4 w-4" /> Edit
              </Button>
              <Button
                variant="destructive"
                size="sm"
                onClick={() => setDeleteProjectOpen(true)}
              >
                <Trash2 className="mr-2 h-4 w-4" /> Delete
              </Button>
            </>
          )}
          <Button
            size="sm"
            className="gradient-btn"
            onClick={() => {
              setEditingTask(null);
              setTaskDialogOpen(true);
            }}
          >
            <Plus className="mr-2 h-4 w-4" /> Add Task
          </Button>
        </div>
      </div>

      <TaskFilters
        statusFilter={statusFilter}
        assigneeFilter={assigneeFilter}
        onStatusChange={setStatusFilter}
        onAssigneeChange={setAssigneeFilter}
        users={users}
      />

      <TaskBoard
        tasks={filteredTasks}
        users={users}
        onStatusChange={handleStatusChange}
        onEdit={(task) => {
          setEditingTask(task);
          setTaskDialogOpen(true);
        }}
        onDelete={(taskId) => setDeleteTaskTarget(taskId)}
      />

      <TaskFormDialog
        open={taskDialogOpen}
        onOpenChange={setTaskDialogOpen}
        task={editingTask}
        users={users}
        onCreate={handleCreateTask}
        onUpdate={handleUpdateTask}
      />

      <ConfirmDialog
        open={deleteProjectOpen}
        title="Delete project"
        description="This will permanently delete the project and all its tasks. This action cannot be undone."
        onConfirm={handleDeleteProject}
        onCancel={() => setDeleteProjectOpen(false)}
      />

      <ConfirmDialog
        open={deleteTaskTarget !== null}
        title="Delete task"
        description="This will permanently delete this task. This action cannot be undone."
        onConfirm={() => deleteTaskTarget && handleDeleteTask(deleteTaskTarget)}
        onCancel={() => setDeleteTaskTarget(null)}
      />
    </div>
  );
}
