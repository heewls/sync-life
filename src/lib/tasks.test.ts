import { describe, it, expect } from "vitest";
import { filterByTitle, filterTasks } from "./tasks";
import type { Task } from "../types";

const make = (id: string, over: Partial<Task> = {}): Task => ({
  id,
  title: `Task ${id}`,
  status: "todo",
  priority: "medium",
  createdAt: "2026-01-01T00:00:00.000Z",
  updatedAt: "2026-01-01T00:00:00.000Z",
  version: 1,
  ...over,
});

describe("filterByTitle", () => {
  it("대소문자 구분 없이 제목으로 필터링한다", () => {
    const tasks = [
      make("a", { title: "Fix login bug" }),
      make("b", { title: "Write docs" }),
    ];
    expect(filterByTitle(tasks, "FIX")).toHaveLength(1);
  });

  it("빈 검색어면 전체를 반환한다", () => {
    const tasks = [make("a"), make("b")];
    expect(filterByTitle(tasks, "   ")).toHaveLength(2);
  });
});

describe("filterTasks", () => {
  const tasks: Task[] = [
    make("a", { title: "Buy milk", priority: "high" }),
    make("b", { title: "Write report", priority: "medium" }),
    make("c", { title: "Buy bread", priority: "low" }),
  ];

  it("필터가 'all'이고 검색어가 없으면 전체를 반환한다", () => {
    expect(filterTasks(tasks, "all", "")).toEqual(tasks);
  });

  it("우선순위로만 필터링한다", () => {
    expect(filterTasks(tasks, "high", "").map((t) => t.id)).toEqual(["a"]);
  });

  it("우선순위와 검색어를 동시에 적용한다", () => {
    expect(filterTasks(tasks, "low", "buy").map((t) => t.id)).toEqual(["c"]);
  });
});
