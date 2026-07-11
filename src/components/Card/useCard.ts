import { useState } from "react";
import { Task, TaskActions } from "../../types";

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
  onEdit: TaskActions["edit"];
}) {
  const [isEditing, setIsEditing] = useState(false);
  const [title, setTitle] = useState(task.title);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isRetryModalOpen, setIsRetryModalOpen] = useState(false);

  const deleteModalHandler = {
    open: () => setIsDeleteModalOpen(true),
    close: () => setIsDeleteModalOpen(false),
  };

  const closeRetryModal = () => setIsRetryModalOpen(false);

  const changeTitle = (e: React.ChangeEvent<HTMLInputElement>) =>
    setTitle(e.target.value);

  const editTitle = async (): Promise<boolean> => {
    const trimmedTitle = title.trim();

    if (trimmedTitle && trimmedTitle !== task.title) {
      const success = await onEdit(task.id, trimmedTitle);
      setIsEditing(false);

      if (!success) {
        setIsRetryModalOpen(true);
        return false;
      }
      return true;
    }

    setTitle(task.title);
    setIsEditing(false);
    return true;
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
    isDeleteModalOpen,
    isRetryModalOpen,
    title,
    deleteModalHandler,
    closeRetryModal,
    changeTitle,
    editTitle,
    cancelEdit,
    startEditing,
  };
}
