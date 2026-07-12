import { createPortal } from "react-dom";
import DeleteTaskModal from "../Modal/DeleteTaskModal";
import RetryModal from "../Modal/RetryModal";
import { PRIORITY_LABEL, useCard } from "./useCard";
import type { Task, TaskActions } from "../../types";

interface CardProps {
  task: Task;
  onEdit: TaskActions["edit"];
  onDelete: TaskActions["delete"];
}

export function Card({ task, onEdit, onDelete }: CardProps) {
  const {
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
  } = useCard({ task, onEdit });

  return (
    <>
      <article
        className={`card priority-${task.priority}`}
        draggable
        onDragStart={(e) => e.dataTransfer.setData("text/plain", task.id)}
      >
        <div className="card-title-container">
          {isEditing ? (
            <input
              value={title}
              autoFocus
              onBlur={editTitle}
              onChange={changeTitle}
              onKeyDown={(e) => {
                if (e.key === "Enter") editTitle();
                if (e.key === "Escape") cancelEdit();
              }}
              className="card-title-input"
            />
          ) : (
            <div onDoubleClick={startEditing} className="card-title">
              {task.title}
            </div>
          )}
          <button
            onClick={deleteModalHandler.open}
            aria-label={`${task.title} 작업 삭제`}
            className="delete-button"
          >
            x
          </button>
        </div>
        <div className="card-meta">
          <span className={`badge badge-${task.priority}`}>
            {PRIORITY_LABEL[task.priority]}
          </span>
          <span className="date">
            {new Date(task.createdAt).toLocaleDateString()}
          </span>
        </div>
      </article>

      {isDeleteModalOpen &&
        createPortal(
          <DeleteTaskModal
            task={task}
            onDelete={onDelete}
            onClose={deleteModalHandler.close}
          />,
          document.body,
        )}
      {isRetryModalOpen &&
        createPortal(
          <RetryModal
            onSubmit={editTitle}
            onClose={closeRetryModal}
            title={retryMessage}
          />,
          document.body,
        )}
    </>
  );
}
