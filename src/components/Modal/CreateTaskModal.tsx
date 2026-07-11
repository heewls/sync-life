import { CreateTask } from "../../types";
import { PRIORITY_OPTIONS, STATUS_OPTIONS, useCreate } from "./useCreate";

export interface CreateProps {
  onAdd: (task: CreateTask) => Promise<boolean>;
  onClose: () => void;
}

export default function CreateTaskModal({ onAdd, onClose }: CreateProps) {
  const { task, onChange, onSubmit } = useCreate({ onAdd, onClose });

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
