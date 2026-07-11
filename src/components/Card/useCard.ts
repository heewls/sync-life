import { useState } from "react";
import { ActionResult, Task, TaskActions } from "../../types";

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
  const [retryMessage, setRetryMessage] = useState("");

  const deleteModalHandler = {
    open: () => setIsDeleteModalOpen(true),
    close: () => setIsDeleteModalOpen(false),
  };

  const closeRetryModal = () => setIsRetryModalOpen(false);

  const changeTitle = (e: React.ChangeEvent<HTMLInputElement>) =>
    setTitle(e.target.value);

  const editTitle = async (): Promise<ActionResult> => {
    const trimmedTitle = title.trim();

    if (!trimmedTitle || trimmedTitle === task.title) {
      setTitle(task.title);
      setIsEditing(false);

      return { outcome: "ignored" };
    }

    const result = await onEdit(task.id, trimmedTitle);

    if (result.outcome === "success") {
      setIsEditing(false);

      return result;
    }

    if (result.outcome === "failed") {
      setIsEditing(false);
      setRetryMessage(result.message);
      setIsRetryModalOpen(true);

      return result;
    }

    setIsEditing(false);
    return result;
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
    retryMessage,
    deleteModalHandler,
    closeRetryModal,
    changeTitle,
    editTitle,
    cancelEdit,
    startEditing,
  };
}
