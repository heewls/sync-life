import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderHook, act, waitFor } from "@testing-library/react";
import { useTasks } from "./useTasks";
import {
  getTasks,
  createTask,
  updateTask,
  deleteTask,
  ApiError,
} from "./api/client";
import type { Task } from "./types";

vi.mock("./api/client", async () => {
  const actual =
    await vi.importActual<typeof import("./api/client")>("./api/client");
  return {
    ...actual,
    getTasks: vi.fn(),
    createTask: vi.fn(),
    updateTask: vi.fn(),
    deleteTask: vi.fn(),
  };
});

const mockedGetTasks = vi.mocked(getTasks);
const mockedUpdateTask = vi.mocked(updateTask);

const makeTask = (id: string, over: Partial<Task> = {}): Task => ({
  id,
  title: `Task ${id}`,
  status: "todo",
  priority: "medium",
  createdAt: "2026-01-01T00:00:00.000Z",
  updatedAt: "2026-01-01T00:00:00.000Z",
  version: 1,
  ...over,
});

function deferred<T>() {
  let resolve!: (v: T) => void;
  let reject!: (e: unknown) => void;
  const promise = new Promise<T>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

describe("useTasks — moveTask (낙관적 업데이트/롤백/경쟁 상태)", () => {
  beforeEach(() => {
    mockedGetTasks.mockReset();
    mockedUpdateTask.mockReset();
  });

  it("응답이 오기 전에 즉시 상태를 낙관적으로 바꾼다", async () => {
    mockedGetTasks.mockResolvedValue([makeTask("a")]);
    const { promise } = deferred<Task>();
    mockedUpdateTask.mockReturnValue(promise);

    const { result } = renderHook(() => useTasks());
    await waitFor(() =>
      expect(result.current.loadState.status).toBe("success"),
    );

    act(() => {
      result.current.moveTask("a", "done");
    });

    expect(result.current.tasks.find((t) => t.id === "a")?.status).toBe("done");
  });

  it("실패하면 이전 상태로 롤백한다", async () => {
    mockedGetTasks.mockResolvedValue([makeTask("a")]);
    mockedUpdateTask.mockRejectedValue(new Error("network down"));

    const { result } = renderHook(() => useTasks());
    await waitFor(() =>
      expect(result.current.loadState.status).toBe("success"),
    );

    let outcome;
    await act(async () => {
      outcome = await result.current.moveTask("a", "done");
    });

    expect(outcome).toEqual({
      outcome: "failed",
      message: "다시 시도해 주세요.",
    });
    expect(result.current.tasks.find((t) => t.id === "a")?.status).toBe("todo");
  });

  it("같은 카드를 빠르게 연속 이동하면, 늦게 도착한 오래된 응답은 무시된다", async () => {
    mockedGetTasks.mockResolvedValue([makeTask("a")]);
    const first = deferred<Task>();
    const second = deferred<Task>();
    mockedUpdateTask
      .mockReturnValueOnce(first.promise)
      .mockReturnValueOnce(second.promise);

    const { result } = renderHook(() => useTasks());
    await waitFor(() =>
      expect(result.current.loadState.status).toBe("success"),
    );

    act(() => {
      result.current.moveTask("a", "in-progress");
    });
    act(() => {
      result.current.moveTask("a", "done");
    });

    await act(async () => {
      second.resolve(makeTask("a", { status: "done", version: 2 }));
    });
    expect(result.current.tasks.find((t) => t.id === "a")?.status).toBe("done");

    await act(async () => {
      first.resolve(makeTask("a", { status: "in-progress", version: 2 }));
    });

    expect(result.current.tasks.find((t) => t.id === "a")?.status).toBe("done");
  });

  it("409 충돌 시 서버가 알려준 최신 상태로 맞춘다", async () => {
    mockedGetTasks.mockResolvedValue([makeTask("a", { version: 1 })]);
    const serverCurrent = makeTask("a", { status: "done", version: 5 });
    mockedUpdateTask.mockRejectedValue(
      new ApiError(409, "다른 곳에서 먼저 수정되었습니다.", {
        current: serverCurrent,
      }),
    );

    const { result } = renderHook(() => useTasks());
    await waitFor(() =>
      expect(result.current.loadState.status).toBe("success"),
    );

    let outcome;
    await act(async () => {
      outcome = await result.current.moveTask("a", "in-progress");
    });

    expect(outcome).toEqual({
      outcome: "failed",
      message: "다른 곳에서 먼저 수정되었습니다.",
    });
    expect(result.current.tasks.find((t) => t.id === "a")?.status).toBe("done");
  });
});
