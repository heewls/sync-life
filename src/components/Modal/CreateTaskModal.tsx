import { TaskActions } from "../../types";
import ModalLayout from "./ModalLayout";
import { PRIORITY_OPTIONS, STATUS_OPTIONS, useCreate } from "./useCreate";

export interface CreateProps {
  onAdd: TaskActions["add"];
  onClose: () => void;
}

export default function CreateTaskModal({ onAdd, onClose }: CreateProps) {
  const { task, errorMessage, onChange, onSubmit } = useCreate({
    onAdd,
    onClose,
  });

  return (
    <ModalLayout
      onSubmit={onSubmit}
      onClose={onClose}
      title="새 카드 추가"
      submitButtonText="추가"
    >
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
      {errorMessage && <p className="modal-error">{errorMessage}</p>}
    </ModalLayout>
  );
}
