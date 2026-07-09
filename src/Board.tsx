import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { type Task, type Status, LoadState } from "./types";
import { ApiError, getTasks, updateTask } from "./api/client";
import { Column } from "./components/Column";

const COLUMNS: { status: Status; title: string }[] = [
  { status: "todo", title: "To Do" },
  { status: "in-progress", title: "In Progress" },
  { status: "done", title: "Done" },
];

export default function Board() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loadState, setLoadState] = useState<LoadState>({ status: "loading" });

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

  const latestOrderRef = useRef<Map<string, number>>(new Map());
  const nextVersionsRef = useRef<Map<string, number>>(new Map());

  const moveTask = async (id: string, status: Status) => {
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
        t.id === id ? { ...t, status, version: nextVersion } : t,
      ),
    );

    try {
      const updated = await updateTask(id, { status, version: currentVersion });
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

  const byStatus = useMemo(() => {
    const map: Record<Status, Task[]> = {
      todo: [],
      "in-progress": [],
      done: [],
    };
    for (const t of tasks) map[t.status].push(t);
    return map;
  }, [tasks]);

  if (loadState.status === "loading")
    return <p className="hint">불러오는 중…</p>;

  if (loadState.status === "error")
    return (
      <div>
        <p className="hint">{loadState.message}</p>
        <button type="button" onClick={loadTasks}>
          다시 시도
        </button>
      </div>
    );

  if (tasks.length === 0) {
    return <div className="hint">테스크가 없습니다</div>;
  }

  return (
    <div className="board">
      {COLUMNS.map((col) => (
        <Column
          key={col.status}
          title={col.title}
          status={col.status}
          tasks={byStatus[col.status]}
          onMove={moveTask}
        />
      ))}
    </div>
  );
}
