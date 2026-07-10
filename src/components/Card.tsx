import { useState } from "react";
import type { Task } from "../types";

interface CardProps {
  task: Task;
  onEdit: (id: string, title: string) => void;
}

const PRIORITY_LABEL: Record<Task["priority"], string> = {
  high: "High",
  medium: "Medium",
  low: "Low",
};

export function Card({ task, onEdit }: CardProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [title, setTitle] = useState(task.title);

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
    <article
      className={`card priority-${task.priority}`}
      draggable
      onDragStart={(e) => e.dataTransfer.setData("text/plain", task.id)}
    >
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
      <div className="card-meta">
        <span className={`badge badge-${task.priority}`}>
          {PRIORITY_LABEL[task.priority]}
        </span>
        <span className="date">
          {new Date(task.createdAt).toLocaleDateString()}
        </span>
      </div>
    </article>
  );
}
