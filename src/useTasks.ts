import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ApiError,
  createTask,
  deleteTask,
  getTasks,
  updateTask,
} from "./api/client";
import {
  ActionResult,
  CreateTask,
  LoadState,
  PriorityFilterValue,
  Status,
  Task,
} from "./types";
import { filterByTitle } from "./lib/tasks";

export const COLUMNS: { status: Status; title: string }[] = [
  { status: "todo", title: "To Do" },
  { status: "in-progress", title: "In Progress" },
  { status: "done", title: "Done" },
];

export function useTasks() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loadState, setLoadState] = useState<LoadState>({ status: "loading" });
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [priorityFilter, setPriorityFilter] =
    useState<PriorityFilterValue>("all");
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  const createModal = {
    open: () => setIsCreateModalOpen(true),
    close: () => setIsCreateModalOpen(false),
  };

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

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
    }, 300);

    return () => clearTimeout(timer);
  }, [search]);

  const addTask = async ({
    title,
    status,
    priority,
  }: CreateTask): Promise<ActionResult> => {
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

    try {
      const data = await createTask({ title, status, priority });
      setTasks((prev) => prev.map((t) => (t.id === fakeId ? data : t)));

      return { outcome: "success" };
    } catch (error: unknown) {
      const message =
        error instanceof ApiError ? error.message : "추가에 실패했습니다.";

      setTasks((prev) => prev.filter((t) => t.id !== fakeId));

      return { outcome: "failed", message };
    }
  };

  const latestOrderRef = useRef<Map<string, number>>(new Map());
  const nextVersionsRef = useRef<Map<string, number>>(new Map());

  const applyUpdate = async (
    id: string,
    patch: Partial<Task>,
  ): Promise<ActionResult> => {
    const order = (latestOrderRef.current.get(id) ?? 0) + 1;
    latestOrderRef.current.set(id, order);

    const isOldOrder = () => latestOrderRef.current.get(id) !== order;

    const previousTask = tasks.find((t) => t.id === id);
    if (!previousTask) return { outcome: "ignored" };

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
      if (isOldOrder()) return { outcome: "ignored" };

      nextVersionsRef.current.set(id, updated.version);
      return { outcome: "success" };
    } catch (error: unknown) {
      if (isOldOrder()) return { outcome: "ignored" };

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
      } else {
        setTasks((prev) => prev.map((t) => (t.id === id ? previousTask : t)));
      }

      return { outcome: "failed", message };
    }
  };

  const moveTask = (id: string, status: Status) => applyUpdate(id, { status });
  const editTask = (id: string, title: string) => applyUpdate(id, { title });

  const removeTask = async (id: string): Promise<ActionResult> => {
    const order = (latestOrderRef.current.get(id) ?? 0) + 1;
    latestOrderRef.current.set(id, order);

    const isOldOrder = () => latestOrderRef.current.get(id) !== order;

    const rollbackIndex = tasks.findIndex((t) => t.id === id);
    if (rollbackIndex === -1) return { outcome: "ignored" };
    const rollbackTask = tasks[rollbackIndex];

    setTasks((prev) => prev.filter((t) => t.id !== id));

    try {
      await deleteTask(id);
      if (isOldOrder()) return { outcome: "ignored" };

      nextVersionsRef.current.delete(id);
      return { outcome: "success" };
    } catch (error: unknown) {
      if (isOldOrder()) return { outcome: "ignored" };

      const message =
        error instanceof ApiError ? error.message : "삭제에 실패했습니다.";

      setTasks((prev) => [
        ...prev.slice(0, rollbackIndex),
        rollbackTask,
        ...prev.slice(rollbackIndex),
      ]);

      return { outcome: "failed", message };
    }
  };

  const changePriority = (value: PriorityFilterValue) =>
    setPriorityFilter(value);

  const changeSearch = (value: string) => setSearch(value);

  const filteredTasks = useMemo(() => {
    const byPriority =
      priorityFilter === "all"
        ? tasks
        : tasks.filter((task) => task.priority === priorityFilter);

    return filterByTitle(byPriority, debouncedSearch);
  }, [tasks, priorityFilter, debouncedSearch]);

  const byStatus = useMemo(() => {
    const map: Record<Status, Task[]> = {
      todo: [],
      "in-progress": [],
      done: [],
    };

    filteredTasks.forEach((task) => {
      if (map[task.status]) {
        map[task.status].push(task);
      }
    });

    return map;
  }, [filteredTasks]);

  return {
    isCreateModalOpen,
    createModal,
    tasks,
    priorityFilter,
    search,
    loadState,
    loadTasks,
    addTask,
    moveTask,
    editTask,
    removeTask,
    changePriority,
    changeSearch,
    byStatus,
  };
}
