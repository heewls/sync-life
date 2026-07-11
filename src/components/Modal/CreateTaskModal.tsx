import { useState } from "react";
import { CreateTask, Priority, Status } from "../../types";

interface CreateProps {
  onAdd: (task: CreateTask) => void;
  onClose: () => void;
}

const STATUS_OPTIONS = ["todo", "in-progress", "done"];
const PRIORITY_OPTIONS = ["high", "medium", "low"];

const INITIAL_TASK = {
  title: "",
  status: STATUS_OPTIONS[0],
  priority: PRIORITY_OPTIONS[0],
};

export default function CreateTaskModal({ onAdd, onClose }: CreateProps) {
  const [task, setTask] = useState(INITIAL_TASK);

  const onChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) => {
    const { name, value } = e.target;
    setTask((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const trimmedTitle = task.title.trim();
    if (!trimmedTitle) return;

    onAdd({
      title: trimmedTitle,
      status: task.status as Status,
      priority: task.priority as Priority,
    });

    onClose();
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="modal"
        aria-modal="true"
        onClick={(e) => e.stopPropagation()}
      >
        <h2>새 카드 추가</h2>
        <form onSubmit={onSubmit}>
          <label className="modal-field">
            title
            <input
              autoFocus
              name="title"
              value={task.title}
              onChange={onChange}
              placeholder="제목을 입력하세요."
            />
          </label>
          <label className="modal-field">
            status
            <select name="status" value={task.status} onChange={onChange}>
              {STATUS_OPTIONS.map((option, idx) => (
                <option key={idx} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </label>
          <label className="modal-field">
            priority
            <select name="priority" value={task.priority} onChange={onChange}>
              {PRIORITY_OPTIONS.map((option, idx) => (
                <option key={idx} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </label>
          <div className="modal-buttons">
            <button type="button" onClick={onClose}>
              취소
            </button>
            <button type="submit">추가</button>
          </div>
        </form>
      </div>
    </div>
  );
}
