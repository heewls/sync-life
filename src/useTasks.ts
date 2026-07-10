import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ApiError, createTask, getTasks, updateTask } from "./api/client";
import { CreateTask, LoadState, Status, Task } from "./types";

export default function useTasks() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loadState, setLoadState] = useState<LoadState>({ status: "loading" });
  const [isOpen, setIsOpen] = useState(false);

  const modal = {
    open: () => setIsOpen(true),
    close: () => setIsOpen(false),
  };

  const COLUMNS: { status: Status; title: string }[] = [
    { status: "todo", title: "To Do" },
    { status: "in-progress", title: "In Progress" },
    { status: "done", title: "Done" },
  ];

  const loadTasks = useCallback(() => {
    setLoadState({ status: "loading" });

    getTasks()
      .then((data) => {
        setTasks(data);
        setLoadState({ status: "success" });
      })
      .catch((error: unknown) => {
        const message =
          error instanceof ApiError ? error.message : "다시 시도해 주세요.";
        setLoadState({ status: "error", message });
      });
  }, []);

  useEffect(() => {
    loadTasks();
  }, [loadTasks]);

  const addTask = async ({ title, status, priority }: CreateTask) => {
    const fakeId = `id-${crypto.randomUUID()}`;
    const date = new Date().toISOString();

    const optimisticTask: Task = {
      id: fakeId,
      title,
      status,
      priority,
      createdAt: date,
      updatedAt: date,
      version: 0,
    };

    setTasks((prev) => [optimisticTask, ...prev]);
    await createTask({ title, status })
      .then((data) => {
        setTasks((prev) => prev.map((t) => (t.id === fakeId ? data : t)));
      })
      .catch((error: unknown) => {
        const message =
          error instanceof ApiError ? error.message : "추가에 실패했습니다.";

        setTasks((prev) => prev.filter((t) => t.id !== fakeId));
        alert(message);
      });
  };

  const latestOrderRef = useRef<Map<string, number>>(new Map());
  const nextVersionsRef = useRef<Map<string, number>>(new Map());

  const applyUpdate = async (id: string, patch: Partial<Task>) => {
    const order = (latestOrderRef.current.get(id) ?? 0) + 1;
    latestOrderRef.current.set(id, order);

    const isOldOrder = () => latestOrderRef.current.get(id) !== order;

    const previousTask = tasks.find((t) => t.id === id);
    if (!previousTask) return;

    const currentVersion =
      nextVersionsRef.current.get(id) ?? previousTask.version;
    const nextVersion = currentVersion + 1;
    nextVersionsRef.current.set(id, nextVersion);

    setTasks((prev) =>
      prev.map((t) =>
        t.id === id ? { ...t, ...patch, version: nextVersion } : t,
      ),
    );

    try {
      const updated = await updateTask(id, {
        ...patch,
        version: currentVersion,
      });
      if (isOldOrder()) return;

      nextVersionsRef.current.set(id, updated.version);
    } catch (error: unknown) {
      if (isOldOrder()) return;

      nextVersionsRef.current.delete(id);

      const message =
        error instanceof ApiError ? error.message : "다시 시도해 주세요.";

      if (error instanceof ApiError && error.status === 409) {
        const serverCurrentTask = (error.payload as { current?: Task } | null)
          ?.current;

        setTasks((prev) =>
          prev.map((t) =>
            t.id === id ? (serverCurrentTask ?? previousTask) : t,
          ),
        );
        alert(message);
      } else {
        setTasks((prev) => prev.map((t) => (t.id === id ? previousTask : t)));
        alert(message);
      }
    }
  };

  const moveTask = (id: string, status: Status) => applyUpdate(id, { status });
  const editTask = (id: string, title: string) => applyUpdate(id, { title });

  const byStatus = useMemo(() => {
    const map: Record<Status, Task[]> = {
      todo: [],
      "in-progress": [],
      done: [],
    };
    return map;
  }, [tasks]);

  return {
    COLUMNS,
    isOpen,
    modal,
    tasks,
    loadState,
    loadTasks,
    addTask,
    moveTask,
    editTask,
    byStatus,
  };
}
