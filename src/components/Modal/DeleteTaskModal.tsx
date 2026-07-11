import { useState } from "react";
import type { Task, TaskActions } from "../../types";
import ModalLayout from "./ModalLayout";

interface DeleteProps {
  task: Task;
  onDelete: TaskActions["delete"];
  onClose: () => void;
}

export default function DeleteTaskModal({
  task: propsTask,
  onDelete,
  onClose,
}: DeleteProps) {
  const [task] = useState(propsTask);

  const deleteTask = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const success = await onDelete(task.id);
    if (success) onClose();
  };

  return (
    <ModalLayout
      onSubmit={deleteTask}
      onClose={onClose}
      title="Task 삭제"
      submitButtonText="삭제"
    >
      <p className="modal-message">
        <strong>{task.title}</strong>를 삭제할까요?
      </p>
    </ModalLayout>
  );
}
