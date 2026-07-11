import { useState } from "react";
import { createPortal } from "react-dom";
import type { Task } from "../types";
import DeleteTaskModal from "./Modal/DeleteTaskModal";

interface CardProps {
  task: Task;
  onEdit: (id: string, title: string) => void;
  onDelete: (id: string) => void;
}

const PRIORITY_LABEL: Record<Task["priority"], string> = {
  high: "High",
  medium: "Medium",
  low: "Low",
};

export function Card({ task, onEdit, onDelete }: CardProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [title, setTitle] = useState(task.title);
  const [isOpen, setIsOpen] = useState(false);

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
              onChange={(e) => setTitle(e.target.value)}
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
          <button onClick={() => setIsOpen(true)} className="delete-button">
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
            onClose={() => setIsOpen(false)}
          />,
          document.body,
        )}
    </>
  );
}
