import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor, fireEvent } from "@testing-library/react";
import Board from "./Board";
import { getTasks, updateTask, ApiError } from "./api/client";
import type { Task } from "./types";

vi.mock("./api/client", async () => {
  const actual =
    await vi.importActual<typeof import("./api/client")>("./api/client");
  return { ...actual, getTasks: vi.fn(), updateTask: vi.fn() };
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

function dropOn(columnTitle: string, taskId: string) {
  const column = screen.getByText(columnTitle).closest("section")!;
  fireEvent.drop(column, { dataTransfer: { getData: () => taskId } });
}

describe("Board — moveTask (낙관적 업데이트/롤백/경쟁 상태)", () => {
  beforeEach(() => {
    mockedGetTasks.mockReset();
    mockedUpdateTask.mockReset();
    vi.spyOn(window, "alert").mockImplementation(() => {});
  });

  it("응답이 오기 전에 즉시 화면을 낙관적으로 옮긴다", async () => {
    mockedGetTasks.mockResolvedValue([makeTask("a")]);
    const { promise } = deferred<Task>();
    mockedUpdateTask.mockReturnValue(promise);

    render(<Board />);
    await screen.findByText("Task a");

    dropOn("Done", "a");

    await waitFor(() => {
      const doneSection = screen.getByText("Done").closest("section")!;
      expect(doneSection).toHaveTextContent("Task a");
    });
  });

  it("실패하면 원래 상태로 롤백하고 알림을 띄운다", async () => {
    mockedGetTasks.mockResolvedValue([makeTask("a")]);
    mockedUpdateTask.mockRejectedValue(new Error("network down"));

    render(<Board />);
    await screen.findByText("Task a");

    dropOn("Done", "a");
    await waitFor(() =>
      expect(window.alert).toHaveBeenCalledWith("다시 시도해 주세요."),
    );

    const todoSection = screen.getByText("To Do").closest("section")!;
    expect(todoSection).toHaveTextContent("Task a");
  });

  it("같은 카드를 빠르게 연속 이동하면, 늦게 도착한 오래된 응답이 최신 상태를 덮어쓰지 않는다", async () => {
    mockedGetTasks.mockResolvedValue([makeTask("a")]);
    const first = deferred<Task>();
    const second = deferred<Task>();

    mockedUpdateTask
      .mockReturnValueOnce(first.promise)
      .mockReturnValueOnce(second.promise);

    render(<Board />);
    await screen.findByText("Task a");

    dropOn("In Progress", "a");
    await waitFor(() => expect(mockedUpdateTask).toHaveBeenCalledTimes(1));

    dropOn("Done", "a");
    await waitFor(() => expect(mockedUpdateTask).toHaveBeenCalledTimes(2));

    second.resolve(makeTask("a", { status: "done", version: 2 }));
    await waitFor(() => {
      expect(screen.getByText("Done").closest("section")).toHaveTextContent(
        "Task a",
      );
    });

    first.resolve(makeTask("a", { status: "in-progress", version: 2 }));

    await new Promise((r) => setTimeout(r, 0));
    expect(screen.getByText("Done").closest("section")).toHaveTextContent(
      "Task a",
    );
    expect(
      screen.getByText("In Progress").closest("section"),
    ).not.toHaveTextContent("Task a");
  });

  it("같은 카드를 빠르게 연속 이동 중 오래된 요청이 실패해도 최신(성공) 상태를 롤백하지 않는다", async () => {
    mockedGetTasks.mockResolvedValue([makeTask("a")]);
    const first = deferred<Task>();
    const second = deferred<Task>();
    mockedUpdateTask
      .mockReturnValueOnce(first.promise)
      .mockReturnValueOnce(second.promise);

    render(<Board />);
    await screen.findByText("Task a");

    dropOn("In Progress", "a");
    await waitFor(() => expect(mockedUpdateTask).toHaveBeenCalledTimes(1));
    dropOn("Done", "a");
    await waitFor(() => expect(mockedUpdateTask).toHaveBeenCalledTimes(2));

    second.resolve(makeTask("a", { status: "done", version: 2 }));
    await waitFor(() => {
      expect(screen.getByText("Done").closest("section")).toHaveTextContent(
        "Task a",
      );
    });

    first.reject(new Error("stale request failed"));

    await new Promise((r) => setTimeout(r, 0));

    expect(screen.getByText("Done").closest("section")).toHaveTextContent(
      "Task a",
    );
    expect(window.alert).not.toHaveBeenCalled();
  });

  it("409 충돌 시 서버가 알려준 최신 상태로 맞추고 알림을 띄운다", async () => {
    mockedGetTasks.mockResolvedValue([makeTask("a", { version: 1 })]);
    const serverCurrent = makeTask("a", { status: "done", version: 5 });
    mockedUpdateTask.mockRejectedValue(
      new ApiError(409, "다른 곳에서 먼저 수정되었습니다.", {
        current: serverCurrent,
      }),
    );

    render(<Board />);
    await screen.findByText("Task a");

    dropOn("In Progress", "a");

    await waitFor(() =>
      expect(window.alert).toHaveBeenCalledWith(
        "다른 곳에서 먼저 수정되었습니다.",
      ),
    );

    expect(screen.getByText("Done").closest("section")).toHaveTextContent(
      "Task a",
    );
  });
});
