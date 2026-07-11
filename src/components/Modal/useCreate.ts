import { useState } from "react";
import { Priority, Status } from "../../types";
import { CreateProps } from "./CreateTaskModal";

export const STATUS_OPTIONS = ["todo", "in-progress", "done"];
export const PRIORITY_OPTIONS = ["high", "medium", "low"];

const INITIAL_TASK = {
  title: "",
  status: STATUS_OPTIONS[0],
  priority: PRIORITY_OPTIONS[0],
};

export function useCreate({ onAdd, onClose }: CreateProps) {
  const [task, setTask] = useState(INITIAL_TASK);
  const [errorMessage, setErrorMessage] = useState("");

  const onChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) => {
    const { name, value } = e.target;
    setTask((prev) => ({
      ...prev,
      [name]: value,
    }));

    if (errorMessage) setErrorMessage("");
  };

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const trimmedTitle = task.title.trim();
    if (!trimmedTitle) return;

    const result = await onAdd({
      title: trimmedTitle,
      status: task.status as Status,
      priority: task.priority as Priority,
    });

    if (result.outcome === "success") {
      onClose();

      return;
    }

    if (result.outcome === "failed") {
      setErrorMessage(result.message);
    }
  };

  return {
    task,
    errorMessage,
    onChange,
    onSubmit,
  };
}
