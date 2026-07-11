import { useState } from "react";
import { Task } from "../../types";

export const PRIORITY_LABEL: Record<Task["priority"], string> = {
  high: "High",
  medium: "Medium",
  low: "Low",
};

export function useCard({
  task,
  onEdit,
}: {
  task: Task;
  onEdit: (id: string, title: string) => void;
}) {
  const [isEditing, setIsEditing] = useState(false);
  const [title, setTitle] = useState(task.title);
  const [isOpen, setIsOpen] = useState(false);

  const modalHandler = {
    open: () => setIsOpen(true),
    close: () => setIsOpen(false),
  };

  const writeTitle = (e: React.ChangeEvent<HTMLInputElement>) =>
    setTitle(e.target.value);

  const editTitle = () => {
    const trimmedTitle = title.trim();

    if (trimmedTitle && trimmedTitle !== task.title) {
      onEdit(task.id, trimmedTitle);
    } else {
      setTitle(task.title);
    }

    setIsEditing(false);
  };

  const cancelEdit = () => {
    setTitle(task.title);
    setIsEditing(false);
  };

  const startEditing = () => {
    setTitle(task.title);
    setIsEditing(true);
  };

  return {
    isEditing,
    isOpen,
    title,
    modalHandler,
    writeTitle,
    editTitle,
    cancelEdit,
    startEditing,
  };
}
