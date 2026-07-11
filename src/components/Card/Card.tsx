import { createPortal } from "react-dom";
import DeleteTaskModal from "../Modal/DeleteTaskModal";
import { PRIORITY_LABEL, useCard } from "./useCard";
import type { Task } from "../../types";

interface CardProps {
  task: Task;
  onEdit: (id: string, title: string) => void;
  onDelete: (id: string) => void;
}

export function Card({ task, onEdit, onDelete }: CardProps) {
  const {
    isEditing,
    isOpen,
    title,
    modalHandler,
    writeTitle,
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
              onChange={writeTitle}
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
          <button onClick={modalHandler.open} className="delete-button">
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

      {isOpen &&
        createPortal(
          <DeleteTaskModal
            task={task}
            onDelete={onDelete}
            onClose={modalHandler.close}
          />,
          document.body,
        )}
    </>
  );
}
