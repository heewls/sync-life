import type { Task, Status, PriorityFilterValue } from "../types";

export function moveTask(tasks: Task[], id: string, status: Status): Task[] {
  return tasks.map((t) => (t.id === id ? { ...t, status } : t));
}

export function filterByTitle(tasks: Task[], query: string): Task[] {
  const q = query.trim().toLowerCase();
  if (!q) return tasks;
  return tasks.filter((t) => t.title.toLowerCase().includes(q));
}

export function filterTasks(
  tasks: Task[],
  priorityFilter: PriorityFilterValue,
  search: string,
): Task[] {
  const byPriority =
    priorityFilter === "all"
      ? tasks
      : tasks.filter((t) => t.priority === priorityFilter);

  return filterByTitle(byPriority, search);
}
