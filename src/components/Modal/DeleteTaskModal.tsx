import { useState } from "react";
import type { Task, TaskActions } from "../../types";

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

  const deleteTask = async () => {
    const success = await onDelete(task.id);
    if (success) onClose();
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="modal"
        aria-modal="true"
        onClick={(e) => e.stopPropagation()}
      >
        <h2>Task 삭제</h2>
        <p className="modal-message">
          <strong>{task.title}</strong>를 삭제할까요?
        </p>
        <div className="modal-buttons">
          <button type="button" onClick={onClose}>
            취소
          </button>
          <button type="button" onClick={deleteTask} className="modal-danger">
            삭제
          </button>
        </div>
      </div>
    </div>
  );
}
