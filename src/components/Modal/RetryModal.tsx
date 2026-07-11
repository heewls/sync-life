import { ModalLayoutProps } from "./ModalLayout";

interface RetryModalProps extends Pick<ModalLayoutProps, "onClose" | "title"> {
  onSubmit: () => Promise<boolean>;
}

export default function RetryModal({
  onSubmit,
  onClose,
  title,
}: RetryModalProps) {
  const handleRetryClick = async () => {
    const success = await onSubmit();
    if (success) {
      onClose();
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="modal"
        aria-modal="true"
        onClick={(e) => e.stopPropagation()}
      >
        <h2>{title}</h2>
        <div>
          <div className="modal-buttons">
            <button type="button" onClick={onClose}>
              취소
            </button>
            <button
              type="button"
              onClick={handleRetryClick}
              className="modal-danger"
            >
              다시 시도
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
