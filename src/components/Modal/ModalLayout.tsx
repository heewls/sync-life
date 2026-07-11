export interface ModalLayoutProps {
  onSubmit: (e: React.FormEvent<HTMLFormElement>) => void;
  onClose: () => void;
  title: React.ReactNode;
  children?: React.ReactNode;
  submitButtonText: string;
}

export default function ModalLayout({
  onSubmit,
  onClose,
  title,
  children,
  submitButtonText,
}: ModalLayoutProps) {
  return (
    <div role="dialog" className="modal-backdrop" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        className="modal"
        onClick={(e) => e.stopPropagation()}
      >
        <h2>{title}</h2>
        <form onSubmit={onSubmit}>
          {children}
          <div className="modal-buttons">
            <button type="button" onClick={onClose}>
              취소
            </button>
            <button type="submit">{submitButtonText}</button>
          </div>
        </form>
      </div>
    </div>
  );
}
